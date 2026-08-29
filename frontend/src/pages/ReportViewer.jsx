import React, { useState } from 'react';
import { Button, Space, Tag, Segmented, Table, Tooltip, message, Alert } from 'antd';
import {
  ArrowLeftOutlined, ExportOutlined, SafetyCertificateOutlined, LinkOutlined,
  ZoomInOutlined, ColumnHeightOutlined, ExpandOutlined, ScissorOutlined, BgColorsOutlined,
  WarningFilled, ReloadOutlined, CameraOutlined, AimOutlined
} from '@ant-design/icons';
import { reportContents } from '../data/mockData.js';
import { LineChart, Heatmap, MeshSnapshot } from '../components/ChartPrimitives.jsx';

const DARK_SCOPE = {
  '--seed-surface': '#14181f',
  '--seed-bg': '#0f1216',
  '--seed-fg': '#e7eaef',
  '--seed-primary': '#4c9aff',
  '--border': 'rgba(255,255,255,0.10)',
  '--border-2': 'rgba(255,255,255,0.16)'
};

const STATUS_TAG = { partial: 'warning', succeeded: 'success', failed: 'error' };

const Y_FMTS = {
  dec1: (v) => v.toFixed(1),
  int: (v) => v.toFixed(0)
};

function BlockShell({ id, engine, tools, children, caption, ...qoderProps }) {
  return (
    <div className={["block", qoderProps?.className].filter(Boolean).join(" ")} data-component={`Report Block ${id}`} style={qoderProps?.style} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <div className="block-toolbar" data-qoder-id="qel-block-toolbar-6ab34ece" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-block-toolbar-6ab34ece&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;BlockShell&quot;,&quot;elementRole&quot;:&quot;block-toolbar&quot;,&quot;loc&quot;:{&quot;line&quot;:30,&quot;column&quot;:7}}">
        <code className="mono" style={{ fontSize: 11 }} data-qoder-id="qel-mono-f7bb74e5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-mono-f7bb74e5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;BlockShell&quot;,&quot;elementRole&quot;:&quot;mono&quot;,&quot;loc&quot;:{&quot;line&quot;:31,&quot;column&quot;:9}}">{id}</code>
        {engine && <Tag bordered={false} style={{ fontSize: 10.5 }} data-qoder-id="qel-tag-13188338" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-13188338&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;BlockShell&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:32,&quot;column&quot;:20}}">{engine}</Tag>}
        <span style={{ flex: 1 }}  data-qoder-id="qel-span-c679979b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-c679979b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;BlockShell&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:33,&quot;column&quot;:9}}"/>
        {tools}
      </div>
      <div className="block-body" style={{ padding: 10 }} data-qoder-id="qel-block-body-16a5891b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-block-body-16a5891b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;BlockShell&quot;,&quot;elementRole&quot;:&quot;block-body&quot;,&quot;loc&quot;:{&quot;line&quot;:36,&quot;column&quot;:7}}">{children}</div>
      {caption && <div className="block-caption" data-qoder-id="qel-block-caption-c384cbf8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-block-caption-c384cbf8&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;BlockShell&quot;,&quot;elementRole&quot;:&quot;block-caption&quot;,&quot;loc&quot;:{&quot;line&quot;:37,&quot;column&quot;:19}}">{caption}</div>}
    </div>
  );
}

const chartTools = (
  <Space size={4} data-qoder-id="qel-space-1a626bd5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-1a626bd5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:43,&quot;column&quot;:3}}">
    <Tooltip title="区域缩放（dataZoom）" data-qoder-id="qel-tooltip-f0e5f11a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-f0e5f11a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:44,&quot;column&quot;:5}}"><Button size="small" type="text" icon={<ZoomInOutlined />}  data-qoder-id="qel-button-237f8e86" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-237f8e86&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:44,&quot;column&quot;:37}}"/></Tooltip>
    <Tooltip title="图例开关" data-qoder-id="qel-tooltip-54e705c9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-54e705c9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:45,&quot;column&quot;:5}}"><Button size="small" type="text" icon={<ColumnHeightOutlined />}  data-qoder-id="qel-button-217f8b60" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-217f8b60&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:45,&quot;column&quot;:27}}"/></Tooltip>
    <Tooltip title="悬停查看逐点数值" data-qoder-id="qel-tooltip-52e702a3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-52e702a3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:46,&quot;column&quot;:5}}"><Button size="small" type="text" icon={<AimOutlined />}  data-qoder-id="qel-button-277f94d2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-277f94d2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:46,&quot;column&quot;:31}}"/></Tooltip>
  </Space>
);

const fieldTools = (
  <Space size={4} data-qoder-id="qel-space-7d013a3d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-7d013a3d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:51,&quot;column&quot;:3}}">
    <Tooltip title="旋转 / 缩放 / 平移" data-qoder-id="qel-tooltip-55e7075c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-55e7075c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:52,&quot;column&quot;:5}}"><Button size="small" type="text" icon={<ExpandOutlined />}  data-qoder-id="qel-button-267f933f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-267f933f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:52,&quot;column&quot;:35}}"/></Tooltip>
    <Tooltip title="切片" data-qoder-id="qel-tooltip-5be710ce" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-5be710ce&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:53,&quot;column&quot;:5}}"><Button size="small" type="text" icon={<ScissorOutlined />}  data-qoder-id="qel-button-2c7f9cb1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-2c7f9cb1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:53,&quot;column&quot;:25}}"/></Tooltip>
    <Tooltip title="色图切换" data-qoder-id="qel-tooltip-ede4250d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-ede4250d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:54,&quot;column&quot;:5}}"><Button size="small" type="text" icon={<BgColorsOutlined />}  data-qoder-id="qel-button-bc7cadca" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-bc7cadca&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:54,&quot;column&quot;:27}}"/></Tooltip>
    <Tooltip title="截取快照" data-qoder-id="qel-tooltip-ebe421e7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-ebe421e7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:55,&quot;column&quot;:5}}"><Button size="small" type="text" icon={<CameraOutlined />}  data-qoder-id="qel-button-ba7caaa4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-ba7caaa4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:55,&quot;column&quot;:27}}"/></Tooltip>
  </Space>
);

function KpiGrid({ kpis, ...qoderProps }) {
  return (
    <div className={["split-4", qoderProps?.className].filter(Boolean).join(" ")} style={{ ...({ marginBottom: 12 }), ...(qoderProps?.style) }} data-component="KPI Block" data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      {kpis.map((k) => (
        <div key={k.label} className="card stat-card" data-qoder-id="qel-card-156e4b01" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-156e4b01&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;KpiGrid&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:63,&quot;column&quot;:9}}">
          <div className="stat-label" data-qoder-id="qel-stat-label-05d3ccd9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stat-label-05d3ccd9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;KpiGrid&quot;,&quot;elementRole&quot;:&quot;stat-label&quot;,&quot;loc&quot;:{&quot;line&quot;:64,&quot;column&quot;:11}}">{k.label}</div>
          <div data-qoder-id="qel-div-adcc5488" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-adcc5488&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;KpiGrid&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:65,&quot;column&quot;:11}}">
            <span className="stat-value" data-qoder-id="qel-stat-value-bceadf77" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stat-value-bceadf77&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;KpiGrid&quot;,&quot;elementRole&quot;:&quot;stat-value&quot;,&quot;loc&quot;:{&quot;line&quot;:66,&quot;column&quot;:13}}">{k.value}</span>
            <span className="stat-unit" data-qoder-id="qel-stat-unit-be7ae025" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stat-unit-be7ae025&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;KpiGrid&quot;,&quot;elementRole&quot;:&quot;stat-unit&quot;,&quot;loc&quot;:{&quot;line&quot;:67,&quot;column&quot;:13}}">{k.unit}</span>
          </div>
          <div className={`stat-delta ${k.trend === 'down' ? 'up' : 'flat'}`} data-qoder-id="qel-div-aeca1784" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-aeca1784&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;KpiGrid&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:69,&quot;column&quot;:11}}">
            {k.trend === 'down' ? '▼ 优于目标' : '— 基准'} <span className="faint" data-qoder-id="qel-faint-c9e86bf3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-c9e86bf3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;KpiGrid&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:70,&quot;column&quot;:54}}">· {k.note}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function TableBlock({ block }) {
  const columns = block.columns.map((c, i) => ({
    title: c,
    dataIndex: i,
    render: (v) =>
      c === '判定' ? (
        <Tag bordered={false} color={v === '通过' ? 'success' : v === '关注' ? 'warning' : 'error'} data-qoder-id="qel-tag-95b2a499" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-95b2a499&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;TableBlock&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:84,&quot;column&quot;:9}}">{v}</Tag>
      ) : (
        <span className="tnum" style={{ fontSize: 12.5 }} data-qoder-id="qel-tnum-220533ca" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tnum-220533ca&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;TableBlock&quot;,&quot;elementRole&quot;:&quot;tnum&quot;,&quot;loc&quot;:{&quot;line&quot;:86,&quot;column&quot;:9}}">{v}</span>
      )
  }));
  return (
    <Table
      size="small"
      pagination={false}
      rowKey={(row) => String(row[0])}
      columns={columns}
      dataSource={block.rows}
     data-qoder-id="qel-table-f50004cf" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-table-f50004cf&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;TableBlock&quot;,&quot;elementRole&quot;:&quot;table&quot;,&quot;loc&quot;:{&quot;line&quot;:90,&quot;column&quot;:5}}"/>
  );
}

function ErrorBlock({ block, ...qoderProps }) {
  return (
    <div className={["block-error", qoderProps?.className].filter(Boolean).join(" ")} data-component="Error Placeholder Block" data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]} style={qoderProps?.style}>
      <WarningFilled style={{ fontSize: 22, color: 'var(--err)' }}  data-qoder-id="qel-warningfilled-70b877e7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-warningfilled-70b877e7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ErrorBlock&quot;,&quot;elementRole&quot;:&quot;warningfilled&quot;,&quot;loc&quot;:{&quot;line&quot;:103,&quot;column&quot;:7}}"/>
      <span style={{ fontSize: 13.5, fontWeight: 600 }} data-qoder-id="qel-span-d02036b4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-d02036b4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ErrorBlock&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:104,&quot;column&quot;:7}}">{block.title} · 块 {block.blockId}</span>
      <span className="muted" style={{ fontSize: 12.5, maxWidth: '40ch' }} data-qoder-id="qel-muted-730149d0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-730149d0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ErrorBlock&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:105,&quot;column&quot;:7}}">{block.reason}</span>
      <Button size="small" icon={<ReloadOutlined  data-qoder-id="qel-reloadoutlined-548536b0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-reloadoutlined-548536b0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ErrorBlock&quot;,&quot;elementRole&quot;:&quot;reloadoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:106,&quot;column&quot;:34}}"/>} data-qoder-id="qel-button-35931ef6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-35931ef6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ErrorBlock&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:106,&quot;column&quot;:7}}">{block.retry}</Button>
      <span className="faint" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-6bd76dbb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-6bd76dbb&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ErrorBlock&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:107,&quot;column&quot;:7}}">
        错误占位块不导致整份报告失败 · 本块降级事实已写入 Manifest
      </span>
    </div>
  );
}

function Block({ secIdx, blkIdx, block }) {
  const id = block.id ?? `${secIdx + 1}-${blkIdx + 1}`;
  switch (block.type) {
    case 'kpi':
      return <KpiGrid kpis={block.kpis}  data-qoder-id="qel-kpigrid-66b3e064" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-kpigrid-66b3e064&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;kpigrid&quot;,&quot;loc&quot;:{&quot;line&quot;:118,&quot;column&quot;:14}}"/>;
    case 'prose':
      return (
        <BlockShell id={id} engine={block.engine} data-qoder-id="qel-blockshell-a4024e39" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-blockshell-a4024e39&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;blockshell&quot;,&quot;loc&quot;:{&quot;line&quot;:121,&quot;column&quot;:9}}">
          <div style={{ fontSize: 13.5, lineHeight: 1.75, maxWidth: '75ch' }} data-qoder-id="qel-div-399ca5b2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-399ca5b2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:122,&quot;column&quot;:11}}">{block.text}</div>
        </BlockShell>
      );
    case 'line':
      return (
        <BlockShell id={id} engine={block.engine} tools={chartTools} caption={block.caption} data-qoder-id="qel-blockshell-a602515f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-blockshell-a602515f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;blockshell&quot;,&quot;loc&quot;:{&quot;line&quot;:127,&quot;column&quot;:9}}">
          <LineChart
            ariaLabel={block.ariaLabel}
            seriesData={block.series}
            yFmt={Y_FMTS[block.yFmt] ?? Y_FMTS.dec1}
            xLabel={block.xLabel}
            yLabel={block.yLabel}
            height={block.height}
            xTicks={block.xTicks ?? []}
           data-qoder-id="qel-linechart-876a5be0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-linechart-876a5be0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;linechart&quot;,&quot;loc&quot;:{&quot;line&quot;:128,&quot;column&quot;:11}}"/>
        </BlockShell>
      );
    case 'table':
      return (
        <BlockShell id={id} engine={block.engine} caption={block.caption} data-qoder-id="qel-blockshell-a8025485" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-blockshell-a8025485&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;blockshell&quot;,&quot;loc&quot;:{&quot;line&quot;:141,&quot;column&quot;:9}}">
          <TableBlock block={block}  data-qoder-id="qel-tableblock-692263e4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tableblock-692263e4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;tableblock&quot;,&quot;loc&quot;:{&quot;line&quot;:142,&quot;column&quot;:11}}"/>
        </BlockShell>
      );
    case 'heatmap':
      return (
        <BlockShell id={id} engine={block.engine} caption={block.caption} data-qoder-id="qel-blockshell-aa0257ab" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-blockshell-aa0257ab&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;blockshell&quot;,&quot;loc&quot;:{&quot;line&quot;:147,&quot;column&quot;:9}}">
          <Heatmap
            ariaLabel={block.ariaLabel}
            matrix={block.matrix}
            unit={{ min: block.unit.min, max: block.unit.max, name: block.unit.name }}
           data-qoder-id="qel-heatmap-838a6d73" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-heatmap-838a6d73&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;heatmap&quot;,&quot;loc&quot;:{&quot;line&quot;:148,&quot;column&quot;:11}}"/>
        </BlockShell>
      );
    case 'snapshot3d':
      return (
        <>
          <BlockShell
            id={id}
            engine={block.engine}
            tools={fieldTools}
            caption={
              <span data-qoder-id="qel-span-a43811f9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-a43811f9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:163,&quot;column&quot;:15}}">
                {block.caption}
                <Tag bordered={false} color="orange" style={{ marginLeft: 8 }} data-qoder-id="qel-tag-e63eef46" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-e63eef46&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:165,&quot;column&quot;:17}}">降级：快照替代交互视图</Tag>
              </span>
            }
           data-qoder-id="qel-blockshell-26055976" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-blockshell-26055976&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;blockshell&quot;,&quot;loc&quot;:{&quot;line&quot;:158,&quot;column&quot;:11}}">
            <div className="viewport-3d" data-qoder-id="qel-viewport-3d-a1ef6450" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-viewport-3d-a1ef6450&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;viewport-3d&quot;,&quot;loc&quot;:{&quot;line&quot;:169,&quot;column&quot;:13}}">
              <MeshSnapshot ariaLabel={block.ariaLabel} height={280}  data-qoder-id="qel-meshsnapshot-b2fdd856" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-meshsnapshot-b2fdd856&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;meshsnapshot&quot;,&quot;loc&quot;:{&quot;line&quot;:170,&quot;column&quot;:15}}"/>
              <div className="viewport-hud" data-qoder-id="qel-viewport-hud-f6591930" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-viewport-hud-f6591930&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;viewport-hud&quot;,&quot;loc&quot;:{&quot;line&quot;:171,&quot;column&quot;:15}}">
                {block.hud.map((chip, i) => (
                  <span key={i} className="hud-chip" data-qoder-id="qel-hud-chip-be8ae51c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-hud-chip-be8ae51c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;hud-chip&quot;,&quot;loc&quot;:{&quot;line&quot;:173,&quot;column&quot;:19}}">{chip}</span>
                ))}
              </div>
            </div>
          </BlockShell>
          {block.note && (
            <div className="block-caption" style={{ border: 'none', paddingTop: 8 }} data-qoder-id="qel-block-caption-7cb43c0c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-block-caption-7cb43c0c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;block-caption&quot;,&quot;loc&quot;:{&quot;line&quot;:179,&quot;column&quot;:13}}">{block.note}</div>
          )}
        </>
      );
    case 'error':
      return <ErrorBlock block={block}  data-qoder-id="qel-errorblock-9b0c7bde" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-errorblock-9b0c7bde&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;Block&quot;,&quot;elementRole&quot;:&quot;errorblock&quot;,&quot;loc&quot;:{&quot;line&quot;:184,&quot;column&quot;:14}}"/>;
    default:
      return null;
  }
}

export default function ReportViewer({ reportId, onBack, onOpenExport, onOpenManifest, ...qoderProps }) {
  const r = reportContents[reportId] ?? reportContents['rep-2026-0818-a'];
  const [dark, setDark] = useState(false);
  const [activeSec, setActiveSec] = useState('s1');

  const scrollTo = (id) => {
    setActiveSec(id);
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={["page", qoderProps?.className].filter(Boolean).join(" ")} data-component="Report Viewer Page" style={qoderProps?.style} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <div className="row-between" style={{ marginBottom: 12 }} data-qoder-id="qel-row-between-4172233c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-4172233c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:202,&quot;column&quot;:7}}">
        <Button type="text" size="small" icon={<ArrowLeftOutlined  data-qoder-id="qel-arrowleftoutlined-509fdedc" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-arrowleftoutlined-509fdedc&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;arrowleftoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:203,&quot;column&quot;:48}}"/>} onClick={onBack} data-qoder-id="qel-button-ba7cece3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-ba7cece3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:203,&quot;column&quot;:9}}">
          返回报告中心
        </Button>
        <Space data-qoder-id="qel-space-0708db6d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-0708db6d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:206,&quot;column&quot;:9}}">
          <Segmented
            size="small"
            value={dark ? 'dark' : 'light'}
            onChange={(v) => setDark(v === 'dark')}
            options={[
              { label: '浅色主题', value: 'light' },
              { label: '深色主题', value: 'dark' }
            ]}
           data-qoder-id="qel-segmented-31cabbce" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-segmented-31cabbce&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;segmented&quot;,&quot;loc&quot;:{&quot;line&quot;:207,&quot;column&quot;:11}}"/>
          <Button icon={<LinkOutlined  data-qoder-id="qel-linkoutlined-04e83858" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-linkoutlined-04e83858&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;linkoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:216,&quot;column&quot;:25}}"/>} onClick={() => message.info('已生成只读分享链接 · 有效期 7 天 · 可撤销 · 访问记入审计日志')} data-qoder-id="qel-button-be7cf32f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-be7cf32f&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:216,&quot;column&quot;:11}}">
            分享
          </Button>
          <Button icon={<SafetyCertificateOutlined  data-qoder-id="qel-safetycertificateoutlined-82d57826" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-safetycertificateoutlined-82d57826&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;safetycertificateoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:219,&quot;column&quot;:25}}"/>} onClick={onOpenManifest} data-qoder-id="qel-button-c47cfca1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-c47cfca1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:219,&quot;column&quot;:11}}">Manifest</Button>
          <Button type="primary" icon={<ExportOutlined  data-qoder-id="qel-exportoutlined-019b58bf" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-exportoutlined-019b58bf&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;exportoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:220,&quot;column&quot;:40}}"/>} onClick={onOpenExport} data-qoder-id="qel-button-3679de80" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-3679de80&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:220,&quot;column&quot;:11}}">导出</Button>
        </Space>
      </div>

      {r.alert && (
        <Alert
          type="warning"
          showIcon
          icon={<WarningFilled />}
          style={{ maxWidth: 980, margin: '0 auto 12px' }}
          message={r.alert}
         data-qoder-id="qel-alert-67c161c2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-67c161c2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:225,&quot;column&quot;:9}}"/>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '176px 1fr', gap: 16, alignItems: 'start' }} data-qoder-id="qel-div-09878101" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-09878101&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:234,&quot;column&quot;:7}}">
        {/* TOC */}
        <nav className="card" style={{ position: 'sticky', top: 0, padding: 10 }} data-component="Report TOC" data-qoder-id="qel-report-toc-2163c200" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-report-toc-2163c200&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;report-toc&quot;,&quot;loc&quot;:{&quot;line&quot;:236,&quot;column&quot;:9}}">
          <div className="caps" style={{ padding: '2px 10px 8px' }} data-qoder-id="qel-caps-d7e96ddd" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-d7e96ddd&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:237,&quot;column&quot;:11}}">目录</div>
          {r.sections.map((s) => (
            <a
              key={s.id}
              className={`toc-link ${activeSec === s.id ? 'active' : ''}`}
              onClick={() => scrollTo(s.id)}
             data-qoder-id="qel-a-ec5dc16e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-a-ec5dc16e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;a&quot;,&quot;loc&quot;:{&quot;line&quot;:239,&quot;column&quot;:13}}">
              {s.title}
            </a>
          ))}
        </nav>

        {/* Paper */}
        <div style={dark ? DARK_SCOPE : undefined} data-qoder-id="qel-div-0d87874d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-0d87874d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:250,&quot;column&quot;:9}}">
          <div className="report-paper" data-component="Report Paper" data-qoder-id="qel-report-paper-4d34a396" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-report-paper-4d34a396&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;report-paper&quot;,&quot;loc&quot;:{&quot;line&quot;:251,&quot;column&quot;:11}}">
            <header style={{ marginBottom: 26 }} data-qoder-id="qel-header-c888a145" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-header-c888a145&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;header&quot;,&quot;loc&quot;:{&quot;line&quot;:252,&quot;column&quot;:13}}">
              <div className="row" style={{ gap: 8, marginBottom: 8 }} data-qoder-id="qel-row-97b2fd32" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-97b2fd32&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:253,&quot;column&quot;:15}}">
                <code className="hash-chip" data-qoder-id="qel-hash-chip-9279f122" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-hash-chip-9279f122&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;hash-chip&quot;,&quot;loc&quot;:{&quot;line&quot;:254,&quot;column&quot;:17}}">{r.id}</code>
                <Tag bordered={false} color={STATUS_TAG[r.status] ?? 'default'} data-qoder-id="qel-tag-cd6b1d49" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-cd6b1d49&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:255,&quot;column&quot;:17}}">{r.status}</Tag>
                <Tag bordered={false} data-qoder-id="qel-tag-cc6b1bb6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-cc6b1bb6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:256,&quot;column&quot;:17}}">浅色 / 深色双主题</Tag>
              </div>
              <h1 style={{ fontSize: 24, letterSpacing: '-0.02em', lineHeight: 1.25 }} data-qoder-id="qel-h1-e774a9a5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-h1-e774a9a5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;h1&quot;,&quot;loc&quot;:{&quot;line&quot;:258,&quot;column&quot;:15}}">{r.title}</h1>
              <div className="muted" style={{ fontSize: 12.5, marginTop: 8 }} data-qoder-id="qel-muted-af2c0488" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-af2c0488&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:259,&quot;column&quot;:15}}">
                作者 {r.author} · 生成于 {r.generatedAt} · {r.generator} · ReportSpec {r.spec} ·
                内容哈希冻结于发布时
              </div>
              <p className="muted" style={{ fontSize: 13.5, marginTop: 10, maxWidth: '72ch' }} data-qoder-id="qel-muted-150f3c7c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-150f3c7c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:263,&quot;column&quot;:15}}">{r.abstract}</p>
            </header>

            {r.sections.map((s, si) => (
              <section key={s.id} id={`section-${s.id}`} style={{ marginBottom: si === r.sections.length - 1 ? 8 : 30 }} data-qoder-id="qel-section-d8e07fee" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-section-d8e07fee&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;section&quot;,&quot;loc&quot;:{&quot;line&quot;:267,&quot;column&quot;:15}}">
                <h2 className="section-title" data-qoder-id="qel-section-title-6e223fc7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-section-title-6e223fc7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;section-title&quot;,&quot;loc&quot;:{&quot;line&quot;:268,&quot;column&quot;:17}}">{si + 1} · {s.title}</h2>
                <div className="stack" data-qoder-id="qel-stack-b7609dc9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-b7609dc9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:269,&quot;column&quot;:17}}">
                  {s.blocks.map((b, bi) => (
                    <Block key={`${si}-${bi}-${b.type}`} secIdx={si} blkIdx={bi} block={b}  data-qoder-id="qel-block-d7552d6e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-block-d7552d6e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/ReportViewer.jsx&quot;,&quot;componentName&quot;:&quot;ReportViewer&quot;,&quot;elementRole&quot;:&quot;block&quot;,&quot;loc&quot;:{&quot;line&quot;:271,&quot;column&quot;:21}}"/>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
