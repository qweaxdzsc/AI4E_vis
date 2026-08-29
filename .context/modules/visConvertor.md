# visConvertor 文件索引

职责：几何兼容格式到 GLB 的转换和失败诊断；当前无前端模块。PRD：[`visConvertor.md`](../../docs/PRD/visConvertor.md)。

| 后端文件 | 作用 |
| --- | --- |
| [`__init__.py`](../../backend/modules/visConvertor/__init__.py) | 转换公开门面 |
| [`api.py`](../../backend/modules/visConvertor/api.py) | 预留协议适配，不建立独立 Server |
| [`application.py`](../../backend/modules/visConvertor/application.py) | 转换用例、输入输出和错误编排 |
| [`domain.py`](../../backend/modules/visConvertor/domain.py) | 格式能力与转换结果规则 |
| [`converter.py`](../../backend/modules/visConvertor/converter.py) | VTK/trimesh GLB 转换实现 |

测试：[`test_vis_convertor.py`](../../backend/tests/modules/test_vis_convertor.py)、[`test_excel_implemented_features.py`](../../backend/tests/test_excel_implemented_features.py)与几何契约测试；Excel专项构造真实STL并反读GLB。调用方为 [`visGeometry/application.py`](../../backend/modules/visGeometry/application.py)。
