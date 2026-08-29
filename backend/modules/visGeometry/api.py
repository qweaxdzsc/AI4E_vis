"""几何可视化HTTP适配层。

该文件只保存几何模块的Router和输入输出转换；现有公开URL仍由旧入口注册，迁移期间
不能在这里重复注册相同路径。
"""

from fastapi import APIRouter

router = APIRouter(tags=["visGeometry"])
