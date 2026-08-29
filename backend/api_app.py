"""AI4E VizReport — 解析 / 推荐 / 上传 API 服务（FastAPI）

对声明的数据格式做真实解析，产出结构化元数据，并驱动可视化推荐：
  CSV      -> 表格 / 时序 / 轨迹（列角色推断、时间列检测、大表标志）
  NPZ      -> 张量（维度 / 分量 / 范围 / NaN）
  VTI      -> 体数据（维度 / 间距 / 标量场范围）
  VTU/VTP  -> 网格（点/单元数 / 场变量 / 包围盒）
  STL      -> 纯几何（检测"声明为场但不含场变量"的名实不符）
  Parquet  -> 轨迹 / 表格（列模式识别）

端点：
  GET  /api/health
  GET  /api/artifacts                     已登记 Artifact 清单
  GET  /api/artifact/{id}/parse           真实解析 → 结构化元数据
  GET  /api/artifact/{id}/recommend       数据驱动可视化推荐
  GET  /api/artifact/{id}/file/{name}     原始数据文件（跨源，供 Online3DViewer 加载模型）
  GET  /api/catalog                       数据类型目录（19 类 × 推荐方法 × 可运行案例）
  GET  /api/specs                         可视化方法注册表（5 大类）
  POST /api/upload                        真实文件上传 → 登记 + 解析 + 推荐

启动：python backend/api_app.py --port 8091
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import socket
import urllib.parse
import uuid
from pathlib import Path

import numpy as np
import pandas as pd
from fastapi import Body, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from modules.visTaskManage.catalog import FUNCTIONS, KINDS, canonical_function, catalog_response
from modules.visTaskManage.examples import CASES, example_payload
from modules.reportManage.gradShafranovReport import ROOT as GS_ROOT
from modules.reportDesigner.api import router as report_designer_router
from modules.visConvertor import convert_to_glb
from modules.visDatasets import (
    find_uploaded_by_sha256, get_artifact, list_artifacts as stored_artifacts,
    save_analysis, save_analysis_error, update_classification, upsert_artifact,
)
from modules.visIO import (
    create_visualization, get_visualization, latest_visualization,
    list_visualizations as stored_visualizations,
)
from modules.visTaskManage import append_version, create_spec, list_versions
from modules.visTaskManage.parameterRegistry import enrich_recommendations, normalize_and_validate
from modules.visTaskManage.api import router as vis_task_manage_router
from modules.reportManage.api import router as report_manage_router
from infrastructure.config import runtime_paths
from modules.visDatasets.pipeline import (
    API_BASE, DATA_DIR, FAMILY_BY_KIND, FORMAT_BY_EXTENSION, REGISTRY, TRAME_PORT,
    UPLOAD_DIR, _example_for_stored, _public_artifact, _resolve, _seed_artifacts,
    analyze_artifact, recommend_artifact,
)
from modules.visDatasets.api import router as vis_datasets_router
from modules.visGeometry.api import router as vis_geometry_router
from modules.visFigure.api import router as vis_figure_router

# --------------------------------------------------------------- FastAPI
app = FastAPI(title="AI4E VizReport · 解析/推荐/上传 API", version="2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(vis_task_manage_router)
app.include_router(report_designer_router)
app.include_router(report_manage_router)
app.include_router(vis_datasets_router)
app.include_router(vis_geometry_router)
app.include_router(vis_figure_router)


@app.get("/api/health")
def health():
    _seed_artifacts()
    return {"ok": True, "service": "ai4e-vizreport-api", "artifacts": len(stored_artifacts()), "revision": catalog_response()["revision"]}


def _port_live(port: int) -> bool:
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=0.25):
            return True
    except OSError:
        return False


@app.get("/api/renderer-health")
def api_renderer_health():
    trame_live = _port_live(TRAME_PORT)
    return {
        "updated_at": pd.Timestamp.now(tz="Asia/Shanghai").isoformat(),
        "renderers": {
            "echarts-svg": {"state": "live", "mode": "client"},
            "perspective": {"state": "live", "mode": "client"},
            "o3dv": {"state": "live" if os.path.exists(os.path.join(HERE, "..", "frontend", "public", "3dviewer", "o3dv.min.js")) else "offline", "mode": "self-hosted"},
            "trame-vtkjs": {"state": "live" if trame_live else "offline", "mode": "service", "fallback": "data-derived-inline"},
        },
    }


def _parameter_validation_error(errors: list[dict]) -> HTTPException:
    labels = {
        "enum": "值不在允许范围内",
        "minimum": "数值低于允许下限",
        "maximum": "数值超过允许上限",
        "type": "参数类型不正确",
        "additionalProperties": "包含未注册参数",
        "pattern": "格式不符合要求",
        "maxItems": "选择项数量过多",
        "uniqueItems": "选择项不能重复",
    }
    localized = [
        {**item, "message": labels.get(item.get("validator"), item.get("message", "参数不合法"))}
        for item in errors
    ]
    return HTTPException(
        422,
        detail={"code": "PARAMETER_VALIDATION_FAILED", "message": "可视化参数校验失败", "errors": localized},
    )


def _selected_recommendation(artifact_id: str, recommendation_id: str) -> tuple[dict, dict, dict]:
    recommendations = recommend_artifact(artifact_id)
    all_candidates = recommendations.get("detected_candidates", recommendations.get("candidates", []))
    selected = next((item for item in all_candidates if item["recommendation_id"] == recommendation_id), None)
    if selected is None:
        raise HTTPException(
            422,
            detail={"code": "UNKNOWN_RECOMMENDATION", "legal": [item["recommendation_id"] for item in all_candidates]},
        )
    try:
        stored = get_artifact(artifact_id)
    except KeyError as exc:
        raise HTTPException(404, f"未知 Artifact: {artifact_id}") from exc
    return stored, recommendations, selected


def _validated_visualization_parameters(stored: dict, selected: dict, parameters: object) -> dict:
    function = next(item for item in FUNCTIONS if item["id"] == selected["function_id"])
    normalized, errors = normalize_and_validate(
        function, stored.get("profile") or {}, selected.get("encoding") or {}, parameters
    )
    if errors:
        raise _parameter_validation_error(errors)
    return normalized


def _representation_manifest(rendered: dict, generated_at: str | None = None) -> dict:
    renderer = rendered["renderer"]
    timestamp = generated_at or pd.Timestamp.now(tz="Asia/Shanghai").isoformat()
    static_url = renderer.get("fallback_url")
    return {
        "interactive": {
            "owner": renderer["owner"], "url": renderer.get("url"), "status": renderer.get("status", "partial"),
            "generated_at": timestamp,
        },
        "static": {
            "owner": renderer["owner"], "url": static_url,
            "status": "available" if static_url else "pending",
            "mode": "same-renderer" if static_url else "same-renderer-capture-required",
            "generated_at": timestamp if static_url else None,
        },
    }


@app.post("/api/artifacts/{artifact_id}/visualizations/preview")
def api_preview_artifact_visualization(artifact_id: str, request: Request, payload: dict = Body(...)):
    recommendation_id = str(payload.get("recommendation_id") or "")
    stored, recommendations, selected = _selected_recommendation(artifact_id, recommendation_id)
    if recommendations.get("blocked"):
        raise HTTPException(422, detail={"code": "VALIDATION_BLOCKED", "message": "请先修正声明类型，或按检测到的几何预览。", "legal_detected_kind": recommendations.get("kind")})
    normalized = _validated_visualization_parameters(stored, selected, payload.get("parameters") or {})
    rendered = _example_for_stored(
        artifact_id, str(request.base_url), recommendation_id=recommendation_id, parameters=normalized
    )
    return {
        "preview": rendered,
        "normalized_parameters": normalized,
        "schema_revision": selected.get("schema_revision"),
        "persisted": False,
        "parameter_hash": hashlib.sha256(json.dumps(normalized, ensure_ascii=False, sort_keys=True).encode("utf-8")).hexdigest()[:16],
    }


@app.post("/api/artifacts/{artifact_id}/visualizations", status_code=201)
def api_create_artifact_visualization(artifact_id: str, request: Request, payload: dict = Body(...)):
    recommendation_id = str(payload.get("recommendation_id") or "")
    stored, recommendations, selected = _selected_recommendation(artifact_id, recommendation_id)
    if recommendations.get("blocked"):
        raise HTTPException(422, detail={"code": "VALIDATION_BLOCKED", "message": "请先修正声明类型，或按检测到的几何预览。", "legal_detected_kind": recommendations.get("kind")})
    parameters = _validated_visualization_parameters(stored, selected, payload.get("parameters") or {})
    spec_payload = {"artifact_id": artifact_id, "function_id": selected["function_id"], "kind": selected["kind"], "params": parameters}
    base_spec_id = payload.get("base_spec_id")
    base_version = payload.get("base_version")
    if base_spec_id:
        if not isinstance(base_version, int):
            raise HTTPException(422, detail={"code": "BASE_VERSION_REQUIRED", "field": "base_version"})
        try:
            spec = append_version(str(base_spec_id), base_version, spec_payload, payload.get("created_by", "原力"))
        except KeyError as exc:
            raise HTTPException(404, f"未知 VisualizationSpec: {base_spec_id}") from exc
        except RuntimeError as exc:
            latest = list_versions(str(base_spec_id))[0]["version"]
            raise HTTPException(409, detail={"code": "STALE_BASE_VERSION", "expected": latest, "received": base_version}) from exc
        spec_id = str(base_spec_id)
    else:
        spec_id = payload.get("spec_id") or f"vspec-{uuid.uuid4().hex[:8]}"
        try:
            spec = create_spec(spec_id, spec_payload, payload.get("created_by", "原力"))
        except FileExistsError as exc:
            raise HTTPException(409, detail={"code": "SPEC_ALREADY_EXISTS", "spec_id": spec_id}) from exc
    rendered = _example_for_stored(artifact_id, str(request.base_url), recommendation_id=recommendation_id, parameters=parameters)
    visualization_id = f"viz-{uuid.uuid4().hex[:10]}"
    representations = _representation_manifest(rendered)
    record = create_visualization({
        "visualization_id": visualization_id, "artifact_id": artifact_id, "recommendation_id": recommendation_id,
        "spec_id": spec_id, "spec_version": spec["version"], "function_id": selected["function_id"],
        "renderer": selected["renderer"], "parameters": parameters, "payload": rendered,
        "status": rendered["renderer"]["status"], "representations": representations,
    })
    return {**record, "spec": spec}


@app.get("/api/visualizations")
def api_visualizations(
    artifact_id: str | None = None,
    kind: str | None = None,
    renderer: str | None = None,
    dataset_id: str | None = None,
    include_payload: bool = False,
):
    items = stored_visualizations(artifact_id=artifact_id, kind=kind, renderer=renderer, dataset_id=dataset_id)
    result = []
    for item in items:
        payload = item.get("payload") or {}
        artifact = payload.get("artifact") or {}
        public = {
            "visualization_id": item["visualization_id"], "artifact_id": item["artifact_id"],
            "spec_id": item["spec_id"], "spec_version": item["spec_version"],
            "function_id": item["function_id"], "renderer": item["renderer"], "status": item["status"],
            "created_at": item["created_at"], "updated_at": item.get("updated_at") or item["created_at"],
            "name": artifact.get("name") or item["visualization_id"], "kind": artifact.get("kind"),
            "family": artifact.get("family"),
            "takeaway": artifact.get("takeaway"), "parameters": item["parameters"],
            "representations": item.get("representations", {}), "content_hash": item["content_hash"],
        }
        if include_payload:
            public["payload"] = payload
        result.append(public)
    return {"items": result, "updated_at": max((item["updated_at"] for item in result), default=None)}


@app.get("/api/visualizations/{visualization_id}")
def api_visualization(visualization_id: str):
    try:
        return get_visualization(visualization_id)
    except KeyError as exc:
        raise HTTPException(404, f"未知可视化: {visualization_id}") from exc


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8091)
    ap.add_argument("--host", default="127.0.0.1")
    args = ap.parse_args()
    import uvicorn

    print(f"[api] parse/recommend/upload service on http://{args.host}:{args.port}/", flush=True)
    uvicorn.run(app, host=args.host, port=args.port, log_level="warning")


if __name__ == "__main__":
    main()
