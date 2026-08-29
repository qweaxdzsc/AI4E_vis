# 架构说明

AI4E_Vis 前后端均按十二个一级业务模块建立限界上下文。后端模块位于
`backend/modules/<moduleName>`，前端模块位于 `frontend/src/modules/<moduleName>`。

一级模块拥有自己的 API、Application、Domain、Repository 或前端 Page、Hook、Component；
跨模块只调用目标模块公开门面。公共无业务技术能力位于前后端各自的 `infrastructure`。

`visPhysField` 是大型一级模块，其二级业务统一放入 `modules/fieldVisualization`、
`modules/dataExtraction`、`modules/dataOverview`，共享一级 Router、Repository、SQLite、
Trame、Provider、Store 和 API。`visEngine` 仅允许纯内核、缓存和性能原语。

详细开发约束以仓库根 `AGENTS.md` 和模块局部 `AGENTS.md` 为准。
