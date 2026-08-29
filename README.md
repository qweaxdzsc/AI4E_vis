# AI4E_Vis

AI4E_Vis 是面向工程数据的可视化与报告平台，覆盖数据资产管理、格式解析与画像、可视化推荐、几何/物理场显示、VisualizationSpec 保存，以及报告编排和导出。

当前仓库采用前后端模块优先架构：后端以 DDD 限界上下文组织 Python/FastAPI/SQLite/Trame + VTK 代码；前端以微领域驱动思想组织 JavaScript/React 页面、业务对象和组件。详细设计见 [`docs/architecture/architecture.md`](docs/architecture/architecture.md)。

## 业务主链路

```text
数据上传或内置案例
  → 数据资产登记与SHA-256去重
  → 格式解析、画像和质量检测
  → 可视化方法推荐与参数配置
  → O3DV / Trame+VTK / 图表Renderer预览
  → VisualizationSpec与可视化资产保存
  → 报告编排、冻结版本与HTML/PDF导出
```

## 十三级业务模块

| 模块 | 职责 |
| --- | --- |
| `dataAssets` | 资产登记、上传、去重、列表/详情、分类历史和原始文件 |
| `visTaskManage` | 目录、推荐、参数 Schema、示例和 VisualizationSpec 版本 |
| `visGeometry` | 几何表现、视角及自托管 O3DV 适配 |
| `visDatasets` | 格式解析、数据画像、质量体检、统计和内容查看 |
| `visPhysField` | 三维物理场显示、数据提取、数据概览和统一 Trame 会话 |
| `visFigure` | PNG/JPG 等同源静态预览 |
| `visIO` | 可视化资产保存、冻结、查询、报告引用和导出边界 |
| `visConvertor` | 几何/数据格式转换及失败诊断 |
| `automation` | 脚本模型、校验、保存和执行边界 |
| `MCP` | 将一级模块公开用例封装为 MCP 工具 |
| `reportManage` | 报告中心、版本、冻结、复制和导出 |
| `reportDesigner` | ReportDocument、草稿、布局和历史操作 |
| `visEngine` | 无业务语义的 VTK/数值内核、缓存和性能原语 |

`dataAssets` 拥有资产和文件生命周期，`visDatasets` 只负责理解数据内容；二者不共享 Repository。`visPhysField` 的 `fieldVisualization`、`dataExtraction`、`dataOverview` 是二级业务模块，共享一级 Router、Application、Repository、SQLite 和 Trame 基座。`visEngine` 不允许放置 Router、URL、Trame Server、SQLite 或产品业务。

## 目录结构

```text
AI4E_Vis/
├── AGENTS.md                 # 唯一开发规范入口
├── .context/                 # 总体与逐模块文件索引
├── .cursor/rules/            # 前后端可执行设计规则
├── backend/
│   ├── server/               # 进程和Router装配
│   ├── modules/              # 十三级后端业务模块
│   ├── infrastructure/       # 无业务含义的公共技术基座
│   └── tests/
├── frontend/
│   └── src/
│       ├── app/              # React应用装配
│       ├── modules/          # 有UI能力的前端业务模块
│       └── infrastructure/   # HTTP、Renderer和共享组件基座
├── docs/
│   ├── PRD/
│   ├── architecture/
│   ├── migration/
│   └── testing/
├── resources/               # 内置业务案例
├── fixtures/                # 测试数据
├── var/                     # SQLite、对象、导出、日志和运行状态
└── run_project.py           # 三服务统一启动器
```

仓库只保留根 [`AGENTS.md`](AGENTS.md)。各模块的边界、文件位置和局部开发约束统一维护在 [`.context/index.md`](.context/index.md) 及 `.context/modules/`，不在代码子目录散放 `AGENTS.md`。

## 技术栈

- 后端：Python 3.11+（推荐 3.13）、FastAPI、SQLite、Trame、VTK。
- 前端：JavaScript/JSX、React 18、Vite 5、Ant Design。
- 三维几何：仓库自托管 Online3DViewer（O3DV）。
- 三维物理场：Trame + VTK/vtk.js。
- 报告：React 同版式冻结导出及锁定版本 Quarto 1.10.18。

## 安装

在仓库根目录执行：

```bash
python3.13 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
cd frontend && npm ci && cd ..
backend/.venv/bin/python backend/scripts/install_quarto.py
```

完整的新电脑准备、依赖安装和故障排查见 [`PORTABLE_STARTUP_GUIDE.zh-CN.md`](PORTABLE_STARTUP_GUIDE.zh-CN.md)。

## 启动与停止

```bash
backend/.venv/bin/python run_project.py start
```

统一启动器启动三个独立后台进程：

| 服务 | 地址 | 作用 |
| --- | --- | --- |
| React/Vite | <http://127.0.0.1:5275/> | 用户界面 |
| FastAPI | <http://127.0.0.1:8091/api/health> | 资产、推荐、保存和报告 API |
| Trame | <http://127.0.0.1:8090/> | 三维物理场会话 |

查看状态或停止：

```bash
backend/.venv/bin/python run_project.py status
backend/.venv/bin/python run_project.py stop
```

启动器状态与进程日志保存在 `var/runtime/`。API 健康检查必须返回当前 `server.api` 和 `var-v1` 标识，避免误连重构前进程或废弃数据库。

## 数据与持久化

```text
var/
├── db/ai4e_vis.sqlite3       # 当前SQLite业务库
├── objects/datasets/         # SHA-256寻址的上传对象
├── derived/                  # 可重建画像、转换、预览和动画
├── exports/                  # 可视化与报告导出
├── logs/                     # 结构化业务日志
├── telemetry/                # 本地埋点
├── runtime/                  # 服务PID与进程输出
└── backups/                  # 一致性备份
```

当前 SQLite 业务库位于 `var/db/ai4e_vis.sqlite3`，数据库只保存相对 `storage_key`。所有写操作经过所属模块 Repository；公共 SQLite 连接、WAL、外键和事务原语位于 `backend/infrastructure/persistence/`。测试必须使用临时 SQLite 或副本，不得写真实运行库。

## 测试

后端模块与架构测试：

```bash
cd backend
.venv/bin/python -m pytest tests/modules/test_<module>.py tests/test_architecture.py -q
```

前端架构、单元测试和构建：

```bash
cd frontend
npm run check:architecture
npm test
npm run build
```

跨页面和三服务业务链路使用 `npm run test:e2e`。Excel“功能模块”Sheet 的逐项状态和验证证据见 [`docs/testing/EXCEL_FEATURE_TEST_MATRIX.md`](docs/testing/EXCEL_FEATURE_TEST_MATRIX.md)；`partial`、`demo_only` 和 `not_implemented` 不得表述为完整实现。

## 报告下载

- 内置审计报告在下载时冻结当前 API 数据，并生成当前 React 阅读页的自包含 HTML 或同版式 PDF。
- 用户编排的 ReportDocument 通过锁定的 Quarto 1.10.18 导出。
- 原始数据由数据资产模块管理，不把 Python、NPZ 或归档 HTML 冒充为报告下载。

## 安全清理与移植

查看可清理内容，默认不会删除：

```bash
backend/.venv/bin/python backend/scripts/maintenance.py
```

应用清理前建议先停服。`--apply` 只允许删除可重建缓存、测试/构建产物、失败或无引用导出；不得删除数据资产、上传对象、fixture、SQLite 业务记录、最新报告或 Renderer 依赖。

```bash
backend/.venv/bin/python run_project.py stop
backend/.venv/bin/python backend/scripts/maintenance.py --apply
backend/.venv/bin/python run_project.py start
```

检查便携包范围或在仓库外生成 ZIP：

```bash
backend/.venv/bin/python backend/scripts/create_portable_bundle.py --check-only
backend/.venv/bin/python backend/scripts/create_portable_bundle.py --output /tmp/AI4E_Vis-portable.zip
```

## 开发文档入口

1. [`AGENTS.md`](AGENTS.md)：唯一开发入口、语言/框架约束和强制修改流程。
2. [`.context/index.md`](.context/index.md)：总体架构、模块位置与逐文件索引。
3. [`docs/architecture/architecture.md`](docs/architecture/architecture.md)：模块化架构设计。
4. [`docs/PRD/README.md`](docs/PRD/README.md)：十三级模块产品需求入口。
5. [`docs/api/README.md`](docs/api/README.md)：API 文档入口。
6. [`docs/migration/MODULAR_REFACTOR_PLAN.md`](docs/migration/MODULAR_REFACTOR_PLAN.md)：迁移批次、删除与测试证据。
7. [`docs/testing/BASELINE.md`](docs/testing/BASELINE.md)：回归基线。

开始修改前必须沿 Page/API/Router/Application/Domain/Repository/持久化和测试阅读完整链路；每次修改同步 `.context`、PRD 和测试，错误记录到根 `error.log`，代码必须具有中文注释。
