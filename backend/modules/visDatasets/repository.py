"""数据集元数据、分类历史和画像结果Repository门面。

本模块拥有 ``artifacts`` 与 ``artifact_classification_history``。当前保留对旧Store的
兼容转发，保证已有SQLite结构和测试数据不发生变化。
"""

from artifact_store import find_uploaded_by_sha256, get_artifact, list_artifacts, save_analysis, save_analysis_error, update_classification, upsert_artifact

__all__ = ["find_uploaded_by_sha256", "get_artifact", "list_artifacts", "save_analysis", "save_analysis_error", "update_classification", "upsert_artifact"]
