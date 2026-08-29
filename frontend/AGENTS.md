# AI4E_Vis 前端开发规范

本文件补充仓库根 `AGENTS.md`，适用于 `frontend/**`。发生冲突时以根规范和用户当前要求为准。
开始修改前同时读取 [前端 rule](../.cursor/rules/ai4e-vis-frontend.mdc)、
[`../.context/index.md`](../.context/index.md) 与
[`../.context/modules/frontend-architecture.md`](../.context/modules/frontend-architecture.md)；沿页面、Hook、API、后端 Router 和测试完整阅读上下游。任何修改都同步模块索引、相关 PRD/变更记录和测试用例。

## 模块优先

- 业务代码必须位于 `src/modules/<moduleName>/`，不得重新建立全局业务 `pages`、`api`、`store` 或 `data`。
- 一级模块可以按实际规模选择 `model.js`、`api.js`、`hooks/`、`components/` 和 `pages/`，禁止为了目录对称创建空文件。
- `module.js` 只声明路由、导航和权限元数据；`index.js` 是其他模块唯一允许导入的公开门面。
- 跨模块不得导入目标模块的内部 Page、Component、Hook、Model 或 API 文件。
- `dataAssets`拥有数据资产页面、上传和资产API；`visDatasets`拥有解析、画像和体检能力，两者必须分别通过`index.js`协作。

## 页面与业务对象

- Page 只组织页面布局、路由参数和多个业务对象，不直接请求后端。
- Hook 编排 Query、Command、状态和副作用；业务 Component 通过 Props 与事件协作，不直接调用 API。
- 模块内复用组件放本模块 `components/`；无业务含义的布局、反馈、表单、HTTP 和渲染适配器放 `src/infrastructure/`。
- App 只能从模块 `index.js` 加载业务页面，不能访问模块内部路径。

## 大型模块

- `visPhysField/modules/<secondLevelModule>/` 只允许业务 Model、Hook、Component、CSS 和测试。
- 二级模块禁止建立 `api.js`、`module.js`、`index.js`、独立路由、全局 Store、HTTP 基址或 Trame 连接。
- 所有二级业务共享一级 `api.js`、Provider、Store 语义和 Trame 会话。

## 注释与验证

- 每个 JS/JSX 文件必须以中文 JSDoc 文件头开始；每个导出 Component、Hook 和函数必须有中文 JSDoc。
- 复杂 Effect、Memo、Callback 和 JSX 分区必须解释原因、依赖和副作用，禁止只复述代码。
- 每次模块迁移后运行 `npm run check:architecture`、`npm test -- --run` 和 `npm run build`。
- 页面路由、O3DV、Trame、ECharts、Perspective 和报告编排行为必须保持兼容。
- 发现或修复错误时同步根 `error.log`；修改后先跑受影响模块用例，再跑架构检查，不能只跑构建。
