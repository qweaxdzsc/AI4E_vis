"""可视化任务管理的 HTTP 适配层。

本 Router 拥有方法 Schema 与 VisualizationSpec 版本接口。它只调用本模块公开用例，
负责把字段校验、未找到和乐观锁冲突转换为稳定 HTTP 响应，不直接执行 SQL。
"""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Body, HTTPException

from . import append_version, create_spec, get_version, list_specs, list_versions
from .catalog import FUNCTIONS, KINDS, canonical_function, function_response
from .parameterRegistry import enrich_function


router = APIRouter(tags=["visTaskManage"])


def _validate_spec_payload(payload: dict) -> dict:
    """校验并规范 VisualizationSpec 请求，不允许类型和方法不兼容。"""

    required = ["artifact_id", "function_id", "kind"]
    missing = [key for key in required if not payload.get(key)]
    if missing:
        raise HTTPException(422, detail={"code": "SPEC_FIELDS_REQUIRED", "fields": missing})
    kind = next((item for item in KINDS if item["id"] == payload["kind"]), None)
    if kind is None:
        raise HTTPException(422, detail={"code": "UNKNOWN_KIND", "field": "kind"})
    normalized_function = canonical_function(payload["function_id"])
    function = next((item for item in FUNCTIONS if item["id"] == normalized_function), None)
    legal = [item["id"] for item in FUNCTIONS if payload["kind"] in item["compatible_kinds"]]
    if function is None or payload["kind"] not in function["compatible_kinds"]:
        raise HTTPException(422, detail={"code": "INCOMPATIBLE_FUNCTION", "field": "function_id", "legal_alternatives": legal})
    clean = {key: payload[key] for key in required}
    clean["function_id"] = normalized_function
    clean["params"] = payload.get("params", {})
    if not isinstance(clean["params"], dict):
        raise HTTPException(422, detail={"code": "INVALID_PARAMS", "field": "params"})
    return clean


@router.get("/api/specs")
def api_specs() -> dict:
    """返回包含参数 Schema 的 23 种可视化方法。"""

    response = function_response()
    response["functions"] = [enrich_function(item) for item in response["functions"]]
    return response


@router.get("/api/visualization-specs")
def api_visualization_specs() -> dict:
    """列出 VisualizationSpec 的当前版本摘要。"""

    return {"items": list_specs()}


@router.post("/api/visualization-specs", status_code=201)
def api_create_visualization_spec(payload: dict = Body(...)) -> dict:
    """创建 VisualizationSpec 首版，重复标识返回冲突。"""

    clean = _validate_spec_payload(payload)
    spec_id = payload.get("spec_id") or f"vspec-{uuid.uuid4().hex[:8]}"
    try:
        return create_spec(spec_id, clean, payload.get("created_by", "原力"))
    except FileExistsError as exc:
        raise HTTPException(409, detail={"code": "SPEC_ALREADY_EXISTS", "spec_id": spec_id}) from exc


@router.get("/api/visualization-specs/{spec_id}/versions")
def api_visualization_spec_versions(spec_id: str) -> dict:
    """列出指定 VisualizationSpec 的不可变版本。"""

    items = list_versions(spec_id)
    if not items:
        raise HTTPException(404, f"未知 VisualizationSpec: {spec_id}")
    return {"items": items}


@router.get("/api/visualization-specs/{spec_id}/versions/{version}")
def api_visualization_spec_version(spec_id: str, version: int) -> dict:
    """读取指定 VisualizationSpec 版本。"""

    try:
        return get_version(spec_id, version)
    except KeyError as exc:
        raise HTTPException(404, f"未知 VisualizationSpec 版本: {spec_id}@{version}") from exc


@router.post("/api/visualization-specs/{spec_id}/versions", status_code=201)
def api_append_visualization_spec(spec_id: str, payload: dict = Body(...)) -> dict:
    """基于显式基线追加版本，过期基线返回可恢复冲突。"""

    clean = _validate_spec_payload(payload)
    base_version = payload.get("base_version")
    if not isinstance(base_version, int):
        raise HTTPException(422, detail={"code": "BASE_VERSION_REQUIRED", "field": "base_version"})
    try:
        return append_version(spec_id, base_version, clean, payload.get("created_by", "原力"))
    except KeyError as exc:
        raise HTTPException(404, f"未知 VisualizationSpec: {spec_id}") from exc
    except RuntimeError as exc:
        latest = list_versions(spec_id)[0]["version"]
        raise HTTPException(409, detail={"code": "STALE_BASE_VERSION", "expected": latest, "received": base_version}) from exc
