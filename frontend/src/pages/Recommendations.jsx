import React, { useEffect, useMemo, useState } from 'react';
import { Select, Button, Tag, Progress, Space, Alert, Divider, Spin, Empty } from 'antd';
import {
  ThunderboltOutlined, CheckOutlined, SwapOutlined, StopOutlined,
  SafetyOutlined, RightOutlined, ReloadOutlined, CloudServerOutlined,
  ExperimentOutlined, AppstoreOutlined
} from '@ant-design/icons';
import { artifacts, builtinCatalog } from '../data/mockData.js';
import { apiParse, apiRecommend, apiHealth, apiCatalog, o3dvEmbedUrl } from '../config/backend.js';
import { Glyph } from '../components/ChartPrimitives.jsx';

const ENGINE_COLOR = {
  echarts: 'blue',
  perspective: 'geekblue',
  vtkjs: 'cyan',
  trame: 'purple',
  o3dv: 'cyan'
};

const KIND_LABEL = {
  table: '表格',
  timeseries: '时序',
  tensor: '张量',
  mesh: '网格',
  field: '场',
  volume: '体数据',
  trajectory: '轨迹'
};

function ConfidenceBar({ value, ...qoderProps }) {
  const pct = Math.round(value * 100);
  const tone = value >= 0.8 ? 'success' : value >= 0.5 ? 'normal' : 'exception';
  return (
    <div style={{ ...({ width: 150 }), ...(qoderProps?.style) }} className={qoderProps?.className} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <div className="row-between" style={{ marginBottom: 2 }} data-qoder-id="qel-row-between-9722d73e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-9722d73e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;ConfidenceBar&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:35,&quot;column&quot;:7}}">
        <span className="faint" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-349e190d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-349e190d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;ConfidenceBar&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:36,&quot;column&quot;:9}}">置信度</span>
        <span className="tnum" style={{ fontSize: 12, fontWeight: 600 }} data-qoder-id="qel-tnum-f6a1a1c2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tnum-f6a1a1c2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;ConfidenceBar&quot;,&quot;elementRole&quot;:&quot;tnum&quot;,&quot;loc&quot;:{&quot;line&quot;:37,&quot;column&quot;:9}}">{value.toFixed(2)}</span>
      </div>
      <Progress percent={pct} size="small" status={tone} showInfo={false} strokeColor={value === 0 ? 'var(--fg-3)' : undefined}  data-qoder-id="qel-progress-8600ba87" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-progress-8600ba87&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;ConfidenceBar&quot;,&quot;elementRole&quot;:&quot;progress&quot;,&quot;loc&quot;:{&quot;line&quot;:39,&quot;column&quot;:7}}"/>
    </div>
  );
}

/* 把解析结果压缩成“剖析要点”文案行 */
function profileFromParse(p) {
  if (!p) return null;
  const lines = [];
  if (p.format === 'CSV' || p.format === 'Parquet') {
    if (p.inferred_kind === 'trajectory') {
      lines.push(p.summary);
      if (p.spatial?.bbox) lines.push('空间包围盒（x/y/z）已由坐标列实测得出');
    } else if (p.inferred_kind === 'timeseries') {
      lines.push(`${p.rows?.toLocaleString()} 采样点 × ${p.n_channels} 通道`);
      lines.push(`时间列：${p.time_column}（单调）`);
    } else {
      lines.push(`${p.rows?.toLocaleString()} 行 × ${p.columns?.length} 列`);
      lines.push(`数值列 ${p.numeric_columns?.length} · 文本列 ${p.text_columns?.length}` + (p.time_column ? ` · 时间列 ${p.time_column}` : ' · 无时间列'));
      if (p.messy) lines.push('列类型混杂（多列自由文本），判定为未整理');
      if (p.large) lines.push('超过 10 万行，标记 large，下游走流式渲染');
    }
  } else if (p.format === 'NPZ') {
    lines.push(`主数组 ${p.main_array}：${p.shape?.join(' × ')} · ${p.dtype}`);
    if (p.range) lines.push(`全局极值 [${p.range[0].toFixed(1)}, ${p.range[1].toFixed(1)}]${p.units ? ` ${p.units}` : ''} · 均值 ${p.mean?.toFixed(1)} · NaN ${p.nan_count} 个`);
    if (p.arrays) lines.push(`共 ${Object.keys(p.arrays).length} 个数组（含通道/单位/循环元数据）`);
  } else if (p.format === 'VTI') {
    lines.push(`${p.dimensions?.join(' × ')} 体素 · ${p.voxels?.toLocaleString()} voxels`);
    lines.push(`标量 ${p.scalar_array} [${p.scalar_range?.map((v) => Math.round(v)).join(', ')}]`);
    if (p.extent_mm) lines.push(`空间范围 ${p.extent_mm.map((v) => v.toFixed(1)).join(' × ')}（origin/spacing 已声明）`);
  } else if (p.format === 'VTU' || p.format === 'VTP') {
    lines.push(`${p.points?.toLocaleString()} 点 · ${p.cells?.toLocaleString()} 单元`);
    if (p.field_variables?.length) {
      lines.push('场变量：' + p.field_variables.map((f) => `${f.name}(${f.location})`).join('、'));
    } else {
      lines.push('无点数据/单元数据场变量（纯几何）');
    }
  } else if (p.format === 'STL') {
    lines.push(`${p.points?.toLocaleString()} 点 · ${p.cells?.toLocaleString()} 单元 · 仅几何`);
    lines.push('不含任何场变量 → 与「场」声明不符');
  } else if (p.format === 'PLY' || p.format === 'OBJ') {
    lines.push(`${p.points?.toLocaleString()} 点 · ${p.cells?.toLocaleString()} 单元 · 纯几何（无场变量）`);
    lines.push('推荐 Online3DViewer 浏览器端三维查看（旋转/缩放/复位/边线/背景/全屏）');
  }
  return lines.length ? lines : null;
}

/* 数据类型目录：本项目全部支持类型 × 推荐可视化方法 × 结果案例 */
function CatalogSection({ kinds, live, onPick, ...qoderProps }) {
  return (
    <div className={["stack", qoderProps?.className].filter(Boolean).join(" ")} style={{ ...({ marginTop: 18 }), ...(qoderProps?.style) }} data-component="Data Kind Catalog" data-qoder-id="qel-data-kind-catalog-ada2fe01" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-data-kind-catalog-ada2fe01&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;data-kind-catalog&quot;,&quot;loc&quot;:{&quot;line&quot;:90,&quot;column&quot;:5}}">
      <div className="row-between" style={{ alignItems: 'center', gap: 10, flexWrap: 'wrap' }} data-qoder-id="qel-row-between-086dda08" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-086dda08&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:91,&quot;column&quot;:7}}">
        <div className="row" style={{ gap: 8, alignItems: 'center' }} data-qoder-id="qel-row-84d6d444" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-84d6d444&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:92,&quot;column&quot;:9}}">
          <span className="card-title" style={{ fontSize: 15 }} data-qoder-id="qel-card-title-24625751" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-24625751&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:93,&quot;column&quot;:11}}"><AppstoreOutlined  data-qoder-id="qel-appstoreoutlined-ba45590c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-appstoreoutlined-ba45590c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;appstoreoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:93,&quot;column&quot;:65}}"/> 数据类型目录</span>
          <Tag bordered={false} color={live ? 'success' : 'default'} style={{ fontSize: 11, marginInlineEnd: 0 }} data-qoder-id="qel-tag-c481ba1f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-c481ba1f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:94,&quot;column&quot;:11}}">
            {live ? '来自解析服务 /api/catalog' : '内置目录（解析服务未连接）'}
          </Tag>
        </div>
        <span className="faint" style={{ fontSize: 12 }} data-qoder-id="qel-faint-33fd21be" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-33fd21be&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:98,&quot;column&quot;:9}}">
          本项目全部支持类型：{kinds.length} 类 · 每类列出推荐可视化方法与结果案例（可点击查看对应推荐或渲染入口）
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 12 }} data-qoder-id="qel-div-94b3b6d9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-94b3b6d9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:103,&quot;column&quot;:7}}">
        {kinds.map((k) => (
          <div className="card" key={k.kind} style={{ display: 'flex', flexDirection: 'column', gap: 8 }} data-qoder-id="qel-card-5aa249d7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-5aa249d7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:105,&quot;column&quot;:11}}">
            <div className="row" style={{ gap: 10, alignItems: 'center' }} data-qoder-id="qel-row-231e7abe" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-231e7abe&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:106,&quot;column&quot;:13}}">
              <div style={{ width: 38, height: 38, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', display: 'grid', placeItems: 'center', background: 'var(--surface)', flexShrink: 0 }} data-qoder-id="qel-div-97b3bb92" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-97b3bb92&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:107,&quot;column&quot;:15}}">
                <Glyph type={k.glyph} size={26}  data-qoder-id="qel-glyph-7fc61391" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-glyph-7fc61391&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;glyph&quot;,&quot;loc&quot;:{&quot;line&quot;:108,&quot;column&quot;:17}}"/>
              </div>
              <div style={{ flex: 1 }} data-qoder-id="qel-div-99b3beb8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-99b3beb8&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:110,&quot;column&quot;:15}}">
                <div className="row" style={{ gap: 8, alignItems: 'center' }} data-qoder-id="qel-row-1f1e7472" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-1f1e7472&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:111,&quot;column&quot;:17}}">
                  <span style={{ fontWeight: 600, fontSize: 13.5 }} data-qoder-id="qel-span-a232634f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-a232634f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:112,&quot;column&quot;:19}}">{k.label}</span>
                  <Tag bordered={false} color="blue" style={{ fontSize: 10.5, lineHeight: '16px', marginInlineEnd: 0 }} data-qoder-id="qel-tag-54895894" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-54895894&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:113,&quot;column&quot;:19}}">{k.family}</Tag>
                </div>
                <div className="faint" style={{ fontSize: 12, marginTop: 2 }} data-qoder-id="qel-faint-4db8e0ca" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-4db8e0ca&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:115,&quot;column&quot;:17}}">{k.definition}</div>
              </div>
            </div>

            <Divider style={{ margin: '2px 0' }}  data-qoder-id="qel-divider-821680ca" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-divider-821680ca&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;divider&quot;,&quot;loc&quot;:{&quot;line&quot;:119,&quot;column&quot;:13}}"/>
            <div className="caps" style={{ fontSize: 10.5 }} data-qoder-id="qel-caps-d37f70cd" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-d37f70cd&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:120,&quot;column&quot;:13}}">推荐可视化方法</div>
            <div className="stack" style={{ gap: 7 }} data-qoder-id="qel-stack-898ff9c9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-898ff9c9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:121,&quot;column&quot;:13}}">
              {(k.methods || []).map((m) => (
                <div key={m.name} data-qoder-id="qel-div-29bb5d2d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-29bb5d2d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:123,&quot;column&quot;:17}}">
                  <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }} data-qoder-id="qel-row-9121667f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-9121667f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:124,&quot;column&quot;:19}}">
                    <span style={{ fontSize: 12.5, fontWeight: 500 }} data-qoder-id="qel-span-aa326fe7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-aa326fe7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:125,&quot;column&quot;:21}}">{m.name}</span>
                    <Tag color={ENGINE_COLOR[m.engine] || 'default'} bordered={false} style={{ fontSize: 11, marginInlineEnd: 0 }} data-qoder-id="qel-tag-4c894bfc" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-4c894bfc&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:126,&quot;column&quot;:21}}">{m.engineLabel}</Tag>
                    {m.offline && <Tag bordered={false} color="green" style={{ fontSize: 10.5, marginInlineEnd: 0 }} data-qoder-id="qel-tag-4f87121e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-4f87121e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:127,&quot;column&quot;:35}}">离线内嵌</Tag>}
                  </div>
                  <div className="faint" style={{ fontSize: 11.5, marginTop: 1 }} data-qoder-id="qel-faint-d0bbed9a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-d0bbed9a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:129,&quot;column&quot;:19}}">{m.note}</div>
                </div>
              ))}
            </div>

            <Divider style={{ margin: '2px 0' }}  data-qoder-id="qel-divider-79143408" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-divider-79143408&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;divider&quot;,&quot;loc&quot;:{&quot;line&quot;:134,&quot;column&quot;:13}}"/>
            <div className="caps" style={{ fontSize: 10.5 }} data-qoder-id="qel-caps-cc7d2731" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-cc7d2731&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:135,&quot;column&quot;:13}}">结果案例</div>
            <div className="stack" style={{ gap: 4 }} data-qoder-id="qel-stack-96924cd7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-96924cd7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:136,&quot;column&quot;:13}}">
              {(k.cases || []).map((cs) => (
                <div key={cs.artifactId} className="row-between" style={{ gap: 6, alignItems: 'center' }} data-qoder-id="qel-row-between-f1f838b3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-f1f838b3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:138,&quot;column&quot;:17}}">
                  <span className="faint" style={{ fontSize: 11.5, lineHeight: 1.5 }} data-qoder-id="qel-faint-b8026eb8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-b8026eb8&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:139,&quot;column&quot;:19}}">{cs.name}</span>
                  <Space size={0} wrap data-qoder-id="qel-space-d001abab" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-d001abab&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:140,&quot;column&quot;:19}}">
                    <Button size="small" type="link" style={{ paddingInline: 3 }} onClick={() => onPick(cs.artifactId)} data-qoder-id="qel-button-01eb8362" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-01eb8362&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:141,&quot;column&quot;:21}}">查看推荐</Button>
                    {cs.url && (
                      <Button size="small" type="link" style={{ paddingInline: 3 }} href={cs.url} target="_blank" data-qoder-id="qel-button-02eb84f5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-02eb84f5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:143,&quot;column&quot;:23}}">打开渲染</Button>
                    )}
                    {cs.model_url && (
                      <Button size="small" type="link" style={{ paddingInline: 3 }} href={o3dvEmbedUrl(cs.model_url)} target="_blank" data-qoder-id="qel-button-7bf2ff35" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-7bf2ff35&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;CatalogSection&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:146,&quot;column&quot;:23}}">三维查看</Button>
                    )}
                  </Space>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Recommendations({ artifactId, onOpenSpec, onBackToDetail, ...qoderProps }) {
  const [selected, setSelected] = useState(artifactId || 'A-1026');
  const [parse, setParse] = useState(null);
  const [rec, setRec] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [catalog, setCatalog] = useState(builtinCatalog);
  const [catalogLive, setCatalogLive] = useState(false);

  const artifact = artifacts.find((a) => a.id === selected) || { id: selected, name: selected, format: '—', sizeLabel: '—', version: '—' };

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setOffline(false);
    (async () => {
      try {
        const ok = await apiHealth();
        if (!ok) throw new Error('offline');
        const [p, r] = await Promise.all([apiParse(selected), apiRecommend(selected)]);
        if (!alive) return;
        setParse(p);
        setRec(r);
        setLoading(false);
      } catch (e) {
        if (!alive) return;
        setOffline(true);
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [selected, reloadKey]);

  /* 数据类型目录：优先取解析服务 /api/catalog，失败时回退内置目录 */
  useEffect(() => {
    let alive = true;
    apiCatalog()
      .then((r) => {
        if (alive && Array.isArray(r.kinds) && r.kinds.length) {
          setCatalog(r.kinds);
          setCatalogLive(true);
        }
      })
      .catch(() => {
        /* 解析服务未连接：保留内置目录 */
      });
    return () => { alive = false; };
  }, [reloadKey]);

  const profile = useMemo(() => profileFromParse(parse), [parse]);
  const blocked = rec?.blocked;
  const kindMatch = parse && rec ? rec.summary.declared === rec.summary.inferred : true;

  return (
    <div className={["page", qoderProps?.className].filter(Boolean).join(" ")} data-component="Recommendations Page" style={qoderProps?.style} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <div className="page-head" data-qoder-id="qel-page-head-0e510819" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-head-0e510819&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;page-head&quot;,&quot;loc&quot;:{&quot;line&quot;:120,&quot;column&quot;:7}}">
        <div data-qoder-id="qel-div-fad403bb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-fad403bb&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:121,&quot;column&quot;:9}}">
          <h1 className="page-title" data-qoder-id="qel-page-title-e2c653c1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-title-e2c653c1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;page-title&quot;,&quot;loc&quot;:{&quot;line&quot;:122,&quot;column&quot;:11}}">可视化推荐</h1>
          <p className="page-desc" data-qoder-id="qel-page-desc-7f1ff9b5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-desc-7f1ff9b5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;page-desc&quot;,&quot;loc&quot;:{&quot;line&quot;:123,&quot;column&quot;:11}}">
            解析服务对 Artifact 做真实格式解析与数据剖析，再按确定性决策表输出「图表类型 × 渲染引擎」候选。
            推荐结果与声明类别做名实一致性校验；同一 Artifact 重复请求返回相同候选列表。
          </p>
        </div>
        <Space data-qoder-id="qel-space-f23bf9cb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-f23bf9cb&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:128,&quot;column&quot;:9}}">
          <Select
            value={selected}
            onChange={setSelected}
            style={{ width: 320 }}
            options={artifacts.map((a) => ({ value: a.id, label: `${a.id} · ${a.name}` }))}
           data-qoder-id="qel-select-bcbf380a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-select-bcbf380a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;select&quot;,&quot;loc&quot;:{&quot;line&quot;:129,&quot;column&quot;:11}}"/>
          {artifactId && <Button onClick={onBackToDetail} data-qoder-id="qel-button-96604361" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-96604361&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:135,&quot;column&quot;:26}}">返回详情</Button>}
        </Space>
      </div>

      {offline ? (
        <div className="card" style={{ maxWidth: 720 }} data-qoder-id="qel-card-cc9c8897" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-cc9c8897&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:140,&quot;column&quot;:9}}">
          <Alert
            type="warning"
            showIcon
            icon={<CloudServerOutlined />}
            message="解析 / 推荐服务未连接"
            description={
              <div>
                <div style={{ marginBottom: 8 }}>
                  推荐依赖本地解析服务（端口 8091）。请先启动后端，再重新连接：
                </div>
                <code className="mono" style={{ display: 'block', padding: '8px 10px', background: 'var(--surface)', borderRadius: 6, border: '1px solid var(--border)' }}>
                  cd backend && ./.venv/bin/python run.py
                </code>
                <Button size="small" icon={<ReloadOutlined />} style={{ marginTop: 10 }} onClick={() => setReloadKey((k) => k + 1)}>
                  重新连接
                </Button>
              </div>
            }
           data-qoder-id="qel-alert-f577094b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-f577094b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:141,&quot;column&quot;:11}}"/>
        </div>
      ) : loading ? (
        <div style={{ padding: '60px 0', textAlign: 'center' }} data-qoder-id="qel-div-56abb452" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-56abb452&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:162,&quot;column&quot;:9}}">
          <Spin tip="正在解析数据并计算推荐…"  data-qoder-id="qel-spin-9cfbe1b1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-spin-9cfbe1b1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;spin&quot;,&quot;loc&quot;:{&quot;line&quot;:163,&quot;column&quot;:11}}"/>
        </div>
      ) : !rec ? (
        <Empty description="暂无推荐结果"  data-qoder-id="qel-empty-7ced6084" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-empty-7ced6084&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;empty&quot;,&quot;loc&quot;:{&quot;line&quot;:166,&quot;column&quot;:9}}"/>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 14, alignItems: 'start' }} data-qoder-id="qel-div-59abb90b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-59abb90b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:168,&quot;column&quot;:9}}">
          {/* Artifact summary */}
          <div className="stack" data-component="Recommend Context" data-qoder-id="qel-recommend-context-9a90bfe6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-recommend-context-9a90bfe6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;recommend-context&quot;,&quot;loc&quot;:{&quot;line&quot;:170,&quot;column&quot;:11}}">
            <div className="card" data-qoder-id="qel-card-3794e243" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-3794e243&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:171,&quot;column&quot;:13}}">
              <div className="caps" style={{ marginBottom: 8 }} data-qoder-id="qel-caps-f9ede01b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-f9ede01b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:172,&quot;column&quot;:15}}">当前 Artifact</div>
              <div style={{ fontWeight: 600, fontSize: 14 }} data-qoder-id="qel-div-e3b34e0e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-e3b34e0e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:173,&quot;column&quot;:15}}">{artifact.name}</div>
              <div className="faint mono" style={{ fontSize: 11.5, margin: '4px 0 10px' }} data-qoder-id="qel-faint-93583918" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-93583918&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:174,&quot;column&quot;:15}}">
                {artifact.id} · {artifact.version} · {parse?.format || artifact.format} · {artifact.sizeLabel}
              </div>
              <div style={{ fontSize: 12.5 }} className="stack" data-qoder-id="qel-stack-016e6c89" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-016e6c89&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:177,&quot;column&quot;:15}}">
                <div data-qoder-id="qel-div-e8b355ed" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-e8b355ed&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:178,&quot;column&quot;:17}}">
                  <span className="muted" data-qoder-id="qel-muted-414fc9a9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-414fc9a9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:179,&quot;column&quot;:19}}">数据形态：</span>{rec.summary.kind}
                </div>
                <div className="row" style={{ gap: 6, flexWrap: 'wrap' }} data-qoder-id="qel-row-e314751e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-e314751e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:181,&quot;column&quot;:17}}">
                  <span className="muted" data-qoder-id="qel-muted-4b4fd967" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-4b4fd967&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:182,&quot;column&quot;:19}}">名实一致性：</span>
                  <Tag bordered={false} color={kindMatch ? 'success' : 'error'} style={{ marginInlineEnd: 0 }} data-qoder-id="qel-tag-547fb9de" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-547fb9de&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:183,&quot;column&quot;:19}}">
                    声明 {KIND_LABEL[rec.summary.declared] || rec.summary.declared}
                  </Tag>
                  <RightOutlined style={{ fontSize: 10, color: 'var(--fg-3)' }}  data-qoder-id="qel-rightoutlined-7d606131" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rightoutlined-7d606131&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;rightoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:186,&quot;column&quot;:19}}"/>
                  <Tag bordered={false} color={kindMatch ? 'success' : 'error'} style={{ marginInlineEnd: 0 }} data-qoder-id="qel-tag-527fb6b8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-527fb6b8&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:187,&quot;column&quot;:19}}">
                    解析 {KIND_LABEL[rec.summary.inferred] || rec.summary.inferred}
                  </Tag>
                </div>
                {profile && profile.map((line, i) => (
                  <div key={i} className={i === 0 ? '' : 'faint'} style={{ fontSize: 12.5 }} data-qoder-id="qel-div-5bb0395f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-5bb0395f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:192,&quot;column&quot;:19}}">{line}</div>
                ))}
                {rec.summary.note && <div className="faint" data-qoder-id="qel-faint-195b4aa1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-195b4aa1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:194,&quot;column&quot;:38}}">{rec.summary.note}</div>}
              </div>
            </div>

            <div className="card" data-component="Rule Transparency" data-qoder-id="qel-rule-transparency-a1a6b4b9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rule-transparency-a1a6b4b9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;rule-transparency&quot;,&quot;loc&quot;:{&quot;line&quot;:198,&quot;column&quot;:13}}">
              <div className="card-title" style={{ marginBottom: 6 }} data-qoder-id="qel-card-title-346e20b6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-346e20b6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:199,&quot;column&quot;:15}}">
                <SafetyOutlined  data-qoder-id="qel-safetyoutlined-8b435d8f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-safetyoutlined-8b435d8f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;safetyoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:200,&quot;column&quot;:17}}"/> 规则透明
              </div>
              <div className="faint" style={{ fontSize: 12, marginBottom: 8 }} data-qoder-id="qel-faint-155b4455" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-155b4455&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:202,&quot;column&quot;:15}}">
                推荐为确定性规则，不依赖随机性；得分构成：
              </div>
              <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }} data-qoder-id="qel-table-e9a40321" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-table-e9a40321&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;table&quot;,&quot;loc&quot;:{&quot;line&quot;:205,&quot;column&quot;:15}}">
                <tbody data-qoder-id="qel-tbody-549aa991" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tbody-549aa991&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tbody&quot;,&quot;loc&quot;:{&quot;line&quot;:206,&quot;column&quot;:17}}">
                  {[
                    ['注册默认函数基础分', '100'],
                    ['其他合法函数基础分', '75'],
                    ['支持离线内嵌', '+2'],
                    ['同分候选', '按 function_id 稳定排序']
                  ].map(([k, v]) => (
                    <tr key={k} style={{ borderBottom: '1px dashed var(--border)' }} data-qoder-id="qel-tr-b0ef178e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tr-b0ef178e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tr&quot;,&quot;loc&quot;:{&quot;line&quot;:213,&quot;column&quot;:21}}">
                      <td style={{ padding: '5px 0' }} className="muted" data-qoder-id="qel-muted-9c0a57a0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-9c0a57a0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:214,&quot;column&quot;:23}}">{k}</td>
                      <td style={{ padding: '5px 0', textAlign: 'right' }} className="mono" data-qoder-id="qel-mono-224553a5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-mono-224553a5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;mono&quot;,&quot;loc&quot;:{&quot;line&quot;:215,&quot;column&quot;:23}}">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!blocked && rec.hit_rule && (
                <Alert style={{ marginTop: 10 }} type="info" message={<span style={{ fontSize: 12 }}>命中规则：{rec.hit_rule}</span>}  data-qoder-id="qel-alert-6a6f72b5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-6a6f72b5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:221,&quot;column&quot;:17}}"/>
              )}
            </div>
          </div>

          {/* Candidates */}
          <div className="stack" data-component="Recommend Candidates" data-qoder-id="qel-recommend-candidates-7f91f49e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-recommend-candidates-7f91f49e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;recommend-candidates&quot;,&quot;loc&quot;:{&quot;line&quot;:227,&quot;column&quot;:11}}">
            {blocked ? (
              <div className="card" data-component="Blocked State" data-qoder-id="qel-blocked-state-3f4cccee" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-blocked-state-3f4cccee&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;blocked-state&quot;,&quot;loc&quot;:{&quot;line&quot;:229,&quot;column&quot;:15}}">
                <Alert
                  type="error"
                  showIcon
                  icon={<StopOutlined />}
                  message="推荐接口返回阻断：声明类别与数据内容不符（名实不符），不产出候选"
                  description="请更正声明类别或补充对应数据后重新提交；下方为解析服务给出的 error 级问题。"
                 data-qoder-id="qel-alert-676f6dfc" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-676f6dfc&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:230,&quot;column&quot;:17}}"/>
                <div className="stack" style={{ marginTop: 12 }} data-qoder-id="qel-stack-0872f4bc" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-0872f4bc&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:237,&quot;column&quot;:17}}">
                  {(rec.error_issues || []).map((e) => (
                    <div className="card card-tight" key={e.rule} style={{ borderLeft: '3px solid var(--err)' }} data-qoder-id="qel-card-43a3ffb1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-43a3ffb1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:239,&quot;column&quot;:21}}">
                      <div className="row" data-qoder-id="qel-row-dd079fb9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-dd079fb9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:240,&quot;column&quot;:23}}">
                        <strong style={{ fontSize: 13 }} data-qoder-id="qel-strong-c2636aa9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-strong-c2636aa9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;strong&quot;,&quot;loc&quot;:{&quot;line&quot;:241,&quot;column&quot;:25}}">{e.title}</strong>
                        <code className="hash-chip" data-qoder-id="qel-hash-chip-2e552190" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-hash-chip-2e552190&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;hash-chip&quot;,&quot;loc&quot;:{&quot;line&quot;:242,&quot;column&quot;:25}}">{e.rule}</code>
                        <Tag color="error" bordered={false} data-qoder-id="qel-tag-5370adc1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-5370adc1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:243,&quot;column&quot;:25}}">error</Tag>
                      </div>
                      <div className="muted" style={{ fontSize: 12.5, marginTop: 6 }} data-qoder-id="qel-muted-633e9cac" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-633e9cac&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:245,&quot;column&quot;:23}}">影响范围：{e.scope}</div>
                      <div className="faint" style={{ fontSize: 12.5 }} data-qoder-id="qel-faint-9455fc14" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-9455fc14&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:246,&quot;column&quot;:23}}">{e.suggestion}</div>
                      {onBackToDetail && (
                        <Button size="small" style={{ marginTop: 8 }} onClick={onBackToDetail} data-qoder-id="qel-button-0969f2c6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-0969f2c6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:248,&quot;column&quot;:25}}">
                          回到校验报告 <RightOutlined  data-qoder-id="qel-rightoutlined-7f5159cd" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rightoutlined-7f5159cd&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;rightoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:249,&quot;column&quot;:34}}"/>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              rec.candidates.map((c) => (
                <div
                  className="card"
                  key={c.chart}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '64px 1fr 190px',
                    gap: 16,
                    alignItems: 'center',
                    outline: c.rank === 1 ? '1px solid var(--primary-border)' : undefined,
                    background: c.rank === 1 ? 'color-mix(in srgb, var(--seed-primary) 3%, var(--seed-surface))' : undefined
                  }}
                 data-qoder-id="qel-card-48a64627" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-48a64627&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:258,&quot;column&quot;:17}}">
                  <div
                    style={{
                      width: 64, height: 48, borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border)', display: 'grid', placeItems: 'center',
                      background: 'var(--surface)'
                    }}
                   data-qoder-id="qel-div-e1b5897f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-e1b5897f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:270,&quot;column&quot;:19}}">
                    <Glyph type={c.glyph}  data-qoder-id="qel-glyph-ae860bdb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-glyph-ae860bdb&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;glyph&quot;,&quot;loc&quot;:{&quot;line&quot;:277,&quot;column&quot;:21}}"/>
                  </div>

                  <div data-qoder-id="qel-div-59bd022c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-59bd022c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:280,&quot;column&quot;:19}}">
                    <div className="row" style={{ gap: 8 }} data-qoder-id="qel-row-610aae1c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-610aae1c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:281,&quot;column&quot;:21}}">
                      <span style={{ fontWeight: 600, fontSize: 14 }} data-qoder-id="qel-span-d827305e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-d827305e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:282,&quot;column&quot;:23}}">{c.chart}</span>
                      <Tag color={ENGINE_COLOR[c.engine] || 'default'} bordered={false} data-qoder-id="qel-tag-c6781e8f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-c6781e8f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:283,&quot;column&quot;:23}}">{c.engineLabel}</Tag>
                      {c.rank === 1 && <Tag bordered={false} color="blue" data-qoder-id="qel-tag-c5781cfc" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-c5781cfc&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:284,&quot;column&quot;:40}}">首选</Tag>}
                      {c.confidence === 0 && <Tag bordered={false} data-qoder-id="qel-tag-c87821b5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-c87821b5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:285,&quot;column&quot;:46}}">兜底</Tag>}
                      {c.url && (
                        <Button size="small" type="link" icon={<ExperimentOutlined  data-qoder-id="qel-experimentoutlined-c3b03095" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-experimentoutlined-c3b03095&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;experimentoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:287,&quot;column&quot;:64}}"/>} href={c.url} target="_blank" style={{ paddingInline: 4 }} data-qoder-id="qel-button-9a7192ce" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-9a7192ce&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:287,&quot;column&quot;:25}}">
                          打开渲染
                        </Button>
                      )}
                      {c.model_url && (
                        <Button size="small" type="link" icon={<ExperimentOutlined  data-qoder-id="qel-experimentoutlined-45ad2ba4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-experimentoutlined-45ad2ba4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;experimentoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:315,&quot;column&quot;:64}}"/>} href={o3dvEmbedUrl(c.model_url)} target="_blank" style={{ paddingInline: 4 }} data-qoder-id="qel-button-9471895c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-9471895c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:315,&quot;column&quot;:25}}">
                          打开三维查看
                        </Button>
                      )}
                    </div>
                    <div className="muted" style={{ fontSize: 12.5, marginTop: 4, maxWidth: '60ch' }} data-qoder-id="qel-muted-e84629d0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-e84629d0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:292,&quot;column&quot;:21}}">{c.reason}</div>
                    <div className="row" style={{ gap: 12, marginTop: 6 }} data-qoder-id="qel-row-690cf94b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-690cf94b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:293,&quot;column&quot;:21}}">
                      <span className="faint" style={{ fontSize: 12 }} data-qoder-id="qel-faint-a80e1dc1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-a80e1dc1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:294,&quot;column&quot;:23}}">前提：{c.prereq}</span>
                      <span className="faint mono" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-a50e1908" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-a50e1908&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:295,&quot;column&quot;:23}}">
                        得分 {c.score} = {c.scoreBreakdown}
                      </span>
                    </div>
                  </div>

                  <div className="stack" style={{ gap: 8, alignItems: 'flex-end' }} data-qoder-id="qel-stack-837a7222" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-837a7222&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:301,&quot;column&quot;:19}}">
                    <ConfidenceBar value={c.confidence}  data-qoder-id="qel-confidencebar-7796a4d2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-confidencebar-7796a4d2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;confidencebar&quot;,&quot;loc&quot;:{&quot;line&quot;:302,&quot;column&quot;:21}}"/>
                    <Button
                      type={c.rank === 1 ? 'primary' : 'default'}
                      size="small"
                      icon={<CheckOutlined  data-qoder-id="qel-checkoutlined-5261d490" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-checkoutlined-5261d490&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;checkoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:306,&quot;column&quot;:29}}"/>}
                      onClick={() => onOpenSpec(selected)}
                     data-qoder-id="qel-button-1c6e8ddd" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-1c6e8ddd&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:303,&quot;column&quot;:21}}">
                      采纳并生成 Spec
                    </Button>
                  </div>
                </div>
              ))
            )}

            {!blocked && (
              <div className="card" data-component="Override Entry" data-qoder-id="qel-override-entry-4e642651" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-override-entry-4e642651&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;override-entry&quot;,&quot;loc&quot;:{&quot;line&quot;:317,&quot;column&quot;:15}}">
                <div className="row-between" data-qoder-id="qel-row-between-6b6434d0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-6b6434d0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:318,&quot;column&quot;:17}}">
                  <div data-qoder-id="qel-div-5dbac9e1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-5dbac9e1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:319,&quot;column&quot;:19}}">
                    <div className="card-title" data-qoder-id="qel-card-title-38615b0f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-38615b0f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:320,&quot;column&quot;:21}}"><SwapOutlined  data-qoder-id="qel-swapoutlined-c4c304b4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-swapoutlined-c4c304b4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;swapoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:320,&quot;column&quot;:49}}"/> 显式覆盖</div>
                    <div className="faint" style={{ fontSize: 12, marginTop: 2 }} data-qoder-id="qel-faint-11710458" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-11710458&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:321,&quot;column&quot;:21}}">
                      直接提交 VisualizationSpec 指定图表类型与引擎；覆盖行为将被记录，用于推荐策略迭代。
                    </div>
                  </div>
                  <Button onClick={() => onOpenSpec(selected)} data-qoder-id="qel-button-864ee110" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-864ee110&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:325,&quot;column&quot;:19}}">手动创建 Spec</Button>
                </div>
                <Divider style={{ margin: '12px 0' }}  data-qoder-id="qel-divider-24db3191" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-divider-24db3191&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;divider&quot;,&quot;loc&quot;:{&quot;line&quot;:327,&quot;column&quot;:17}}"/>
                <div className="faint" style={{ fontSize: 12 }} data-qoder-id="qel-faint-18710f5d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-18710f5d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:328,&quot;column&quot;:17}}">
                  兼容性校验示例：对体数据（FLD · volume）指定 ECharts 将被拒绝 —— 该数据类别支持引擎：
                  <Tag bordered={false} style={{ marginInline: 4 }} data-qoder-id="qel-tag-d869305b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-d869305b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:330,&quot;column&quot;:19}}">vtk.js（尺寸 ≤ 64³）</Tag>
                  <Tag bordered={false} data-qoder-id="qel-tag-d7692ec8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-d7692ec8&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:331,&quot;column&quot;:19}}">Trame（首选）</Tag>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <CatalogSection kinds={catalog} live={catalogLive} onPick={setSelected}  data-qoder-id="qel-catalogsection-09abecbd" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-catalogsection-09abecbd&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Recommendations.jsx&quot;,&quot;componentName&quot;:&quot;Recommendations&quot;,&quot;elementRole&quot;:&quot;catalogsection&quot;,&quot;loc&quot;:{&quot;line&quot;:439,&quot;column&quot;:7}}"/>
    </div>
  );
}
