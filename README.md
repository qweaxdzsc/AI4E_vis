# AI4E_Vis

本项目包含 React 数据可视化前端、解析/推荐 API、Trame/vtk.js 场数据服务和自托管 Online3DViewer 几何查看器。

## 启动

在项目根目录执行：

```bash
backend/.venv/bin/python run_project.py start
```

启动器会将服务放入独立后台进程，因此关闭当前终端后项目仍会运行。打开：

- <http://127.0.0.1:5275/>
- <http://127.0.0.1:5275/#/assets/A-1114>

查看状态或停止项目：

```bash
backend/.venv/bin/python run_project.py status
backend/.venv/bin/python run_project.py stop
```

服务日志保存在 `backend/state/runtime/`。如果端口上已有健康服务，启动器会复用它，不会终止不属于本项目启动器的进程。

## 报告下载

所有报告阅读页右上角统一提供“下载当前报告”：

- 内置审计报告在点击时冻结当前 API 数据，并将当前 React 阅读页生成自包含 HTML 或同版式 PDF。
- 用户编排的 ReportDocument 继续通过锁定的 Quarto 1.10.18 导出。
- 报告正文不再把来源 Python、NPZ 或归档 HTML 冒充为报告下载；原始数据仍由数据资产页面管理。

## 安全瘦身

查看可清理内容（默认不删除）：

```bash
backend/.venv/bin/python backend/scripts/maintenance.py
```

应用清理时只删除可重建缓存、测试/构建产物、失败/无引用导出和每种格式的旧导出；数据资产、fixture、上传文件、SQLite 业务记录、最新 HTML/PDF 与全部渲染器依赖都会保留。为避免正在运行的 Vite 使用即将删除的预构建缓存，建议停服后清理再启动：

```bash
backend/.venv/bin/python run_project.py stop
backend/.venv/bin/python backend/scripts/maintenance.py --apply
backend/.venv/bin/python run_project.py start
```

## 移植

完整的新电脑环境准备、首次安装、启动验证和故障排查步骤见 [`PORTABLE_STARTUP_GUIDE.zh-CN.md`](PORTABLE_STARTUP_GUIDE.zh-CN.md)。

先检查移植包范围：

```bash
python3 backend/scripts/create_portable_bundle.py --check-only
```

在项目目录之外生成 ZIP。ZIP 包含源码、O3DV、数据资产、fixture、上传文件和经过 SQLite 在线备份得到的一致数据库；不包含与机器绑定的 `.venv`、`.tools`、`node_modules` 或可重建报告导出。移植库会清空仅指向本机导出目录的任务历史，报告正文、草稿和冻结版本不受影响：

```bash
python3 backend/scripts/create_portable_bundle.py --output /tmp/AI4E_Vis-portable.zip
```

在目标 macOS/Linux 电脑解压后执行：

```bash
python3.13 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
cd react-vite && npm ci && cd ..
backend/.venv/bin/python backend/scripts/install_quarto.py
backend/.venv/bin/python run_project.py start
```
