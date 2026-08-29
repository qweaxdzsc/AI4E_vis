# visPhysField 二级业务索引

三个二级业务不是独立服务，统一共享 [`../visPhysField.md`](../visPhysField.md) 列出的一级 Router、Application、Repository、SQLite、Provider、API、Store 语义和 Trame 连接。

| 二级模块 | 后端位置 | 前端位置 | 逐文件索引 |
| --- | --- | --- | --- |
| `fieldVisualization` | [`backend/.../fieldVisualization/`](../../../backend/modules/visPhysField/modules/fieldVisualization/) | [`frontend/.../fieldVisualization/`](../../../frontend/src/modules/visPhysField/modules/fieldVisualization/) | [`fieldVisualization.md`](fieldVisualization.md) |
| `dataExtraction` | [`backend/.../dataExtraction/`](../../../backend/modules/visPhysField/modules/dataExtraction/) | [`frontend/.../dataExtraction/`](../../../frontend/src/modules/visPhysField/modules/dataExtraction/) | [`dataExtraction.md`](dataExtraction.md) |
| `dataOverview` | [`backend/.../dataOverview/`](../../../backend/modules/visPhysField/modules/dataOverview/) | [`frontend/.../dataOverview/`](../../../frontend/src/modules/visPhysField/modules/dataOverview/) | [`dataOverview.md`](dataOverview.md) |

禁止二级 `api`、Router、Application 门面、Repository、数据库连接、`module.js`、`index.js`、独立路由/Store/Trame Server。变更同步一级 PRD/变更记录、对应二级索引、模块测试和 Trame E2E。
