"""散点图、折线图和柱状图字段映射业务规则。"""


def validate_basic_chart(chart: str, x_field: str, y_field: str) -> tuple[str, str, str]:
    """校验基础图表类型及横纵字段。"""

    normalized = chart.strip().lower()
    if normalized not in {"scatter", "line", "bar"}:
        raise ValueError("基础图表仅支持散点、折线和柱状图")
    if not x_field.strip() or not y_field.strip():
        raise ValueError("基础图表横纵字段不能为空")
    return normalized, x_field, y_field
