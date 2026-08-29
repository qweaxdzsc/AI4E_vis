"""图片预览HTTP适配层；迁移期间不重复注册旧URL。"""

from fastapi import APIRouter

router = APIRouter(tags=["visFigure"])
