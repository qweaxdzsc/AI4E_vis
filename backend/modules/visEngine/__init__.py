"""纯可视化内核公开门面。

本模块没有Router、URL、Server、Repository和业务配置。
"""

from .cache import KernelCache
from .performance import evenly_spaced_indices
from .physicalField import scalar_range

__all__ = ["KernelCache", "evenly_spaced_indices", "scalar_range"]
