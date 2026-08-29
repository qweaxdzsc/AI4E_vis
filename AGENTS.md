# AI4E_Vis 开发规范

本文件是仓库内前后端开发、重构和测试的唯一权威入口。所有模块必须遵守“一级业务模块高内聚、二级业务共享基座、公共技术能力下沉 Infrastructure”的原则。

## 阅读入口

新任务先读本文件，再读 [`.context/INDEX.md`](.context/INDEX.md)。接口归属查
[`.context/api-registry.md`](.context/api-registry.md)，前后端写法与业务代码指针按索引进入
`.context/modules/`，不要先全库盲搜。`.context` 记录导航和已验证事实，产品行为仍以用户当前
指令与 `docs/PRD/` 为准。

文件专项规范位于 `.cursor/rules/`：后端加载 `ai4e-vis-backend.mdc`，前端加载
`ai4e-vis-frontend.mdc`，制定实施方案时加载 `plan-business-alignment.mdc`。模块边界、公开
接口、路由、运行存储或测试入口发生变化时，必须同步对应 `.context` 索引。

## 一级业务模块

后端固定包含 `visTaskManage`、`visGeometry`、`visDatasets`、`visPhysField`、`visFigure`、`visIO`、`visConvertor`、`automation`、`MCP`、`reportManage`、`reportDesigner`、`visEngine` 十二个一级模块。前端只建立当前具有用户界面的同名模块。

一级模块是未来可独立拆分的边界。跨模块只能通过模块根入口公开的接口协作，禁止导入其他模块的 Repository、SQL、内部 Domain 或私有前端文件。

## 后端约束

- Router 只负责 HTTP 输入输出、依赖注入和错误转换，不直接执行 SQL。
- Application 负责编排完整业务用例和事务边界；Domain 负责业务规则与纯计算。
- 所有持久化操作必须经过所属一级模块的 Repository；SQLite 连接原语位于 `backend/infrastructure/persistence`。
- `visPhysField/modules` 下的二级业务共享一级 Router、Application、Repository、数据库和 Trame 连接，不得建立独立服务入口。
- `visEngine` 只允许 VTK 内核、缓存、内存和性能原语，禁止包含 Router、Server、URL、任务、报告、资产和 SQL。

## 前端约束

- 前端以 `frontend/src/modules/<moduleName>` 为业务第一层；页面、API、Model、Hook 和业务 Components 跟随所属模块。
- `module.js` 定义模块路由和导航；`api.js` 封装 Endpoint、请求和 DTO 转换；`index.js` 是跨模块唯一公开门面。
- 页面通过 Hook 驱动业务状态；业务组件不直接调用 API；共享无业务组件放在 `frontend/src/infrastructure/components`。
- `visPhysField/modules` 下的二级业务允许拥有 Model、Hook、Component 和样式，但不得拥有独立 `module.js`、`api.js`、路由、Store 或 Trame 连接。

## 运行数据

默认运行根目录为仓库根 `var/`，可由 `AI4E_VIS_RUNTIME_DIR` 覆盖。数据库位于 `var/db/ai4e_vis.sqlite3`；上传、派生文件、导出、日志、埋点和临时文件必须进入各自命名空间。数据库只保存相对 `storage_key`，禁止新增机器绝对路径。

## 中文注释

- 每个 Python、JavaScript 和 JSX 文件必须有中文文件头，解释职责、依赖和边界。
- 后端公开类、函数和方法必须有中文 Docstring，说明输入、输出、异常与副作用。
- 前端导出组件、Hook 和函数必须有中文 JSDoc；复杂 Effect、Memo、Callback 和 JSX 区块必须解释存在原因。
- Repository 和复杂 SQL 必须说明表所有权、业务语义、事务和并发策略。

## 验证

后端测试必须使用临时 SQLite 或数据库副本，禁止写真实运行库。目录重构必须保持现有 API、HashRouter 路径、5 个数据家族、19 种语义类型、23 种方法、O3DV、Trame 场景、VisualizationSpec 和报告导出链路。
