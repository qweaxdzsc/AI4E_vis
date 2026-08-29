"""数据集HTTP接口模块；旧URL在迁移期继续由兼容API实现。"""

from fastapi import APIRouter

router = APIRouter(tags=["visDatasets"])
