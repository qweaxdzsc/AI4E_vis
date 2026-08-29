"""Persistent Artifact and rendered-visualization state for AI4E_Vis.

The store deliberately contains no parsing or renderer logic.  It persists the
result of those layers so API restarts never lose uploads, classifications,
recommendations, selected specs, or the last-known-good representation.
"""

from __future__ import annotations

import hashlib
import json
import os
import sqlite3
from datetime import datetime, timezone
from typing import Any


HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_DB_PATH = os.path.join(HERE, "state", "ai4e_vis.sqlite3")


def _db_path() -> str:
    return os.environ.get("QODER_ASSET_DB", os.environ.get("QODER_SPEC_DB", DEFAULT_DB_PATH))


def _connect() -> sqlite3.Connection:
    path = _db_path()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def initialize() -> None:
    with _connect() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS schema_migrations (
              migration_id TEXT PRIMARY KEY,
              applied_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS artifacts (
              artifact_id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              file_name TEXT NOT NULL,
              file_path TEXT NOT NULL,
              format TEXT NOT NULL,
              sha256 TEXT NOT NULL,
              size_bytes INTEGER NOT NULL,
              declared_kind TEXT NOT NULL,
              detected_kind TEXT,
              family TEXT,
              dataset_id TEXT,
              source TEXT NOT NULL,
              parse_status TEXT NOT NULL DEFAULT 'queued',
              validation_status TEXT NOT NULL DEFAULT 'pending',
              profile_json TEXT,
              recommendations_json TEXT,
              last_snapshot TEXT,
              version INTEGER NOT NULL DEFAULT 1,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_artifacts_sha256
              ON artifacts(sha256);
            CREATE INDEX IF NOT EXISTS idx_artifacts_updated
              ON artifacts(updated_at DESC);

            CREATE TABLE IF NOT EXISTS artifact_classification_history (
              artifact_id TEXT NOT NULL,
              version INTEGER NOT NULL,
              declared_kind TEXT NOT NULL,
              detected_kind TEXT,
              reason TEXT NOT NULL,
              created_at TEXT NOT NULL,
              PRIMARY KEY (artifact_id, version),
              FOREIGN KEY (artifact_id) REFERENCES artifacts(artifact_id)
            );

            CREATE TABLE IF NOT EXISTS artifact_visualizations (
              visualization_id TEXT PRIMARY KEY,
              artifact_id TEXT NOT NULL,
              recommendation_id TEXT NOT NULL,
              spec_id TEXT NOT NULL,
              spec_version INTEGER NOT NULL,
              function_id TEXT NOT NULL,
              renderer TEXT NOT NULL,
              parameters_json TEXT NOT NULL,
              payload_json TEXT NOT NULL,
              status TEXT NOT NULL,
              created_at TEXT NOT NULL,
              FOREIGN KEY (artifact_id) REFERENCES artifacts(artifact_id)
            );
            CREATE INDEX IF NOT EXISTS idx_artifact_visualizations_artifact
              ON artifact_visualizations(artifact_id, created_at DESC);
            """
        )
        columns = {row[1] for row in conn.execute("PRAGMA table_info(artifact_visualizations)").fetchall()}
        if "representations_json" not in columns:
            conn.execute("ALTER TABLE artifact_visualizations ADD COLUMN representations_json TEXT")
        if "updated_at" not in columns:
            conn.execute("ALTER TABLE artifact_visualizations ADD COLUMN updated_at TEXT")
            conn.execute("UPDATE artifact_visualizations SET updated_at=created_at WHERE updated_at IS NULL")
        conn.execute(
            "INSERT OR IGNORE INTO schema_migrations (migration_id, applied_at) VALUES (?, ?)",
            ("2026-08-24-visualization-representations", _now()),
        )


def _decode(row: sqlite3.Row) -> dict[str, Any]:
    item = dict(row)
    for key in ("profile_json", "recommendations_json"):
        value = item.pop(key, None)
        item[key.removesuffix("_json")] = json.loads(value) if value else None
    return item


def upsert_artifact(item: dict[str, Any]) -> dict[str, Any]:
    initialize()
    now = item.get("updated_at") or _now()
    created = item.get("created_at") or now
    with _connect() as conn:
        conn.execute(
            """
            INSERT INTO artifacts (
              artifact_id, name, file_name, file_path, format, sha256,
              size_bytes, declared_kind, detected_kind, family, dataset_id,
              source, parse_status, validation_status, profile_json,
              recommendations_json, last_snapshot, version, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(artifact_id) DO UPDATE SET
              name=excluded.name,
              file_name=excluded.file_name,
              file_path=excluded.file_path,
              format=excluded.format,
              sha256=excluded.sha256,
              size_bytes=excluded.size_bytes,
              declared_kind=excluded.declared_kind,
              detected_kind=COALESCE(excluded.detected_kind, artifacts.detected_kind),
              family=COALESCE(excluded.family, artifacts.family),
              dataset_id=COALESCE(excluded.dataset_id, artifacts.dataset_id),
              source=excluded.source,
              updated_at=excluded.updated_at
            """,
            (
                item["artifact_id"], item["name"], item["file_name"], item["file_path"],
                item["format"], item["sha256"], int(item["size_bytes"]), item["declared_kind"],
                item.get("detected_kind"), item.get("family"), item.get("dataset_id"),
                item.get("source", "uploaded"), item.get("parse_status", "queued"),
                item.get("validation_status", "pending"),
                json.dumps(item.get("profile"), ensure_ascii=False) if item.get("profile") is not None else None,
                json.dumps(item.get("recommendations"), ensure_ascii=False) if item.get("recommendations") is not None else None,
                item.get("last_snapshot"), int(item.get("version", 1)), created, now,
            ),
        )
    return get_artifact(item["artifact_id"])


def get_artifact(artifact_id: str) -> dict[str, Any]:
    initialize()
    with _connect() as conn:
        row = conn.execute("SELECT * FROM artifacts WHERE artifact_id = ?", (artifact_id,)).fetchone()
        if row is None:
            raise KeyError(artifact_id)
        return _decode(row)


def list_artifacts() -> list[dict[str, Any]]:
    initialize()
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM artifacts ORDER BY CASE source WHEN 'uploaded' THEN 0 WHEN 'gs-fixture' THEN 1 ELSE 2 END, updated_at DESC, artifact_id"
        ).fetchall()
        return [_decode(row) for row in rows]


def find_uploaded_by_sha256(digest: str) -> dict[str, Any] | None:
    initialize()
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM artifacts WHERE sha256 = ? AND source = 'uploaded' ORDER BY created_at LIMIT 1",
            (digest,),
        ).fetchone()
        return _decode(row) if row else None


def save_analysis(
    artifact_id: str,
    profile: dict[str, Any],
    recommendations: dict[str, Any],
    *,
    validation_status: str,
    family: str,
    last_snapshot: str | None = None,
) -> dict[str, Any]:
    initialize()
    with _connect() as conn:
        conn.execute(
            """
            UPDATE artifacts SET detected_kind=?, family=?, parse_status='ready',
              validation_status=?, profile_json=?, recommendations_json=?,
              last_snapshot=COALESCE(?, last_snapshot), updated_at=?
            WHERE artifact_id=?
            """,
            (
                profile.get("inferred_kind"), family, validation_status,
                json.dumps(profile, ensure_ascii=False),
                json.dumps(recommendations, ensure_ascii=False),
                last_snapshot, _now(), artifact_id,
            ),
        )
    return get_artifact(artifact_id)


def save_analysis_error(artifact_id: str, error: dict[str, Any]) -> dict[str, Any]:
    initialize()
    profile = {"failed": True, "error": error}
    with _connect() as conn:
        conn.execute(
            "UPDATE artifacts SET parse_status='error', validation_status='error', profile_json=?, updated_at=? WHERE artifact_id=?",
            (json.dumps(profile, ensure_ascii=False), _now(), artifact_id),
        )
    return get_artifact(artifact_id)


def update_classification(artifact_id: str, declared_kind: str, reason: str) -> dict[str, Any]:
    initialize()
    with _connect() as conn:
        row = conn.execute("SELECT version, detected_kind FROM artifacts WHERE artifact_id=?", (artifact_id,)).fetchone()
        if row is None:
            raise KeyError(artifact_id)
        version = int(row["version"]) + 1
        now = _now()
        conn.execute(
            "UPDATE artifacts SET declared_kind=?, version=?, updated_at=? WHERE artifact_id=?",
            (declared_kind, version, now, artifact_id),
        )
        conn.execute(
            "INSERT INTO artifact_classification_history VALUES (?, ?, ?, ?, ?, ?)",
            (artifact_id, version, declared_kind, row["detected_kind"], reason, now),
        )
    return get_artifact(artifact_id)


def create_visualization(item: dict[str, Any]) -> dict[str, Any]:
    initialize()
    now = _now()
    with _connect() as conn:
        conn.execute(
            """
            INSERT INTO artifact_visualizations (
              visualization_id, artifact_id, recommendation_id, spec_id,
              spec_version, function_id, renderer, parameters_json,
              payload_json, status, created_at, representations_json, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item["visualization_id"], item["artifact_id"], item["recommendation_id"],
                item["spec_id"], int(item["spec_version"]), item["function_id"],
                item["renderer"], json.dumps(item.get("parameters", {}), ensure_ascii=False),
                json.dumps(item["payload"], ensure_ascii=False), item.get("status", "live"), now,
                json.dumps(item.get("representations", {}), ensure_ascii=False), now,
            ),
        )
    return get_visualization(item["visualization_id"])


def get_visualization(visualization_id: str) -> dict[str, Any]:
    initialize()
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM artifact_visualizations WHERE visualization_id=?", (visualization_id,)
        ).fetchone()
        if row is None:
            raise KeyError(visualization_id)
        item = dict(row)
        item["parameters"] = json.loads(item.pop("parameters_json"))
        item["payload"] = json.loads(item.pop("payload_json"))
        item["representations"] = json.loads(item.pop("representations_json") or "{}")
        frozen = {
            "artifact_id": item["artifact_id"], "spec_id": item["spec_id"],
            "spec_version": item["spec_version"], "parameters": item["parameters"],
            "payload": item["payload"], "representations": item["representations"],
        }
        item["content_hash"] = hashlib.sha256(
            json.dumps(frozen, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
        ).hexdigest()
        return item


def list_visualizations(
    *,
    artifact_id: str | None = None,
    kind: str | None = None,
    renderer: str | None = None,
    dataset_id: str | None = None,
) -> list[dict[str, Any]]:
    """List frozen visualizations for report composition and provenance UI."""

    initialize()
    clauses: list[str] = []
    params: list[Any] = []
    if artifact_id:
        clauses.append("v.artifact_id=?")
        params.append(artifact_id)
    if renderer:
        clauses.append("v.renderer=?")
        params.append(renderer)
    if dataset_id:
        clauses.append("a.dataset_id=?")
        params.append(dataset_id)
    query = """
        SELECT v.visualization_id
        FROM artifact_visualizations v
        JOIN artifacts a ON a.artifact_id=v.artifact_id
    """
    if clauses:
        query += " WHERE " + " AND ".join(clauses)
    query += " ORDER BY v.created_at DESC, v.visualization_id"
    with _connect() as conn:
        rows = conn.execute(query, params).fetchall()
    items = [get_visualization(row["visualization_id"]) for row in rows]
    if kind:
        items = [item for item in items if item.get("payload", {}).get("artifact", {}).get("kind") == kind]
    return items


def update_visualization_representations(visualization_id: str, representations: dict[str, Any]) -> dict[str, Any]:
    initialize()
    with _connect() as conn:
        cursor = conn.execute(
            "UPDATE artifact_visualizations SET representations_json=?, updated_at=? WHERE visualization_id=?",
            (json.dumps(representations, ensure_ascii=False), _now(), visualization_id),
        )
        if cursor.rowcount == 0:
            raise KeyError(visualization_id)
    return get_visualization(visualization_id)


def latest_visualization(artifact_id: str) -> dict[str, Any] | None:
    initialize()
    with _connect() as conn:
        row = conn.execute(
            "SELECT visualization_id FROM artifact_visualizations WHERE artifact_id=? ORDER BY created_at DESC LIMIT 1",
            (artifact_id,),
        ).fetchone()
    return get_visualization(row["visualization_id"]) if row else None
