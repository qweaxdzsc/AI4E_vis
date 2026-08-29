# 功能回归基线

## 后端

目录重构前隔离临时 SQLite 的结果为 `51 passed, 2 failed, 1 skipped`。既有失败：

1. 动态参数 Schema 的 `x` 缺少数据画像枚举。
2. A-1030 STL 转 O3DV GLB 返回 500。

加入七项架构门禁并切换模块依赖后，结果为 `58 passed, 2 failed, 1 skipped`，没有新增
功能回归。任何后续失败必须与以上两项区分。

## 前端

`npm run check:architecture` 与 `npm run build` 已通过。当前 `npm test` 在用例启动前因
Node、jsdom 与 undici 组合不兼容而终止：`webidl.util.markAsUncloneable is not a function`。
这属于测试运行时基线问题，不能以“测试通过”表述，修复运行时后必须重新执行用例。
