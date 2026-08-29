# AI4E_Vis · 全局上下文索引

> 固定读序：[`AGENTS.md`](../AGENTS.md) → 本文件 → 目标模块索引 → 相关 PRD → 源码与测试。产品行为以用户当前要求和 [`docs/PRD/`](../docs/PRD/) 为准。最后核对：2026-08-29。

## 运行与公共基座

| 范围 | 文件位置与索引 |
| --- | --- |
| FastAPI、模块注册、后端 Infrastructure | [`backend/server/`](../backend/server/)、[`backend/infrastructure/`](../backend/infrastructure/)；逐文件见 [`backend-architecture.md`](modules/backend-architecture.md) |
| React App、前端 Infrastructure | [`frontend/src/app/`](../frontend/src/app/)、[`frontend/src/infrastructure/`](../frontend/src/infrastructure/)；逐文件见 [`frontend-architecture.md`](modules/frontend-architecture.md) |
| HTTP Router | [`backend/server/api.py`](../backend/server/api.py) 与各模块 `api.py`；路径见 [`api-registry.md`](api-registry.md) |
| PRD | [`docs/PRD/README.md`](../docs/PRD/README.md) 与 [`docs/PRD/CHANGELOG.md`](../docs/PRD/CHANGELOG.md) |
| Excel逐功能测试 | [`EXCEL_FEATURE_TEST_MATRIX.md`](../docs/testing/EXCEL_FEATURE_TEST_MATRIX.md)；后端专项与桌面/移动E2E逐项证据见该矩阵 |
| 数据、日志与埋点 | 运行目录 `var/`；规则见 [`storage-observability.md`](modules/storage-observability.md) |

## 十三级一级模块文件入口

| 模块 | 后端位置 | 前端位置 | PRD | 逐文件索引/二级索引 |
| --- | --- | --- | --- | --- |
| `dataAssets` | [`backend/modules/dataAssets/`](../backend/modules/dataAssets/) | [`frontend/src/modules/dataAssets/`](../frontend/src/modules/dataAssets/) | [`dataAssets.md`](../docs/PRD/dataAssets.md) | [`模块索引`](modules/dataAssets.md) |
| `visTaskManage` | [`backend/modules/visTaskManage/`](../backend/modules/visTaskManage/) | [`frontend/src/modules/visTaskManage/`](../frontend/src/modules/visTaskManage/) | [`visTaskManage.md`](../docs/PRD/visTaskManage.md) | [`模块索引`](modules/visTaskManage.md) |
| `visGeometry` | [`backend/modules/visGeometry/`](../backend/modules/visGeometry/) | [`frontend/src/modules/visGeometry/`](../frontend/src/modules/visGeometry/) | [`visGeometry.md`](../docs/PRD/visGeometry.md) | [`模块索引`](modules/visGeometry.md) |
| `visDatasets` | [`backend/modules/visDatasets/`](../backend/modules/visDatasets/) | [`frontend/src/modules/visDatasets/`](../frontend/src/modules/visDatasets/) | [`visDatasets.md`](../docs/PRD/visDatasets.md) | [`模块索引`](modules/visDatasets.md) |
| `visPhysField` | [`backend/modules/visPhysField/`](../backend/modules/visPhysField/) | [`frontend/src/modules/visPhysField/`](../frontend/src/modules/visPhysField/) | [`visPhysField.md`](../docs/PRD/visPhysField.md) | [`模块索引`](modules/visPhysField.md) → [`二级索引`](modules/visPhysField/index.md) |
| `visFigure` | [`backend/modules/visFigure/`](../backend/modules/visFigure/) | 当前无独立前端模块 | [`visFigure.md`](../docs/PRD/visFigure.md) | [`模块索引`](modules/visFigure.md) |
| `visIO` | [`backend/modules/visIO/`](../backend/modules/visIO/) | [`frontend/src/modules/visIO/`](../frontend/src/modules/visIO/) | [`visIO.md`](../docs/PRD/visIO.md) | [`模块索引`](modules/visIO.md) |
| `visConvertor` | [`backend/modules/visConvertor/`](../backend/modules/visConvertor/) | 当前无独立前端模块 | [`visConvertor.md`](../docs/PRD/visConvertor.md) | [`模块索引`](modules/visConvertor.md) |
| `automation` | [`backend/modules/automation/`](../backend/modules/automation/) | 当前无独立前端模块 | [`automation.md`](../docs/PRD/automation.md) | [`模块索引`](modules/automation.md) |
| `MCP` | [`backend/modules/MCP/`](../backend/modules/MCP/) | 当前无独立前端模块 | [`MCP.md`](../docs/PRD/MCP.md) | [`模块索引`](modules/MCP.md) |
| `reportManage` | [`backend/modules/reportManage/`](../backend/modules/reportManage/) | [`frontend/src/modules/reportManage/`](../frontend/src/modules/reportManage/) | [`reportManage.md`](../docs/PRD/reportManage.md) | [`模块索引`](modules/reportManage.md) |
| `reportDesigner` | [`backend/modules/reportDesigner/`](../backend/modules/reportDesigner/) | [`frontend/src/modules/reportDesigner/`](../frontend/src/modules/reportDesigner/) | [`reportDesigner.md`](../docs/PRD/reportDesigner.md) | [`模块索引`](modules/reportDesigner.md) |
| `visEngine` | [`backend/modules/visEngine/`](../backend/modules/visEngine/) | 当前无前端模块 | [`visEngine.md`](../docs/PRD/visEngine.md) | [`模块索引`](modules/visEngine.md) |

## 跨模块专题

- 任务、数据和可视化资产链路：[`task-data-io.md`](modules/task-data-io.md)
- 几何、图片和转换链路：[`geometry-figure-convertor.md`](modules/geometry-figure-convertor.md)
- 物理场与内核边界：[`physical-field-engine.md`](modules/physical-field-engine.md)
- 报告链路：[`reporting.md`](modules/reporting.md)
- automation/MCP：[`automation-mcp.md`](modules/automation-mcp.md)
- SQLite、文件与可观测性：[`storage-observability.md`](modules/storage-observability.md)

## 修改联动与测试

每次修改必须同步目标模块索引、相关 PRD/变更记录和测试；错误写入 [`error.log`](../error.log)。新增、删除或移动模块文件时，架构测试会检查其是否出现在对应模块索引。后端先跑 `backend/tests/modules/test_<module>.py`，再跑契约/架构；前端跑架构检查、Vitest、build，跨页面链路补 Playwright。

规则入口：[后端](../.cursor/rules/ai4e-vis-backend.mdc) · [前端](../.cursor/rules/ai4e-vis-frontend.mdc) · [计划](../.cursor/rules/plan-business-alignment.mdc)。重构证据见 [`MODULAR_REFACTOR_PLAN.md`](../docs/migration/MODULAR_REFACTOR_PLAN.md)。
