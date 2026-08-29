"""可视化资产保存、预览和查询 HTTP 接口。

Router 只处理协议与错误转换。数据画像和案例构造来自 ``visDatasets`` 公开门面，参数和
Spec 版本来自 ``visTaskManage`` 公开门面，可视化记录只由本模块 Repository 持久化。
"""

from __future__ import annotations

import hashlib
import json
import uuid
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Body, HTTPException, Request

from modules.dataAssets import get_artifact
from modules.visDatasets import build_example, recommend_artifact
from modules.visTaskManage import list_versions, save_visualization_spec, validate_visualization_parameters

from . import create_visualization, get_visualization, list_visualizations

router = APIRouter(tags=["visIO"])


def _parameter_validation_error(errors: list[dict[str, Any]]) -> HTTPException:
    """把 JSON Schema 错误转换为稳定的中文 API 错误。"""

    labels = {
        "enum": "值不在允许范围内", "minimum": "数值低于允许下限",
        "maximum": "数值超过允许上限", "type": "参数类型不正确",
        "additionalProperties": "包含未注册参数", "pattern": "格式不符合要求",
        "maxItems": "选择项数量过多", "uniqueItems": "选择项不能重复",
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
    """读取资产和指定推荐，不允许调用方绕过合法候选集合。"""

    recommendations = recommend_artifact(artifact_id)
    candidates = recommendations.get("detected_candidates", recommendations.get("candidates", []))
    selected = next((item for item in candidates if item["recommendation_id"] == recommendation_id), None)
    if selected is None:
        raise HTTPException(
            422,
            detail={"code": "UNKNOWN_RECOMMENDATION", "legal": [item["recommendation_id"] for item in candidates]},
        )
    try:
        stored = get_artifact(artifact_id)
    except KeyError as exc:
        raise HTTPException(404, f"未知 Artifact: {artifact_id}") from exc
    return stored, recommendations, selected


def _validated_parameters(stored: dict, selected: dict, parameters: object) -> dict:
    """通过任务模块公开用例校验参数，并保持本 Router 的错误协议。"""

    try:
        normalized, errors = validate_visualization_parameters(
            selected["function_id"], stored.get("profile") or {}, selected.get("encoding") or {}, parameters
        )
    except KeyError as exc:
        raise HTTPException(422, detail={"code": "UNKNOWN_FUNCTION", "function_id": selected["function_id"]}) from exc
    if errors:
        raise _parameter_validation_error(errors)
    return normalized


def _representation_manifest(rendered: dict, generated_at: str | None = None) -> dict:
    """为同一冻结业务结果建立交互与静态表现清单。"""

    renderer = rendered["renderer"]
    timestamp = generated_at or datetime.now().astimezone().isoformat()
    static_url = renderer.get("fallback_url")
    return {
        "interactive": {
            "owner": renderer["owner"], "url": renderer.get("url"),
            "status": renderer.get("status", "partial"), "generated_at": timestamp,
        },
        "static": {
            "owner": renderer["owner"], "url": static_url,
            "status": "available" if static_url else "pending",
            "mode": "same-renderer" if static_url else "same-renderer-capture-required",
            "generated_at": timestamp if static_url else None,
        },
    }


@router.post("/api/artifacts/{artifact_id}/visualizations/preview")
def api_preview_artifact_visualization(artifact_id: str, request: Request, payload: dict = Body(...)) -> dict:
    """校验并渲染预览，但不创建 Spec 或可视化记录。"""

    recommendation_id = str(payload.get("recommendation_id") or "")
    stored, recommendations, selected = _selected_recommendation(artifact_id, recommendation_id)
    if recommendations.get("blocked"):
        raise HTTPException(422, detail={"code": "VALIDATION_BLOCKED", "message": "请先修正声明类型，或按检测到的几何预览。", "legal_detected_kind": recommendations.get("kind")})
    normalized = _validated_parameters(stored, selected, payload.get("parameters") or {})
    rendered = build_example(artifact_id, str(request.base_url), recommendation_id, normalized)
    parameter_hash = hashlib.sha256(
        json.dumps(normalized, ensure_ascii=False, sort_keys=True).encode("utf-8")
    ).hexdigest()[:16]
    return {
        "preview": rendered, "normalized_parameters": normalized,
        "schema_revision": selected.get("schema_revision"), "persisted": False,
        "parameter_hash": parameter_hash,
    }


@router.post("/api/artifacts/{artifact_id}/visualizations", status_code=201)
def api_create_artifact_visualization(artifact_id: str, request: Request, payload: dict = Body(...)) -> dict:
    """在参数与基线校验成功后原子创建 Spec 版本和可视化资产。"""

    recommendation_id = str(payload.get("recommendation_id") or "")
    stored, recommendations, selected = _selected_recommendation(artifact_id, recommendation_id)
    if recommendations.get("blocked"):
        raise HTTPException(422, detail={"code": "VALIDATION_BLOCKED", "message": "请先修正声明类型，或按检测到的几何预览。", "legal_detected_kind": recommendations.get("kind")})
    parameters = _validated_parameters(stored, selected, payload.get("parameters") or {})
    spec_payload = {
        "artifact_id": artifact_id, "function_id": selected["function_id"],
        "kind": selected["kind"], "params": parameters,
    }
    base_spec_id = payload.get("base_spec_id")
    base_version = payload.get("base_version")
    spec_id = str(base_spec_id or payload.get("spec_id") or f"vspec-{uuid.uuid4().hex[:8]}")
    try:
        spec = save_visualization_spec(
            spec_payload, spec_id=spec_id, created_by=payload.get("created_by", "原力"),
            base_spec_id=str(base_spec_id) if base_spec_id else None, base_version=base_version,
        )
    except ValueError as exc:
        raise HTTPException(422, detail={"code": "BASE_VERSION_REQUIRED", "field": "base_version"}) from exc
    except KeyError as exc:
        raise HTTPException(404, f"未知 VisualizationSpec: {base_spec_id}") from exc
    except RuntimeError as exc:
        latest = list_versions(str(base_spec_id))[0]["version"]
        raise HTTPException(409, detail={"code": "STALE_BASE_VERSION", "expected": latest, "received": base_version}) from exc
    except FileExistsError as exc:
        raise HTTPException(409, detail={"code": "SPEC_ALREADY_EXISTS", "spec_id": spec_id}) from exc

    rendered = build_example(artifact_id, str(request.base_url), recommendation_id, parameters)
    record = create_visualization({
        "visualization_id": f"viz-{uuid.uuid4().hex[:10]}", "artifact_id": artifact_id,
        "recommendation_id": recommendation_id, "spec_id": spec_id, "spec_version": spec["version"],
        "function_id": selected["function_id"], "renderer": selected["renderer"],
        "parameters": parameters, "payload": rendered, "status": rendered["renderer"]["status"],
        "representations": _representation_manifest(rendered),
    })
    return {**record, "spec": spec}


@router.get("/api/visualizations")
def api_visualizations(
    artifact_id: str | None = None,
    kind: str | None = None,
    renderer: str | None = None,
    dataset_id: str | None = None,
    include_payload: bool = False,
) -> dict:
    """按资产、数据集、类型或渲染器列出可视化资产。"""

    items = list_visualizations(artifact_id=artifact_id, kind=kind, renderer=renderer, dataset_id=dataset_id)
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
            "family": artifact.get("family"), "takeaway": artifact.get("takeaway"),
            "parameters": item["parameters"], "representations": item.get("representations", {}),
            "content_hash": item["content_hash"],
        }
        if include_payload:
            public["payload"] = payload
        result.append(public)
    return {"items": result, "updated_at": max((item["updated_at"] for item in result), default=None)}


@router.get("/api/visualizations/{visualization_id}")
def api_visualization(visualization_id: str) -> dict:
    """读取一个可视化资产的冻结参数、表现和内容摘要。"""

    try:
        return get_visualization(visualization_id)
    except KeyError as exc:
        raise HTTPException(404, f"未知可视化: {visualization_id}") from exc
