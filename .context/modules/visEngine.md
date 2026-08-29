# visEngine 文件索引

职责：无业务含义的 VTK/数值内核、缓存和性能原语；无前端、Router、Repository、URL、任务和报告语义。PRD：[`visEngine.md`](../../docs/PRD/visEngine.md)。

## 模块设计

`visEngine`不是产品业务限界上下文的承载层，而是受严格约束的纯内核模块。公开函数必须对输入输出、单位和性能边界有明确约定，并保持无网络、无数据库、无Trame Server和无业务状态；`visPhysField`等调用方负责把业务命令转换为内核参数。云图、时序和显示配置即使依赖VTK，也不得下沉到这里。

| 后端文件 | 作用 |
| --- | --- |
| [`__init__.py`](../../backend/modules/visEngine/__init__.py) | 纯内核公开门面 |
| [`physicalField.py`](../../backend/modules/visEngine/physicalField.py) | 物理场数组/标量纯计算原语 |
| [`cache.py`](../../backend/modules/visEngine/cache.py) | 有界内核缓存和淘汰策略 |
| [`performance.py`](../../backend/modules/visEngine/performance.py) | 抽样与性能辅助纯函数 |

测试：[`test_vis_engine.py`](../../backend/tests/modules/test_vis_engine.py)、[`test_architecture.py`](../../backend/tests/test_architecture.py)与跨模块 [`test_excel_implemented_features.py`](../../backend/tests/test_excel_implemented_features.py)。业务云图、时序、任务参数和 Trame 状态必须留在 `visPhysField`。
