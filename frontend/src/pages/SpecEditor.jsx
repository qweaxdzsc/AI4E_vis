import React, { useEffect, useMemo, useState } from 'react';
import {
  Select, Button, Tag, InputNumber, Switch, Slider, Timeline, Alert, Space,
  Tooltip, message, Divider
} from 'antd';
import {
  SaveOutlined, ReloadOutlined, PlusOutlined, HistoryOutlined,
  ExclamationCircleFilled, WarningOutlined, ApiOutlined, AppstoreOutlined
} from '@ant-design/icons';
import { specObject, specVersions as initialVersions, heatmapMatrix, builtinSpecs } from '../data/mockData.js';
import { apiSpecs } from '../config/backend.js';
import { Heatmap } from '../components/ChartPrimitives.jsx';

/* ---------- tiny JSON syntax highlighter ---------- */

function tokenizeLine(line, key) {
  const re = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b|([{}[\],:])/g;
  const out = [];
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) out.push(<span key={`${key}-p${i++}`} data-qoder-id="qel-span-3609e520" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-3609e520&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:22,&quot;column&quot;:34}}">{line.slice(last, m.index)}</span>);
    if (m[1] !== undefined) {
      out.push(
        <span key={`${key}-s${i++}`} className={m[2] ? 'json-key' : 'json-str'} data-qoder-id="qel-span-3909e9d9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-3909e9d9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:25,&quot;column&quot;:9}}">
          {m[1]}
        </span>
      );
      if (m[2]) out.push(<span key={`${key}-c${i++}`} data-qoder-id="qel-span-3809e846" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-3809e846&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:29,&quot;column&quot;:26}}">{m[2]}</span>);
    } else if (m[3] !== undefined) {
      out.push(<span key={`${key}-n${i++}`} className="json-num" data-qoder-id="qel-json-num-4d3aeb64" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-json-num-4d3aeb64&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;json-num&quot;,&quot;loc&quot;:{&quot;line&quot;:31,&quot;column&quot;:16}}">{m[3]}</span>);
    } else if (m[4] !== undefined) {
      out.push(<span key={`${key}-b${i++}`} className="json-bool" data-qoder-id="qel-json-bool-8cd41aaf" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-json-bool-8cd41aaf&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;json-bool&quot;,&quot;loc&quot;:{&quot;line&quot;:33,&quot;column&quot;:16}}">{m[4]}</span>);
    } else if (m[5] !== undefined) {
      out.push(<span key={`${key}-x${i++}`} data-qoder-id="qel-span-3d09f025" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-3d09f025&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:35,&quot;column&quot;:16}}">{m[5]}</span>);
    }
    last = re.lastIndex;
  }
  if (last < line.length) out.push(<span key={`${key}-t${i++}`} data-qoder-id="qel-span-3c09ee92" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-3c09ee92&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:39,&quot;column&quot;:36}}">{line.slice(last)}</span>);
  return out;
}

function JsonView({ obj, errorMarker, ...qoderProps }) {
  const lines = useMemo(() => JSON.stringify(obj, null, 2).split('\n'), [obj]);
  return (
    <div className={["json-view", qoderProps?.className].filter(Boolean).join(" ")} role="code" aria-label="VisualizationSpec JSON 视图" style={qoderProps?.style} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      {lines.map((ln, idx) => {
        const isErr = errorMarker && ln.includes(errorMarker);
        return (
          <span key={idx} className={isErr ? 'json-err-line' : undefined} data-qoder-id="qel-span-a7fae7ef" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-a7fae7ef&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;JsonView&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:50,&quot;column&quot;:11}}">
            {tokenizeLine(ln, idx)}
            {'\n'}
          </span>
        );
      })}
    </div>
  );
}

/* ---------- encoding channel rows ---------- */

const FIELD_OPTIONS = [
  'dim_0（通道）', 'dim_1（高度）', 'dim_2（宽度）', 'sigma_vm', 'sigma_xx', 'time'
];

const CHANNELS = ['x', 'y', 'color', 'size'];

/* 可视化方法注册表：本项目全部支持的可视化方法（对齐参考文档与 /api/specs） */
const STATUS_META = {
  available: { color: 'success', label: '可用' },
  planned: { color: 'default', label: '规划中' }
};

function MethodRegistry({ families, live, ...qoderProps }) {
  return (
    <div className={["stack", qoderProps?.className].filter(Boolean).join(" ")} style={{ ...({ marginTop: 18 }), ...(qoderProps?.style) }} data-component="Visualization Method Registry" data-qoder-id="qel-visualization-method-registry-2aedea6d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-visualization-method-registry-2aedea6d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;visualization-method-registry&quot;,&quot;loc&quot;:{&quot;line&quot;:77,&quot;column&quot;:5}}">
      <div className="row-between" style={{ alignItems: 'center', gap: 10, flexWrap: 'wrap' }} data-qoder-id="qel-row-between-7bd12483" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-7bd12483&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:78,&quot;column&quot;:7}}">
        <div className="row" style={{ gap: 8, alignItems: 'center' }} data-qoder-id="qel-row-4001f769" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-4001f769&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:79,&quot;column&quot;:9}}">
          <span className="card-title" style={{ fontSize: 15 }} data-qoder-id="qel-card-title-16f6dbf0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-16f6dbf0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:80,&quot;column&quot;:11}}"><AppstoreOutlined  data-qoder-id="qel-appstoreoutlined-0ef52886" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-appstoreoutlined-0ef52886&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;appstoreoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:80,&quot;column&quot;:65}}"/> 可视化方法注册表</span>
          <Tag bordered={false} color={live ? 'success' : 'default'} style={{ fontSize: 11, marginInlineEnd: 0 }} data-qoder-id="qel-tag-828d0c59" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-828d0c59&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:81,&quot;column&quot;:11}}">
            {live ? '来自解析服务 /api/specs' : '内置注册表（解析服务未连接）'}
          </Tag>
        </div>
        <span className="faint" style={{ fontSize: 12 }} data-qoder-id="qel-faint-f7b5c388" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-f7b5c388&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:85,&quot;column&quot;:9}}">
          覆盖 {families.length} 大类 · 全部支持的可视化方法（方法 × 默认引擎 × 可用状态）
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 }} data-qoder-id="qel-div-3dcf08d7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-3dcf08d7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:90,&quot;column&quot;:7}}">
        {families.map((f) => {
          const def = f.defaultEngine ?? f.default_engine;
          return (
            <div className="card" key={f.family} style={{ display: 'flex', flexDirection: 'column', gap: 6 }} data-qoder-id="qel-card-24f32251" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-24f32251&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:94,&quot;column&quot;:13}}">
              <div className="row-between" style={{ alignItems: 'center' }} data-qoder-id="qel-row-between-83d1311b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-83d1311b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:95,&quot;column&quot;:15}}">
                <span style={{ fontWeight: 600, fontSize: 13.5 }} data-qoder-id="qel-span-697738a1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-697738a1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:96,&quot;column&quot;:17}}">{f.label}</span>
                <Tag bordered={false} color="blue" style={{ fontSize: 10.5, marginInlineEnd: 0 }} data-qoder-id="qel-tag-7e8ac776" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-7e8ac776&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:97,&quot;column&quot;:17}}">{f.family}</Tag>
              </div>
              {def && <div className="faint" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-9ea35bd4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-9ea35bd4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:99,&quot;column&quot;:23}}">默认引擎：{def}</div>}
              <Divider style={{ margin: '2px 0' }}  data-qoder-id="qel-divider-4705d648" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-divider-4705d648&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;divider&quot;,&quot;loc&quot;:{&quot;line&quot;:100,&quot;column&quot;:15}}"/>
              {(f.types || []).map((t) => {
                const st = STATUS_META[t.status] || { color: 'default', label: t.status };
                return (
                  <div key={t.name} style={{ display: 'flex', flexDirection: 'column', gap: 3 }} data-qoder-id="qel-div-30ccb5c9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-30ccb5c9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:104,&quot;column&quot;:19}}">
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }} data-qoder-id="qel-row-d0fa8ce7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-d0fa8ce7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:105,&quot;column&quot;:21}}">
                      <span style={{ fontSize: 12.5, fontWeight: 500 }} data-qoder-id="qel-span-6b773bc7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-6b773bc7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:106,&quot;column&quot;:23}}">{t.label}</span>
                      <code className="hash-chip" style={{ fontSize: 10.5 }} data-qoder-id="qel-hash-chip-a18b8a26" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-hash-chip-a18b8a26&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;hash-chip&quot;,&quot;loc&quot;:{&quot;line&quot;:107,&quot;column&quot;:23}}">{t.name}</code>
                      <Tag bordered={false} color={st.color} style={{ fontSize: 10.5, marginInlineEnd: 0 }} data-qoder-id="qel-tag-878ad5a1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-878ad5a1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:108,&quot;column&quot;:23}}">{st.label}</Tag>
                    </div>
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }} data-qoder-id="qel-row-c4fa7a03" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-c4fa7a03&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:110,&quot;column&quot;:21}}">
                      {(t.methods || []).map((m) => (
                        <Tag key={m} bordered={false} style={{ fontSize: 11, marginInlineEnd: 0 }} data-qoder-id="qel-tag-f987b780" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-f987b780&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:112,&quot;column&quot;:25}}">{m}</Tag>
                      ))}
                      <span className="faint mono" style={{ fontSize: 11 }} data-qoder-id="qel-faint-f2b13e7b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-f2b13e7b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;MethodRegistry&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:114,&quot;column&quot;:23}}">{t.engine}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SpecEditor({ artifactId, onAddToReport, ...qoderProps }) {
  const [min, setMin] = useState(specObject.interactions.colormap_range.min);
  const [max, setMax] = useState(specObject.interactions.colormap_range.max);
  const [cmap, setCmap] = useState(specObject.interactions.colormap);
  const [sliceIdx, setSliceIdx] = useState(128);
  const [encoding, setEncoding] = useState({
    x: specObject.encoding.axis_x,
    y: specObject.encoding.axis_y,
    color: specObject.encoding.color,
    size: '（未映射）'
  });
  const [versions, setVersions] = useState(initialVersions);
  const [dataZoom, setDataZoom] = useState(true);
  const [registry, setRegistry] = useState(builtinSpecs);
  const [specsLive, setSpecsLive] = useState(false);

  /* 可视化方法注册表：优先取解析服务 /api/specs，失败时回退内置注册表 */
  useEffect(() => {
    let alive = true;
    apiSpecs()
      .then((r) => {
        if (alive && Array.isArray(r.families) && r.families.length) {
          setRegistry(r.families);
          setSpecsLive(true);
        }
      })
      .catch(() => {
        /* 解析服务未连接：保留内置注册表 */
      });
    return () => { alive = false; };
  }, []);

  const rangeError = min >= max;

  const liveSpec = useMemo(
    () => ({
      ...specObject,
      encoding: {
        axis_x: encoding.x,
        axis_y: encoding.y,
        color: encoding.color
      },
      slice: { axis: 0, index: sliceIdx, of: 3 },
      interactions: {
        ...specObject.interactions,
        colormap: cmap,
        colormap_range: { min, max },
        data_zoom: dataZoom
      }
    }),
    [encoding, sliceIdx, cmap, min, max, dataZoom]
  );

  const applyFix = () => {
    setMin(-12);
    setMax(486);
    message.success('已应用修正建议：色图范围 [−12, 486] MPa');
  };

  const saveVersion = () => {
    setVersions((prev) => [
      {
        version: `v${prev.length + 1}`,
        hash: 'sha256:9e37b1c5',
        time: '2026-08-22 10:47',
        author: '原力',
        summary: `切片索引 ${sliceIdx}，色图范围 [${min}, ${max}]，colormap ${cmap}`
      },
      ...prev
    ]);
    message.success('已保存为新版本（Spec 不可变，原版本不受影响）');
  };

  return (
    <div className={["page", qoderProps?.className].filter(Boolean).join(" ")} data-component="Spec Editor Page" style={qoderProps?.style} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <div className="page-head" data-qoder-id="qel-page-head-61355f6c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-head-61355f6c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;page-head&quot;,&quot;loc&quot;:{&quot;line&quot;:125,&quot;column&quot;:7}}">
        <div data-qoder-id="qel-div-173af124" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-173af124&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:126,&quot;column&quot;:9}}">
          <h1 className="page-title" data-qoder-id="qel-page-title-4e751a28" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-title-4e751a28&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;page-title&quot;,&quot;loc&quot;:{&quot;line&quot;:127,&quot;column&quot;:11}}">
            VisualizationSpec 编辑器{' '}
            <code className="hash-chip" style={{ verticalAlign: 'middle' }} data-qoder-id="qel-hash-chip-d04690d4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-hash-chip-d04690d4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;hash-chip&quot;,&quot;loc&quot;:{&quot;line&quot;:129,&quot;column&quot;:13}}">vspec-0412</code>
          </h1>
          <p className="page-desc" data-qoder-id="qel-page-desc-67d21184" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-desc-67d21184&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;page-desc&quot;,&quot;loc&quot;:{&quot;line&quot;:131,&quot;column&quot;:11}}">
            声明式定义「用什么数据、画什么图、用什么引擎、怎么交互」。Spec 不可变：每次修改生成新版本号，
            报告只能引用具体版本，杜绝引用漂移。
          </p>
        </div>
        <Space data-qoder-id="qel-space-52e34078" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-52e34078&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:136,&quot;column&quot;:9}}">
          <Button icon={<ReloadOutlined  data-qoder-id="qel-reloadoutlined-be629aa4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-reloadoutlined-be629aa4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;reloadoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:137,&quot;column&quot;:25}}"/>} data-qoder-id="qel-button-7b0d4693" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-7b0d4693&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:137,&quot;column&quot;:11}}">重新生成预览</Button>
          <Button icon={<PlusOutlined  data-qoder-id="qel-plusoutlined-9aed8315" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-plusoutlined-9aed8315&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;plusoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:138,&quot;column&quot;:25}}"/>} onClick={onAddToReport} data-qoder-id="qel-button-890d5c9d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-890d5c9d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:138,&quot;column&quot;:11}}">加入报告</Button>
          <Tooltip title={rangeError ? '存在字段级校验错误，无法保存' : '保存为新的不可变版本'} data-qoder-id="qel-tooltip-0b70a376" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-0b70a376&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:139,&quot;column&quot;:11}}">
            <Button type="primary" icon={<SaveOutlined  data-qoder-id="qel-saveoutlined-f978a366" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-saveoutlined-f978a366&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;saveoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:140,&quot;column&quot;:42}}"/>} disabled={rangeError} onClick={saveVersion} data-qoder-id="qel-button-780b0343" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-780b0343&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:140,&quot;column&quot;:13}}">
              保存新版本
            </Button>
          </Tooltip>
        </Space>
      </div>

      {rangeError && (
        <Alert
          type="error"
          showIcon
          icon={<ExclamationCircleFilled />}
          style={{ marginBottom: 14 }}
          message={
            <span>
              字段级校验未通过：<code>interactions.colormap_range</code> —— 色图范围错误：最小值须小于最大值（min={min} ≥ max={max}）
            </span>
          }
          description={
            <span>
              Spec 被拒绝创建/渲染。可手动修正，或
              <a onClick={applyFix} style={{ marginInline: 4 }}>应用修正建议 [−12, 486]</a>
              （来自剖析全局极值）。
            </span>
          }
         data-qoder-id="qel-alert-759c0cc1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-759c0cc1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:148,&quot;column&quot;:9}}"/>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '330px 1fr 350px', gap: 14, alignItems: 'start' }} data-qoder-id="qel-div-1638b0fa" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-1638b0fa&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:168,&quot;column&quot;:7}}">
        {/* -------- form column -------- */}
        <div className="stack" data-component="Spec Form" data-qoder-id="qel-spec-form-d0a38fee" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-spec-form-d0a38fee&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;spec-form&quot;,&quot;loc&quot;:{&quot;line&quot;:170,&quot;column&quot;:9}}">
          <div className="card" data-qoder-id="qel-card-e5695fa7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-e5695fa7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:171,&quot;column&quot;:11}}">
            <div className="caps" style={{ marginBottom: 10 }} data-qoder-id="qel-caps-5296066f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-5296066f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:172,&quot;column&quot;:13}}">数据引用</div>
            <div className="stack" style={{ gap: 8 }} data-qoder-id="qel-stack-77bb9353" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-77bb9353&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:173,&quot;column&quot;:13}}">
              <div className="row" data-qoder-id="qel-row-86416c8d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-86416c8d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:174,&quot;column&quot;:15}}">
                <span className="muted" style={{ width: 72, fontSize: 12.5 }} data-qoder-id="qel-muted-d84cf7ac" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-d84cf7ac&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:175,&quot;column&quot;:17}}">Artifact</span>
                <Select size="small" style={{ flex: 1 }} defaultValue="A-1026 · 应力张量（循环 118）"
                  options={[{ value: 'A-1026 · 应力张量（循环 118）', label: 'A-1026 · 应力张量（循环 118）' }]}  data-qoder-id="qel-select-62f6a84a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-select-62f6a84a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;select&quot;,&quot;loc&quot;:{&quot;line&quot;:176,&quot;column&quot;:17}}"/>
              </div>
              <div className="row" data-qoder-id="qel-row-834167d4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-834167d4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:179,&quot;column&quot;:15}}">
                <span className="muted" style={{ width: 72, fontSize: 12.5 }} data-qoder-id="qel-muted-d54cf2f3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-d54cf2f3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:180,&quot;column&quot;:17}}">版本</span>
                <Select size="small" style={{ width: 110 }} defaultValue="v4"
                  options={[{ value: 'v4', label: 'v4（当前）' }, { value: 'v3', label: 'v3' }, { value: 'v2', label: 'v2' }]}  data-qoder-id="qel-select-5df6a06b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-select-5df6a06b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;select&quot;,&quot;loc&quot;:{&quot;line&quot;:181,&quot;column&quot;:17}}"/>
                <span className="faint" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-d1abfec6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-d1abfec6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:183,&quot;column&quot;:17}}">引用不存在时将拒绝渲染</span>
              </div>
            </div>
          </div>

          <div className="card" data-qoder-id="qel-card-e56b9e3e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-e56b9e3e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:188,&quot;column&quot;:11}}">
            <div className="caps" style={{ marginBottom: 10 }} data-qoder-id="qel-caps-cc92f4e6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-cc92f4e6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:189,&quot;column&quot;:13}}">图表类型与引擎</div>
            <div className="stack" style={{ gap: 8 }} data-qoder-id="qel-stack-fbbea1b6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-fbbea1b6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:190,&quot;column&quot;:13}}">
              <div className="row" data-qoder-id="qel-row-f439caf2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-f439caf2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:191,&quot;column&quot;:15}}">
                <span className="muted" style={{ width: 72, fontSize: 12.5 }} data-qoder-id="qel-muted-d03ba1f3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-d03ba1f3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:192,&quot;column&quot;:17}}">图表类型</span>
                <Select size="small" style={{ flex: 1 }} defaultValue="slice_heatmap"
                  options={[
                    { value: 'slice_heatmap', label: 'slice_heatmap（切片热力图）' },
                    { value: 'facet_small_multiples', label: 'facet_small_multiples（分面小倍图）' },
                    { value: 'isosurface', label: 'isosurface（等值面）' }
                  ]}  data-qoder-id="qel-select-5cf46041" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-select-5cf46041&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;select&quot;,&quot;loc&quot;:{&quot;line&quot;:193,&quot;column&quot;:17}}"/>
              </div>
              <div className="row" data-qoder-id="qel-row-f339c95f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-f339c95f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:200,&quot;column&quot;:15}}">
                <span className="muted" style={{ width: 72, fontSize: 12.5 }} data-qoder-id="qel-muted-d33ba6ac" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-d33ba6ac&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:201,&quot;column&quot;:17}}">渲染引擎</span>
                <Select size="small" style={{ flex: 1 }} defaultValue="echarts"
                  options={[
                    { value: 'echarts', label: 'echarts · 2D 图表（离线内嵌）' },
                    { value: 'perspective', label: 'perspective · 流式表格' },
                    { value: 'vtkjs', label: 'vtkjs · 浏览器三维（WebGL2）' },
                    { value: 'trame', label: 'trame · 服务端流式渲染' },
                    { value: 'o3dv', label: 'o3dv · Online3DViewer 三维查看' },
                  ]}  data-qoder-id="qel-select-5df461d4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-select-5df461d4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;select&quot;,&quot;loc&quot;:{&quot;line&quot;:202,&quot;column&quot;:17}}"/>
              </div>
              <div className="faint" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-a9a246aa" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-a9a246aa&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:210,&quot;column&quot;:15}}">
                引擎与数据类别不兼容时将被拒绝并返回兼容引擎清单（如体数据 × echarts）。
              </div>
            </div>
          </div>

          <div className="card" data-component="Encoding Mapping" data-qoder-id="qel-encoding-mapping-b91d0a41" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-encoding-mapping-b91d0a41&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;encoding-mapping&quot;,&quot;loc&quot;:{&quot;line&quot;:216,&quot;column&quot;:11}}">
            <div className="caps" style={{ marginBottom: 10 }} data-qoder-id="qel-caps-4e86f599" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-4e86f599&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:217,&quot;column&quot;:13}}">编码映射（数据字段 → 图形通道）</div>
            {CHANNELS.map((ch) => (
              <div className="encoding-row" key={ch} data-qoder-id="qel-encoding-row-2ef16f65" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-encoding-row-2ef16f65&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;encoding-row&quot;,&quot;loc&quot;:{&quot;line&quot;:219,&quot;column&quot;:15}}">
                <Tag bordered={false} style={{ justifySelf: 'start' }} data-qoder-id="qel-tag-251bf65a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-251bf65a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:220,&quot;column&quot;:17}}">{ch}</Tag>
                <Select
                  size="small"
                  value={encoding[ch]}
                  onChange={(v) => setEncoding((p) => ({ ...p, [ch]: v }))}
                  options={[...FIELD_OPTIONS, '（未映射）'].map((f) => ({ value: f, label: f }))}
                 data-qoder-id="qel-select-55f216a5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-select-55f216a5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;select&quot;,&quot;loc&quot;:{&quot;line&quot;:221,&quot;column&quot;:17}}"/>
                <span className="faint" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-65a6d794" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-65a6d794&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:227,&quot;column&quot;:17}}">
                  {ch === 'color' ? '色图：' + cmap : ch === 'size' ? '可选' : '轴刻度自动'}
                </span>
                <span  data-qoder-id="qel-span-9a03dadf" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-9a03dadf&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:230,&quot;column&quot;:17}}"/>
              </div>
            ))}
          </div>

          <div className="card" data-component="Interaction Config" data-qoder-id="qel-interaction-config-ebf4c610" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-interaction-config-ebf4c610&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;interaction-config&quot;,&quot;loc&quot;:{&quot;line&quot;:235,&quot;column&quot;:11}}">
            <div className="caps" style={{ marginBottom: 10 }} data-qoder-id="qel-caps-5584c207" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-5584c207&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:236,&quot;column&quot;:13}}">交互配置</div>
            <div className="stack" style={{ gap: 10 }} data-qoder-id="qel-stack-86ccf411" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-86ccf411&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:237,&quot;column&quot;:13}}">
              <div className="row" data-qoder-id="qel-row-7f3ce45a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-7f3ce45a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:238,&quot;column&quot;:15}}">
                <span className="muted" style={{ width: 72, fontSize: 12.5 }} data-qoder-id="qel-muted-dd3df501" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-dd3df501&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:239,&quot;column&quot;:17}}">色图</span>
                <Select size="small" style={{ width: 120 }} value={cmap} onChange={setCmap}
                  options={['turbo', 'viridis', 'plasma', 'coolwarm'].map((c) => ({ value: c, label: c }))}  data-qoder-id="qel-select-5df2233d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-select-5df2233d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;select&quot;,&quot;loc&quot;:{&quot;line&quot;:240,&quot;column&quot;:17}}"/>
              </div>
              <div className="row" data-qoder-id="qel-row-e8353ae0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-e8353ae0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:243,&quot;column&quot;:15}}">
                <span className="muted" style={{ width: 72, fontSize: 12.5 }} data-qoder-id="qel-muted-dc403205" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-dc403205&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:244,&quot;column&quot;:17}}">色图范围</span>
                <InputNumber size="small" value={min} onChange={(v) => setMin(v)} status={rangeError ? 'error' : undefined} style={{ width: 90 }}  data-qoder-id="qel-inputnumber-1fec9fb3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-inputnumber-1fec9fb3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;inputnumber&quot;,&quot;loc&quot;:{&quot;line&quot;:245,&quot;column&quot;:17}}"/>
                <span className="faint" data-qoder-id="qel-faint-5ea48df8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-5ea48df8&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:246,&quot;column&quot;:17}}">–</span>
                <InputNumber size="small" value={max} onChange={(v) => setMax(v)} status={rangeError ? 'error' : undefined} style={{ width: 90 }}  data-qoder-id="qel-inputnumber-25eca925" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-inputnumber-25eca925&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;inputnumber&quot;,&quot;loc&quot;:{&quot;line&quot;:247,&quot;column&quot;:17}}"/>
                <span className="faint" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-64a4976a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-64a4976a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:248,&quot;column&quot;:17}}">MPa</span>
              </div>
              {rangeError && (
                <div style={{ color: 'var(--err)', fontSize: 12, paddingLeft: 82 }} data-qoder-id="qel-div-85425a13" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-85425a13&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:251,&quot;column&quot;:17}}">
                  最小值须小于最大值（当前 min={min} ≥ max={max}）
                </div>
              )}
              <div className="row" data-qoder-id="qel-row-ef3545e5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-ef3545e5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:255,&quot;column&quot;:15}}">
                <span className="muted" style={{ width: 72, fontSize: 12.5 }} data-qoder-id="qel-muted-e3403d0a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-e3403d0a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:256,&quot;column&quot;:17}}">切片索引</span>
                <Slider min={0} max={511} value={sliceIdx} onChange={setSliceIdx} style={{ flex: 1 }}  data-qoder-id="qel-slider-9fff9438" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-slider-9fff9438&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;slider&quot;,&quot;loc&quot;:{&quot;line&quot;:257,&quot;column&quot;:17}}"/>
                <span className="tnum" style={{ fontSize: 12, width: 34, textAlign: 'right' }} data-qoder-id="qel-tnum-a7a4b3b0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tnum-a7a4b3b0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;tnum&quot;,&quot;loc&quot;:{&quot;line&quot;:258,&quot;column&quot;:17}}">{sliceIdx}</span>
              </div>
              <div className="row" data-qoder-id="qel-row-ed378156" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-ed378156&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:260,&quot;column&quot;:15}}">
                <span className="muted" style={{ width: 72, fontSize: 12.5 }} data-qoder-id="qel-muted-63434521" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-63434521&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:261,&quot;column&quot;:17}}">数据缩放</span>
                <Switch size="small" checked={dataZoom} onChange={setDataZoom}  data-qoder-id="qel-switch-4049d745" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-switch-4049d745&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;switch&quot;,&quot;loc&quot;:{&quot;line&quot;:262,&quot;column&quot;:17}}"/>
                <span className="muted" style={{ width: 72, fontSize: 12.5, marginLeft: 14 }} data-qoder-id="qel-muted-65434847" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-65434847&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:263,&quot;column&quot;:17}}">悬停取值</span>
                <Switch size="small" defaultChecked  data-qoder-id="qel-switch-3a49cdd3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-switch-3a49cdd3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;switch&quot;,&quot;loc&quot;:{&quot;line&quot;:264,&quot;column&quot;:17}}"/>
              </div>
            </div>
          </div>

          <Alert
            type="warning"
            showIcon
            icon={<WarningOutlined />}
            message={<span style={{ fontSize: 12 }}>引擎兼容性示例（拒绝演示）</span>}
            description={
              <span style={{ fontSize: 12 }}>
                若对体数据（FLD · volume）指定引擎 <code>echarts</code>：拒绝，该数据类别支持引擎 ——
                vtk.js（尺寸 ≤ 64³）、Trame（首选）。
              </span>
            }
           data-qoder-id="qel-alert-e18fead2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-e18fead2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:269,&quot;column&quot;:11}}"/>
        </div>

        {/* -------- preview column -------- */}
        <div className="stack" data-component="Spec Preview" data-qoder-id="qel-spec-preview-3e248fd6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-spec-preview-3e248fd6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;spec-preview&quot;,&quot;loc&quot;:{&quot;line&quot;:284,&quot;column&quot;:9}}">
          <div className="card" data-qoder-id="qel-card-5861c5eb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-5861c5eb&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:285,&quot;column&quot;:11}}">
            <div className="row-between" style={{ marginBottom: 8 }} data-qoder-id="qel-row-between-3c13d79d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-3c13d79d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:286,&quot;column&quot;:13}}">
              <div className="card-title" data-qoder-id="qel-card-title-c7015be1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-c7015be1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:287,&quot;column&quot;:15}}">预览 · 所见即所得</div>
              <Space size={6} data-qoder-id="qel-space-4dd1ef78" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-4dd1ef78&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:288,&quot;column&quot;:15}}">
                <Tag bordered={false} color="blue" data-qoder-id="qel-tag-951457e5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-951457e5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:289,&quot;column&quot;:17}}">echarts 5.5.1</Tag>
                <Tag bordered={false} data-qoder-id="qel-tag-94145652" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-94145652&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:290,&quot;column&quot;:17}}">离线内嵌</Tag>
              </Space>
            </div>
            <Heatmap
              ariaLabel="von Mises 应力切片热力图预览，颜色自深紫到亮黄表示应力由负 12 到 486 兆帕"
              matrix={heatmapMatrix}
              unit={{ min: '−12', max: '486', name: 'MPa' }}
             data-qoder-id="qel-heatmap-4ed50873" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-heatmap-4ed50873&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;heatmap&quot;,&quot;loc&quot;:{&quot;line&quot;:293,&quot;column&quot;:13}}"/>
            <div className="faint" style={{ fontSize: 12, marginTop: 6 }} data-qoder-id="qel-faint-2898813b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-2898813b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:298,&quot;column&quot;:13}}">
              预览与正式报告使用同一渲染管线 · 元信息（单位、坐标轴、色标）默认从 Artifact schema 带入，可在 Spec 覆盖 ·
              点数 &gt; 5 万时强制降采样并记录方法与比例
            </div>
          </div>
          <div className="card" data-qoder-id="qel-card-64508fae" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-64508fae&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:303,&quot;column&quot;:11}}">
            <div className="card-title" style={{ marginBottom: 6 }} data-qoder-id="qel-card-title-c8015d74" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-c8015d74&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:304,&quot;column&quot;:13}}"><ApiOutlined  data-qoder-id="qel-apioutlined-e071ef13" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-apioutlined-e071ef13&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;apioutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:304,&quot;column&quot;:69}}"/> 渲染产物绑定</div>
            <div className="faint" style={{ fontSize: 12.5 }} data-qoder-id="qel-faint-24987aef" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-24987aef&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:305,&quot;column&quot;:13}}">
              图表配置 / 场景描述 / 快照图与 Spec 版本、引擎版本绑定存储；无 WebGL2 环境时 vtkjs 自动降级为静态快照并记录降级事实。
            </div>
          </div>
        </div>

        {/* -------- JSON + versions column -------- */}
        <div className="stack" data-component="Spec JSON and Versions" data-qoder-id="qel-spec-json-and-versions-b122114d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-spec-json-and-versions-b122114d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;spec-json-and-versions&quot;,&quot;loc&quot;:{&quot;line&quot;:312,&quot;column&quot;:9}}">
          <div className="card" data-qoder-id="qel-card-6b52d94a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-6b52d94a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:313,&quot;column&quot;:11}}">
            <div className="row-between" style={{ marginBottom: 8 }} data-qoder-id="qel-row-between-b12c94b2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-b12c94b2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:314,&quot;column&quot;:13}}">
              <div className="card-title" data-qoder-id="qel-card-title-43fe4f11" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-43fe4f11&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:315,&quot;column&quot;:15}}">JSON 视图（与表单双向同步）</div>
              <Tag bordered={false} color={rangeError ? 'error' : 'success'} data-qoder-id="qel-tag-91121302" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-91121302&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:316,&quot;column&quot;:15}}">
                {rangeError ? 'schema 校验失败' : '校验通过'}
              </Tag>
            </div>
            <JsonView obj={liveSpec} errorMarker={rangeError ? '"colormap_range"' : null}  data-qoder-id="qel-jsonview-267a75c7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-jsonview-267a75c7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;jsonview&quot;,&quot;loc&quot;:{&quot;line&quot;:320,&quot;column&quot;:13}}"/>
            <div className="faint" style={{ fontSize: 11.5, marginTop: 6 }} data-qoder-id="qel-faint-2b9ac48b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-2b9ac48b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:321,&quot;column&quot;:13}}">
              字段级错误：<code data-qoder-id="qel-code-cdd3d0d9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-code-cdd3d0d9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;code&quot;,&quot;loc&quot;:{&quot;line&quot;:322,&quot;column&quot;:21}}">interactions.colormap_range</code>（已高亮）—— 不合法 Spec 直接拒绝，指出字段路径与原因
            </div>
          </div>

          <div className="card" data-component="Spec Version History" data-qoder-id="qel-spec-version-history-5c6ee5fa" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-spec-version-history-5c6ee5fa&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;spec-version-history&quot;,&quot;loc&quot;:{&quot;line&quot;:326,&quot;column&quot;:11}}">
            <div className="card-title" style={{ marginBottom: 10 }} data-qoder-id="qel-card-title-39fe3f53" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-39fe3f53&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:327,&quot;column&quot;:13}}">
              <HistoryOutlined  data-qoder-id="qel-historyoutlined-d07de3a2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-historyoutlined-d07de3a2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;historyoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:328,&quot;column&quot;:15}}"/> 版本历史（不可变）
            </div>
            <Timeline
              items={versions.map((v, i) => ({
                color: i === 0 ? 'blue' : 'gray',
                children: (
                  <div>
                    <div className="row" style={{ gap: 6 }}>
                      <Text strong style={{ fontSize: 13 }}>{v.version}</Text>
                      <code className="hash-chip">{v.hash}</code>
                      <span className="faint tnum" style={{ fontSize: 11.5 }}>{v.time}</span>
                    </div>
                    <div className="muted" style={{ fontSize: 12 }}>{v.summary}</div>
                    <div className="faint" style={{ fontSize: 11.5 }}>{v.author}</div>
                  </div>
                )
              }))}
             data-qoder-id="qel-timeline-f195e31f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-timeline-f195e31f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;timeline&quot;,&quot;loc&quot;:{&quot;line&quot;:330,&quot;column&quot;:13}}"/>
          </div>
        </div>
      </div>

      <MethodRegistry families={registry} live={specsLive}  data-qoder-id="qel-methodregistry-674a78bc" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-methodregistry-674a78bc&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/SpecEditor.jsx&quot;,&quot;componentName&quot;:&quot;SpecEditor&quot;,&quot;elementRole&quot;:&quot;methodregistry&quot;,&quot;loc&quot;:{&quot;line&quot;:429,&quot;column&quot;:7}}"/>
    </div>
  );
}
