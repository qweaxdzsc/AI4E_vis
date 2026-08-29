# visPhysField 前端开发规范

本模块统一拥有路由、API、Store语义、Provider和Trame连接。`modules/fieldVisualization`、
`modules/dataExtraction`、`modules/dataOverview` 只能保存各自Model、Hook、Component和样式，
不得新增 `module.js`、`api.js`、独立Page路由、全局Store、HTTP基地址或Trame连接。

二级Hook通过一级 `usePhysField` 提交Command和Query；二级Component通过一级Provider读取
状态。所有JS/JSX文件必须有中文文件头，导出函数和组件必须有JSDoc。
