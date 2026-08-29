# visPhysField 一级模块文件索引

职责：三维物理场显示、数据提取、数据概览及统一 Trame 会话。PRD：[`visPhysField.md`](../../docs/PRD/visPhysField.md)。二级模块完整索引见 [`visPhysField/index.md`](visPhysField/index.md)。

## 模块设计

`visPhysField`是一个大型一级限界上下文，以物理场会话/显示配置为聚合边界。一级API、Application、Repository和Trame适配统一承载事务、连接和公开协议，三个二级业务只实现领域能力；纯VTK/数值计算可调用`visEngine`公开内核，但云图、时序、Probe和多结果等业务语义必须留在本模块。调用方向为`api → application → modules/<business> → visEngine(可选)/repository`。

## 后端一级基座

| 文件 | 作用 |
| --- | --- |
| [`AGENTS.md`](../../backend/modules/visPhysField/AGENTS.md) | 二级业务共享一级基座的局部硬约束 |
| [`__init__.py`](../../backend/modules/visPhysField/__init__.py) | 物理场公开应用门面 |
| [`api.py`](../../backend/modules/visPhysField/api.py) | 一级物理场 Router |
| [`application.py`](../../backend/modules/visPhysField/application.py) | 二级业务、Engine 与持久化用例编排 |
| [`domain.py`](../../backend/modules/visPhysField/domain.py) | 公共物理场模型、命令和规则 |
| [`repository.py`](../../backend/modules/visPhysField/repository.py) | 模块持久化、SQL 和事务边界 |
| [`trame.py`](../../backend/modules/visPhysField/trame.py) | 一级 Trame 状态与连接适配 |
| [`trameServer.py`](../../backend/modules/visPhysField/trameServer.py) | 九类场景统一 Trame 进程入口 |
| [`modules/__init__.py`](../../backend/modules/visPhysField/modules/__init__.py) | 二级业务包声明，不作为独立门面 |

## 前端一级基座

| 文件 | 作用 |
| --- | --- |
| [`AGENTS.md`](../../frontend/src/modules/visPhysField/AGENTS.md) | 前端二级业务共享 Provider/API 的局部约束 |
| [`index.js`](../../frontend/src/modules/visPhysField/index.js) | 物理场跨模块公开门面 |
| [`module.js`](../../frontend/src/modules/visPhysField/module.js) | 一级工作区路由元数据 |
| [`model.js`](../../frontend/src/modules/visPhysField/model.js) | 一级物理场状态与命令模型 |
| [`api.js`](../../frontend/src/modules/visPhysField/api.js) | 一级 Endpoint、请求和 DTO 转换 |
| [`hooks/usePhysField.js`](../../frontend/src/modules/visPhysField/hooks/usePhysField.js) | 一级 Query/Command/连接状态编排 |
| [`components/PhysFieldProvider.jsx`](../../frontend/src/modules/visPhysField/components/PhysFieldProvider.jsx) | 二级模块共享状态与动作 Provider |
| [`components/PhysFieldViewport.jsx`](../../frontend/src/modules/visPhysField/components/PhysFieldViewport.jsx) | 统一物理场视口 |
| [`components/PhysFieldViewport.module.css`](../../frontend/src/modules/visPhysField/components/PhysFieldViewport.module.css) | 视口局部样式 |
| [`pages/PhysFieldWorkspacePage.jsx`](../../frontend/src/modules/visPhysField/pages/PhysFieldWorkspacePage.jsx) | 组合三个二级业务的工作区页面 |

测试：[`test_vis_phys_field.py`](../../backend/tests/modules/test_vis_phys_field.py)、[`test_miller_animation.py`](../../backend/tests/test_miller_animation.py)、[`test_excel_implemented_features.py`](../../backend/tests/test_excel_implemented_features.py)及桌面/移动Trame E2E。
