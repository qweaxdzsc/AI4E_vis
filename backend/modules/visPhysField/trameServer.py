"""AI4E VizReport — trame 3D 可视化服务（FLD / ENT）

与前端声明的 Artifact 完全对齐，加载真实样例数据：
  view=raster      FLD · 二维标量栅格     -> 确定性生成场
  view=volume      FLD · 燃烧室温度体数据 -> combustor_temp_volume.vti   （A-1028）
  view=field       FLD · 涡轮叶片压力场   -> turbine_blade_mesh.vtu      （A-1108）
  view=miller_field FLD · Miller 托卡马克时序场 -> miller_tokamak_timeseries_240frames.npz（A-1115）
  view=points      ENT · 空间点集         -> 确定性生成点集
  view=trajectory  ENT · 羽流粒子轨迹     -> particle_traj_plume.parquet （A-1029）

渲染方式：**客户端渲染（VtkLocalView / vtk.js）**。场景在服务端构建并序列化，
由浏览器 WebGL 渲染 —— 规避 macOS 上 trame 服务端 OpenGL 会话的 SIGSEGV 崩溃。

启动：在backend目录执行 ``python -m modules.visPhysField.trameServer --port 8090``
前端以 iframe 嵌入时携带 sessionURL、secret 与 view，以直连 wslink，避免误走 launcher。
"""

from __future__ import annotations

import asyncio
import os

import numpy as np
import pandas as pd
import vtk
from vtk.util import numpy_support  # noqa: F401

from trame.app import get_server
from trame.ui.vuetify2 import SinglePageLayout
from trame.widgets import html, vuetify2
from trame_client.widgets import trame
from trame_vtk.widgets.vtk import VtkLocalView
from trame_server.utils import asynchronous

from .modules.fieldVisualization.timelineAnimation import MillerFieldAnimation

BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BACKEND_ROOT, "data")

VIEW_META = {
    "raster": {
        "title": "FLD · 二维标量栅格",
        "artifact": "CASE-RASTER-SCALAR",
        "engine": "Trame + vtk.js · 标量面",
        "file": "确定性栅格数据",
        "note": "30 × 18 规则网格 · stability index · 连续色标",
    },
    "raster_vector": {
        "title": "FLD · 圆柱绕流二维速度场",
        "artifact": "CASE-RASTER-VECTOR",
        "engine": "Trame + vtk.js · 矢量箭头与幅值",
        "file": "基于 CFDBench u/v 约定的轻量重建",
        "note": "二维规则网格 · u/v 分量 · 箭头方向 + 速度幅值",
    },
    "volume": {
        "title": "FLD · 燃烧室温度体数据",
        "artifact": "A-1028",
        "engine": "vtk.js · 体渲染（客户端）",
        "file": "combustor_temp_volume.vti",
        "note": "144×112×96 体素 · temperature (K) · 等值面 1100 / 1500 K",
    },
    "volume_vector": {
        "title": "FLD · 外流场三维速度体",
        "artifact": "CASE-VOLUME-VECTOR",
        "engine": "Trame + vtk.js · 三维矢量箭头",
        "file": "基于 PhysicsNeMo 外气动示例的轻量重建",
        "note": "三维体素采样 · u/v/w 分量 · 按速度幅值着色",
    },
    "trajectory": {
        "title": "ENT · 羽流粒子轨迹",
        "artifact": "A-1029",
        "engine": "vtk.js · 轨迹管束（客户端）",
        "file": "particle_traj_plume.parquet",
        "note": "900 条轨迹 × 160 帧 · 按速度着色（渲染取 500 条）",
    },
    "field": {
        "title": "FLD · 涡轮叶片压力场",
        "artifact": "A-1108",
        "engine": "Trame + vtk.js · 表面场着色",
        "file": "turbine_blade_mesh.vtu",
        "note": "30,720 点 · 60,800 单元 · pressure 着色",
    },
    "field_vector": {
        "title": "FLD · 机翼近壁速度场",
        "artifact": "CASE-FIELD-VECTOR",
        "engine": "Trame + vtk.js · 表面矢量箭头",
        "file": "turbine_blade_mesh.vtu · 确定性近壁速度重建",
        "note": "非规则表面采样 · 三分量速度 · 方向与幅值同时可读",
    },
    "miller_field": {
        "title": "FLD · Miller 托卡马克静电势场",
        "artifact": "A-1115",
        "engine": "Trame + vtk.js · 曲面标量场",
        "file": "miller_tokamak_timeseries_240frames.npz",
        "note": "240 帧 · 148×176 Miller 曲面网格 · 支持播放、逐帧与时间定位",
    },
    "points": {
        "title": "ENT · 空间点集",
        "artifact": "CASE-POINT-SET-POINTS",
        "engine": "Trame + vtk.js · 三维点集",
        "file": "确定性点集数据",
        "note": "220 个空间采样点 · temperature 着色",
    },
}

BG = (0.055, 0.075, 0.105)


def _ensure_data():
    need = [VIEW_META[k]["file"] for k in ("volume", "field", "trajectory")]
    if not all(os.path.exists(os.path.join(DATA_DIR, f)) for f in need):
        from generate_data import generate_all

        generate_all()


def _mk_rw(ren):
    ren.SetBackground(*BG)
    rw = vtk.vtkRenderWindow()
    rw.AddRenderer(ren)
    return rw


# ---------------------------------------------------------------- FLD 二维栅格
def build_raster_scene():
    """构建二维标量栅格Trame场景。"""

    nx, ny = 30, 18
    plane = vtk.vtkPlaneSource()
    plane.SetOrigin(0.0, 0.0, 0.0)
    plane.SetPoint1(1.0, 0.0, 0.0)
    plane.SetPoint2(0.0, 0.62, 0.0)
    plane.SetXResolution(nx - 1)
    plane.SetYResolution(ny - 1)
    plane.Update()

    values = []
    for y in range(ny):
        yn = y / max(1, ny - 1)
        for x in range(nx):
            xn = x / max(1, nx - 1)
            values.append(0.45 + 0.34 * np.sin(5 * xn + 3 * yn) + 0.22 * np.cos(7 * yn - 2 * xn))
    scalars = numpy_support.numpy_to_vtk(np.asarray(values, dtype=np.float32), deep=True)
    scalars.SetName("stability_index")
    plane.GetOutput().GetPointData().SetScalars(scalars)

    lut = vtk.vtkLookupTable()
    lut.SetHueRange(0.66, 0.0)
    lut.SetRange(float(np.min(values)), float(np.max(values)))
    lut.Build()
    mapper = vtk.vtkPolyDataMapper()
    mapper.SetInputData(plane.GetOutput())
    mapper.SetLookupTable(lut)
    mapper.SetScalarRange(float(np.min(values)), float(np.max(values)))
    actor = vtk.vtkActor()
    actor.SetMapper(mapper)

    ren = vtk.vtkRenderer()
    ren.AddActor(actor)
    camera = ren.GetActiveCamera()
    camera.SetPosition(0.5, 0.31, 1.7)
    camera.SetFocalPoint(0.5, 0.31, 0.0)
    camera.SetViewUp(0.0, 1.0, 0.0)
    camera.ParallelProjectionOn()
    return _mk_rw(ren)


def _vector_glyph_actor(points_array, vectors_array, scale_factor: float):
    points = vtk.vtkPoints()
    vertices = vtk.vtkCellArray()
    for index, point in enumerate(points_array):
        point_id = points.InsertNextPoint(*[float(value) for value in point])
        vertex = vtk.vtkVertex()
        vertex.GetPointIds().SetId(0, point_id)
        vertices.InsertNextCell(vertex)
    poly = vtk.vtkPolyData()
    poly.SetPoints(points)
    poly.SetVerts(vertices)
    vectors = np.asarray(vectors_array, dtype=np.float32)
    vtk_vectors = numpy_support.numpy_to_vtk(vectors, deep=True)
    vtk_vectors.SetName("velocity")
    poly.GetPointData().SetVectors(vtk_vectors)
    magnitude = numpy_support.numpy_to_vtk(np.linalg.norm(vectors, axis=1).astype(np.float32), deep=True)
    magnitude.SetName("speed")
    poly.GetPointData().SetScalars(magnitude)

    arrow = vtk.vtkArrowSource()
    arrow.SetTipResolution(8)
    arrow.SetShaftResolution(8)
    glyph = vtk.vtkGlyph3D()
    glyph.SetInputData(poly)
    glyph.SetSourceConnection(arrow.GetOutputPort())
    glyph.SetVectorModeToUseVector()
    glyph.SetScaleModeToScaleByVector()
    glyph.SetScaleFactor(scale_factor)
    glyph.OrientOn()
    glyph.Update()

    lut = vtk.vtkLookupTable()
    lut.SetHueRange(0.66, 0.0)
    lut.SetRange(float(np.min(np.linalg.norm(vectors, axis=1))), float(np.max(np.linalg.norm(vectors, axis=1))))
    lut.Build()
    mapper = vtk.vtkPolyDataMapper()
    mapper.SetInputConnection(glyph.GetOutputPort())
    mapper.SetLookupTable(lut)
    mapper.SetScalarRange(lut.GetRange())
    actor = vtk.vtkActor()
    actor.SetMapper(mapper)
    return actor


def build_raster_vector_scene():
    """构建二维矢量栅格与幅值着色场景。"""

    points, vectors = [], []
    for y in np.linspace(-0.55, 0.55, 11):
        for x in np.linspace(-1.0, 1.6, 18):
            radius_sq = x * x + y * y
            damping = np.exp(-radius_sq / 0.18)
            points.append((x, y, 0.0))
            vectors.append((1.0 - 0.86 * damping, 0.7 * y * np.exp(-((x - 0.15) ** 2) / 0.42), 0.0))
    ren = vtk.vtkRenderer()
    ren.AddActor(_vector_glyph_actor(points, vectors, 0.105))
    cylinder = vtk.vtkCylinderSource()
    cylinder.SetRadius(0.16)
    cylinder.SetHeight(0.035)
    cylinder.SetResolution(48)
    cylinder_mapper = vtk.vtkPolyDataMapper()
    cylinder_mapper.SetInputConnection(cylinder.GetOutputPort())
    cylinder_actor = vtk.vtkActor()
    cylinder_actor.SetMapper(cylinder_mapper)
    cylinder_actor.RotateX(90)
    cylinder_actor.GetProperty().SetColor(0.75, 0.78, 0.83)
    ren.AddActor(cylinder_actor)
    camera = ren.GetActiveCamera()
    camera.SetPosition(0.3, 0.0, 4.2)
    camera.SetFocalPoint(0.3, 0.0, 0.0)
    camera.SetViewUp(0.0, 1.0, 0.0)
    camera.ParallelProjectionOn()
    return _mk_rw(ren)


# ---------------------------------------------------------------- ENT 空间点集
def build_points_scene():
    """构建三维空间点集场景。"""

    rng = np.random.default_rng(1109)
    points = vtk.vtkPoints()
    vertices = vtk.vtkCellArray()
    temperatures = []
    for index in range(220):
        x = float(rng.random() * 2.2)
        spread = 0.08 + 0.18 * x
        point_id = points.InsertNextPoint(x, float(rng.normal(0, spread)), float(rng.normal(0, spread)))
        vertex = vtk.vtkVertex()
        vertex.GetPointIds().SetId(0, point_id)
        vertices.InsertNextCell(vertex)
        temperatures.append(1200 - 280 * x + float(rng.normal(0, 35)))

    poly = vtk.vtkPolyData()
    poly.SetPoints(points)
    poly.SetVerts(vertices)
    scalars = numpy_support.numpy_to_vtk(np.asarray(temperatures, dtype=np.float32), deep=True)
    scalars.SetName("temperature")
    poly.GetPointData().SetScalars(scalars)

    lut = vtk.vtkLookupTable()
    lut.SetHueRange(0.66, 0.0)
    lut.SetRange(float(np.min(temperatures)), float(np.max(temperatures)))
    lut.Build()
    mapper = vtk.vtkPolyDataMapper()
    mapper.SetInputData(poly)
    mapper.SetLookupTable(lut)
    mapper.SetScalarRange(float(np.min(temperatures)), float(np.max(temperatures)))
    actor = vtk.vtkActor()
    actor.SetMapper(mapper)
    actor.GetProperty().SetPointSize(6)

    ren = vtk.vtkRenderer()
    ren.AddActor(actor)
    camera = ren.GetActiveCamera()
    camera.SetPosition(1.1, -3.5, 1.8)
    camera.SetFocalPoint(1.1, 0.0, 0.0)
    camera.SetViewUp(0.0, 0.0, 1.0)
    return _mk_rw(ren)


# ---------------------------------------------------------------- FLD 体数据
def build_volume_scene():
    """构建三维标量体渲染场景。"""

    reader = vtk.vtkXMLImageDataReader()
    reader.SetFileName(os.path.join(DATA_DIR, VIEW_META["volume"]["file"]))
    reader.Update()
    img = reader.GetOutput()
    lo, hi = img.GetScalarRange()

    ren = vtk.vtkRenderer()

    # 体渲染：温度色图（冷蓝 → 橙红 → 亮黄）
    mapper = vtk.vtkSmartVolumeMapper()
    mapper.SetInputData(img)
    ctf = vtk.vtkColorTransferFunction()
    ctf.AddRGBPoint(lo, 0.10, 0.15, 0.45)
    ctf.AddRGBPoint(lo + (hi - lo) * 0.35, 0.15, 0.35, 0.75)
    ctf.AddRGBPoint(lo + (hi - lo) * 0.60, 0.90, 0.45, 0.12)
    ctf.AddRGBPoint(lo + (hi - lo) * 0.82, 0.98, 0.75, 0.15)
    ctf.AddRGBPoint(hi, 1.0, 0.95, 0.55)
    ofun = vtk.vtkPiecewiseFunction()
    ofun.AddPoint(lo, 0.0)
    ofun.AddPoint(lo + (hi - lo) * 0.30, 0.004)
    ofun.AddPoint(lo + (hi - lo) * 0.60, 0.030)
    ofun.AddPoint(lo + (hi - lo) * 0.85, 0.10)
    ofun.AddPoint(hi, 0.16)
    prop = vtk.vtkVolumeProperty()
    prop.SetColor(ctf)
    prop.SetScalarOpacity(ofun)
    prop.ShadeOn()
    prop.SetInterpolationTypeToLinear()
    volume = vtk.vtkVolume()
    volume.SetMapper(mapper)
    volume.SetProperty(prop)
    ren.AddVolume(volume)

    # 等值面：火焰锋面 1100 K（橙）与高温核 1500 K（亮黄）
    for iso, color, op in ((1100.0, (0.95, 0.55, 0.15), 0.55), (1500.0, (1.0, 0.9, 0.35), 0.65)):
        cf = vtk.vtkContourFilter()
        cf.SetInputData(img)
        cf.SetValue(0, iso)
        cm = vtk.vtkPolyDataMapper()
        cm.SetInputConnection(cf.GetOutputPort())
        cm.ScalarVisibilityOff()
        ca = vtk.vtkActor()
        ca.SetMapper(cm)
        ca.GetProperty().SetColor(*color)
        ca.GetProperty().SetOpacity(op)
        ren.AddActor(ca)

    ren.GetActiveCamera().SetPosition(2.6, -2.3, 1.5)
    ren.GetActiveCamera().SetFocalPoint(0.0, 0.0, 0.0)
    return _mk_rw(ren)


def build_volume_vector_scene():
    """构建三维矢量体采样场景。"""

    points, vectors = [], []
    for z in np.linspace(-0.7, 0.7, 5):
        for y in np.linspace(-0.8, 0.8, 6):
            for x in np.linspace(-1.1, 1.1, 8):
                points.append((x, y, z))
                vectors.append((0.9 + 0.15 * np.cos(np.pi * z), -0.42 * z, 0.42 * y))
    ren = vtk.vtkRenderer()
    ren.AddActor(_vector_glyph_actor(points, vectors, 0.11))
    camera = ren.GetActiveCamera()
    camera.SetPosition(3.2, -3.0, 2.2)
    camera.SetFocalPoint(0.0, 0.0, 0.0)
    camera.SetViewUp(0.0, 0.0, 1.0)
    return _mk_rw(ren)


# ---------------------------------------------------------------- ENT 轨迹
def build_trajectory_scene():
    """构建羽流粒子三维轨迹场景。"""

    df = pd.read_parquet(os.path.join(DATA_DIR, VIEW_META["trajectory"]["file"]))
    # 渲染取 500 条、步长 2，兼顾观感与客户端负载
    keep = np.sort(np.random.default_rng(3).choice(df["particle_id"].unique(), 500, replace=False))
    df = df[df["particle_id"].isin(keep)]

    ren = vtk.vtkRenderer()
    pts = vtk.vtkPoints()
    cells = vtk.vtkCellArray()
    vel_vals = []
    off = 0
    for pid, grp in df.groupby("particle_id"):
        grp = grp.sort_values("frame")
        n = len(grp)
        for _, row in grp.iterrows():
            pts.InsertNextPoint(float(row["x"]), float(row["y"]), float(row["z"]))
            vel_vals.append(float(row["velocity"]))
        cell = vtk.vtkPolyLine()
        cell.GetPointIds().SetNumberOfIds(n)
        for k in range(n):
            cell.GetPointIds().SetId(k, off + k)
        cells.InsertNextCell(cell)
        off += n

    poly = vtk.vtkPolyData()
    poly.SetPoints(pts)
    poly.SetLines(cells)
    va = numpy_support.numpy_to_vtk(np.array(vel_vals, dtype=np.float32), deep=True)
    va.SetName("velocity")
    poly.GetPointData().SetScalars(va)

    vmax = float(df["velocity"].max())
    tube = vtk.vtkTubeFilter()
    tube.SetInputData(poly)
    # The plume spans roughly 115 engineering units.  The old 0.0035 radius
    # collapsed below one device pixel once the full dataset was fitted,
    # making the truthful fallback look empty.  Keep a thin but legible tube
    # at about 0.07% of the longitudinal range.
    tube.SetRadius(0.08)
    tube.SetNumberOfSides(5)

    lut = vtk.vtkLookupTable()
    lut.SetHueRange(0.62, 0.02)
    lut.SetRange(0.0, vmax)
    lut.Build()
    mapper = vtk.vtkPolyDataMapper()
    mapper.SetInputConnection(tube.GetOutputPort())
    mapper.SetLookupTable(lut)
    mapper.SetScalarRange(0.0, vmax)
    mapper.SelectColorArray("velocity")
    mapper.SetScalarModeToUsePointFieldData()
    actor = vtk.vtkActor()
    actor.SetMapper(mapper)
    ren.AddActor(actor)

    # 喷口参考锥
    nozzle = vtk.vtkConeSource()
    nozzle.SetCenter(-0.05, 0.0, 0.0)
    nozzle.SetRadius(0.06)
    nozzle.SetHeight(0.16)
    nozzle.SetDirection(1.0, 0.0, 0.0)
    nozzle.SetResolution(24)
    nm = vtk.vtkPolyDataMapper()
    nm.SetInputConnection(nozzle.GetOutputPort())
    na = vtk.vtkActor()
    na.SetMapper(nm)
    na.GetProperty().SetColor(0.72, 0.76, 0.82)
    na.GetProperty().SetOpacity(0.85)
    ren.AddActor(na)

    camera = ren.GetActiveCamera()
    camera.SetPosition(55.0, -260.0, 120.0)
    camera.SetFocalPoint(55.0, 0.0, 0.0)
    camera.SetViewUp(0.0, 0.0, 1.0)
    ren.ResetCameraClippingRange()
    return _mk_rw(ren)


# ---------------------------------------------------------------- FLD 表面物理场
def build_field_scene():
    """构建非规则网格标量物理场场景。"""

    reader = vtk.vtkXMLUnstructuredGridReader()
    reader.SetFileName(os.path.join(DATA_DIR, VIEW_META["field"]["file"]))
    reader.Update()

    surf = vtk.vtkDataSetSurfaceFilter()
    surf.SetInputConnection(reader.GetOutputPort())
    surf.Update()
    normals = vtk.vtkPolyDataNormals()
    normals.SetInputConnection(surf.GetOutputPort())
    normals.SplittingOff()
    normals.Update()

    lo, hi = reader.GetOutput().GetScalarRange()
    lut = vtk.vtkLookupTable()
    lut.SetNumberOfTableValues(256)
    lut.SetHueRange(0.66, 0.0)
    lut.SetRange(lo, hi)
    lut.Build()
    mapper = vtk.vtkPolyDataMapper()
    mapper.SetInputConnection(normals.GetOutputPort())
    mapper.SetLookupTable(lut)
    mapper.SetScalarRange(lo, hi)
    actor = vtk.vtkActor()
    actor.SetMapper(mapper)
    actor.GetProperty().SetSpecular(0.25)
    actor.GetProperty().SetInterpolationToPhong()

    ren = vtk.vtkRenderer()
    ren.AddActor(actor)
    light = vtk.vtkLight()
    light.SetPosition(1.5, -2.0, 2.5)
    ren.AddLight(light)
    ren.GetActiveCamera().SetPosition(1.9, -1.8, 0.9)
    ren.GetActiveCamera().SetFocalPoint(0.0, 0.0, 0.0)
    return _mk_rw(ren)


def build_field_vector_scene():
    """构建非规则网格矢量物理场场景。"""

    reader = vtk.vtkXMLUnstructuredGridReader()
    reader.SetFileName(os.path.join(DATA_DIR, VIEW_META["field"]["file"]))
    reader.Update()
    surface = vtk.vtkDataSetSurfaceFilter()
    surface.SetInputConnection(reader.GetOutputPort())
    surface.Update()
    poly = surface.GetOutput()

    base_mapper = vtk.vtkPolyDataMapper()
    base_mapper.SetInputData(poly)
    base_mapper.ScalarVisibilityOff()
    base_actor = vtk.vtkActor()
    base_actor.SetMapper(base_mapper)
    base_actor.GetProperty().SetColor(0.28, 0.32, 0.38)
    base_actor.GetProperty().SetOpacity(0.78)

    points, vectors = [], []
    step = max(1, poly.GetNumberOfPoints() // 220)
    for index in range(0, poly.GetNumberOfPoints(), step):
        x, y, z = poly.GetPoint(index)
        points.append((x, y, z))
        vectors.append((1.0, -0.32 * z, 0.18 * y))
    ren = vtk.vtkRenderer()
    ren.AddActor(base_actor)
    ren.AddActor(_vector_glyph_actor(points, vectors, 0.055))
    camera = ren.GetActiveCamera()
    camera.SetPosition(1.9, -1.8, 0.9)
    camera.SetFocalPoint(0.0, 0.0, 0.0)
    return _mk_rw(ren)


def build_miller_field_scene():
    """构建Miller曲面时序标量场场景。"""

    """Build the temporal Miller field and retain all frames for animation."""

    return MillerFieldAnimation(os.path.join(DATA_DIR, VIEW_META["miller_field"]["file"]))


# ---------------------------------------------------------------- server
_ensure_data()
print("[trame] building scenes (client-side rendering)…", flush=True)
MILLER_ANIMATION = build_miller_field_scene()
SCENES = {
    "raster": build_raster_scene(),
    "raster_vector": build_raster_vector_scene(),
    "volume": build_volume_scene(),
    "volume_vector": build_volume_vector_scene(),
    "field": build_field_scene(),
    "field_vector": build_field_vector_scene(),
    "miller_field": MILLER_ANIMATION.render_window,
    "points": build_points_scene(),
    "trajectory": build_trajectory_scene(),
}
print("[trame] scenes ready", flush=True)

server = get_server(client_type="vue2")
state, ctrl = server.state, server.controller
state.trame__title = "AI4E VizReport · trame 3D"
state.setdefault("view", "volume")
state.setdefault("view_ready", False)
state.setdefault("miller_frame", MILLER_ANIMATION.current_frame)
state.setdefault("miller_playing", False)
state.setdefault("miller_speed", 1.0)
state.setdefault("miller_loop", True)
state.setdefault("miller_time", float(MILLER_ANIMATION.times[MILLER_ANIMATION.current_frame]))
state.setdefault("miller_frame_count", MILLER_ANIMATION.frame_count)
state.setdefault("miller_fps", MILLER_ANIMATION.fps)
# `view` belongs to a browser tab, not to the shared Python server state.  The
# stock trame client keeps URL parameters in the wslink connection config; it
# does not merge arbitrary parameters into application state.  Marking this
# key client-only prevents different cases opened in multiple tabs from
# changing each other's active scene.
state.client_only("view", "view_ready")


def _push_miller_frame(index):
    meta = MILLER_ANIMATION.set_frame(index)
    with state:
        state.miller_frame = meta["index"]
        state.miller_time = meta["time"]
        state.miller_minimum = meta["minimum"]
        state.miller_maximum = meta["maximum"]
    ctrl.miller_field_view_update()


@state.change("miller_frame")
def on_miller_frame(miller_frame, **_kwargs):
    """响应前端帧定位并原位更新Miller标量。"""

    _push_miller_frame(miller_frame)


MILLER_PLAY_TOKEN = 0
MILLER_PLAY_TASK = None
MILLER_PLAY_ACTIVE = False
MILLER_PLAY_SPEED = 1.0
MILLER_PLAY_LOOP = True


@state.change("miller_speed")
def on_miller_speed(miller_speed, **_kwargs):
    """响应Miller时序播放速度变化。"""

    global MILLER_PLAY_SPEED

    MILLER_PLAY_SPEED = max(0.25, min(4.0, float(miller_speed or 1.0)))


@state.change("miller_loop")
def on_miller_loop(miller_loop, **_kwargs):
    """响应Miller时序循环播放开关。"""

    global MILLER_PLAY_LOOP

    MILLER_PLAY_LOOP = bool(miller_loop)


async def _play_miller_field(token):
    global MILLER_PLAY_ACTIVE

    loop = asyncio.get_running_loop()
    last_tick = loop.time()
    frame_fraction = 0.0
    # Trame scopes state reads to the active websocket callback.  Once this
    # coroutine crosses an await it may otherwise see the server's default
    # state rather than the session that pressed Play.  The scene is already a
    # single shared VTK object, so keep its playback clock server-side and use
    # Trame state only to publish the result.
    while MILLER_PLAY_ACTIVE and token == MILLER_PLAY_TOKEN:
        await asyncio.sleep(0.02)
        if not MILLER_PLAY_ACTIVE or token != MILLER_PLAY_TOKEN:
            break
        now = loop.time()
        frame_fraction += max(0.0, now - last_tick) * MILLER_ANIMATION.fps * MILLER_PLAY_SPEED
        last_tick = now
        advance = int(frame_fraction)
        if advance < 1:
            continue
        frame_fraction -= advance
        if not MILLER_PLAY_ACTIVE or token != MILLER_PLAY_TOKEN:
            break
        # Scene serialization may be slower than the source 24 fps. Skip to the
        # wall-clock-correct frame instead of slowing a 10 s dataset to 40 s.
        next_frame = MILLER_ANIMATION.current_frame + advance
        if next_frame >= MILLER_ANIMATION.frame_count:
            if MILLER_PLAY_LOOP:
                next_frame %= MILLER_ANIMATION.frame_count
            else:
                MILLER_PLAY_ACTIVE = False
                state.miller_playing = False
                state.flush()
                break
        _push_miller_frame(next_frame)


def toggle_miller_animation():
    """切换Miller时序播放与暂停状态。"""

    global MILLER_PLAY_ACTIVE, MILLER_PLAY_TASK, MILLER_PLAY_TOKEN

    MILLER_PLAY_TOKEN += 1
    if MILLER_PLAY_TASK is not None and not MILLER_PLAY_TASK.done():
        MILLER_PLAY_TASK.cancel()
    MILLER_PLAY_TASK = None
    MILLER_PLAY_ACTIVE = not MILLER_PLAY_ACTIVE
    state.miller_playing = MILLER_PLAY_ACTIVE
    if MILLER_PLAY_ACTIVE:
        # asyncio only keeps weak references to tasks.  Retain the playback
        # task explicitly so a long-lived Trame session cannot lose its
        # animation loop after the first await.
        MILLER_PLAY_TASK = asynchronous.create_task(_play_miller_field(MILLER_PLAY_TOKEN))


def step_miller_frame(delta):
    """按给定步长前进或后退Miller帧。"""

    global MILLER_PLAY_ACTIVE, MILLER_PLAY_TASK, MILLER_PLAY_TOKEN

    MILLER_PLAY_TOKEN += 1
    if MILLER_PLAY_TASK is not None and not MILLER_PLAY_TASK.done():
        MILLER_PLAY_TASK.cancel()
    MILLER_PLAY_TASK = None
    MILLER_PLAY_ACTIVE = False
    state.miller_playing = False
    _push_miller_frame((int(state.miller_frame or 0) + int(delta)) % MILLER_ANIMATION.frame_count)


def previous_miller_frame():
    """切换到上一帧Miller物理场。"""

    step_miller_frame(-1)


def next_miller_frame():
    """切换到下一帧Miller物理场。"""

    step_miller_frame(1)


with SinglePageLayout(server) as layout:
    layout.title.set_text("AI4E VizReport · trame")
    # The embedded viewer can be as narrow as a 390 px phone viewport.  Keep
    # every scientific control reachable with a horizontal swipe instead of
    # clipping the controls beyond the app bar.
    layout.toolbar.style = "overflow-x:auto; overflow-y:hidden; overscroll-behavior-x:contain;"

    # Resolve `?view=` inside the actual browser that owns this view.  Invalid
    # values deliberately fall back to the volume scene and no code is
    # evaluated from the URL.
    trame.ClientStateChange(
        value="new URLSearchParams(window.location.search).get('view') || 'volume'",
        trigger_on_create=True,
        change=(
            "view = ['raster', 'raster_vector', 'volume', 'volume_vector', 'field', 'field_vector', 'miller_field', 'points', 'trajectory'].includes($event) ? $event : 'volume'; "
            "view_ready = true"
        ),
    )

    with layout.toolbar:
        vuetify2.VSpacer()
        vuetify2.VSelect(
            label="数据视图",
            v_model=("view", "volume"),
            items=(
                "items",
                [
                    {"text": "FLD · 二维标量栅格", "value": "raster"},
                    {"text": "FLD · 二维矢量栅格", "value": "raster_vector"},
                    {"text": "FLD · 燃烧室温度体数据", "value": "volume"},
                    {"text": "FLD · 三维矢量体", "value": "volume_vector"},
                    {"text": "FLD · 涡轮叶片压力场", "value": "field"},
                    {"text": "FLD · 近壁矢量场", "value": "field_vector"},
                    {"text": "FLD · Miller 托卡马克静电势场", "value": "miller_field"},
                    {"text": "ENT · 空间点集", "value": "points"},
                    {"text": "ENT · 羽流粒子轨迹", "value": "trajectory"},
                ],
            ),
            dense=True,
            hide_details=True,
            style="max-width: 300px",
        )
        vuetify2.VBtn(
            "重置视角",
            v_if="view_ready && view === 'raster'",
            click="$refs.raster_view.resetCamera()",
            small=True,
            class_="ml-2",
        )
        vuetify2.VBtn("重置视角", v_if="view_ready && view === 'raster_vector'", click="$refs.raster_vector_view.resetCamera()", small=True, class_="ml-2")
        vuetify2.VBtn(
            "重置视角",
            v_if="view_ready && view === 'volume'",
            click="$refs.volume_view.resetCamera()",
            small=True,
            class_="ml-2",
        )
        vuetify2.VBtn("重置视角", v_if="view_ready && view === 'volume_vector'", click="$refs.volume_vector_view.resetCamera()", small=True, class_="ml-2")
        vuetify2.VBtn(
            "重置视角",
            v_if="view_ready && view === 'points'",
            click="$refs.points_view.resetCamera()",
            small=True,
            class_="ml-2",
        )
        vuetify2.VBtn("重置视角", v_if="view_ready && view === 'field_vector'", click="$refs.field_vector_view.resetCamera()", small=True, class_="ml-2")
        vuetify2.VBtn("重置视角", v_if="view_ready && view === 'miller_field'", click="$refs.miller_field_view.resetCamera()", small=True, class_="ml-2")
        vuetify2.VBtn(
            "{{ (typeof miller_playing !== 'undefined' && miller_playing) ? '暂停' : '播放' }}",
            v_if="view_ready && view === 'miller_field'",
            click=toggle_miller_animation,
            small=True,
            class_="ml-2",
            aria_label="播放或暂停时序物理场",
        )
        vuetify2.VBtn("上一帧", v_if="view_ready && view === 'miller_field'", click=previous_miller_frame, small=True, text=True, aria_label="上一帧")
        vuetify2.VBtn("下一帧", v_if="view_ready && view === 'miller_field'", click=next_miller_frame, small=True, text=True, aria_label="下一帧")
        # A native range input keeps the time locator genuinely keyboard
        # operable. Vuetify 2 renders its slider role on a transformed thumb
        # div, which is visually present but reported hidden by browsers when
        # this toolbar is embedded in a narrower report iframe.
        with html.Div(
            v_if="view_ready && view === 'miller_field'",
            style="display:flex; align-items:center; gap:6px; min-width:190px; margin-left:8px;",
        ):
            # trame's HTML Label exposes the literal ``for`` attribute (not
            # the Python-style ``for_`` alias).  Passing it through kwargs
            # keeps the native range input correctly named in the browser's
            # accessibility tree.
            html.Label(
                "Miller 时序帧",
                style="font-size:12px; white-space:nowrap;",
                **{"for": "miller-frame-range"},
            )
            html.Input(
                id="miller-frame-range",
                type="range",
                v_model=("miller_frame", MILLER_ANIMATION.current_frame),
                min=0,
                max=MILLER_ANIMATION.frame_count - 1,
                step=1,
                style="width:120px; accent-color:#1677ff;",
            )
        vuetify2.VSelect(
            v_if="view_ready && view === 'miller_field'",
            label="播放速度",
            v_model=("miller_speed", 1.0),
            items=("miller_speed_items", [0.25, 0.5, 1.0, 2.0, 4.0]),
            suffix="×",
            hide_details=True,
            dense=True,
            style="max-width:82px; margin-left:8px",
        )
        vuetify2.VCheckbox(
            v_if="view_ready && view === 'miller_field'",
            v_model=("miller_loop", True),
            label="循环",
            hide_details=True,
            dense=True,
            class_="ml-2",
        )
        vuetify2.VBtn(
            "重置视角",
            v_if="view_ready && view === 'trajectory'",
            click="$refs.trajectory_view.resetCamera()",
            small=True,
            class_="ml-2",
        )
        vuetify2.VBtn(
            "重置视角",
            v_if="view_ready && view === 'field'",
            click="$refs.field_view.resetCamera()",
            small=True,
            class_="ml-2",
        )

    with layout.content:
        with html.Div(style="position: relative; height: 100%;"):
            # 仅挂载当前激活视图（v-if），由 vtk.js 在客户端渲染
            # Explicit keys force Vue to mount the matching vtk-local-view
            # instead of reusing the first conditional component instance.
            with html.Div(key="'raster-scene'", v_if="view_ready && view === 'raster'", style="position:absolute; inset:0;"):
                VtkLocalView(SCENES["raster"], ref="raster_view")
            with html.Div(key="'raster-vector-scene'", v_if="view_ready && view === 'raster_vector'", style="position:absolute; inset:0;"):
                VtkLocalView(SCENES["raster_vector"], ref="raster_vector_view")
            with html.Div(key="'volume-scene'", v_if="view_ready && view === 'volume'", style="position:absolute; inset:0;"):
                VtkLocalView(SCENES["volume"], ref="volume_view")
            with html.Div(key="'volume-vector-scene'", v_if="view_ready && view === 'volume_vector'", style="position:absolute; inset:0;"):
                VtkLocalView(SCENES["volume_vector"], ref="volume_vector_view")
            with html.Div(key="'field-scene'", v_if="view_ready && view === 'field'", style="position:absolute; inset:0;"):
                VtkLocalView(SCENES["field"], ref="field_view")
            with html.Div(key="'field-vector-scene'", v_if="view_ready && view === 'field_vector'", style="position:absolute; inset:0;"):
                VtkLocalView(SCENES["field_vector"], ref="field_vector_view")
            with html.Div(key="'miller-field-scene'", v_if="view_ready && view === 'miller_field'", style="position:absolute; inset:0;"):
                miller_local_view = VtkLocalView(SCENES["miller_field"], ref="miller_field_view")
                ctrl.miller_field_view_update = miller_local_view.update
            with html.Div(key="'points-scene'", v_if="view_ready && view === 'points'", style="position:absolute; inset:0;"):
                VtkLocalView(SCENES["points"], ref="points_view")
            with html.Div(key="'trajectory-scene'", v_if="view_ready && view === 'trajectory'", style="position:absolute; inset:0;"):
                VtkLocalView(SCENES["trajectory"], ref="trajectory_view")

            with html.Div(
                style=(
                    "position:absolute; left:12px; bottom:12px; z-index:5; max-width:420px;"
                    "background:rgba(13,17,23,0.82); color:#dbe3ee; border:1px solid rgba(255,255,255,0.14);"
                    "border-radius:8px; padding:8px 12px; font:11.5px/1.6 -apple-system,'PingFang SC',sans-serif;"
                )
            ):
                for view_name, meta in VIEW_META.items():
                    with html.Div(v_if=f"view_ready && view === '{view_name}'", data_artifact=meta["artifact"]):
                        html.Div(meta["title"], style="font-weight:600; font-size:12.5px;")
                        html.Div(f"Artifact: {meta['artifact']} · 引擎: {meta['engine']}")
                        html.Div(f"文件: {meta['file']}", style="opacity:0.8;")
                        html.Div(meta["note"], style="opacity:0.65;")
                        html.Div(
                            "帧 {{ miller_frame + 1 }}/{{ miller_frame_count }} · t={{ Number(miller_time).toFixed(3) }} R/vti · {{ miller_speed }}×",
                            v_if="view === 'miller_field'",
                            style="margin-top:3px; color:#72d6cf; font-variant-numeric:tabular-nums;",
                        )


if __name__ == "__main__":
    # trame/wslink defaults to an inactivity timeout in some runtime versions.
    # That made the optional renderer exit shortly after startup; run.py then
    # interpreted the clean exit as a fatal service failure and stopped the API.
    # Keep the renderer alive until the supervisor sends SIGTERM and avoid
    # opening an external browser from a headless/local service process.
    server.start(host="127.0.0.1", open_browser=False, timeout=0)
