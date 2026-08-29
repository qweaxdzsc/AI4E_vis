# dataAssets 产品需求入口

业务范围：数据资产登记、上传、SHA-256去重、列表与详情、分类修正版本、原始文件定位，以及资产表和分类历史持久化。

模块边界：`dataAssets`不实现格式解析、画像或数据质量规则；这些能力由`visDatasets`公开门面提供。数据资产详情页可以聚合`visDatasets`分析和`visTaskManage`推荐，但资产页面、API和Repository仍归本模块。

运行验收：页面必须读取统一`var/db`的真实资产；API停止或连接废弃数据库时不得以“0条正常数据”掩盖故障。现有`artifacts`表、记录、相对`storage_key`和公开URL保持兼容。

需求变化同步[模块文件索引](../../.context/modules/dataAssets.md)、模块/契约/E2E测试和[`CHANGELOG.md`](CHANGELOG.md)。
