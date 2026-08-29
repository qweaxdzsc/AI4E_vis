"""报告实体、草稿、不可变版本和导出任务的迁移期Repository实现。

本文件由旧Store完整迁入模块以先消除根目录散乱实现；草稿与文档校验随后抽取到
``reportDesigner``，公开调用始终经过两个一级模块门面。
"""

from __future__ import annotations

import hashlib
import json
import sqlite3
import uuid
from copy import deepcopy
from datetime import datetime, timezone
from typing import Any


from infrastructure.config import configured_database_path
from infrastructure.persistence.sqlite import connect
BLOCK_TYPES = {
    "markdown", "visualization", "metric", "table", "image", "video",
    "callout", "divider", "toc", "source", "page_break", "diagnostic",
}


def _db_path() -> str:
    return str(configured_database_path("QODER_REPORT_DB", "QODER_ASSET_DB", "QODER_SPEC_DB"))


def _connect() -> sqlite3.Connection:
    return connect(_db_path())


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _hash(value: dict[str, Any]) -> str:
    raw = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def initialize() -> None:
    """初始化报告、不可变版本和导出任务表。"""

    with _connect() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS schema_migrations (
              migration_id TEXT PRIMARY KEY,
              applied_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS reports (
              report_id TEXT PRIMARY KEY,
              title TEXT NOT NULL,
              author TEXT NOT NULL,
              status TEXT NOT NULL,
              origin TEXT NOT NULL,
              editable INTEGER NOT NULL,
              brief_json TEXT NOT NULL,
              draft_json TEXT NOT NULL,
              draft_revision INTEGER NOT NULL,
              current_version INTEGER,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_reports_updated ON reports(updated_at DESC);
            CREATE TABLE IF NOT EXISTS report_versions (
              report_id TEXT NOT NULL,
              version INTEGER NOT NULL,
              document_json TEXT NOT NULL,
              content_hash TEXT NOT NULL,
              created_at TEXT NOT NULL,
              created_by TEXT NOT NULL,
              PRIMARY KEY (report_id, version),
              FOREIGN KEY (report_id) REFERENCES reports(report_id)
            );
            CREATE TABLE IF NOT EXISTS report_exports (
              export_id TEXT PRIMARY KEY,
              report_id TEXT NOT NULL,
              report_version INTEGER NOT NULL,
              format TEXT NOT NULL,
              mode TEXT NOT NULL,
              status TEXT NOT NULL,
              stage TEXT NOT NULL,
              output_path TEXT,
              manifest_json TEXT,
              error_json TEXT,
              log_path TEXT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL,
              FOREIGN KEY (report_id, report_version) REFERENCES report_versions(report_id, version)
            );
            CREATE INDEX IF NOT EXISTS idx_report_exports_report ON report_exports(report_id, created_at DESC);
            """
        )
        conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (migration_id, applied_at) VALUES (?, ?)",
            ("2026-08-24-report-composer", _now()),
        )


def _block(block_type: str, *, title: str = "", body: str = "", span: int = 12, source_ref: dict[str, Any] | None = None) -> dict[str, Any]:
    return {
        "id": f"block-{uuid.uuid4().hex[:10]}",
        "type": block_type,
        "title": title,
        "body": body,
        "source_ref": source_ref,
        "layout": {
            "span": span,
            "align": "stretch",
            "min_height": 120,
            "page_break_before": False,
            "keep_together": True,
            "hidden": False,
        },
        "display": {"caption": "", "alt_text": "", "show_source": True},
    }


def _section(title: str, placeholder: str) -> dict[str, Any]:
    return {
        "id": f"section-{uuid.uuid4().hex[:8]}",
        "title": title,
        "description": "",
        "page_break_before": False,
        "rows": [{
            "id": f"row-{uuid.uuid4().hex[:8]}",
            "gap": 16,
            "align": "start",
            "blocks": [_block("markdown", title="待补充", body=placeholder)],
        }],
    }


def scaffold_document(brief: dict[str, Any]) -> dict[str, Any]:
    """根据报告简报建立可编辑文档骨架，不自动生成业务结论。"""

    template = brief.get("template", "analysis")
    templates = {
        "analysis": ["执行摘要", "数据与方法", "结果证据", "讨论", "结论", "来源"],
        "validation": ["执行摘要", "验证目标与判据", "数据与方法", "结果证据", "偏差与风险", "结论", "来源"],
        "weekly": ["本周结论", "进展与关键指标", "结果证据", "问题与风险", "下周计划", "来源"],
        "blank": ["未命名章节"],
    }
    titles = templates.get(template, templates["analysis"])
    goal = str(brief.get("goal") or "用户尚未填写项目目标")
    audience = str(brief.get("audience") or "项目团队")
    questions = brief.get("key_questions") or []
    question_text = "；".join(str(item) for item in questions) if questions else "尚未填写关键问题"
    sections = []
    for title in titles:
        if title in {"执行摘要", "本周结论"}:
            prompt = f"请面向{audience}总结可由证据支持的结论。当前目标：{goal}。系统不会自动虚构结论。"
        elif title in {"结果证据", "进展与关键指标"}:
            prompt = f"请从左侧素材库拖入已保存的可视化结果。需要回答：{question_text}。"
        elif title == "来源":
            prompt = "来源会根据加入报告的可视化结果自动汇总，也可以补充说明。"
        else:
            prompt = f"请补充“{title}”内容，并确保陈述能够追溯到数据或可视化证据。"
        sections.append(_section(title, prompt))
    return {
        "schema_version": "1.0",
        "metadata": {
            "title": str(brief.get("title") or "未命名报告"),
            "author": str(brief.get("author") or "原力"),
            "audience": audience,
            "goal": goal,
            "key_questions": questions,
        },
        "theme": {
            "page_size": brief.get("page_size", "A4"),
            "orientation": brief.get("orientation", "portrait"),
            "toc": True,
            "number_sections": True,
            "primary_color": "#1677FF",
            "accent_color": "#0E9F9F",
            "body_font": "Noto Sans CJK SC",
        },
        "sections": sections,
    }


def validate_document(document: Any) -> list[dict[str, Any]]:
    """校验报告章节、行、内容块、引用和十二列布局约束。"""

    errors: list[dict[str, Any]] = []
    if not isinstance(document, dict):
        return [{"path": "/", "message": "报告文档必须是对象"}]
    sections = document.get("sections")
    if not isinstance(sections, list) or not sections:
        return [{"path": "/sections", "message": "报告至少需要一个章节"}]
    if len(sections) > 50:
        errors.append({"path": "/sections", "message": "章节数量不能超过 50"})
    block_count = 0
    seen_ids: set[str] = set()
    for section_index, section in enumerate(sections):
        path = f"/sections/{section_index}"
        if not isinstance(section, dict) or not section.get("id") or not isinstance(section.get("rows"), list):
            errors.append({"path": path, "message": "章节缺少 id 或 rows"})
            continue
        for row_index, row in enumerate(section["rows"]):
            row_path = f"{path}/rows/{row_index}"
            if not isinstance(row, dict) or not row.get("id") or not isinstance(row.get("blocks"), list):
                errors.append({"path": row_path, "message": "行缺少 id 或 blocks"})
                continue
            span_total = 0
            for block_index, block in enumerate(row["blocks"]):
                block_count += 1
                block_path = f"{row_path}/blocks/{block_index}"
                if not isinstance(block, dict) or block.get("type") not in BLOCK_TYPES:
                    errors.append({"path": f"{block_path}/type", "message": "不支持的报告块类型"})
                    continue
                block_id = block.get("id")
                if not block_id or block_id in seen_ids:
                    errors.append({"path": f"{block_path}/id", "message": "块 ID 缺失或重复"})
                else:
                    seen_ids.add(block_id)
                if block.get("type") == "visualization":
                    source_ref = block.get("source_ref")
                    required = {"artifact_id", "visualization_id", "spec_id", "spec_version", "content_hash"}
                    if not isinstance(source_ref, dict) or not required.issubset(source_ref) or not all(source_ref.get(key) is not None for key in required):
                        errors.append({"path": f"{block_path}/source_ref", "message": "可视化结果块必须冻结数据资产、结果、Spec 版本和 content_hash"})
                span = (block.get("layout") or {}).get("span", 12)
                if not isinstance(span, int) or not 1 <= span <= 12:
                    errors.append({"path": f"{block_path}/layout/span", "message": "span 必须是 1 到 12 的整数"})
                else:
                    span_total += span
            if span_total > 12:
                errors.append({"path": f"{row_path}/blocks", "message": "同一行的列宽总和不能超过 12"})
    if block_count > 1000:
        errors.append({"path": "/sections", "message": "报告块数量不能超过 1000"})
    return errors


def create_report(brief: dict[str, Any], *, origin: str = "user", editable: bool = True) -> dict[str, Any]:
    """创建报告实体及首个可编辑草稿。"""

    initialize()
    report_id = str(brief.get("report_id") or f"rep-{uuid.uuid4().hex[:12]}")
    document = scaffold_document(brief)
    errors = validate_document(document)
    if errors:
        raise ValueError(errors)
    now = _now()
    with _connect() as conn:
        conn.execute(
            """
            INSERT INTO reports (
              report_id, title, author, status, origin, editable, brief_json,
              draft_json, draft_revision, current_version, created_at, updated_at
            ) VALUES (?, ?, ?, 'draft', ?, ?, ?, ?, 1, NULL, ?, ?)
            """,
            (
                report_id, document["metadata"]["title"], document["metadata"]["author"],
                origin, 1 if editable else 0, json.dumps(brief, ensure_ascii=False),
                json.dumps(document, ensure_ascii=False), now, now,
            ),
        )
    return get_draft(report_id)


def _report_row(row: sqlite3.Row) -> dict[str, Any]:
    item = dict(row)
    item["brief"] = json.loads(item.pop("brief_json"))
    item["document"] = json.loads(item.pop("draft_json"))
    item["editable"] = bool(item["editable"])
    item["id"] = item["report_id"]
    item["generated_at"] = item["updated_at"][:16].replace("T", " ")
    item["formats"] = []
    item["status_note"] = "可编辑草稿" if item["status"] == "draft" else f"已冻结 v{item.get('current_version') or 1}"
    return item


def list_reports() -> list[dict[str, Any]]:
    """按更新时间倒序列出报告中心可见报告。"""

    initialize()
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM reports WHERE origin != 'reader-snapshot' ORDER BY updated_at DESC, report_id"
        ).fetchall()
    return [_report_row(row) for row in rows]


def get_draft(report_id: str) -> dict[str, Any]:
    """读取报告当前草稿与修订号。"""

    initialize()
    with _connect() as conn:
        row = conn.execute("SELECT * FROM reports WHERE report_id=?", (report_id,)).fetchone()
    if row is None:
        raise KeyError(report_id)
    return _report_row(row)


def replace_draft(report_id: str, base_revision: int, document: dict[str, Any]) -> dict[str, Any]:
    """通过乐观锁替换报告草稿，修订冲突时拒绝覆盖。"""

    errors = validate_document(document)
    if errors:
        raise ValueError(errors)
    initialize()
    now = _now()
    with _connect() as conn:
        row = conn.execute("SELECT draft_revision, editable FROM reports WHERE report_id=?", (report_id,)).fetchone()
        if row is None:
            raise KeyError(report_id)
        if not row["editable"]:
            raise PermissionError(report_id)
        if int(row["draft_revision"]) != int(base_revision):
            raise RuntimeError(int(row["draft_revision"]))
        next_revision = int(base_revision) + 1
        metadata = document.get("metadata", {})
        conn.execute(
            """
            UPDATE reports SET title=?, author=?, draft_json=?, draft_revision=?,
              status='draft', updated_at=? WHERE report_id=?
            """,
            (
                str(metadata.get("title") or "未命名报告"), str(metadata.get("author") or "原力"),
                json.dumps(document, ensure_ascii=False), next_revision, now, report_id,
            ),
        )
    return get_draft(report_id)


def freeze_report(report_id: str, created_by: str = "原力") -> dict[str, Any]:
    """把当前草稿冻结为新的不可变报告版本。"""

    initialize()
    with _connect() as conn:
        row = conn.execute("SELECT draft_json, current_version FROM reports WHERE report_id=?", (report_id,)).fetchone()
        if row is None:
            raise KeyError(report_id)
        document = json.loads(row["draft_json"])
        errors = validate_document(document)
        if errors:
            raise ValueError(errors)
        version = int(row["current_version"] or 0) + 1
        now = _now()
        digest = _hash(document)
        conn.execute(
            "INSERT INTO report_versions VALUES (?, ?, ?, ?, ?, ?)",
            (report_id, version, json.dumps(document, ensure_ascii=False), digest, now, created_by),
        )
        conn.execute(
            "UPDATE reports SET current_version=?, status='succeeded', updated_at=? WHERE report_id=?",
            (version, now, report_id),
        )
    return get_report_version(report_id, version)


def freeze_reader_snapshot(source_report_id: str, document: dict[str, Any], created_by: str = "原力") -> dict[str, Any]:
    """冻结内置阅读报告快照，但不把内部快照暴露为草稿。"""

    initialize()
    internal_id = f"reader-{hashlib.sha256(source_report_id.encode('utf-8')).hexdigest()[:16]}"
    metadata = document.get("metadata") or {}
    now = _now()
    digest = _hash(document)
    with _connect() as conn:
        conn.execute(
            """
            INSERT OR IGNORE INTO reports (
              report_id, title, author, status, origin, editable, brief_json,
              draft_json, draft_revision, current_version, created_at, updated_at
            ) VALUES (?, ?, ?, 'succeeded', 'reader-snapshot', 0, '{}', ?, 1, NULL, ?, ?)
            """,
            (
                internal_id, str(metadata.get("title") or source_report_id),
                str(metadata.get("author") or created_by), json.dumps(document, ensure_ascii=False), now, now,
            ),
        )
        row = conn.execute(
            "SELECT COALESCE(MAX(version), 0) FROM report_versions WHERE report_id=?", (internal_id,)
        ).fetchone()
        version = int(row[0]) + 1
        conn.execute(
            "INSERT INTO report_versions VALUES (?, ?, ?, ?, ?, ?)",
            (internal_id, version, json.dumps(document, ensure_ascii=False), digest, now, created_by),
        )
        conn.execute(
            "UPDATE reports SET title=?, author=?, draft_json=?, current_version=?, updated_at=? WHERE report_id=?",
            (
                str(metadata.get("title") or source_report_id), str(metadata.get("author") or created_by),
                json.dumps(document, ensure_ascii=False), version, now, internal_id,
            ),
        )
    return get_report_version(internal_id, version)


def get_report_version(report_id: str, version: int | None = None) -> dict[str, Any]:
    """读取指定或当前不可变报告版本。"""

    initialize()
    with _connect() as conn:
        if version is None:
            version = conn.execute("SELECT current_version FROM reports WHERE report_id=?", (report_id,)).fetchone()
            if version is None or version[0] is None:
                raise KeyError((report_id, version))
            version = int(version[0])
        row = conn.execute(
            "SELECT * FROM report_versions WHERE report_id=? AND version=?", (report_id, version)
        ).fetchone()
    if row is None:
        raise KeyError((report_id, version))
    item = dict(row)
    item["document"] = json.loads(item.pop("document_json"))
    return item


def duplicate_report(report_id: str, created_by: str = "原力") -> dict[str, Any]:
    """复制报告并重新生成章节、行和内容块标识。"""

    source = get_draft(report_id)
    brief = deepcopy(source["brief"])
    brief.update({"title": f"{source['title']} 副本", "author": created_by})
    created = create_report(brief)
    document = deepcopy(source["document"])
    document["metadata"]["title"] = brief["title"]
    document["metadata"]["author"] = created_by
    # IDs must be unique inside the duplicated report to keep DnD and anchors stable.
    for section in document["sections"]:
        section["id"] = f"section-{uuid.uuid4().hex[:8]}"
        for row in section["rows"]:
            row["id"] = f"row-{uuid.uuid4().hex[:8]}"
            for block in row["blocks"]:
                block["id"] = f"block-{uuid.uuid4().hex[:10]}"
    return replace_draft(created["report_id"], created["draft_revision"], document)


def create_export(report_id: str, report_version: int, export_format: str, mode: str) -> dict[str, Any]:
    """为冻结版本创建排队中的导出任务。"""

    initialize()
    export_id = f"export-{uuid.uuid4().hex[:12]}"
    now = _now()
    with _connect() as conn:
        conn.execute(
            """
            INSERT INTO report_exports (
              export_id, report_id, report_version, format, mode, status, stage,
              output_path, manifest_json, error_json, log_path, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, 'queued', 'queued', NULL, NULL, NULL, NULL, ?, ?)
            """,
            (export_id, report_id, report_version, export_format, mode, now, now),
        )
    return get_export(export_id)


def update_export(export_id: str, **changes: Any) -> dict[str, Any]:
    """仅更新允许的导出状态、产物、清单和错误字段。"""

    allowed = {"status", "stage", "output_path", "manifest", "error", "log_path"}
    values = {key: value for key, value in changes.items() if key in allowed}
    if not values:
        return get_export(export_id)
    columns = []
    params = []
    for key, value in values.items():
        column = f"{key}_json" if key in {"manifest", "error"} else key
        columns.append(f"{column}=?")
        params.append(json.dumps(value, ensure_ascii=False) if key in {"manifest", "error"} else value)
    columns.append("updated_at=?")
    params.extend([_now(), export_id])
    with _connect() as conn:
        cursor = conn.execute(f"UPDATE report_exports SET {', '.join(columns)} WHERE export_id=?", params)
        if cursor.rowcount == 0:
            raise KeyError(export_id)
    return get_export(export_id)


def get_export(export_id: str) -> dict[str, Any]:
    """读取并解码一个报告导出任务。"""

    initialize()
    with _connect() as conn:
        row = conn.execute("SELECT * FROM report_exports WHERE export_id=?", (export_id,)).fetchone()
    if row is None:
        raise KeyError(export_id)
    item = dict(row)
    item["manifest"] = json.loads(item.pop("manifest_json") or "null")
    item["error"] = json.loads(item.pop("error_json") or "null")
    return item
