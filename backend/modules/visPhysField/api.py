"""三维物理场统一HTTP适配层。

全部二级业务共用此Router，由 ``server.api`` 统一注册，禁止二级模块重复建立路由。
"""

from fastapi import APIRouter

router = APIRouter(tags=["visPhysField"])
