# visDatasets 产品需求入口

业务范围：上传、SHA-256 去重、抽查、格式识别、体检、统计、分类修正和结构化入库。详细功能以用户确认的功能模块清单为准。

运行验收：数据资产页必须读取统一 `var/db` 的真实资产，API 停止或连接废弃数据库时不得以“0条正常数据”掩盖故障。

需求变化同步 [模块文件索引](../../.context/modules/visDatasets.md)、模块/契约/E2E 测试和 [`CHANGELOG.md`](CHANGELOG.md)。
