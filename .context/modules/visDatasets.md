# visDatasets 文件索引

职责：上传、SHA-256 去重、解析、画像、检测、分类和数据资产。PRD：[`visDatasets.md`](../../docs/PRD/visDatasets.md)。

## 后端文件

| 文件 | 作用 |
| --- | --- |
| [`__init__.py`](../../backend/modules/visDatasets/__init__.py) | 数据集公开门面 |
| [`api.py`](../../backend/modules/visDatasets/api.py) | 上传、资产、解析和分类 Router |
| [`application.py`](../../backend/modules/visDatasets/application.py) | 上传、去重、分析和分类用例编排 |
| [`domain.py`](../../backend/modules/visDatasets/domain.py) | 数据集实体、分类与校验规则 |
| [`inspection.py`](../../backend/modules/visDatasets/inspection.py) | 文件体检、数据质量与统计检测 |
| [`pipeline.py`](../../backend/modules/visDatasets/pipeline.py) | 多格式解析、画像和结构化管线 |
| [`repository.py`](../../backend/modules/visDatasets/repository.py) | artifacts、分类历史和 storage key SQL |

## 前端文件

| 文件 | 作用 |
| --- | --- |
| [`index.js`](../../frontend/src/modules/visDatasets/index.js) | 数据集页面/能力公开门面 |
| [`module.js`](../../frontend/src/modules/visDatasets/module.js) | 数据资产路由和导航元数据 |
| [`model.js`](../../frontend/src/modules/visDatasets/model.js) | Artifact、画像和分类模型 |
| [`api.js`](../../frontend/src/modules/visDatasets/api.js) | 上传、资产和分析 API 防腐层 |
| [`pages/DataAssets.jsx`](../../frontend/src/modules/visDatasets/pages/DataAssets.jsx) | 数据资产列表业务视图 |
| [`pages/DataAssetsPage.jsx`](../../frontend/src/modules/visDatasets/pages/DataAssetsPage.jsx) | 列表路由页面壳 |
| [`pages/ArtifactDetail.jsx`](../../frontend/src/modules/visDatasets/pages/ArtifactDetail.jsx) | 资产详情业务视图 |
| [`pages/ArtifactDetailPage.jsx`](../../frontend/src/modules/visDatasets/pages/ArtifactDetailPage.jsx) | 详情路由页面壳 |

测试：[`test_vis_datasets.py`](../../backend/tests/modules/test_vis_datasets.py)、[`test_contract.py`](../../backend/tests/test_contract.py)、前端契约与上传推荐 E2E。
