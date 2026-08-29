# 目录重构迁移记录

本次重构采用兼容迁移：先建立模块门面和架构门禁，再切换旧入口依赖，最后移动源码。
旧公开 URL、HashRouter 路径、SQLite 表和字段保持不变。

前端主目录已从 `react-vite` 切换为 `frontend`；根目录保留 `react-vite -> frontend`
符号链接，供旧脚本和文档过渡使用。

旧数据库 `backend/state/ai4e_vis.sqlite3` 已通过 SQLite Backup API 一致性备份到
`var/db/ai4e_vis.sqlite3`。旧库不删除，迁移脚本默认拒绝覆盖目标。测试必须通过
`QODER_ASSET_DB`、`QODER_SPEC_DB`、`QODER_REPORT_DB` 指向临时数据库。
