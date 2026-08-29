"""三维物理场可视化一级模块公开门面。"""

from .application import build_field_command, legacy_scene_builder
from .domain import FieldCommand

__all__ = ["FieldCommand", "build_field_command", "legacy_scene_builder"]
