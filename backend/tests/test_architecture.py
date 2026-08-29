"""模块化目录和依赖方向的自动架构门禁。

测试只读取源码，不连接真实运行数据库，也不要求启动FastAPI、Trame或前端服务。
"""

from __future__ import annotations

import ast
from pathlib import Path


BACKEND_ROOT = Path(__file__).resolve().parents[1]
MODULES_ROOT = BACKEND_ROOT / "modules"
MODULE_NAMES = {
    "visTaskManage", "visGeometry", "visDatasets", "visPhysField",
    "visFigure", "visIO", "visConvertor", "automation", "MCP",
    "reportManage", "reportDesigner", "visEngine",
}


def _python_files(root: Path) -> list[Path]:
    """返回目录下所有非缓存Python源码。"""

    return sorted(path for path in root.rglob("*.py") if "__pycache__" not in path.parts)


def _source(path: Path) -> str:
    """以UTF-8读取源码，便于依赖和注释门禁复用。"""

    return path.read_text(encoding="utf-8")


def test_twelve_backend_modules_exist() -> None:
    """十二个一级限界上下文必须全部存在且可作为Python包导入。"""

    actual = {path.name for path in MODULES_ROOT.iterdir() if path.is_dir() and (path / "__init__.py").exists()}
    assert MODULE_NAMES <= actual


def test_phys_field_second_level_modules_share_first_level_base() -> None:
    """物理场二级业务不得复制一级Router、Repository和服务入口。"""

    second_level_root = MODULES_ROOT / "visPhysField" / "modules"
    assert {path.name for path in second_level_root.iterdir() if path.is_dir()} >= {
        "fieldVisualization", "dataExtraction", "dataOverview",
    }
    forbidden_names = {"api.py", "application.py", "repository.py", "module.py", "server.py", "trame.py"}
    violations = [str(path.relative_to(MODULES_ROOT)) for path in second_level_root.rglob("*.py") if path.name in forbidden_names]
    assert violations == []


def test_phys_field_does_not_restore_generic_top_level_names() -> None:
    """禁止用纯技术或泛化名称替代物理场二级业务模块。"""

    root = MODULES_ROOT / "visPhysField"
    assert not any((root / name).exists() for name in ("interaction", "extraction", "overview"))


def test_engine_contains_only_kernel_dependencies() -> None:
    """visEngine不得依赖HTTP、Server、Trame、SQLite或其他业务模块。"""

    violations: list[str] = []
    for path in _python_files(MODULES_ROOT / "visEngine"):
        source = _source(path)
        tree = ast.parse(source, filename=str(path))
        imported_roots: set[str] = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                imported_roots.update(alias.name for alias in node.names)
            elif isinstance(node, ast.ImportFrom) and node.module:
                imported_roots.add(node.module)
        forbidden_imports = ("fastapi", "trame", "sqlite", "api_app", "server", "modules.")
        has_forbidden_import = any(
            imported == token or imported.startswith(f"{token}.") or imported.startswith(token)
            for imported in imported_roots
            for token in forbidden_imports
        )
        # 内核中出现HTTP地址通常意味着业务服务配置误入，应作为独立门禁处理。
        if has_forbidden_import or "http://" in source or "https://" in source:
            violations.append(str(path.relative_to(MODULES_ROOT)))
    assert violations == []


def test_module_routers_do_not_execute_sql() -> None:
    """一级模块api.py只能做HTTP适配，不能执行SQL或直接连接SQLite。"""

    forbidden_tokens = ("sqlite3", ".execute(", ".executemany(", "select ", "insert ", "update ", "delete ")
    violations: list[str] = []
    for path in MODULES_ROOT.glob("*/api.py"):
        lowered = _source(path).lower()
        if any(token in lowered for token in forbidden_tokens):
            violations.append(str(path.relative_to(MODULES_ROOT)))
    assert violations == []


def test_public_python_functions_have_chinese_docstrings() -> None:
    """新增模块的公开函数必须有包含中文说明的Docstring。"""

    violations: list[str] = []
    for path in _python_files(MODULES_ROOT):
        tree = ast.parse(_source(path), filename=str(path))
        for node in ast.walk(tree):
            if not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) or node.name.startswith("_"):
                continue
            docstring = ast.get_docstring(node) or ""
            if not any("\u4e00" <= char <= "\u9fff" for char in docstring):
                violations.append(f"{path.relative_to(MODULES_ROOT)}:{node.lineno}:{node.name}")
    assert violations == []


def test_api_app_uses_module_persistence_facades() -> None:
    """兼容总入口不得再次直接导入旧Store或几何转换实现。"""

    tree = ast.parse(_source(BACKEND_ROOT / "api_app.py"))
    imported_modules = {
        node.module
        for node in ast.walk(tree)
        if isinstance(node, ast.ImportFrom) and node.module
    }
    assert {"artifact_store", "spec_store", "report_store", "geo_conversion"}.isdisjoint(imported_modules)
