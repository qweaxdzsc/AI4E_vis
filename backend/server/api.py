"""FastAPI兼容入口。

现阶段直接公开旧 ``api_app.app``，保证所有URL、响应和测试不变。新模块的Repository
与领域代码已经开始接管依赖；路由会按回归测试覆盖逐批迁移，旧文件最终仅保留启动转发。
"""

from api_app import app, main

__all__ = ["app", "main"]


if __name__ == "__main__":
    main()
