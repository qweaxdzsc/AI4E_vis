"""服务、数据库和磁盘健康检查，与业务数据质量检测严格分离。"""

from __future__ import annotations

import shutil

from infrastructure.config import runtime_paths
from infrastructure.persistence.sqlite import connect


def runtime_health() -> dict[str, object]:
    """检查运行目录磁盘空间和SQLite连接，不解析任何业务数据。"""

    paths = runtime_paths().ensure()
    usage = shutil.disk_usage(paths.root)
    with connect(paths.database) as connection:
        connection.execute("SELECT 1").fetchone()
    return {"status": "ok", "database": "ready", "disk_free_bytes": usage.free}
