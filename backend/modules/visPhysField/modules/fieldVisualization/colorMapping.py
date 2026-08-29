"""颜色带、离散层级和范围映射业务规则。"""


def normalized_color_position(value: float, minimum: float, maximum: float) -> float:
    """把标量映射到0到1；常量场统一返回中点以保持稳定颜色。"""

    if minimum > maximum:
        raise ValueError("颜色范围下界不能大于上界")
    if minimum == maximum:
        return 0.5
    return min(1.0, max(0.0, (value - minimum) / (maximum - minimum)))
