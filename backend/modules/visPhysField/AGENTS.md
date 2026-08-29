# visPhysField 模块开发规范

本目录是三维物理场可视化一级限界上下文。所有物理场HTTP路由、用例编排、持久化、
SQLite事务和Trame会话都由本目录根部的技术基座统一提供。

## 二级业务模块

- `modules/fieldVisualization`：视角、云图、矢量、切面、Probe、颜色、显示样式、时序、动画和多结果。
- `modules/dataExtraction`：空间、时序和聚合提取。
- `modules/dataOverview`：二维表格、基础图表和多维云图。

二级目录只能包含业务规则、纯计算和调用一级基座所需的业务对象。禁止新增 `api.py`、
`repository.py`、`application.py`、Router、SQLite连接、迁移、Trame Server、URL、端口或
跨一级模块公开门面。需要持久化、传输或跨模块协作时，向一级 `application.py` 提交用例。

所有公开函数必须有中文Docstring；涉及单位、坐标系、插值、抽样或渲染性能时，注释必须
解释原因和约束，不能只复述代码。
