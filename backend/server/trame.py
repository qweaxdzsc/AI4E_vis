"""Trame兼容启动入口。

进程、URL和会话启动属于Server；物理场业务场景逐步迁入 ``visPhysField``，纯VTK
性能原语迁入 ``visEngine``。当前导入旧模块以保持8090服务完全兼容。
"""

from trame_app import *  # noqa: F403 - 兼容旧启动脚本的模块级Trame控制器
