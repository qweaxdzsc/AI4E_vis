# 模块：后端架构与公开边界

## 调用方向

```text
server.api → modules.<module>.api → application → domain/repository/adapters
                                         ↓
                                  其他模块公开 __init__
repository → infrastructure.persistence → var/db/ai4e_vis.sqlite3
```

## 目录职责

- [`backend/server/`](../../backend/server/)：FastAPI/Trame 进程装配和模块注册，不含业务规则与 SQL。
- [`backend/modules/`](../../backend/modules/)：十二个一级限界上下文；小模块允许精简文件数。
- [`backend/infrastructure/`](../../backend/infrastructure/)：配置、SQLite 原语、storage key、日志、埋点、指标、健康和公共错误。
- [`backend/tests/modules/`](../../backend/tests/modules/)：每个一级模块的独立接入测试。

## 分层判据

- `api.py`：协议输入输出与错误映射；不直接 SQL。
- `application.py`：完整用例、事务和跨对象编排；跨模块只调用公开门面。
- `domain.py`：实体规则、不变量和纯计算；不提交事务。
- `repository.py`：本模块表、SQL和映射；连接与事务来自 Infrastructure。
- 明确命名适配器如 `o3dv.py`、`trame.py`、`quarto.py` 可与四层并存，禁止泛化 `utils.py` 垃圾抽屉。

## 架构门禁

- [`backend/tests/test_architecture.py`](../../backend/tests/test_architecture.py)：十二模块、物理场二级禁止项、Engine 依赖、Router SQL 和中文 Docstring。
- [`backend/server/moduleRegistry.py`](../../backend/server/moduleRegistry.py)：模块能力元数据。
- 根 [`AGENTS.md`](../../AGENTS.md) 与后端 rule 是规范真源；本文件只提供导航。

模块边界、公开入口或适配器位置变化时，同步本文件、`INDEX.md` 和相关模块专题。
