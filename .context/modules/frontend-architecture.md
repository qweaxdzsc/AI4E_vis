# 模块：前端模块优先与微领域页面

## 入口与目录

- [`frontend/src/app/moduleRegistry.js`](../../frontend/src/app/moduleRegistry.js)：只消费一级模块公开元数据。
- [`frontend/src/modules/`](../../frontend/src/modules/)：业务第一层；不存在全局业务 pages/api/store。
- [`frontend/src/infrastructure/`](../../frontend/src/infrastructure/)：HTTP、渲染器、通用 Hook 与无业务组件。

一级模块按实际复杂度使用 `index.js`、`module.js`、`model.js`、`api.js`、`hooks/`、`components/`、`pages/`。`index.js` 是跨模块唯一门面；Page 组合多个业务对象与 Hook，只负责页面业务区和布局。

## 当前页面所有权

- `visDatasets`：数据资产列表与详情。
- `visTaskManage`：推荐、案例、Spec、配置器和可视化工作台路由。
- `reportManage`：报告中心与阅读页。
- `reportDesigner`：报告编辑页。
- `visGeometry`、`visIO`、`visPhysField`：当前主要以公开组件/API 被工作台组合，不一定有主导航。

## 物理场二级模块

[`frontend/src/modules/visPhysField/modules/`](../../frontend/src/modules/visPhysField/modules/) 下的 `fieldVisualization`、`dataExtraction`、`dataOverview` 可拥有业务 Model、Hook、Component 和 CSS，但共享一级 API、Provider、路由与 Trame 连接，不建立二级公开门面。

## 验证入口

- [`frontend/scripts/check-architecture.mjs`](../../frontend/scripts/check-architecture.mjs)：二级禁止项、Engine 前端禁止项和中文文件头。
- [`frontend/src/test/contracts.test.jsx`](../../frontend/src/test/contracts.test.jsx)：页面与模块契约。
- [`frontend/e2e/upload-recommend-draw.spec.js`](../../frontend/e2e/upload-recommend-draw.spec.js)：桌面/移动三服务业务链路。

修改路由、页面归属或公开导出时，同步模块 `module.js`、`index.js`、`app/moduleRegistry.js`、测试和本文件。
