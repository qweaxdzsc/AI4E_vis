"""可视化任务HTTP接口预留入口。

现有路由仍由兼容 ``api_app`` 提供，避免一次性搬迁造成OpenAPI变化。模块化路由将按
契约测试逐项迁入本文件。
"""

from fastapi import APIRouter

router = APIRouter(tags=["visTaskManage"])
