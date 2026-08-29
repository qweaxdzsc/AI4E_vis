# 模块：运行存储与可观测性

## 运行目录

```text
var/
├── db/ai4e_vis.sqlite3
├── objects/datasets/
├── derived/{profiles,conversions,previews,snapshots,animations}/
├── exports/{visualizations,reports}/
├── quarantine/  tmp/
├── logs/  telemetry/  runtime/
└── backups/
```

[`backend/infrastructure/config.py`](../../backend/infrastructure/config.py) 是运行根与数据库位置真源；[`storage/pathResolver.py`](../../backend/infrastructure/storage/pathResolver.py) 负责相对 storage key；[`storage/blobStore.py`](../../backend/infrastructure/storage/blobStore.py) 负责 SHA-256 对象写入。

## 数据库所有权

- 公共连接、WAL、外键和事务：`infrastructure/persistence`。
- 业务表、SQL、索引与映射：所属一级模块 Repository。
- Router、Server 和 `visEngine` 禁止直接执行 SQL；新表必须带模块前缀。
- 测试必须通过环境变量指向临时数据库，禁止写真实 `var/db`。

## 可观测性

- `observability/logging.py`：结构化 JSONL 与轮转。
- `telemetry.py`：失败不影响业务的本地埋点。
- `metrics.py`：轻量技术指标。
- `health.py`：数据库、磁盘和 Renderer 技术健康；数据质量检测仍归 `visDatasets`。

## 迁移与验证

- [`backend/scripts/migrate_runtime_database.py`](../../backend/scripts/migrate_runtime_database.py)：SQLite Backup API 一致性备份。
- [`backend/scripts/prune_runtime_storage.py`](../../backend/scripts/prune_runtime_storage.py)：默认 dry-run 的可重建文件治理。
- [`docs/data-provenance-and-storage.md`](../../docs/data-provenance-and-storage.md)：数据来源和可删除性说明。

迁移必须先备份，再核对 `PRAGMA integrity_check`、表/索引/记录数和对象 SHA-256；不得把用户数据库或上传资产当缓存删除。
