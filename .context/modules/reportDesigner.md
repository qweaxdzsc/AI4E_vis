# reportDesigner 文件索引

职责：ReportDocument、草稿、布局、历史操作和乐观锁；不拥有报告导出任务。PRD：[`reportDesigner.md`](../../docs/PRD/reportDesigner.md)。

## 后端文件

| 文件 | 作用 |
| --- | --- |
| [`__init__.py`](../../backend/modules/reportDesigner/__init__.py) | 草稿和文档公开门面 |
| [`api.py`](../../backend/modules/reportDesigner/api.py) | 草稿读取/替换 Router |
| [`application.py`](../../backend/modules/reportDesigner/application.py) | 草稿修订、校验和事务编排 |
| [`domain.py`](../../backend/modules/reportDesigner/domain.py) | ReportDocument、布局与不变量 |
| [`repository.py`](../../backend/modules/reportDesigner/repository.py) | 草稿修订和乐观锁 SQL |

## 前端文件

| 文件 | 作用 |
| --- | --- |
| [`index.js`](../../frontend/src/modules/reportDesigner/index.js) | 报告编辑能力公开门面 |
| [`module.js`](../../frontend/src/modules/reportDesigner/module.js) | 报告编辑路由元数据 |
| [`model.js`](../../frontend/src/modules/reportDesigner/model.js) | 草稿、布局和编辑状态模型 |
| [`api.js`](../../frontend/src/modules/reportDesigner/api.js) | 草稿 API 与 DTO 转换 |
| [`domain/reportDocument.js`](../../frontend/src/modules/reportDesigner/domain/reportDocument.js) | 前端 ReportDocument 纯规则和操作 |
| [`pages/ReportComposerPage.jsx`](../../frontend/src/modules/reportDesigner/pages/ReportComposerPage.jsx) | 报告编排页面 |

测试：[`test_report_designer.py`](../../backend/tests/modules/test_report_designer.py)、前端契约与Excel第88-90项桌面/移动报告编排E2E。
