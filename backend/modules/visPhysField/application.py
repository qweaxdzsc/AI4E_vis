"""三维物理场一级应用门面。

本层负责把请求编排到二级业务、统一Trame会话、事务和错误边界；二级模块不重复建立
Application门面。
"""

from typing import Any

from .domain import FieldCommand
from .trame import legacy_scene_builder


def build_field_command(action: str, payload: dict[str, Any] | None = None) -> FieldCommand:
    """构造经过一级模块校验的物理场命令。"""

    normalized_action = action.strip()
    if not normalized_action:
        raise ValueError("物理场操作名称不能为空")
    return FieldCommand(action=normalized_action, payload=dict(payload or {}))


__all__ = ["build_field_command", "legacy_scene_builder"]
