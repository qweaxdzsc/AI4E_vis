/* ============================================================
   AI4E VizReport — mock data
   Realistic scientific computing context: transonic wind tunnel
   test × CFD simulation campaign, ws-aero-07 tenant.
   ============================================================ */

export const workspace = {
  id: 'ws-aero-07',
  name: '航空动力事业部',
  role: '管理员',
  user: '原力',
  storageUsedGB: 4.2,
  storageQuotaGB: 50
};

export const KIND_META = {
  table: { label: '表格', color: '#1677ff', kinds: 'PLT · table' },
  timeseries: { label: '时序', color: '#0e9f9f', kinds: 'PLT · series' },
  tensor: { label: '张量', color: '#8250df', kinds: 'PLT · tensor' },
  mesh: { label: '网格', color: '#d97706', kinds: 'GEO · mesh' },
  field: { label: '场', color: '#dc2626', kinds: 'FLD · field' },
  volume: { label: '体数据', color: '#b45309', kinds: 'FLD · volume' },
  trajectory: { label: '轨迹', color: '#18934e', kinds: 'ENT · trajectory' }
};

export const artifacts = [
  {
    id: 'A-1024',
    fileName: 'cfd_wing_pressure_surface.csv',
    name: '机翼表面压力分布（CFD）',
    kind: 'table',
    format: 'CSV',
    sizeLabel: '13.2 MB',
    scale: '150,000 行 × 14 列',
    sha256: 'sha256:9f3a12d4e8b7c601',
    version: 'v2',
    updatedAt: '2026-08-16 09:24',
    source: '流水线',
    project: '跨声速风洞试验 × CFD 对比',
    validation: { status: 'warning', error: 0, warning: 1, info: 1, large: true },
    note: '大表格（>10 万行），下游默认走流式渲染'
  },
  {
    id: 'A-1025',
    fileName: 'wind_tunnel_ts_pitot.csv',
    name: '风洞皮托管压力时序',
    kind: 'timeseries',
    format: 'CSV',
    sizeLabel: '96.2 MB',
    scale: '186,000 点 × 9 通道',
    sha256: 'sha256:4c81f0a9d23e7b55',
    version: 'v1',
    updatedAt: '2026-08-17 14:03',
    source: '人工上传',
    project: '跨声速风洞试验 × CFD 对比',
    validation: { status: 'warning', error: 0, warning: 2, info: 1 }
  },
  {
    id: 'A-1026',
    fileName: 'stress_tensor_cycle118.npz',
    name: '应力张量（循环 118）',
    kind: 'tensor',
    format: 'NPZ',
    sizeLabel: '3.0 MB',
    scale: '3 × 512 × 512 · float32',
    sha256: 'sha256:b72e94c1f6a80d33',
    version: 'v4',
    updatedAt: '2026-08-17 18:46',
    source: '流水线',
    project: '跨声速风洞试验 × CFD 对比',
    validation: { status: 'warning', error: 0, warning: 1, info: 0 }
  },
  {
    id: 'A-1027',
    fileName: 'turbine_blade_mesh.vtu',
    name: '涡轮叶片几何网格',
    kind: 'mesh',
    format: 'VTU',
    sizeLabel: '1.0 MB',
    scale: '30,720 点 · 60,800 单元',
    sha256: 'sha256:e51d07b3a92c4f18',
    version: 'v1',
    updatedAt: '2026-08-15 22:10',
    source: '流水线',
    project: '涡轮叶片热结构耦合',
    validation: { status: 'passed', error: 0, warning: 0, info: 2 },
    note: 'VTU 表面提取并转换为 GLB，由 Online3DViewer 显示；压力场见 A-1108'
  },
  {
    id: 'A-1108',
    fileName: 'turbine_blade_mesh.vtu',
    name: '涡轮叶片压力场',
    kind: 'field',
    format: 'VTU',
    sizeLabel: '1.0 MB',
    scale: '30,720 点 · 60,800 单元 · pressure',
    sha256: 'sha256:e51d07b3a92c4f18',
    version: 'v1',
    updatedAt: '2026-08-15 22:10',
    source: '关联表示',
    project: '涡轮叶片热结构耦合',
    validation: { status: 'passed', error: 0, warning: 0, info: 2 },
    note: '与 A-1027 共享源文件，但仅承载 FLD 物理场语义，由 Trame + vtk.js 显示'
  },
  {
    id: 'A-1028',
    fileName: 'combustor_temp_volume.vti',
    name: '燃烧室温度体数据',
    kind: 'volume',
    format: 'VTI',
    sizeLabel: '6.9 MB',
    scale: '144 × 112 × 96 体素 · float32',
    sha256: 'sha256:77aa30e2c4d91b60',
    version: 'v2',
    updatedAt: '2026-08-14 11:32',
    source: '人工上传',
    project: '涡轮叶片热结构耦合',
    validation: { status: 'passed', error: 0, warning: 0, info: 1 }
  },
  {
    id: 'A-1029',
    fileName: 'particle_traj_plume.parquet',
    name: '羽流粒子轨迹',
    kind: 'trajectory',
    format: 'Parquet',
    sizeLabel: '3.3 MB',
    scale: '900 条轨迹 × 160 帧 · 144,000 行',
    sha256: 'sha256:0d6c58f4e1a2b937',
    version: 'v1',
    updatedAt: '2026-08-13 16:55',
    source: '流水线',
    project: '羽流扩散仿真',
    validation: { status: 'warning', error: 0, warning: 1, info: 0 }
  },
  {
    id: 'A-1030',
    fileName: 'heater_plate_field.stl',
    name: '加热板表面（声明为场）',
    kind: 'field',
    format: 'STL',
    sizeLabel: '22.8 MB',
    scale: '84,120 点 · 168,236 单元',
    sha256: 'sha256:c39b6f11d80e5a24',
    version: 'v1',
    updatedAt: '2026-08-18 08:12',
    source: '人工上传',
    project: '加热板热分析',
    validation: { status: 'error', error: 1, warning: 0, info: 0 },
    blocked: true
  },
  {
    id: 'A-1031',
    fileName: 'wing_surface_geometry.ply',
    name: '机翼表面几何（PLY）',
    kind: 'mesh',
    format: 'PLY',
    sizeLabel: '162 KB',
    scale: '2,880 点 · 5,520 三角单元',
    sha256: 'sha256:1a7e44c0b9d2f385',
    version: 'v1',
    updatedAt: '2026-08-19 10:06',
    source: '流水线',
    project: '跨声速风洞试验 × CFD 对比',
    validation: { status: 'passed', error: 0, warning: 0, info: 1 },
    note: '纯几何（无场变量），推荐 Online3DViewer 三维查看'
  },
  {
    id: 'A-1032',
    fileName: 'simulation_log_raw.csv',
    name: '仿真运行日志（未整理）',
    kind: 'table',
    format: 'CSV',
    sizeLabel: '8.4 MB',
    scale: '41,207 行 × 23 列',
    sha256: 'sha256:5e0a97c2d3f8b146',
    version: 'v1',
    updatedAt: '2026-08-12 10:20',
    source: '人工上传',
    project: '跨声速风洞试验 × CFD 对比',
    validation: { status: 'passed', error: 0, warning: 0, info: 3 },
    noRule: true
  },
  {
    id: 'A-1033',
    fileName: 'nozzle_geometry.obj',
    name: '拉瓦尔喷管几何（OBJ）',
    kind: 'mesh',
    format: 'OBJ',
    sizeLabel: '94 KB',
    scale: '1,922 点 · 1,968 单元',
    sha256: 'sha256:8f02c1d7e46b9a51',
    version: 'v1',
    updatedAt: '2026-08-19 15:44',
    source: '流水线',
    project: '发动机内流仿真',
    validation: { status: 'passed', error: 0, warning: 0, info: 2 },
    note: '纯几何（无场变量），推荐 Online3DViewer 三维查看'
  }
];

/* ---------- A-1025 detail: schema / validation / profiling ---------- */

export const detailArtifactId = 'A-1025';

export const pipelineSteps = [
  { title: '解析', status: 'finish', desc: '0.8 s · 生成 Artifact' },
  { title: '校验', status: 'finish', desc: '2 warning · 1 info' },
  { title: '剖析', status: 'finish', desc: '全量计算 · 未抽样' },
  { title: '可视化推荐', status: 'process', desc: '等待发起' }
];

export const schemaColumns = [
  { name: 'time', type: 'datetime64[ms]', role: '时间列', missing: '0.00%', unique: '186,000', note: '单调递增（含 261 个重复时间戳）' },
  { name: 'pitot_p1', type: 'float32', role: '皮托管压力', missing: '0.00%', unique: '141,730', unit: 'kPa' },
  { name: 'pitot_p2', type: 'float32', role: '皮托管压力', missing: '0.00%', unique: '139,204', unit: 'kPa' },
  { name: 'pitot_p3', type: 'float32', role: '皮托管压力', missing: '0.00%', unique: '140,518', unit: 'kPa' },
  { name: 'pitot_p4', type: 'float32', role: '皮托管压力', missing: '34.12%', unique: '98,412', unit: 'kPa' },
  { name: 'static_p', type: 'float32', role: '静压', missing: '0.00%', unique: '22,036', unit: 'kPa' },
  { name: 'temp_t1', type: 'float32', role: '总温', missing: '0.02%', unique: '3,118', unit: 'K' },
  { name: 'vib_acc_x', type: 'float32', role: '振动加速度', missing: '0.00%', unique: '87,660', unit: 'm/s²' },
  { name: 'vib_acc_z', type: 'float32', role: '振动加速度', missing: '0.00%', unique: '85,014', unit: '未声明' }
];

export const validationIssues = [
  {
    id: 'iss-2101',
    level: 'warning',
    rule: 'V-TS-002',
    title: '采样间隔缺口超过 3 个连续周期',
    scope: 'time 00:14:32.104 – 00:14:33.304（4 个连续周期）',
    example: 'Δt 实测 2.0 ms，期望 0.5 ms（采样率 2 kHz）',
    suggestion: '建议标注为风洞喘振窗口，或在剖析中分段处理',
    ignored: false
  },
  {
    id: 'iss-2102',
    level: 'warning',
    rule: 'V-TS-003',
    title: '重复时间戳占比 0.14%（阈值 0.1%）',
    scope: '261 个点，集中在同步触发脉冲段',
    example: 'time=00:07:41.002 出现 2 次，值不同',
    suggestion: '确认采集卡同步触发是否产生突发重复采样',
    ignored: true,
    ignoreRecord: {
      operator: '张奕（算法工程师）',
      time: '2026-08-17 15:20',
      reason: '重复点来自同步触发脉冲，已在预处理阶段按时间戳去重保留首个值，不影响压力统计。'
    }
  },
  {
    id: 'iss-2103',
    level: 'info',
    rule: 'V-GEN-003',
    title: '单位与量纲声明缺失',
    scope: '列 vib_acc_z',
    example: '剖析按无量纲数值处理',
    suggestion: '补充单位声明后可在坐标轴与报告中自动带出',
    ignored: false
  }
];

export const columnProfile = [
  { name: 'pitot_p1', min: 96.42, max: 128.71, mean: 111.36, p25: 104.2, p50: 111.1, p75: 118.4, missing: '0.00%', trend: '平稳' },
  { name: 'pitot_p2', min: 95.98, max: 127.44, mean: 110.82, p25: 103.7, p50: 110.6, p75: 117.9, missing: '0.00%', trend: '平稳' },
  { name: 'pitot_p3', min: 96.71, max: 129.05, mean: 111.94, p25: 104.8, p50: 111.7, p75: 119.0, missing: '0.00%', trend: '平稳' },
  { name: 'pitot_p4', min: 94.30, max: 121.66, mean: 107.51, p25: 100.9, p50: 107.2, p75: 114.1, missing: '34.12%', trend: '平稳' },
  { name: 'temp_t1', min: 288.2, max: 296.8, mean: 291.6, p25: 289.9, p50: 291.5, p75: 293.4, missing: '0.02%', trend: '缓升' }
];

export const histogramPitot = [
  2, 4, 7, 12, 18, 26, 38, 52, 66, 81, 94, 103, 108, 100, 91, 79, 64, 51, 38, 27, 18, 11, 6, 3, 1
];
export const histogramRange = { min: 96.4, max: 128.7, unit: 'kPa', bins: 25 };

/* ---------- Timeseries preview (downsampled display) ---------- */

export function genSeries(seed, n, base, amp, noise) {
  const out = [];
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const v =
      base +
      amp * Math.sin(t * Math.PI * 2.2 + seed) +
      amp * 0.45 * Math.sin(t * Math.PI * 9 + seed * 2) +
      (rand() - 0.5) * noise;
    out.push(v);
  }
  return out;
}

export const tsPreview = {
  timeLabel: 't（s）',
  valueLabel: 'pitot_p1（kPa）',
  sampleNote: '预览基于 186,000 点按 LTTB 降采样至 1,200 点；正式渲染 186,000 → 46,500 点（≤5 万上限）',
  series: genSeries(7, 120, 111.4, 6.2, 2.4)
};

/* ---------- Recommendations ---------- */

export const recommendationSets = {
  A_1026: {
    artifactId: 'A-1026',
    summary: {
      kind: '张量 · 3 维（3 × 512 × 512，通道 × 高度 × 宽度）',
      profile: '全局极值 [−12.4, 486.2] MPa · 均值 118.7 MPa · NaN 12 个（0.0015%）',
      note: '三轴声明为非空间维（通道/高度/宽度），不满足自由三维相机条件 → 默认切片与分面'
    },
    hitRule: '张量 ≥ 3 维 → 切片热力图浏览（逐层）为主选；等值面/体渲染（vtk.js）为次选',
    candidates: [
      {
        rank: 1,
        chart: '切片热力图（逐层浏览）',
        engine: 'echarts',
        engineLabel: 'ECharts 5.5.1',
        confidence: 0.68,
        score: 102,
        scoreBreakdown: '默认函数基础分 100 + 支持离线内嵌 +2',
        reason: '张量为 3 维非空间数组，切片热力图可逐层检查 σ 分布；ECharts 支持离线内嵌，满足报告可复现要求。',
        prereq: '无特殊前提',
        offline: true,
        glyph: 'heatmap'
      },
      {
        rank: 2,
        chart: '等值面 / 体渲染',
        engine: 'vtkjs',
        engineLabel: 'vtk.js 32.1.1',
        confidence: 0.55,
        score: 77,
        scoreBreakdown: '合法替代函数基础分 75 + 支持离线（vtk.js 场景）+2',
        reason: '次选：若后续确认三轴对应真实空间坐标，可升级为体渲染；当前轴语义为通道/高度/宽度，置信度中等。',
        prereq: '需要 WebGL2',
        offline: true,
        glyph: 'volume'
      }
    ]
  },
  A_1024: {
    artifactId: 'A-1024',
    summary: {
      kind: '表格 · 2,048,000 行 × 14 列（> 10 万行）',
      profile: '含分区列 zone_id 与数值列 cp / pressure / shear',
      note: '超大表格：解析标记 large，下游默认流式渲染'
    },
    hitRule: '表格 > 10 万行 → 流式表格透视（Perspective）',
    candidates: [
      {
        rank: 1,
        chart: '流式表格透视',
        engine: 'perspective',
        engineLabel: 'Perspective 2.3.2',
        confidence: 0.92,
        score: 102,
        scoreBreakdown: '默认函数基础分 100 + 支持离线内嵌 +2',
        reason: '205 万行规模下，虚拟化表格 + 分组聚合是唯一可交互的形态；支持排序/筛选/分组并离线内嵌。',
        prereq: '无特殊前提',
        offline: true,
        glyph: 'table'
      }
    ]
  },
  A_1027: {
    artifactId: 'A-1027',
    summary: {
      kind: '网格 + 标量场 · 2,841,522 单元（> 200 万）',
      profile: '场变量 pressure（点数据）· 包围盒 318 × 122 × 96 mm',
      note: '单元数超过浏览器端阈值 200 万，走服务端流式渲染'
    },
    hitRule: '网格/标量场 单元数 > 200 万 → 三维服务端流式渲染（VTK/Trame）',
    candidates: [
      {
        rank: 1,
        chart: '三维着色网格 + 标量色图（服务端渲染）',
        engine: 'trame',
        engineLabel: 'Trame 2.21.3 · VTK 9.3.1',
        confidence: 0.88,
        score: 100,
        scoreBreakdown: '默认函数基础分 100（服务端会话，不支持离线内嵌，不加离线分）',
        reason: '284 万单元超出 vtk.js 浏览器端阈值，服务端流式渲染可稳定达到 ≥15 fps；色图范围随 Manifest 冻结。',
        prereq: '需要渲染会话（租户并发上限 10，超限排队）',
        offline: false,
        glyph: 'mesh'
      },
      {
        rank: 2,
        chart: '减面预览（客户端）',
        engine: 'vtkjs',
        engineLabel: 'vtk.js 32.1.1',
        confidence: 0.62,
        score: 77,
        scoreBreakdown: '合法替代函数基础分 75 + 支持离线（vtk.js 场景）+2',
        reason: '次选：减面至 180 万单元后浏览器端渲染，用于快速检查几何，细节有损。',
        prereq: '需要 WebGL2 · 减面有损',
        offline: true,
        glyph: 'mesh'
      }
    ]
  },
  A_1030: {
    artifactId: 'A-1030',
    blocked: true,
    summary: {
      kind: '声明类别：场（实际内容：纯几何网格）',
      profile: 'STL 仅含几何，无点数据/单元数据',
      note: '存在未解决 error 级校验问题，推荐接口返回阻断'
    },
    errorIssues: [
      {
        rule: 'V-MESH-006',
        title: '名实不符：声明为「场」但不含任何场变量',
        scope: '整个 Artifact',
        suggestion: '数据实际为几何网格（GEO · mesh/surface），请更正声明类别后重新提交；如需物理量着色，请附带场数据文件。'
      }
    ]
  },
  A_1032: {
    artifactId: 'A-1032',
    summary: {
      kind: '表格 · 41,207 行 × 23 列（列类型混杂）',
      profile: '无合法时间列，无明确分类+数值结构',
      note: '未命中任何推荐规则，返回兜底表格视图'
    },
    hitRule: '未命中规则 → 表格视图兜底（置信度记 0）',
    candidates: [
      {
        rank: 1,
        chart: '通用表格视图（兜底）',
        engine: 'perspective',
        engineLabel: 'Perspective 2.3.2',
        confidence: 0,
        score: 0,
        scoreBreakdown: '无匹配规则，不计分',
        reason: '未匹配到专用规则，已提供通用表格视图。整理列结构（声明时间列或分类列）后可重新请求推荐。',
        prereq: '无特殊前提',
        offline: true,
        glyph: 'table',
        fallback: true
      }
    ]
  }
};

/* ---------- VisualizationSpec ---------- */

export const specVersions = [
  {
    version: 'v3',
    hash: 'sha256:7d21c9f0',
    time: '2026-08-18 09:41',
    author: '原力',
    summary: '切片索引 128，色图范围修正为 [−12, 486]，启用 dataZoom'
  },
  {
    version: 'v2',
    hash: 'sha256:a84e03b1',
    time: '2026-08-17 20:15',
    author: '原力',
    summary: '色图由 viridis 调整为 turbo，增强高应力区对比'
  },
  {
    version: 'v1',
    hash: 'sha256:f19b6d22',
    time: '2026-08-17 19:02',
    author: '系统（推荐生成）',
    summary: '基于推荐候选 #1（置信度 0.68）一键生成'
  }
];

export const specObject = {
  spec_id: 'vspec-0412',
  version: 'v3',
  artifact_id: 'A-1026',
  artifact_version: 'v4',
  chart_type: 'slice_heatmap',
  engine: 'echarts',
  encoding: {
    axis_x: 'dim_2（宽度）',
    axis_y: 'dim_1（高度）',
    color: 'sigma_vm'
  },
  slice: { axis: 0, index: 128, of: 3 },
  interactions: {
    colormap: 'turbo',
    colormap_range: { min: 486, max: 320 },
    data_zoom: true,
    tooltip_value: true
  }
};

export const specFieldErrors = [
  {
    path: 'interactions.colormap_range',
    message: '色图范围错误：最小值须小于最大值（min=486 ≥ max=320）',
    jsonKey: '"colormap_range"'
  }
];

export const incompatibleExample = {
  engine: 'echarts',
  kind: '体数据（FLD · volume）',
  compatible: ['vtkjs（尺寸 ≤ 64³）', 'trame（首选）']
};

/* ---------- Heatmap matrix for preview & report ---------- */

export function genHeatmap(rows, cols, seed) {
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  const m = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const cx = (c / cols - 0.5) * 2;
      const cy = (r / rows - 0.5) * 2;
      const base =
        0.62 +
        0.3 * Math.exp(-((cx - 0.25) ** 2 + (cy + 0.1) ** 2) * 2.6) -
        0.34 * Math.exp(-((cx + 0.45) ** 2 + (cy - 0.35) ** 2) * 3.2);
      row.push(Math.min(1, Math.max(0, base + (rand() - 0.5) * 0.09)));
    }
    m.push(row);
  }
  return m;
}

export const VIRIDIS = [
  '#440154', '#482878', '#3e4989', '#31688e', '#26828e',
  '#1f9e89', '#35b779', '#6ece58', '#b5de2b', '#fde725'
];

export function viridis(t) {
  const x = Math.min(1, Math.max(0, t)) * (VIRIDIS.length - 1);
  return VIRIDIS[Math.round(x)];
}

export const heatmapMatrix = genHeatmap(24, 32, 42);

/* ---------- Reports ---------- */

export const reports = [
  {
    id: 'rep-2026-0818-a',
    title: '机翼跨声速风洞试验 × CFD 对比验证报告',
    blocks: 9,
    status: 'partial',
    statusNote: '1 个块渲染失败，以错误占位块呈现',
    formats: ['HTML', 'PDF', 'PNG'],
    generatedAt: '2026-08-18 15:42',
    author: '李航',
    spec: 'rspec-1027 v2',
    sizeEstimateMB: 168,
    rawInlineMB: 152
  },
  {
    id: 'rep-2026-0814-b',
    title: '涡轮叶片热结构耦合分析周报',
    blocks: 12,
    status: 'succeeded',
    formats: ['HTML', 'PDF'],
    generatedAt: '2026-08-14 18:20',
    author: '原力',
    spec: 'rspec-1019 v1',
    sizeEstimateMB: 94,
    rawInlineMB: 88
  },
  {
    id: 'rep-2026-0812-c',
    title: '羽流扩散仿真初步结果',
    blocks: 6,
    status: 'succeeded',
    formats: ['HTML'],
    generatedAt: '2026-08-12 11:05',
    author: '张奕',
    spec: 'rspec-1003 v3',
    sizeEstimateMB: 41,
    rawInlineMB: 39
  },
  {
    id: 'rep-2026-0811-d',
    title: '加热板热分析（引用失效）',
    blocks: 5,
    status: 'failed',
    statusNote: '引用完整性检查失败，任务未启动',
    missingRefs: ['vspec-0388 v2（已删除）', 'A-1019 v1（已软删除，处于回收期）'],
    formats: [],
    generatedAt: '2026-08-11 09:48',
    author: '原力',
    spec: 'rspec-0997 v1',
    sizeEstimateMB: 0,
    rawInlineMB: 0
  }
];

export const reportStats = [
  { label: '本月导出报告', value: '128', unit: '份', delta: '+12.3%', dir: 'up', base: '环比上月' },
  { label: '生成任务成功率', value: '99.2', unit: '%', delta: '+0.4 pt', dir: 'up', base: '近 30 天' },
  { label: '平均生成耗时', value: '86', unit: 's', delta: '−9 s', dir: 'up', base: '10 块基准报告' },
  { label: '复现校验通过率', value: '100', unit: '%', delta: '持平', dir: 'flat', base: '同数据同 Spec 同引擎版本' }
];

export const generationTask = {
  id: 'task-8811',
  reportId: 'rep-2026-0818-a',
  state: 'running',
  timeline: [
    { time: '15:38:02', state: 'queued', desc: '提交任务 · 幂等键 idem-2026-0818-017' },
    { time: '15:38:06', state: 'running', desc: '引用完整性检查通过（4 Artifact / 6 Spec 版本均可达）' },
    { time: '15:40:31', state: 'running', desc: '块级渲染 7/9 完成 · 缓存命中 0' },
    { time: '—', state: 'pending', desc: '装配 → 产物归档' }
  ],
  blocks: [
    { id: '1-1', name: '文本块 · 摘要', status: 'done', engine: 'core.markdown@2.0.0' },
    { id: '1-2', name: '指标卡组 · 关键结论', status: 'done', engine: 'core.kpi-card@2.0.0' },
    { id: '2-1', name: '折线图 · Cp 分布对比', status: 'done', engine: 'chart.echarts-series@2.1.0' },
    { id: '2-2', name: '表格块 · 测点对比', status: 'done', engine: 'table.perspective@2.0.0' },
    { id: '3-1', name: '折线图 · 皮托管时序（降采样）', status: 'done', engine: 'chart.echarts-series@2.1.0' },
    { id: '4-1', name: '热力图 · 应力切片', status: 'done', engine: 'chart.echarts-matrix@2.1.0' },
    { id: '4-2', name: '热力图 · 应变切片（vtk.js 场景）', status: 'failed', error: '渲染超时：vtk.js 场景初始化 90 s 未就绪（A-1026 v2 切片轴配置）' },
    { id: '5-1', name: '快照块 · 三维流场（Trame 降级）', status: 'running', engine: 'scientific.field-scalar@2.1.0' },
    { id: '5-2', name: '文本块 · 降级说明', status: 'done', engine: 'core.markdown@2.0.0' }
  ]
};

/* ---------- Report content (viewer) ---------- */

export const reportContent = {
  title: '机翼跨声速风洞试验 × CFD 对比验证报告',
  id: 'rep-2026-0818-a',
  author: '李航',
  generatedAt: '2026-08-18 15:42:17',
  generator: 'VizReport v1.0.3',
  abstract:
    '本报告对比 Ma 0.85、迎角 2.0° 工况下风洞试验测量与 CFD 仿真的机翼表面压力分布，' +
    '评估压力系数 Cp 偏差、皮托管时序一致性与结构应力响应，用于阶段评审放行决策。',
  sections: [
    { id: 's1', title: '试验与仿真概况' },
    { id: 's2', title: '压力分布对比' },
    { id: 's3', title: '时序特征与降采样说明' },
    { id: 's4', title: '结构应力响应' },
    { id: 's5', title: '三维流场场景（降级说明）' }
  ],
  kpis: [
    { label: '最大 Cp 偏差', value: '3.2', unit: '%', trend: 'down', note: '目标 ≤ 5% · 达标' },
    { label: '压力 RMSE', value: '0.84', unit: 'kPa', trend: 'down', note: '186 个测点' },
    { label: '时序采样率', value: '2.0', unit: 'kHz', trend: 'flat', note: '缺口 4 周期已标注' },
    { label: '数据规模', value: '2.05', unit: 'M 点', trend: 'flat', note: 'CFD 表面点 + 试验测点' }
  ],
  overviewText: [
    '试验于 2026-08-10 在 2.4 m 跨声速风洞完成，Ma 0.85、迎角 2.0°、动压 41.2 kPa；',
    'CFD 采用 RANS（SST k-ω）模型，网格量 2.05 M 表面点。两类数据经解析、三级校验后登记为 Artifact，',
    '校验问题与忽略记录已写入 Manifest。全部可视化由确定性推荐生成，Spec 版本冻结于 rspec-1027 v2。'
  ],
  tableBlock: {
    note: '显示前 6 行 · 完整 100 行见离线产物（默认上限 100 行）',
    columns: ['测点', 'x/c', '试验 Cp', 'CFD Cp', '偏差 %', '判定'],
    rows: [
      ['PT-014', '0.08', '−1.142', '−1.178', '3.1', '通过'],
      ['PT-021', '0.15', '−1.536', '−1.601', '4.1', '关注'],
      ['PT-036', '0.32', '−0.928', '−0.942', '1.5', '通过'],
      ['PT-052', '0.48', '−0.611', '−0.598', '2.2', '通过'],
      ['PT-071', '0.66', '−0.324', '−0.335', '3.3', '通过'],
      ['PT-089', '0.84', '−0.128', '−0.119', '2.4', '通过']
    ]
  },
  degraded3d: {
    caption: '图 5-1 三维流场压力着色（原视图：Trame 服务端渲染 · 2,841,522 单元）',
    note: '导出产物无法承载服务端流式渲染，已按降级策略替换为确定性快照（1920×1080 @2x），降级事实记入 Manifest。相机、色标范围与切片位置已随发布状态冻结。',
    session: '会话已于 15:21 回收 · 重连成功（2/3 次尝试）'
  },
  errorBlock: {
    blockId: '4-2',
    title: '块渲染失败',
    reason: 'vtk.js 场景初始化超时（90 s）：A-1026 v2 的切片轴配置与引擎期望不一致',
    retry: '重试该块'
  },
  cpChart: {
    title: '图 2-1 压力系数 Cp 沿弦向分布（上表面）',
    xLabel: 'x/c',
    yLabel: 'Cp',
    series: [
      { name: '风洞试验', type: 'solid' },
      { name: 'CFD（SST k-ω）', type: 'dashed' }
    ],
    note: '悬停可查看逐点数值 · 图例可开关系列'
  },
  tsChart: {
    title: '图 3-1 皮托管压力 pitot_p1 时序',
    note: '186,000 → 46,500 点（LTTB 降采样，保留 ≤5 万点）· 降采样方法与比例已记入 Manifest'
  },
  heatmapChart: {
    title: '图 4-1 von Mises 应力切片（通道 0 · 切片索引 128/512）',
    colorbar: { min: '−12', max: '486', unit: 'MPa', colormap: 'turbo' }
  }
};

/* ---------- 报告内容（可读报告案例 · 数据驱动） ---------- */

/* 图 2-1：Cp 沿弦向分布（风洞试验 vs CFD）——确定性生成 */
export function genCpSeries(n = 64) {
  const exp = [];
  const cfd = [];
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1);
    const base = -1.62 * Math.exp(-x * 5.2) - 0.12 + 0.55 * x;
    exp.push(base + 0.05 * Math.sin(x * 42));
    cfd.push(base * 0.965 - 0.02 + 0.04 * Math.sin(x * 33 + 1.2));
  }
  return [exp, cfd];
}

/* 涡轮叶片：循环应力幅演化 */
export function genBladeStress(n = 48) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    out.push(512 - 96 * t + 18 * Math.sin(t * Math.PI * 7) + 5 * Math.sin(t * Math.PI * 31));
  }
  return out;
}

/* 羽流：轴线温度分布（核心流 / 卷吸混合流） */
export function genPlumeAxis(n = 60) {
  const core = [];
  const mixed = [];
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1);
    core.push(300 + 1840 * Math.exp(-x * 2.6) + 22 * Math.sin(x * 31));
    mixed.push(300 + 1350 * x * Math.exp(-x * 2.4) + 14 * Math.sin(x * 27));
  }
  return [core, mixed];
}

export const reportContents = {
  'rep-2026-0818-a': {
    id: 'rep-2026-0818-a',
    title: '机翼跨声速风洞试验 × CFD 对比验证报告',
    author: '李航',
    generatedAt: '2026-08-18 15:42:17',
    generator: 'VizReport v1.0.3',
    spec: 'rspec-1027 v2',
    status: 'partial',
    abstract:
      '本报告对比 Ma 0.85、迎角 2.0° 工况下风洞试验测量与 CFD 仿真的机翼表面压力分布，' +
      '评估压力系数 Cp 偏差、皮托管时序一致性与结构应力响应，用于阶段评审放行决策。',
    alert:
      '报告状态 partial：块 4-2（应变切片）渲染失败，已按错误占位块呈现；其余 8 块正常。失败原因与降级事实已记入 Manifest。',
    sections: [
      {
        id: 's1',
        title: '试验与仿真概况',
        blocks: [
          {
            id: '1-2',
            type: 'kpi',
            kpis: [
              { label: '最大 Cp 偏差', value: '3.2', unit: '%', trend: 'down', note: '目标 ≤ 5% · 达标' },
              { label: '压力 RMSE', value: '0.84', unit: 'kPa', trend: 'down', note: '186 个测点' },
              { label: '时序采样率', value: '2.0', unit: 'kHz', trend: 'flat', note: '缺口 4 周期已标注' },
              { label: '数据规模', value: '2.05', unit: 'M 点', trend: 'flat', note: 'CFD 表面点 + 试验测点' }
            ]
          },
          {
            id: '1-1',
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '试验于 2026-08-10 在 2.4 m 跨声速风洞完成，Ma 0.85、迎角 2.0°、动压 41.2 kPa；' +
              'CFD 采用 RANS（SST k-ω）模型，网格量 2.05 M 表面点。两类数据经解析、三级校验后登记为 Artifact，' +
              '校验问题与忽略记录已写入 Manifest。全部可视化由确定性推荐生成，Spec 版本冻结于 rspec-1027 v2。'
          }
        ]
      },
      {
        id: 's2',
        title: '压力分布对比',
        blocks: [
          {
            id: '2-1',
            type: 'line',
            engine: 'chart.echarts-series@2.1.0',
            caption: '图 2-1 压力系数 Cp 沿弦向分布（上表面） · 悬停可查看逐点数值 · 图例可开关系列',
            ariaLabel:
              '压力系数 Cp 沿弦向分布对比，风洞试验为实线、CFD 为虚线，二者在前缘吸力峰值处偏差最大约百分之四',
            series: [
              { name: '风洞试验', type: 'solid', data: genCpSeries()[0] },
              { name: 'CFD（SST k-ω）', type: 'dashed', data: genCpSeries()[1] }
            ],
            yFmt: 'dec1',
            xLabel: 'x/c',
            yLabel: 'Cp',
            xTicks: [
              { pos: 0, label: '0' },
              { pos: 25, label: '0.25' },
              { pos: 50, label: '0.50' },
              { pos: 75, label: '0.75' },
              { pos: 100, label: '1.0' }
            ]
          },
          {
            id: '2-2',
            type: 'table',
            engine: 'table.perspective@2.0.0',
            caption: '显示前 6 行 · 完整 100 行见离线产物（默认上限 100 行）',
            columns: ['测点', 'x/c', '试验 Cp', 'CFD Cp', '偏差 %', '判定'],
            rows: [
              ['PT-014', '0.08', '−1.142', '−1.178', '3.1', '通过'],
              ['PT-021', '0.15', '−1.536', '−1.601', '4.1', '关注'],
              ['PT-036', '0.32', '−0.928', '−0.942', '1.5', '通过'],
              ['PT-052', '0.48', '−0.611', '−0.598', '2.2', '通过'],
              ['PT-071', '0.66', '−0.324', '−0.335', '3.3', '通过'],
              ['PT-089', '0.84', '−0.128', '−0.119', '2.4', '通过']
            ]
          }
        ]
      },
      {
        id: 's3',
        title: '时序特征与降采样说明',
        blocks: [
          {
            id: '3-1',
            type: 'line',
            engine: 'chart.echarts-series@2.1.0',
            caption:
              '图 3-1 皮托管压力 pitot_p1 时序 · 186,000 → 46,500 点（LTTB 降采样，保留 ≤5 万点）· 降采样方法与比例已记入 Manifest',
            ariaLabel: '皮托管压力 pitot_p1 时序折线图，压力在 96 至 129 千帕之间波动，整体平稳',
            series: [{ name: 'pitot_p1（降采样后）', type: 'solid', data: tsPreview.series }],
            yFmt: 'int',
            xLabel: 't（s）',
            yLabel: 'kPa',
            height: 210,
            xTicks: [
              { pos: 0, label: '0' },
              { pos: 50, label: '46.5' },
              { pos: 100, label: '93.0' }
            ]
          }
        ]
      },
      {
        id: 's4',
        title: '结构应力响应',
        blocks: [
          {
            id: '4-1',
            type: 'heatmap',
            engine: 'chart.echarts-matrix@2.1.0',
            caption: '图 4-1 von Mises 应力切片（通道 0 · 切片索引 128/512）',
            ariaLabel: 'von Mises 应力切片热力图，左侧高应力区呈亮黄色约 486 兆帕，边缘为深紫色低值',
            matrix: heatmapMatrix,
            unit: { min: '-12', max: '486', name: 'MPa' }
          },
          {
            id: '4-2',
            type: 'error',
            blockId: '4-2',
            title: '块渲染失败',
            reason: 'vtk.js 场景初始化超时（90 s）：A-1026 v2 的切片轴配置与引擎期望不一致',
            retry: '重试该块'
          }
        ]
      },
      {
        id: 's5',
        title: '三维流场场景（降级说明）',
        blocks: [
          {
            id: '5-1',
            type: 'snapshot3d',
            engine: 'scientific.field-scalar@2.1.0',
            caption: '图 5-1 三维流场压力着色（原视图：Trame 服务端渲染 · 2,841,522 单元）',
            note:
              '导出产物无法承载服务端流式渲染，已按降级策略替换为确定性快照（1920×1080 @2x），降级事实记入 Manifest。' +
              '相机、色标范围与切片位置已随发布状态冻结。',
            ariaLabel: '涡轮叶片三维线框快照，五个翼型截面沿展向排列，中截面按压力着色',
            hud: [
              'Trame 2.21.3 · VTK 9.3.1',
              '2,841,522 单元',
              '原视图 ≥15 fps',
              '会话已于 15:21 回收 · 重连成功（2/3 次尝试）'
            ]
          },
          {
            id: '5-2',
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '本块为降级说明：三维流场在导出产物中以快照呈现，交互能力（旋转 / 剖切 / 色图切换）请回到资产页打开原视图使用。' +
              '降级策略与快照参数已冻结并记入 Manifest。'
          }
        ]
      }
    ]
  },

  'rep-2026-0814-b': {
    id: 'rep-2026-0814-b',
    title: '涡轮叶片热结构耦合分析周报',
    author: '原力',
    generatedAt: '2026-08-14 18:20:44',
    generator: 'VizReport v1.0.3',
    spec: 'rspec-1019 v1',
    status: 'succeeded',
    abstract:
      '本周报基于涡轮一级动叶的流-热-固耦合仿真，评估冷却通道优化方案下的叶片温度场、热应力演化与蠕变寿命裕度，支撑下周设计评审的放行决策。',
    alert: null,
    sections: [
      {
        id: 's1',
        title: '工况与关键结论',
        blocks: [
          {
            type: 'kpi',
            kpis: [
              { label: '前缘峰值温度', value: '1387', unit: 'K', trend: 'down', note: '较基线 −4.2% · 冷却优化生效' },
              { label: '最大热流密度', value: '412', unit: 'kW/m²', trend: 'flat', note: '驻点区 · 偏差 +1.8%' },
              { label: '最大 von Mises 应力', value: '512', unit: 'MPa', trend: 'down', note: '许用 640 MPa · 裕度 20%' },
              { label: '最小蠕变寿命', value: '1.24', unit: '×10⁴ h', trend: 'flat', note: '目标 ≥ 1.0×10⁴ h · 达标' }
            ]
          },
          {
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '本周期完成 3 套冷却通道方案的耦合迭代：进口燃气温度 1680 K、冷却空气量 12.5%、转速 12,600 rpm。' +
              '收敛判据为叶片壁温与金属温度残差 < 0.1%，全场计算在 40 个 CPU 核上耗时约 6.5 h。'
          },
          {
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '优化方案（蛇形肋 + 冲击孔组合）使前缘峰值温度较基线下降 58 K，热应力幅降低 9.7%；' +
              '蠕变寿命预测 1.24×10⁴ h，满足 1.0×10⁴ h 设计目标，三项关键指标均通过验收判据。'
          }
        ]
      },
      {
        id: 's2',
        title: '温度场与换热分析',
        blocks: [
          {
            type: 'heatmap',
            engine: 'chart.echarts-matrix@2.1.0',
            caption: '图 2-1 叶片中截面温度场（K · turbo 色图）',
            ariaLabel: '涡轮叶片中截面温度场热力图，前缘驻点区呈亮黄色约 1387 开尔文，尾缘区域温度较低',
            matrix: genHeatmap(24, 32, 77),
            unit: { min: '900', max: '1387', name: 'K' }
          },
          {
            type: 'table',
            engine: 'table.perspective@2.0.0',
            caption: '叶片表面监测点温度对比（前 6 点 · 完整 24 点见离线产物）',
            columns: ['监测点', '位置', '仿真值 K', '目标值 K', '偏差 %', '判定'],
            rows: [
              ['B-01', '前缘驻点', '1387', '1420', '−2.3', '通过'],
              ['B-02', '压力面 30% 弦长', '1251', '1280', '−2.3', '通过'],
              ['B-03', '吸力面 55% 弦长', '1214', '1240', '−2.1', '通过'],
              ['B-04', '尾缘', '1128', '1160', '−2.8', '通过'],
              ['B-05', '叶尖', '1296', '1300', '−0.3', '通过'],
              ['B-06', '叶根平台', '1180', '1220', '−3.3', '通过']
            ]
          },
          {
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '全表面 24 个监测点温度均低于目标上限，最大偏差出现在叶根平台（−3.3%）；' +
              '换热系数分布与上一周期试验修正后的经验关联式偏差在 ±6% 以内，温度场趋势合理。'
          }
        ]
      },
      {
        id: 's3',
        title: '热应力与蠕变演化',
        blocks: [
          {
            type: 'line',
            engine: 'chart.echarts-series@2.1.0',
            caption: '图 3-1 循环应力幅随启动-稳态-停机循环演化（48 个载荷步）',
            ariaLabel: '循环应力幅折线图，从 512 兆帕随循环逐渐下降至约 416 兆帕，并带小幅波动',
            series: [{ name: 'von Mises 应力幅', type: 'solid', data: genBladeStress() }],
            yFmt: 'int',
            xLabel: '循环步',
            yLabel: 'MPa',
            height: 220,
            xTicks: [
              { pos: 0, label: '0' },
              { pos: 50, label: '24' },
              { pos: 100, label: '48' }
            ]
          },
          {
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '应力幅在启动初期最高（512 MPa），随载荷循环稳定至约 416 MPa；蠕变损伤按 Larson–Miller 参数评估，' +
              '热点寿命最低值出现在前缘驻点区，为 1.24×10⁴ h，满足设计寿命要求。'
          }
        ]
      },
      {
        id: 's4',
        title: '结构完整性评估',
        blocks: [
          {
            type: 'table',
            engine: 'table.perspective@2.0.0',
            caption: '各冷却通道方案安全裕度汇总',
            columns: ['方案', '峰值壁温 K', '应力幅 MPa', '蠕变寿命 ×10⁴ h', '判定'],
            rows: [
              ['基线（无肋）', '1445', '567', '0.86', '不通过'],
              ['蛇形肋', '1401', '528', '1.05', '通过'],
              ['冲击孔', '1396', '522', '1.11', '通过'],
              ['蛇形肋 + 冲击孔（选定）', '1387', '512', '1.24', '通过']
            ]
          },
          {
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '推荐采用「蛇形肋 + 冲击孔」组合方案进入下一阶段：峰值壁温、应力幅与蠕变寿命三项指标均满足设计要求，' +
              '且加工工艺与现有产线兼容。基线方案蠕变寿命 0.86×10⁴ h 不达标，不建议保留。'
          }
        ]
      },
      {
        id: 's5',
        title: '三维温度场快照',
        blocks: [
          {
            type: 'snapshot3d',
            engine: 'scientific.field-scalar@2.1.0',
            caption: '图 5-1 叶片温度场着色（原视图：Trame 服务端渲染）',
            note:
              '导出产物以确定性快照替代交互视图（1920×1080 @2x）；温度色标范围 [900, 1387] K，' +
              '相机与切片位置已随发布状态冻结。',
            ariaLabel: '涡轮叶片三维温度场线框快照，叶片表面按温度着色',
            hud: [
              'Trame 2.21.3 · VTK 9.3.1',
              '1,204,338 单元',
              '原视图 ≥12 fps',
              '会话已回收 · 快照按 Manifest 参数重放'
            ]
          },
          {
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '三维视图的交互能力（旋转 / 剖切 / 色图切换）请在资产页 A-1028 打开原视图使用；' +
              '本报告内嵌快照用于离线阅读与归档。'
          }
        ]
      }
    ]
  },

  'rep-2026-0812-c': {
    id: 'rep-2026-0812-c',
    title: '羽流扩散仿真初步结果',
    author: '张奕',
    generatedAt: '2026-08-12 11:05:29',
    generator: 'VizReport v1.0.2',
    spec: 'rspec-1003 v3',
    status: 'succeeded',
    abstract:
      '本报告给出拉瓦尔喷管欠膨胀喷流在静压比 3.2 工况下的初步仿真结果：羽流核心长度、轴线温度衰减与出口截面温度场，为喷管型面迭代提供数据支撑。',
    alert: null,
    sections: [
      {
        id: 's1',
        title: '仿真设置与总体结论',
        blocks: [
          {
            type: 'kpi',
            kpis: [
              { label: '羽流核心长度', value: '6.4', unit: 'm', trend: 'flat', note: 'Ma 2.0 · 欠膨胀喷流' },
              { label: '轴线峰值温度', value: '2140', unit: 'K', trend: 'down', note: '较上一版 −3.1%' },
              { label: '最大马赫数', value: '2.6', unit: '—', trend: 'flat', note: '位于马赫盘后' },
              { label: '网格规模', value: '1.8', unit: 'M 单元', trend: 'flat', note: '三套网格 · GCI < 5%' }
            ]
          },
          {
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '采用 RANS（k-ε 可实现模型）对喷管内外流场统一求解：喷管出口 Ma 2.0、静压比 NPR 3.2、环境压力 101.3 kPa。' +
              '三套网格（0.9 / 1.8 / 3.6 M 单元）GCI 收敛指标 < 5%，本报告结果以中网格为准。'
          }
        ]
      },
      {
        id: 's2',
        title: '轴线温度衰减',
        blocks: [
          {
            type: 'line',
            engine: 'chart.echarts-series@2.1.0',
            caption: '图 2-1 轴线温度分布：核心流与卷吸混合流（0–10 m）',
            ariaLabel:
              '羽流轴线温度分布折线图，核心流温度从 2140 开尔文沿轴向指数衰减，卷吸混合流温度先升后降',
            series: [
              { name: '核心流', type: 'solid', data: genPlumeAxis()[0] },
              { name: '卷吸混合流', type: 'dashed', data: genPlumeAxis()[1] }
            ],
            yFmt: 'int',
            xLabel: '轴向距离（m）',
            yLabel: 'K',
            height: 220,
            xTicks: [
              { pos: 0, label: '0' },
              { pos: 50, label: '5.0' },
              { pos: 100, label: '10.0' }
            ]
          }
        ]
      },
      {
        id: 's3',
        title: '出口截面温度场',
        blocks: [
          {
            type: 'heatmap',
            engine: 'chart.echarts-matrix@2.1.0',
            caption: '图 3-1 距喷口 2.5 m 处截面温度场（K · turbo 色图）',
            ariaLabel: '羽流截面温度场热力图，中心高温区呈亮黄色约 2100 开尔文，向外围逐渐过渡为深色低温区',
            matrix: genHeatmap(24, 32, 101),
            unit: { min: '300', max: '2140', name: 'K' }
          }
        ]
      },
      {
        id: 's4',
        title: '阶段结论与后续计划',
        blocks: [
          {
            type: 'table',
            engine: 'table.perspective@2.0.0',
            caption: '关键验证项与阶段目标对照',
            columns: ['验证项', '当前结果', '阶段目标', '判定'],
            rows: [
              ['核心长度', '6.4 m', '6.0–7.0 m', '通过'],
              ['轴线峰值温度', '2140 K', '≤ 2200 K', '通过'],
              ['GCI 收敛指标', '4.2%', '< 5%', '通过'],
              ['卷吸率', '0.31', '≥ 0.30', '通过'],
              ['试验对比', '待 09 月风洞试验', '计划内', '关注']
            ]
          },
          {
            type: 'prose',
            engine: 'core.markdown@2.0.0',
            text:
              '初步结果表明当前喷管型面满足核心长度与温度上限要求；下一步计划：9 月风洞试验数据回流后开展 CFD/试验对比，' +
              '并评估辐射模型对远场温度预测的影响，形成下一版对比报告。'
          }
        ]
      }
    ]
  }
};

/* ---------- Manifest ---------- */

export const manifest = {
  reportId: 'rep-2026-0818-a',
  title: '机翼跨声速风洞试验 × CFD 对比验证报告',
  generatedAt: '2026-08-18 15:42:17',
  generator: 'VizReport v1.0.3',
  artifacts: [
    { id: 'A-1024', name: '机翼表面压力分布（CFD）', kind: '表格', format: 'CSV', sha256: '9f3a12d4e8b7c601', size: '812.4 MB', version: 'v2', schemaHash: 'sch:71c0aa92', validation: '1 warning（large 标志）· 1 info', ignored: '—' },
    { id: 'A-1025', name: '风洞皮托管压力时序', kind: '时序', format: 'CSV', sha256: '4c81f0a9d23e7b55', size: '96.2 MB', version: 'v1', schemaHash: 'sch:3d5e1f08', validation: '2 warning · 1 info', ignored: '1 条（iss-2102，张奕，2026-08-17）' },
    { id: 'A-1026', name: '应力张量（循环 118）', kind: '张量', format: 'NPZ', sha256: 'b72e94c1f6a80d33', size: '3.0 MB', version: 'v4', schemaHash: 'sch:9b62d3c4', validation: '1 warning（NaN 12 个）', ignored: '—' }
  ],
  specs: [
    { id: 'vspec-0401', version: 'v2', hash: 'sha256:2f8c1a90' },
    { id: 'vspec-0407', version: 'v1', hash: 'sha256:cc41e7b2' },
    { id: 'vspec-0412', version: 'v3', hash: 'sha256:7d21c9f0' },
    { id: 'rspec-1027', version: 'v2', hash: 'sha256:e05a8d13' }
  ],
  engines: [
    { name: 'echarts', version: '5.5.1', role: '2D 交互图表（SVG 渲染，本地打包）' },
    { name: 'perspective', version: '2.3.2', role: '流式表格透视' },
    { name: 'vtk.js', version: '32.1.1', role: '块 4-2 渲染失败，未产出' },
    { name: 'trame / VTK', version: '2.21.3 / 9.3.1', role: '三维场景快照截取（服务端）' }
  ],
  params: [
    { k: '降采样方法', v: 'LTTB · pitot_p1 186,000 → 46,500 点（比例 4:1）' },
    { k: '色图范围', v: '图 4-1：[−12, 486] MPa（turbo）' },
    { k: '随机数种子', v: '20260818（固定）' },
    { k: '快照分辨率', v: '1920 宽 · 像素密度 2x' },
    { k: '生成端环境', v: 'Ubuntu 22.04 · Node 20.15.1 · 服务端渲染集群 render-node-3' }
  ],
  degradations: [
    { block: '5-1', type: '快照替代交互视图', reason: 'Trame 服务端流式渲染无法离线内嵌，导出产物使用确定性快照' },
    { block: '4-2', type: '错误占位块替代渲染失败块', reason: 'vtk.js 场景初始化超时（90 s），块以占位块呈现，报告标记 partial' }
  ],
  checksum: 'sha256:a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'
};

export const verifyResults = {
  passed: {
    state: 'passed',
    title: '复现校验通过',
    desc: '按 Manifest 取回同版本 Artifact 与 Spec，以相同引擎版本重新渲染，9 个块逐块内容哈希一致。',
    detail: '一致块 9/9 · 耗时 41 s · 引擎版本全部可用'
  },
  diff: {
    state: 'diff',
    title: '复现校验未通过：1 个块存在差异',
    desc: '块 2-1（折线图 · Cp 分布对比）内容哈希不一致，现场已保留供审计。',
    detail: [
      { block: '2-1', original: 'sha256:8c1f…a204', reproduced: 'sha256:7e9b…c118' }
    ]
  },
  unavailable: {
    state: 'unavailable',
    title: '无法复现：vtk.js 版本 31.0.2 不可用',
    desc: '渲染引擎历史版本不可得，按规则明确返回「不可复现」，不静默降级比对。',
    detail: '受影响块：4-2（引用 vtk.js 31.0.2）· 其余块未比对'
  }
};

/* ---------- Tasks (topbar & drawers) ---------- */

export const runningTasks = [
  { id: 'task-8811', kind: '报告生成', target: 'rep-2026-0818-a', state: 'running' },
  { id: 'task-8813', kind: '导出（离线 HTML + PDF）', target: 'rep-2026-0814-b', state: 'running' },
  { id: 'task-8814', kind: '解析', target: 'heater_plate_v2.stl', state: 'queued' }
];

export const assetStats = [
  { label: '数据资产总数', value: '11', unit: '个', delta: '+5', dir: 'up', base: '近 7 天' },
  { label: '校验通过率', value: '50', unit: '%', delta: '−12.5 pt', dir: 'down', base: '1 个 error 阻断中' },
  { label: '存储用量', value: '4.2', unit: 'GB', delta: '配额 50 GB', dir: 'flat', base: '租户级配额' },
  { label: '进行中任务', value: '3', unit: '个', delta: '1 排队', dir: 'flat', base: '并发上限 10' }
];

/* ---------- 数据类型目录（推荐页 · 后端 /api/catalog 的内置回退） ---------- */

export const builtinCatalog = [
  {
    kind: 'table',
    label: '表格',
    glyph: 'table',
    family: 'PLT',
    definition: '二维结构化行 × 列数据，含数值/文本列混合，可含时间列',
    methods: [
      { name: '流式表格透视（>10 万行）', engine: 'perspective', engineLabel: 'Perspective 2.3.2', note: '虚拟化 + 分组聚合，离线内嵌', offline: true },
      { name: '统计图表 + 表格', engine: 'echarts', engineLabel: 'ECharts SVG', note: '散点/直方图/相关性', offline: true },
      { name: '通用表格视图（兜底）', engine: 'perspective', engineLabel: 'Perspective 2.3.2', note: '未命中专用规则时', offline: true }
    ],
    cases: [
      { artifactId: 'A-1024', name: '机翼表面压力分布（CFD）· 205 万行流式透视', url: 'http://127.0.0.1:8050/cp-survey', model_url: null },
      { artifactId: 'A-1032', name: '仿真运行日志（未整理）· 兜底表格视图', url: null, model_url: null }
    ]
  },
  {
    kind: 'timeseries',
    label: '时序',
    glyph: 'line',
    family: 'PLT',
    definition: '含单调时间列的多通道采样序列（如传感器/风洞采集）',
    methods: [
      { name: '多通道时序图', engine: 'echarts', engineLabel: 'ECharts SVG', note: '折线 + 逐通道统计', offline: true }
    ],
    cases: [
      { artifactId: 'A-1025', name: '风洞皮托管压力时序 · 186k 点 × 9 通道', url: 'http://127.0.0.1:8050/pitot-ts', model_url: null }
    ]
  },
  {
    kind: 'tensor',
    label: '张量',
    glyph: 'heatmap',
    family: 'PLT',
    definition: '≥3 维数值数组（如应力张量分量 × 空间切片）',
    methods: [
      { name: '分量切片热力图（逐层）', engine: 'echarts', engineLabel: 'ECharts 5.5.1', note: '逐层浏览，离线内嵌', offline: true },
      { name: '等值面 / 体渲染（升级）', engine: 'vtkjs', engineLabel: 'vtk.js 32.1.1', note: '确认轴为空间坐标后', offline: true }
    ],
    cases: [
      { artifactId: 'A-1026', name: '应力张量（循环 118）· 切片热力图', url: 'http://127.0.0.1:8050/stress-tensor', model_url: null }
    ]
  },
  {
    kind: 'mesh',
    label: '网格',
    glyph: 'mesh',
    family: 'GEO',
    definition: '几何网格：纯几何（无场变量）或携带标量场（着色）',
    methods: [
      { name: 'Online3DViewer 三维查看', engine: 'o3dv', engineLabel: 'Online3DViewer', note: '旋转、缩放、复位、边线、背景与全屏', offline: true }
    ],
    cases: [
      { artifactId: 'A-1031', name: '机翼表面几何（PLY）· Online3DViewer', url: null, model_url: 'http://127.0.0.1:8091/api/artifact/A-1031/file/wing_surface_geometry.ply' },
      { artifactId: 'A-1033', name: '拉瓦尔喷管几何（OBJ）· Online3DViewer', url: null, model_url: 'http://127.0.0.1:8091/api/artifact/A-1033/file/nozzle_geometry.obj' },
      { artifactId: 'A-1027', name: '涡轮叶片几何网格 · Online3DViewer', url: null, model_url: 'http://127.0.0.1:8091/api/artifact/A-1027/representation/o3dv.glb' }
    ]
  },
  {
    kind: 'field',
    label: '场',
    glyph: 'field',
    family: 'FLD',
    definition: '附着于几何的物理量场（声明为场但无场变量将被阻断）',
    methods: [
      { name: '三维着色网格 + 标量色图', engine: 'trame', engineLabel: 'Trame 2.21.3 · VTK 9.3.1', note: '按场变量着色', offline: false }
    ],
    cases: [
      { artifactId: 'A-1030', name: '加热板表面（声明为场）· 名实不符阻断示例', url: null, model_url: null }
    ]
  },
  {
    kind: 'volume',
    label: '体数据',
    glyph: 'volume',
    family: 'FLD',
    definition: '规则/非规则网格上的三维空间标量场（如温度/密度）',
    methods: [
      { name: '体渲染 + 等值面（三维）', engine: 'trame', engineLabel: 'Trame + vtk.js', note: '观察内部结构；等值面勾勒界面', offline: false },
      { name: '同源正交切片热力图', engine: 'echarts', engineLabel: 'ECharts SVG', note: '由同一体数据生成静态证据', offline: true }
    ],
    cases: [
      { artifactId: 'A-1028', name: '燃烧室温度体数据 · 体渲染', url: 'http://127.0.0.1:8090/?view=fld', model_url: null }
    ]
  },
  {
    kind: 'trajectory',
    label: '轨迹',
    glyph: 'trajectory',
    family: 'ENT',
    definition: '含空间坐标与帧序的粒子/实体运动轨迹',
    methods: [
      { name: '三维轨迹管束（着色）', engine: 'trame', engineLabel: 'Trame + vtk.js', note: '按速度/温度着色呈现演化', offline: false },
      { name: '轨迹投影散点 / 位移-时间图', engine: 'echarts', engineLabel: 'ECharts SVG', note: '同源二维统计视角', offline: true }
    ],
    cases: [
      { artifactId: 'A-1029', name: '羽流粒子轨迹 · 900 条 × 160 帧', url: 'http://127.0.0.1:8090/?view=ent', model_url: null }
    ]
  }
];

/* ---------- 可视化方法注册表（Spec 页 · 后端 /api/specs 的内置回退） ---------- */

export const builtinSpecs = [
  {
    family: 'PLT',
    label: '绘图（PLT）',
    defaultEngine: 'ECharts @2.1.0（表格类走 Perspective）',
    types: [
      { name: 'scalar', label: '标量', methods: ['指标卡（KPI Card）', '数值面板'], engine: 'core.kpi-card@2.0.0', status: 'available' },
      { name: 'table', label: '表格', methods: ['流式表格透视', '通用表格视图'], engine: 'Perspective 2.3.2', status: 'available' },
      { name: 'series', label: '时序', methods: ['折线图', '面积图', '频谱图（FFT）'], engine: 'chart.echarts-series@2.1.0', status: 'available' },
      { name: 'distribution', label: '分布', methods: ['直方图', '箱线图', '小提琴图'], engine: 'ECharts 5.5.1', status: 'available' },
      { name: 'ensemble', label: '集合', methods: ['曲线族叠加', '包络带'], engine: 'ECharts 5.5.1', status: 'available' },
      { name: 'uncertainty', label: '不确定性', methods: ['误差棒', '置信区间带'], engine: 'ECharts 5.5.1', status: 'available' },
      { name: 'matrix', label: '矩阵', methods: ['热力图矩阵', '相关矩阵图'], engine: 'chart.echarts-matrix@2.1.0', status: 'available' },
      { name: 'tensor', label: '张量', methods: ['切片热力图（逐层）', '分量分面'], engine: 'ECharts 5.5.1', status: 'available' },
      { name: 'optimization', label: '优化', methods: ['平行坐标图', '帕累托前沿图'], engine: 'ECharts 5.5.1', status: 'planned' }
    ]
  },
  {
    family: 'FLD',
    label: '场（FLD）',
    defaultEngine: 'VTK/Trame 在线；vtk.js 离线',
    types: [
      { name: 'raster', label: '栅格场', methods: ['着色网格', '轮廓线/填充'], engine: 'Trame 2.21.3 · VTK 9.3.1', status: 'available' },
      { name: 'volume', label: '体数据', methods: ['体渲染', '等值面', '正交切片'], engine: 'Trame + vtk.js', status: 'available' },
      { name: 'field', label: '场', methods: ['三维着色网格 + 标量色图', '切片/直方图'], engine: 'Trame + vtk.js', status: 'available' }
    ]
  },
  {
    family: 'ENT',
    label: '实体（ENT）',
    defaultEngine: 'Trame + vtk.js 在线；vtk.js 离线',
    types: [
      { name: 'point_set', label: '点集', methods: ['三维点云（按属性着色）'], engine: 'Trame + vtk.js', status: 'available' },
      { name: 'trajectory', label: '轨迹', methods: ['三维轨迹管束', '投影散点/位移-时间'], engine: 'Trame + vtk.js', status: 'available' },
      { name: 'graph', label: '图', methods: ['节点-边拓扑图'], engine: 'vtk.js', status: 'planned' }
    ]
  },
  {
    family: 'GEO',
    label: '几何（GEO）',
    defaultEngine: 'Online3DViewer（浏览器端，默认线框）',
    types: [
      { name: 'polyline', label: '多段线', methods: ['三维线框展示'], engine: 'Online3DViewer', status: 'available' },
      { name: 'surface', label: '曲面', methods: ['三维查看（PLY/OBJ/STL）'], engine: 'Online3DViewer', status: 'available' },
      { name: 'solid_boundary', label: '实体边界', methods: ['三维查看 + 边线检查'], engine: 'Online3DViewer', status: 'available' },
      { name: 'structured', label: '结构化网格', methods: ['表面提取后浏览'], engine: 'Online3DViewer', status: 'available' },
      { name: 'unstructured', label: '非结构化网格', methods: ['表面提取后浏览'], engine: 'Online3DViewer', status: 'available' },
      { name: 'multiblock', label: '多块网格', methods: ['分块展示 + 装配体结构'], engine: 'Online3DViewer', status: 'planned' }
    ]
  },
  {
    family: 'ASSET',
    label: '资源（ASSET）',
    defaultEngine: '浏览器原生渲染（规划中）',
    types: [
      { name: 'text_document', label: '文本文档', methods: ['Markdown 渲染'], engine: 'core.markdown@2.0.0', status: 'available' },
      { name: 'image', label: '图片', methods: ['静态图/快照内嵌'], engine: 'browser-native', status: 'available' },
      { name: 'video', label: '视频', methods: ['流式播放内嵌'], engine: 'browser-native', status: 'planned' }
    ]
  }
];
