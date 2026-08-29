# AI4E_Vis 开发入口

本文件只负责给出权威信息入口和强制工作流，不重复维护详细架构。用户当前要求优先于仓库文档；文档之间冲突时，以产品 PRD 和当前代码事实为准，并同步修正文档。

## 固定阅读顺序

1. 阅读本文件，确认语言、框架和修改纪律。
2. 阅读 [`.context/index.md`](.context/index.md)，理解前后端总体架构并定位所属一级模块。
3. 阅读 `.context/modules/<module>.md`；`visPhysField` 还要读取其[二级模块索引](.context/modules/visPhysField/index.md)。
4. 阅读对应 [`docs/PRD/`](docs/PRD/) 和上下游模块 PRD；总体架构设计见 [`docs/architecture/architecture.md`](docs/architecture/architecture.md)，迁移执行证据见 [`MODULAR_REFACTOR_PLAN.md`](docs/migration/MODULAR_REFACTOR_PLAN.md)。
5. 后端代码加载[后端 rule](.cursor/rules/ai4e-vis-backend.mdc)，前端代码加载[前端 rule](.cursor/rules/ai4e-vis-frontend.mdc)，规划任务同时读取[计划 rule](.cursor/rules/plan-business-alignment.mdc)。
6. 最后阅读目标源码、调用方、持久化实现和测试，不得用索引代替代码事实。

## 技术栈与语言

- 后端使用 Python 3.11+（推荐 3.13）、FastAPI、SQLite、Trame、VTK；依赖唯一入口是 [`backend/requirements.txt`](backend/requirements.txt)。
- 前端使用 JavaScript/JSX（不擅自改 TypeScript）、React 18、Vite 5、Ant Design；依赖由 [`frontend/package.json`](frontend/package.json) 和锁文件管理。
- 三维几何继续使用自托管 O3DV；三维物理场继续使用 Trame + VTK。不得未经需求和回归测试替换框架、数据库或公开协议。

## 安装与启动

```bash
python3.13 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
cd frontend && npm ci && cd ..
backend/.venv/bin/python run_project.py start
```

统一启动器提供 API `8091`、Trame `8090`、前端 `5275`。状态与停止分别执行 `backend/.venv/bin/python run_project.py status|stop`；完整安装与故障排查见 [`PORTABLE_STARTUP_GUIDE.zh-CN.md`](PORTABLE_STARTUP_GUIDE.zh-CN.md)。

## 代码编写与修改的强制规范

1. 每次需求和改动开始前，必须从 [`.context/index.md`](.context/index.md) 找到所属一级模块，完整阅读需求问题的上下游链路，包括相关 PRD、前端 Page/Component/Hook/API、后端 Router/Application/Domain/Repository、数据库/文件持久化以及测试；不得只看报错文件或单个函数，以防遗漏联动修改。
2. 实现时保持十三级一级业务模块高内聚。`dataAssets`拥有资产登记、上传、文件和`artifacts`表，`visDatasets`拥有解析、画像、体检和内容查看；跨后端模块只用目标 `__init__.py`，跨前端模块只用目标 `index.js`。
3. 每次修改必须同步对应 `.context` 文件、[`docs/PRD/`](docs/PRD/) 中的模块 PRD 或 [`CHANGELOG.md`](docs/PRD/CHANGELOG.md)，并新增或更新对应测试用例；新增、删除、移动文件时必须同步文件索引和职责。
4. 发现、复现或修复错误时，必须在根 [`error.log`](error.log) 记录日期、完整链路、现象、根因、修复和验证；不得记录密钥、用户数据或大段堆栈。没有发现错误时不得制造错误记录。
5. 每次代码书写都必须有中文注释：Python、JS、JSX 和 CSS 文件必须有中文文件头，公开 Python 项必须有中文 Docstring，导出前端项必须有中文 JSDoc，复杂分支、SQL、Effect 和性能取舍必须解释“为什么”。
6. 每次修改之后必须执行对应部分的测试用例：先跑受影响模块测试，再跑契约/架构测试；跨页面或三服务链路变更还要跑 Playwright。测试失败不得用构建成功替代，也不得删除旧实现掩盖回归。

## 边界与持久化

- Router 不执行 SQL；Application 编排事务；Domain 保存纯规则；Repository 独占模块表与 SQL，公共 SQLite 原语在 `backend/infrastructure/persistence`。
- `visEngine` 只放 VTK/数值内核、缓存和性能原语，不放 Router、URL、Trame Server、SQLite、任务、资产或报告业务。
- 运行数据只写 `var/`，数据库只保存相对 `storage_key`。测试必须使用临时 SQLite 或副本，禁止写真实运行库。

## 最低验证命令

```bash
cd backend && .venv/bin/python -m pytest tests/modules/test_<module>.py tests/test_architecture.py -q
cd frontend && npm run check:architecture && npm test && npm run build
```

涉及 API、路由、跨模块、数据库、O3DV、Trame 或报告导出时，在模块测试之外补跑对应契约、集成或 E2E。验证入口见 [`.context/index.md`](.context/index.md)。
