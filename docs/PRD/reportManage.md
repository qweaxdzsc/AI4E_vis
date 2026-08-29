# reportManage 产品需求入口

业务范围：报告 CRUD、查询、收藏、版本、母版、冻结、复制、导出和下载。详细功能以用户确认的功能模块清单为准。

恢复验收：切换运行库时必须保留当前报告，并通过模块 Repository 合并旧进程期间新增的报告；同 ID 不同内容必须拒绝覆盖。

报告数量以报告中心 API 返回为准，应用壳不得硬编码会过期的业务计数。

需求变化同步 [模块文件索引](../../.context/modules/reportManage.md)、模块/Quarto/E2E 测试和 [`CHANGELOG.md`](CHANGELOG.md)。
