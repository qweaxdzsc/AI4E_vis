"""三维物理场统一HTTP适配层。

全部二级业务共用此Router。旧URL仍由 ``api_app.py`` 注册，迁移期间禁止重复路由。
"""

from fastapi import APIRouter

router = APIRouter(tags=["visPhysField"])
