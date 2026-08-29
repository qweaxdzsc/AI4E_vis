/* ============================================================
   AI4E VizReport — 后端连接配置
   后端由 backend/run.py 统一编排：
     trame 3D（FLD/ENT）       -> http://127.0.0.1:8090   客户端 vtk.js 渲染
     解析 / 推荐 / 上传 API     -> http://127.0.0.1:8091   FastAPI
   GEO 纯几何浏览器端查看       -> Online3DViewer（自托管 public/3dviewer/）
   ============================================================ */

export const TRAME_BASE = import.meta.env.VITE_TRAME_BASE || 'http://127.0.0.1:8090';
// Local Vite development and preview use the same-origin /api proxy. This keeps
// the app usable in embedded browsers that block direct localhost cross-port
// requests. Deployments can still point at a remote API with VITE_API_BASE.
export const API_BASE = import.meta.env.VITE_API_BASE || '';

/* Online3DViewer 自托管嵌入页（模型经同源 API 代理提供） */
export const O3DV_EMBED = `${import.meta.env.BASE_URL}3dviewer/embed.html`;

export function artifactFileUrl(artifactId, fileName) {
  return `${API_BASE}/api/artifact/${encodeURIComponent(artifactId)}/file/${encodeURIComponent(fileName)}`;
}

export function o3dvEmbedUrl(modelUrl, parameters = {}) {
  const entries = new URLSearchParams();
  entries.set('model', modelUrl);
  const copy = (key, value) => { if (value !== undefined && value !== null && value !== '') entries.set(key, Array.isArray(value) ? value.join(',') : String(value)); };
  copy('background', parameters.background_color);
  copy('material', parameters.material_color);
  copy('edges', parameters.show_edges);
  copy('projection', parameters.camera_projection);
  copy('camera', parameters.camera_position);
  copy('target', parameters.camera_target);
  copy('up', parameters.up_axis);
  copy('fit', parameters.auto_fit);
  return `${O3DV_EMBED}#${entries.toString()}`;
}

/* artifact_id -> 后端可视化入口（标题与 mockData 声明一致） */
export const BACKEND_VIZ = {
  // FLD / ENT：trame + vtk.js 客户端渲染（按 ?view= 深链接）
  'A-1028': { engine: 'trame', title: '燃烧室温度体数据', url: `${TRAME_BASE}/?view=volume` },
  'A-1029': { engine: 'trame', title: '羽流粒子轨迹', url: `${TRAME_BASE}/?view=trajectory` },
  'A-1108': { engine: 'trame', title: '涡轮叶片压力场', url: `${TRAME_BASE}/?view=field` },
  'A-1115': { engine: 'trame', title: 'Miller 托卡马克静电势时序场', url: `${TRAME_BASE}/?view=miller_field` },
  // GEO：Online3DViewer；VTU 使用后端提取的 GLB 表示。
  'A-1027': { engine: 'o3dv', title: '涡轮叶片几何网格', representation: 'o3dv.glb' },
  // GEO 纯几何：Online3DViewer 浏览器端查看（模型经 API 文件端点提供）
  'A-1031': { engine: 'o3dv', title: '机翼表面几何（PLY）', fileName: 'wing_surface_geometry.ply' },
  'A-1033': { engine: 'o3dv', title: '拉瓦尔喷管几何（OBJ）', fileName: 'nozzle_geometry.obj' },
  'A-1114': { engine: 'o3dv', title: '聚变站几何', representation: 'o3dv.glb' }
};

export const ENGINE_LABEL = {
  trame: 'Trame + vtk.js（客户端渲染）',
  o3dv: 'Online3DViewer（浏览器端）'
};

export function backendViz(artifactId) {
  return BACKEND_VIZ[artifactId] ?? null;
}

/* 解析 / 推荐 / 上传 API 封装 */
export async function apiParse(artifactId) {
  const res = await fetch(`${API_BASE}/api/artifact/${artifactId}/parse`);
  if (!res.ok) throw new Error(`parse ${artifactId} -> ${res.status}`);
  return res.json();
}

export async function apiRecommend(artifactId) {
  const res = await fetch(`${API_BASE}/api/artifact/${artifactId}/recommend`);
  if (!res.ok) throw new Error(`recommend ${artifactId} -> ${res.status}`);
  return res.json();
}

export async function apiUpload(file, declaredKind) {
  const form = new FormData();
  form.append('files', file);
  if (declaredKind) form.append('declared_kind', declaredKind);
  const res = await fetch(`${API_BASE}/api/artifacts`, { method: 'POST', body: form });
  if (!res.ok) {
    let msg = `upload -> ${res.status}`;
    try {
      const body = await res.json();
      if (body.detail) msg = body.detail;
    } catch {
      /* keep default message */
    }
    throw new Error(msg);
  }
  const body = await res.json();
  return body.items?.[0] ?? body;
}

export async function apiHealth() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${API_BASE}/api/health`, { signal: controller.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/* 数据类型目录（19 类 × 推荐方法 × 可运行案例） */
export async function apiCatalog() {
  const res = await fetch(`${API_BASE}/api/catalog`);
  if (!res.ok) throw new Error(`catalog -> ${res.status}`);
  const body = await res.json();
  if (body?.counts?.families !== 5 || body?.counts?.kinds !== 19 || body?.counts?.functions !== 23) {
    throw new Error('catalog revision mismatch: expected 5/19/23');
  }
  return body;
}

/* 可视化方法注册表（5 大类） */
export async function apiSpecs() {
  const res = await fetch(`${API_BASE}/api/specs`);
  if (!res.ok) throw new Error(`specs -> ${res.status}`);
  const body = await res.json();
  if (!Array.isArray(body?.functions) || body.functions.length !== 23) throw new Error('function registry revision mismatch: expected 23 functions');
  return body;
}

async function apiJson(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  const externalSignal = options.signal;
  const abortFromExternal = () => controller.abort();
  externalSignal?.addEventListener('abort', abortFromExternal, { once: true });
  try {
    const res = await fetch(`${API_BASE}${path}`, { ...options, signal: controller.signal });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      const error = new Error(body?.detail?.message || body?.detail || `${path} -> ${res.status}`);
      error.status = res.status;
      error.detail = body?.detail;
      throw error;
    }
    return body;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', abortFromExternal);
  }
}

export const apiArtifacts = async () => {
  const body = await apiJson('/api/artifacts');
  return {
    ...body,
    items: Array.isArray(body?.items) ? body.items : Array.isArray(body?.artifacts) ? body.artifacts : []
  };
};
export const apiArtifact = (artifactId) => apiJson(`/api/artifacts/${encodeURIComponent(artifactId)}`);
export const apiArtifactRecommendations = (artifactId) => apiJson(`/api/artifacts/${encodeURIComponent(artifactId)}/recommendations`);
export const apiAnalyzeArtifact = (artifactId) => apiJson(`/api/artifacts/${encodeURIComponent(artifactId)}/analyze`, { method: 'POST' });
export const apiClassifyArtifact = (artifactId, payload) => apiJson(`/api/artifacts/${encodeURIComponent(artifactId)}/classification`, {
  method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
});
export const apiCreateArtifactVisualization = (artifactId, payload) => apiJson(`/api/artifacts/${encodeURIComponent(artifactId)}/visualizations`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
});
export const apiPreviewArtifactVisualization = (artifactId, payload, signal) => apiJson(`/api/artifacts/${encodeURIComponent(artifactId)}/visualizations/preview`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal
});
export const apiVisualizations = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  });
  return apiJson(`/api/visualizations${params.size ? `?${params}` : ''}`);
};
export const apiVisualization = (visualizationId) => apiJson(`/api/visualizations/${encodeURIComponent(visualizationId)}`);
export const apiRendererHealth = () => apiJson('/api/renderer-health');
export const apiExample = (artifactId, recommendationId) => apiJson(`/api/examples/${encodeURIComponent(artifactId)}${recommendationId ? `?recommendation_id=${encodeURIComponent(recommendationId)}` : ''}`);
export const apiReports = () => apiJson('/api/reports');
export const apiReport = (reportId) => apiJson(`/api/reports/${encodeURIComponent(reportId)}`);
export const apiReportSnapshot = (snapshotReportId, version) => apiJson(`/api/report-snapshots/${encodeURIComponent(snapshotReportId)}/versions/${encodeURIComponent(version)}`);
export const apiCreateReport = (payload) => apiJson('/api/reports', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
});
export const apiReportDraft = (reportId) => apiJson(`/api/reports/${encodeURIComponent(reportId)}/draft`);
export const apiSaveReportDraft = (reportId, payload) => apiJson(`/api/reports/${encodeURIComponent(reportId)}/draft`, {
  method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
});
export const apiFreezeReport = (reportId, payload = {}) => apiJson(`/api/reports/${encodeURIComponent(reportId)}/versions`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
});
export const apiDuplicateReport = (reportId, payload = {}) => apiJson(`/api/reports/${encodeURIComponent(reportId)}/duplicate`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
});
export const apiCreateReportExport = (reportId, payload) => apiJson(`/api/reports/${encodeURIComponent(reportId)}/exports`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
});
export const apiReportExport = (exportId) => apiJson(`/api/report-exports/${encodeURIComponent(exportId)}`);
export const apiRetryReportExport = (exportId) => apiJson(`/api/report-exports/${encodeURIComponent(exportId)}/retry`, { method: 'POST' });
export const apiQuartoHealth = () => apiJson('/api/quarto/health');
export const reportExportDownloadUrl = (exportId) => `${API_BASE}/api/report-exports/${encodeURIComponent(exportId)}/download`;
export const apiVisualizationSpecs = () => apiJson('/api/visualization-specs');
export const apiVisualizationSpecVersions = (specId) => apiJson(`/api/visualization-specs/${encodeURIComponent(specId)}/versions`);
export const apiVisualizationSpecVersion = (specId, version) => apiJson(`/api/visualization-specs/${encodeURIComponent(specId)}/versions/${version}`);
export const apiCreateVisualizationSpec = (payload) => apiJson('/api/visualization-specs', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
});
export const apiAppendVisualizationSpec = (specId, payload) => apiJson(`/api/visualization-specs/${encodeURIComponent(specId)}/versions`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
});

export function o3dvRepresentationUrl(artifactId) {
  return `${API_BASE}/api/artifact/${encodeURIComponent(artifactId)}/representation/o3dv.glb`;
}
