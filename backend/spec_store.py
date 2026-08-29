"""Immutable VisualizationSpec persistence without an intermediate shape layer."""

from __future__ import annotations

import hashlib
import json
import os
import sqlite3
from datetime import datetime, timezone
from typing import Any

from catalog_data import canonical_function


HERE = os.path.dirname(os.path.abspath(__file__))
STATE_DIR = os.path.join(HERE, "state")
DEFAULT_DB_PATH = os.path.join(STATE_DIR, "ai4e_vis.sqlite3")


def _db_path() -> str:
    return os.environ.get("QODER_SPEC_DB", DEFAULT_DB_PATH)


def _connect() -> sqlite3.Connection:
    db_path = _db_path()
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def _hash(payload: dict[str, Any]) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS visualization_specs (
  spec_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  artifact_id TEXT NOT NULL,
  function_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  params_json TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  created_by TEXT NOT NULL,
  PRIMARY KEY (spec_id, version)
);
CREATE INDEX IF NOT EXISTS idx_visualization_specs_artifact
  ON visualization_specs(artifact_id, created_at DESC);
"""


def _migrate_previous_schema(conn: sqlite3.Connection) -> None:
    exists = conn.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='visualization_specs'").fetchone()
    if not exists:
        return
    columns = {row["name"] for row in conn.execute("PRAGMA table_info(visualization_specs)").fetchall()}
    obsolete_column = "variant"
    if obsolete_column not in columns:
        return
    conn.executescript(
        """
        CREATE TABLE visualization_specs_current (
          spec_id TEXT NOT NULL,
          version INTEGER NOT NULL,
          artifact_id TEXT NOT NULL,
          function_id TEXT NOT NULL,
          kind TEXT NOT NULL,
          params_json TEXT NOT NULL,
          content_hash TEXT NOT NULL,
          created_at TEXT NOT NULL,
          created_by TEXT NOT NULL,
          PRIMARY KEY (spec_id, version)
        );
        INSERT INTO visualization_specs_current
          (spec_id, version, artifact_id, function_id, kind, params_json, content_hash, created_at, created_by)
        SELECT spec_id, version, artifact_id, function_id, kind, params_json, content_hash, created_at, created_by
        FROM visualization_specs;
        DROP TABLE visualization_specs;
        ALTER TABLE visualization_specs_current RENAME TO visualization_specs;
        """
    )


def initialize() -> None:
    with _connect() as conn:
        _migrate_previous_schema(conn)
        conn.executescript(SCHEMA_SQL)
        count = conn.execute("SELECT COUNT(*) FROM visualization_specs").fetchone()[0]
        if count == 0:
            _insert(
                conn, "vspec-0412", 1,
                {
                    "artifact_id": "A-1026", "function_id": "chart.echarts-tensor@2.1.0",
                    "kind": "tensor", "params": {"channel": "sigma_xx", "slice": 128, "colormap": "viridis", "range": [-12, 486]},
                },
                "system",
            )


def _insert(conn: sqlite3.Connection, spec_id: str, version: int, payload: dict[str, Any], created_by: str) -> dict:
    normalized = {**payload, "function_id": canonical_function(payload["function_id"])}
    now = datetime.now(timezone.utc).isoformat()
    digest = _hash(normalized)
    conn.execute(
        """
        INSERT INTO visualization_specs
          (spec_id, version, artifact_id, function_id, kind, params_json, content_hash, created_at, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            spec_id, version, normalized["artifact_id"], normalized["function_id"], normalized["kind"],
            json.dumps(normalized.get("params", {}), ensure_ascii=False, sort_keys=True), digest, now, created_by,
        ),
    )
    return get_version(spec_id, version, conn=conn)


def _row(row: sqlite3.Row) -> dict:
    return {
        "spec_id": row["spec_id"], "version": row["version"], "artifact_id": row["artifact_id"],
        "function_id": canonical_function(row["function_id"]), "kind": row["kind"],
        "params": json.loads(row["params_json"]), "content_hash": row["content_hash"],
        "created_at": row["created_at"], "created_by": row["created_by"],
    }


def list_specs() -> list[dict]:
    initialize()
    with _connect() as conn:
        rows = conn.execute(
            """
            SELECT current.* FROM visualization_specs current
            JOIN (SELECT spec_id, MAX(version) AS version FROM visualization_specs GROUP BY spec_id) latest
              ON latest.spec_id = current.spec_id AND latest.version = current.version
            ORDER BY current.created_at DESC
            """
        ).fetchall()
        return [_row(row) for row in rows]


def list_versions(spec_id: str) -> list[dict]:
    initialize()
    with _connect() as conn:
        return [_row(row) for row in conn.execute("SELECT * FROM visualization_specs WHERE spec_id = ? ORDER BY version DESC", (spec_id,)).fetchall()]


def get_version(spec_id: str, version: int, *, conn: sqlite3.Connection | None = None) -> dict:
    own = conn is None
    active = conn or _connect()
    try:
        row = active.execute("SELECT * FROM visualization_specs WHERE spec_id = ? AND version = ?", (spec_id, version)).fetchone()
        if row is None:
            raise KeyError((spec_id, version))
        return _row(row)
    finally:
        if own:
            active.close()


def create_spec(spec_id: str, payload: dict[str, Any], created_by: str = "原力") -> dict:
    initialize()
    with _connect() as conn:
        if conn.execute("SELECT 1 FROM visualization_specs WHERE spec_id = ?", (spec_id,)).fetchone():
            raise FileExistsError(spec_id)
        return _insert(conn, spec_id, 1, payload, created_by)


def append_version(spec_id: str, base_version: int, payload: dict[str, Any], created_by: str = "原力") -> dict:
    initialize()
    with _connect() as conn:
        latest = conn.execute("SELECT MAX(version) FROM visualization_specs WHERE spec_id = ?", (spec_id,)).fetchone()[0]
        if latest is None:
            raise KeyError(spec_id)
        if latest != base_version:
            raise RuntimeError(f"stale base version: expected {latest}, got {base_version}")
        return _insert(conn, spec_id, latest + 1, payload, created_by)
