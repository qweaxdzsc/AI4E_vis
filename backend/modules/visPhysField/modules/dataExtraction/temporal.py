"""时序提取范围和步长业务规则。"""


def temporal_indices(start: int, stop: int, step: int = 1) -> tuple[int, ...]:
    """生成包含起点、不包含终点的帧索引，规则与Python range一致。"""

    if start < 0 or stop < start or step <= 0:
        raise ValueError("时序提取范围或步长无效")
    return tuple(range(start, stop, step))
