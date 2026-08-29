"""可视化资产Repository门面。

本模块拥有 ``artifact_visualizations``。当前函数转发到旧Store以保持表、JSON字段和
冲突行为不变；API已经只通过本模块导入这些操作。
"""

from artifact_store import create_visualization, get_visualization, latest_visualization, list_visualizations, update_visualization_representations

__all__ = ["create_visualization", "get_visualization", "latest_visualization", "list_visualizations", "update_visualization_representations"]
