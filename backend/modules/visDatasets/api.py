"""数据集登记、解析、分类、文件读取和上传的 HTTP 适配层。

所有画像与质量检测通过本模块 pipeline，所有持久化通过本模块 Repository。Router
不执行 SQL；上传文件按 SHA-256 放入统一运行目录，数据库登记由 Repository 完成。
"""

from __future__ import annotations

import hashlib
import os
from pathlib import Path

from fastapi import APIRouter, Body, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from modules.reportManage.gradShafranovReport import ROOT as GS_FIXTURE_ROOT

from .pipeline import (
    FAMILY_BY_KIND, FORMAT_BY_EXTENSION, UPLOAD_DIR, _public_artifact, _resolve,
    _seed_artifacts, analyze_artifact,
)
from .repository import (
    find_uploaded_by_sha256, get_artifact, list_artifacts as stored_artifacts,
    update_classification, upsert_artifact,
)


router = APIRouter(tags=["visDatasets"])

MEDIA_TYPES = {
    ".stl": "model/stl", ".ply": "application/octet-stream", ".obj": "model/obj",
    ".vtu": "application/octet-stream", ".vti": "application/octet-stream",
    ".vts": "application/octet-stream", ".vtm": "application/octet-stream",
    ".csv": "text/csv", ".parquet": "application/octet-stream", ".npz": "application/octet-stream",
    ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg", ".md": "text/markdown; charset=utf-8",
    ".markdown": "text/markdown; charset=utf-8", ".html": "text/html; charset=utf-8",
    ".pt": "application/octet-stream", ".glb": "model/gltf-binary",
}


@router.get("/api/artifacts")
def list_artifacts() -> dict:
    """列出数据资产，并将持久化对象转换为稳定公开 DTO。"""

    _seed_artifacts()
    items = [_public_artifact(item) for item in stored_artifacts()]
    return {"items": items, "artifacts": items, "updated_at": max((item["updated_at"] for item in items), default=None)}


@router.get("/api/artifacts/{artifact_id}")
def api_artifact_detail(artifact_id: str) -> dict:
    """读取数据资产详情，首次访问时完成尚未执行的内容分析。"""

    _seed_artifacts()
    try:
        item = get_artifact(artifact_id)
    except KeyError as exc:
        raise HTTPException(404, f"未知 Artifact: {artifact_id}") from exc
    if item["parse_status"] not in {"ready", "error"}:
        analyze_artifact(artifact_id)
        item = get_artifact(artifact_id)
    return _public_artifact(item)


@router.get("/api/artifact/{artifact_id}/parse")
def api_parse(artifact_id: str) -> dict:
    """执行数据资产解析并返回文件内容画像。"""

    return analyze_artifact(artifact_id)["parse"]


@router.post("/api/artifacts/{artifact_id}/analyze")
def api_analyze_artifact(artifact_id: str) -> dict:
    """执行解析、质量检测、分类推断和推荐输入更新。"""

    return analyze_artifact(artifact_id)


@router.patch("/api/artifacts/{artifact_id}/classification")
def api_update_artifact_classification(artifact_id: str, payload: dict = Body(...)) -> dict:
    """保存用户分类修正及原因，并重新分析数据资产。"""

    declared_kind = payload.get("declared_kind")
    reason = str(payload.get("reason") or "用户根据解析结果修正分类")
    if declared_kind not in FAMILY_BY_KIND:
        raise HTTPException(422, detail={"code": "INVALID_DECLARED_KIND", "legal": sorted(FAMILY_BY_KIND)})
    try:
        update_classification(artifact_id, declared_kind, reason)
    except KeyError as exc:
        raise HTTPException(404, f"未知 Artifact: {artifact_id}") from exc
    return analyze_artifact(artifact_id)


@router.get("/api/artifact/{artifact_id}/file/{file_name}")
def api_artifact_file(artifact_id: str, file_name: str) -> FileResponse:
    """在登记文件名校验通过后返回原始字节，防止路径穿越。"""

    metadata, path = _resolve(artifact_id)
    if os.path.basename(path) != file_name and metadata.get("file") != file_name:
        raise HTTPException(404, f"文件名与登记不符: {file_name}")
    if not os.path.exists(path):
        raise HTTPException(404, f"数据文件不存在: {file_name}")
    extension = os.path.splitext(path)[1].lower()
    return FileResponse(path, media_type=MEDIA_TYPES.get(extension, "application/octet-stream"), filename=os.path.basename(path))


@router.get("/api/gs-fixture/{relative_path:path}")
def api_gs_fixture(relative_path: str) -> FileResponse:
    """在路径边界校验后提供内置 Grad–Shafranov 数据集文件。"""

    root = GS_FIXTURE_ROOT.resolve()
    target = (root / relative_path).resolve()
    if root not in target.parents and target != root:
        raise HTTPException(404, "非法 fixture 路径")
    if not target.is_file():
        raise HTTPException(404, f"fixture 文件不存在: {relative_path}")
    return FileResponse(target, media_type=MEDIA_TYPES.get(target.suffix.lower(), "application/octet-stream"), filename=target.name)


async def _persist_upload(file: UploadFile, declared_kind: str = "auto", dataset_id: str | None = None) -> dict:
    """按 SHA-256 去重并持久化一个上传文件，然后执行内容分析。"""

    content = await file.read()
    if not content:
        raise HTTPException(400, "空文件")
    file_name = os.path.basename(file.filename or "upload.bin")
    extension = file_name.rsplit(".", 1)[-1].lower() if "." in file_name else ""
    file_format = FORMAT_BY_EXTENSION.get(extension)
    if file_format is None:
        raise HTTPException(400, f"暂不支持的扩展名 .{extension}；支持 {', '.join(sorted(FORMAT_BY_EXTENSION))}")
    digest = hashlib.sha256(content).hexdigest()
    existing = find_uploaded_by_sha256(digest)
    if existing is not None:
        if existing["parse_status"] != "ready":
            analyze_artifact(existing["artifact_id"])
            existing = get_artifact(existing["artifact_id"])
        return {"deduplicated": True, "artifact": _public_artifact(existing), "parse": existing.get("profile"), "recommendations": existing.get("recommendations")}

    artifact_id = f"U-{digest[:8].upper()}"
    destination_directory = os.path.join(UPLOAD_DIR, digest)
    os.makedirs(destination_directory, exist_ok=True)
    destination = os.path.join(destination_directory, file_name)
    with open(destination, "wb") as handle:
        handle.write(content)
    upsert_artifact({
        "artifact_id": artifact_id, "name": file_name.rsplit(".", 1)[0].replace("_", " "),
        "file_name": file_name, "file_path": destination, "format": file_format,
        "sha256": digest, "size_bytes": len(content), "declared_kind": declared_kind or "auto",
        "dataset_id": dataset_id, "source": "uploaded",
    })
    try:
        analysis = analyze_artifact(artifact_id)
        return {"deduplicated": False, "artifact": _public_artifact(analysis["artifact"]), "parse": analysis["parse"], "recommendations": analysis["recommendations"], "artifact_id": artifact_id}
    except HTTPException as exc:
        stored = get_artifact(artifact_id)
        return {"deduplicated": False, "artifact": _public_artifact(stored), "error": exc.detail, "artifact_id": artifact_id}


@router.post("/api/artifacts", status_code=201)
async def api_upload_artifacts(files: list[UploadFile] = File(...), declared_kind: str = Form("auto"), dataset_id: str | None = Form(None)) -> dict:
    """上传一个或多个数据文件并返回逐文件登记结果。"""

    results = [await _persist_upload(file, declared_kind, dataset_id) for file in files]
    return {"items": results, "count": len(results)}


@router.post("/api/upload")
async def api_upload(file: UploadFile = File(...), declared_kind: str = Form("auto"), dataset_id: str | None = Form(None)) -> dict:
    """兼容旧单文件上传 URL，并返回旧前端需要的 recommend 字段。"""

    result = await _persist_upload(file, declared_kind, dataset_id)
    return {**result, "recommend": result.get("recommendations")}
