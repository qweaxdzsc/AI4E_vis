# AI4E_Vis · 全局上下文索引

> 读序：[`AGENTS.md`](../AGENTS.md)（硬约束）→ 本文件（问题导航）→ 一个相关模块专题（代码指针）→ 必要源码与测试。
> 产品行为以用户当前指令和 [`docs/PRD/`](../docs/PRD/) 为准；本目录只记录已验证的代码结构、接口归属和测试入口。
> 最后更新：2026-08-29。

## 项目与运行拓扑

AI4E_Vis 是科学数据解析、可视化任务、三维渲染和报告编排平台。

- React/Vite：`frontend/`，默认端口 5275。
- FastAPI：`backend/server/api.py`，默认端口 8091，只装配模块 Router 与健康检查。
- Trame + vtk.js：`backend/modules/visPhysField/trameServer.py`，默认端口 8090。
- O3DV：`frontend/public/3dviewer/`，几何 GLB 派生由 `visGeometry` 调用 `visConvertor`。
- SQLite 与运行文件：`var/`；内置案例：`resources/examples/`；测试/审计夹具：`fixtures/`。

## 问题导航

| 要处理的问题 | 先读 |
| --- | --- |
| 后端分层、跨模块公开门面、Repository、Server、Infrastructure | [`modules/backend-architecture.md`](modules/backend-architecture.md) |
| 前端模块优先、Pages/Hooks/Components、二级物理场模块 | [`modules/frontend-architecture.md`](modules/frontend-architecture.md) |
| 所有 HTTP 路由、Router 所有权与契约测试 | [`api-registry.md`](api-registry.md) |
| 数据上传、解析、画像、推荐、VisualizationSpec、资产保存导出 | [`modules/task-data-io.md`](modules/task-data-io.md) |
| 三维几何、图片预览、格式转换、O3DV | [`modules/geometry-figure-convertor.md`](modules/geometry-figure-convertor.md) |
| 三维物理场二级业务、Trame 会话、VTK 内核与性能边界 | [`modules/physical-field-engine.md`](modules/physical-field-engine.md) |
| 报告中心、报告编排、冻结版本、Quarto/Playwright 导出 | [`modules/reporting.md`](modules/reporting.md) |
| automation、MCP、未实现能力的显式边界 | [`modules/automation-mcp.md`](modules/automation-mcp.md) |
| SQLite、storage key、对象文件、日志、埋点、迁移与备份 | [`modules/storage-observability.md`](modules/storage-observability.md) |

## 十二个一级模块

| 模块 | 业务职责 | 前端 |
| --- | --- | --- |
| `visTaskManage` | 目录、推荐、参数 Schema、VisualizationSpec 版本 | 页面与工作台 |
| `visGeometry` | 几何查看、O3DV 派生表现 | 可复用组件 |
| `visDatasets` | 上传、解析、画像、检测、分类与数据资产 | 列表与详情页 |
| `visPhysField` | 三维物理场显示、提取与概览 | Provider、Viewport、工作区 |
| `visFigure` | 图片/视频静态预览资产 | 当前由任务预览组合 |
| `visIO` | 可视化预览、保存、查询与导出边界 | 可复用 API |
| `visConvertor` | VTK/PLY/OBJ/STL 等到 GLB 的转换 | 无 |
| `automation` | 脚本化用例与保存边界 | 当前无独立模块 |
| `MCP` | 将一级模块公开操作封装为 MCP 工具 | 无 |
| `reportManage` | 报告中心、版本、复制、导出与下载 | 列表/阅读页 |
| `reportDesigner` | ReportDocument、草稿和乐观锁编排 | 编辑页 |
| `visEngine` | 无业务含义的 VTK/数值内核、缓存和性能原语 | 无 |

## 依赖与修改联动

- 跨后端模块只从目标模块 `__init__.py` 导入；跨前端模块只从目标模块 `index.js` 导入。
- `server`/`app` 只组合公开门面；`infrastructure` 不依赖业务模块；`visEngine` 不依赖 FastAPI、Trame Server 或 SQLite。
- 路由变更同步 [`api-registry.md`](api-registry.md)；模块边界或入口变化同步对应专题；运行路径变化同步存储专题和迁移文档。
- 模块先跑 `backend/tests/modules/test_<module>.py`；跨模块再跑契约与架构；最终运行前端架构、Vitest、build 和 Playwright。

## 规则入口

- 根硬约束：[`AGENTS.md`](../AGENTS.md)。
- 后端专项：[`.cursor/rules/ai4e-vis-backend.mdc`](../.cursor/rules/ai4e-vis-backend.mdc)。
- 前端专项：[`.cursor/rules/ai4e-vis-frontend.mdc`](../.cursor/rules/ai4e-vis-frontend.mdc)。
- 计划专项：[`.cursor/rules/plan-business-alignment.mdc`](../.cursor/rules/plan-business-alignment.mdc)。

完整重构过程和验收证据见 [`docs/migration/MODULAR_REFACTOR_PLAN.md`](../docs/migration/MODULAR_REFACTOR_PLAN.md)。
