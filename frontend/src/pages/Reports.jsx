import React, { useState } from 'react';
import { Table, Tag, Button, Space, Drawer, Timeline, Alert, Progress } from 'antd';
import {
  EyeOutlined, ExportOutlined, ReloadOutlined, ArrowUpOutlined, ArrowDownOutlined,
  MinusOutlined, CheckCircleFilled, CloseCircleFilled, LoadingOutlined, ClockCircleOutlined,
  FileZipOutlined, FilePdfOutlined, FileImageOutlined
} from '@ant-design/icons';
import { reports, reportStats, generationTask } from '../data/mockData.js';

const STATUS_META = {
  succeeded: { tag: <Tag color="success" bordered={false} data-qoder-id="qel-tag-ddc66b2d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-ddc66b2d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:11,&quot;column&quot;:21}}">succeeded</Tag> },
  partial: { tag: <Tag color="warning" bordered={false} data-qoder-id="qel-tag-dac66674" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-dac66674&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:12,&quot;column&quot;:19}}">partial</Tag> },
  failed: { tag: <Tag color="error" bordered={false} data-qoder-id="qel-tag-dbc66807" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-dbc66807&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:13,&quot;column&quot;:18}}">failed</Tag> }
};

const FORMAT_ICON = {
  HTML: <FileZipOutlined key="h"  data-qoder-id="qel-filezipoutlined-d7a0ad4a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-filezipoutlined-d7a0ad4a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;filezipoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:17,&quot;column&quot;:9}}"/>,
  PDF: <FilePdfOutlined key="p"  data-qoder-id="qel-filepdfoutlined-61db4e9d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-filepdfoutlined-61db4e9d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;filepdfoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:18,&quot;column&quot;:8}}"/>,
  PNG: <FileImageOutlined key="n"  data-qoder-id="qel-fileimageoutlined-83467c70" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-fileimageoutlined-83467c70&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;fileimageoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:19,&quot;column&quot;:8}}"/>
};

function BlockStatusIcon({ status }) {
  if (status === 'done') return <CheckCircleFilled style={{ color: 'var(--ok)' }}  data-qoder-id="qel-checkcirclefilled-78f35c5b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-checkcirclefilled-78f35c5b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;BlockStatusIcon&quot;,&quot;elementRole&quot;:&quot;checkcirclefilled&quot;,&quot;loc&quot;:{&quot;line&quot;:23,&quot;column&quot;:33}}"/>;
  if (status === 'failed') return <CloseCircleFilled style={{ color: 'var(--err)' }}  data-qoder-id="qel-closecirclefilled-1c3b9172" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-closecirclefilled-1c3b9172&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;BlockStatusIcon&quot;,&quot;elementRole&quot;:&quot;closecirclefilled&quot;,&quot;loc&quot;:{&quot;line&quot;:24,&quot;column&quot;:35}}"/>;
  return <LoadingOutlined style={{ color: 'var(--primary)' }}  data-qoder-id="qel-loadingoutlined-f9f26a0d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-loadingoutlined-f9f26a0d&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;BlockStatusIcon&quot;,&quot;elementRole&quot;:&quot;loadingoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:25,&quot;column&quot;:10}}"/>;
}

export default function Reports({ onOpenViewer, onOpenExport, ...qoderProps }) {
  const [taskDrawer, setTaskDrawer] = useState(false);

  const columns = [
    {
      title: '报告',
      dataIndex: 'title',
      render: (_, r) => (
        <div data-qoder-id="qel-div-600af6dc" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-600af6dc&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:36,&quot;column&quot;:9}}">
          <a onClick={() => r.status !== 'failed' && onOpenViewer(r.id)} style={{ fontWeight: 500 }} data-qoder-id="qel-a-e1b14743" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-a-e1b14743&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;a&quot;,&quot;loc&quot;:{&quot;line&quot;:37,&quot;column&quot;:11}}">
            {r.title}
          </a>
          <div className="faint mono" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-5bdbd8a9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-5bdbd8a9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:40,&quot;column&quot;:11}}">
            {r.id} · {r.spec} · 作者 {r.author}
          </div>
        </div>
      )
    },
    { title: '块数', dataIndex: 'blocks', width: 68, render: (v) => <span className="tnum" data-qoder-id="qel-tnum-1d029ff5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tnum-1d029ff5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;tnum&quot;,&quot;loc&quot;:{&quot;line&quot;:46,&quot;column&quot;:67}}">{v}</span> },
    {
      title: '状态',
      dataIndex: 'status',
      width: 190,
      render: (s, r) => (
        <Space size={6} direction="vertical" style={{ rowGap: 2 }} data-qoder-id="qel-space-c8ff4d68" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-c8ff4d68&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:52,&quot;column&quot;:9}}">
          {STATUS_META[s].tag}
          {r.statusNote && <span className="faint" style={{ fontSize: 11.5 }} data-qoder-id="qel-faint-39eb1be3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-39eb1be3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:54,&quot;column&quot;:28}}">{r.statusNote}</span>}
        </Space>
      )
    },
    {
      title: '导出格式',
      dataIndex: 'formats',
      width: 110,
      render: (fs) =>
        fs.length ? (
          <Space size={8} data-qoder-id="qel-space-caff508e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-caff508e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:64,&quot;column&quot;:11}}">{fs.map((f) => <span key={f} className="faint" style={{ fontSize: 15 }} data-qoder-id="qel-faint-3beb1f09" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-3beb1f09&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:64,&quot;column&quot;:42}}">{FORMAT_ICON[f]}</span>)}</Space>
        ) : (
          <span className="faint" data-qoder-id="qel-faint-44eb2d34" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-44eb2d34&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:66,&quot;column&quot;:11}}">—</span>
        )
    },
    {
      title: '生成时间',
      dataIndex: 'generatedAt',
      width: 130,
      render: (v) => <span className="faint tnum" style={{ fontSize: 12 }} data-qoder-id="qel-faint-45eb2ec7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-45eb2ec7&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:73,&quot;column&quot;:22}}">{v}</span>
    },
    {
      title: '操作',
      key: 'ops',
      width: 200,
      render: (_, r) => (
        <Space size={4} data-qoder-id="qel-space-3f06c2ef" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-3f06c2ef&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:80,&quot;column&quot;:9}}">
          {r.status === 'failed' ? (
            <Button size="small" type="link" onClick={() => setTaskDrawer(true)} data-qoder-id="qel-button-67f5b4ac" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-67f5b4ac&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:82,&quot;column&quot;:13}}">查看失败原因</Button>
          ) : (
            <>
              <Button size="small" type="link" icon={<EyeOutlined  data-qoder-id="qel-eyeoutlined-955f468a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-eyeoutlined-955f468a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;eyeoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:85,&quot;column&quot;:54}}"/>} onClick={() => onOpenViewer(r.id)} data-qoder-id="qel-button-6af5b965" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-6af5b965&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:85,&quot;column&quot;:15}}">浏览</Button>
              <Button size="small" type="link" icon={<ExportOutlined  data-qoder-id="qel-exportoutlined-8396cca4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-exportoutlined-8396cca4&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;exportoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:86,&quot;column&quot;:54}}"/>} onClick={() => onOpenExport(r.id)} data-qoder-id="qel-button-64f5aff3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-64f5aff3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:86,&quot;column&quot;:15}}">导出</Button>
              {r.status === 'partial' && (
                <Button size="small" type="link" icon={<ReloadOutlined  data-qoder-id="qel-reloadoutlined-eb3a32f0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-reloadoutlined-eb3a32f0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;reloadoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:88,&quot;column&quot;:56}}"/>} onClick={() => setTaskDrawer(true)} data-qoder-id="qel-button-66f5b319" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-66f5b319&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:88,&quot;column&quot;:17}}">任务详情</Button>
              )}
            </>
          )}
        </Space>
      )
    }
  ];

  return (
    <div className={["page", qoderProps?.className].filter(Boolean).join(" ")} data-component="Reports Page" style={qoderProps?.style} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <div className="page-head" data-qoder-id="qel-page-head-ee176ae5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-head-ee176ae5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;page-head&quot;,&quot;loc&quot;:{&quot;line&quot;:99,&quot;column&quot;:7}}">
        <div data-qoder-id="qel-div-6c0f86ee" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-6c0f86ee&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:100,&quot;column&quot;:9}}">
          <h1 className="page-title" data-qoder-id="qel-page-title-2e8ffc6a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-title-2e8ffc6a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;page-title&quot;,&quot;loc&quot;:{&quot;line&quot;:101,&quot;column&quot;:11}}">报告中心</h1>
          <p className="page-desc" data-qoder-id="qel-page-desc-f1b5e2d1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-desc-f1b5e2d1&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;page-desc&quot;,&quot;loc&quot;:{&quot;line&quot;:102,&quot;column&quot;:11}}">
            以 ReportSpec 声明章节与块（可视化 / 文本 / 指标卡 / 表格 / 快照），异步生成任务逐块渲染并装配；
            单块失败不导致整份报告失败，整体标记 partial。
          </p>
        </div>
        <Space data-qoder-id="qel-space-b803afd3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-b803afd3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:107,&quot;column&quot;:9}}">
          <Button data-qoder-id="qel-button-66f37482" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-66f37482&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:108,&quot;column&quot;:11}}">从 ReportSpec 创建</Button>
          <Button type="primary" onClick={() => onOpenViewer('rep-2026-0818-a')} data-qoder-id="qel-button-67f37615" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-67f37615&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:109,&quot;column&quot;:11}}">打开最新报告</Button>
        </Space>
      </div>

      <div className="split-4" style={{ marginBottom: 14 }} data-component="Report Stats" data-qoder-id="qel-report-stats-2f1b32b5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-report-stats-2f1b32b5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;report-stats&quot;,&quot;loc&quot;:{&quot;line&quot;:113,&quot;column&quot;:7}}">
        {reportStats.map((s) => (
          <div className="card stat-card" key={s.label} data-qoder-id="qel-card-8c170ab0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-8c170ab0&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:115,&quot;column&quot;:11}}">
            <div className="stat-label" data-qoder-id="qel-stat-label-0a51b158" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stat-label-0a51b158&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;stat-label&quot;,&quot;loc&quot;:{&quot;line&quot;:116,&quot;column&quot;:13}}">{s.label}</div>
            <div data-qoder-id="qel-div-650f7be9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-650f7be9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:117,&quot;column&quot;:13}}">
              <span className="stat-value" data-qoder-id="qel-stat-value-cf618877" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stat-value-cf618877&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;stat-value&quot;,&quot;loc&quot;:{&quot;line&quot;:118,&quot;column&quot;:15}}">{s.value}</span>
              <span className="stat-unit" data-qoder-id="qel-stat-unit-2befca51" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stat-unit-2befca51&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;stat-unit&quot;,&quot;loc&quot;:{&quot;line&quot;:119,&quot;column&quot;:15}}">{s.unit}</span>
            </div>
            <div className={`stat-delta ${s.dir}`} data-qoder-id="qel-div-ec03847b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-ec03847b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:121,&quot;column&quot;:13}}">
              {s.dir === 'up' ? <ArrowUpOutlined  data-qoder-id="qel-arrowupoutlined-f9234f10" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-arrowupoutlined-f9234f10&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;arrowupoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:122,&quot;column&quot;:33}}"/> : s.dir === 'down' ? <ArrowDownOutlined  data-qoder-id="qel-arrowdownoutlined-cd3000c5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-arrowdownoutlined-cd3000c5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;arrowdownoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:122,&quot;column&quot;:74}}"/> : <MinusOutlined  data-qoder-id="qel-minusoutlined-7490ee22" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-minusoutlined-7490ee22&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;minusoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:122,&quot;column&quot;:98}}"/>}
              {s.delta} <span className="faint" data-qoder-id="qel-faint-cce3b487" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-cce3b487&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:123,&quot;column&quot;:25}}">· {s.base}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }} data-component="Report Table" data-qoder-id="qel-report-table-e6c91128" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-report-table-e6c91128&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;report-table&quot;,&quot;loc&quot;:{&quot;line&quot;:129,&quot;column&quot;:7}}">
        <Table rowKey="id" size="small" columns={columns} dataSource={reports} pagination={false}  data-qoder-id="qel-table-e00414f5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-table-e00414f5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;table&quot;,&quot;loc&quot;:{&quot;line&quot;:130,&quot;column&quot;:9}}"/>
      </div>

      <Drawer
        title={
          <Space data-qoder-id="qel-space-34f56a10" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-34f56a10&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:135,&quot;column&quot;:11}}">
            生成任务详情 <code className="hash-chip" data-qoder-id="qel-hash-chip-72840da5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-hash-chip-72840da5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;hash-chip&quot;,&quot;loc&quot;:{&quot;line&quot;:136,&quot;column&quot;:20}}">{generationTask.id}</code>
            <Tag color="processing" bordered={false} data-qoder-id="qel-tag-7a837632" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-7a837632&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:137,&quot;column&quot;:13}}">running</Tag>
          </Space>
        }
        open={taskDrawer}
        onClose={() => setTaskDrawer(false)}
        width={520}
       data-qoder-id="qel-drawer-9dc7c82c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-drawer-9dc7c82c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;drawer&quot;,&quot;loc&quot;:{&quot;line&quot;:133,&quot;column&quot;:7}}">
        <div className="stack" data-component="Generation Task Drawer" data-qoder-id="qel-generation-task-drawer-555bf88e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-generation-task-drawer-555bf88e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;generation-task-drawer&quot;,&quot;loc&quot;:{&quot;line&quot;:144,&quot;column&quot;:9}}">
          <Timeline
            items={generationTask.timeline.map((t) => ({
              color: t.state === 'running' ? 'blue' : t.state === 'pending' ? 'gray' : 'green',
              dot: t.state === 'running' ? <LoadingOutlined /> : t.state === 'pending' ? <ClockCircleOutlined /> : undefined,
              children: (
                <div>
                  <span className="tnum mono" style={{ fontSize: 11.5, marginRight: 8 }}>{t.time}</span>
                  <Text strong style={{ fontSize: 13 }}>{t.state}</Text>
                  <div className="muted" style={{ fontSize: 12.5 }}>{t.desc}</div>
                </div>
              )
            }))}
           data-qoder-id="qel-timeline-b606497e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-timeline-b606497e&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;timeline&quot;,&quot;loc&quot;:{&quot;line&quot;:145,&quot;column&quot;:11}}"/>

          <div className="card card-tight" data-qoder-id="qel-card-8a128a5c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-8a128a5c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;card&quot;,&quot;loc&quot;:{&quot;line&quot;:159,&quot;column&quot;:11}}">
            <div className="row-between" style={{ marginBottom: 8 }} data-qoder-id="qel-row-between-7de2531c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-7de2531c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:160,&quot;column&quot;:13}}">
              <span className="card-title" data-qoder-id="qel-card-title-8fcdc43a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-8fcdc43a&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:161,&quot;column&quot;:15}}">逐块渲染进度</span>
              <span className="faint tnum" style={{ fontSize: 12 }} data-qoder-id="qel-faint-3ce09340" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-3ce09340&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:162,&quot;column&quot;:15}}">
                {generationTask.blocks.filter((b) => b.status === 'done').length}/{generationTask.blocks.length} 完成
              </span>
            </div>
            <Progress
              percent={Math.round((generationTask.blocks.filter((b) => b.status === 'done').length / generationTask.blocks.length) * 100)}
              size="small"
              status="active"
             data-qoder-id="qel-progress-a81b72a9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-progress-a81b72a9&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;progress&quot;,&quot;loc&quot;:{&quot;line&quot;:166,&quot;column&quot;:13}}"/>
            <div className="stack" style={{ gap: 6, marginTop: 10 }} data-qoder-id="qel-stack-7cf8c962" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stack-7cf8c962&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;stack&quot;,&quot;loc&quot;:{&quot;line&quot;:171,&quot;column&quot;:13}}">
              {generationTask.blocks.map((b) => (
                <div key={b.id} className="row" style={{ gap: 8, fontSize: 12.5 }} data-qoder-id="qel-row-dc77e619" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-dc77e619&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:173,&quot;column&quot;:17}}">
                  <BlockStatusIcon status={b.status}  data-qoder-id="qel-blockstatusicon-79f01af5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-blockstatusicon-79f01af5&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;blockstatusicon&quot;,&quot;loc&quot;:{&quot;line&quot;:174,&quot;column&quot;:19}}"/>
                  <span className="mono faint" style={{ fontSize: 11 }} data-qoder-id="qel-mono-d9d2f45b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-mono-d9d2f45b&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;mono&quot;,&quot;loc&quot;:{&quot;line&quot;:175,&quot;column&quot;:19}}">{b.id}</span>
                  <span style={{ flex: 1 }} data-qoder-id="qel-span-e0ec42a3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-e0ec42a3&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:176,&quot;column&quot;:19}}">{b.name}</span>
                  {b.engine && <code className="hash-chip" data-qoder-id="qel-hash-chip-6e81c8c2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-hash-chip-6e81c8c2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;hash-chip&quot;,&quot;loc&quot;:{&quot;line&quot;:177,&quot;column&quot;:32}}">{b.engine}</code>}
                  {b.status === 'failed' && <Tag color="error" bordered={false} data-qoder-id="qel-tag-088b1181" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-088b1181&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:178,&quot;column&quot;:45}}">渲染超时</Tag>}
                </div>
              ))}
            </div>
          </div>

          <Alert
            type="error"
            showIcon
            message="块 4-2 渲染失败：该块将以错误占位块呈现，报告整体标记 partial"
            description={generationTask.blocks.find((b) => b.status === 'failed').error}
           data-qoder-id="qel-alert-b5d1cdc6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-b5d1cdc6&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:184,&quot;column&quot;:11}}"/>

          <div className="faint" style={{ fontSize: 12 }} data-qoder-id="qel-faint-67de2a24" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-67de2a24&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:191,&quot;column&quot;:11}}">
            生成超时（默认 15 分钟）时任务置为 failed，支持断点重试：已完成块走缓存，重试从断点继续。
          </div>

          <div className="card card-tight" data-component="Reference Integrity Failure" data-qoder-id="qel-reference-integrity-failure-a9005149" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-reference-integrity-failure-a9005149&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;reference-integrity-failure&quot;,&quot;loc&quot;:{&quot;line&quot;:195,&quot;column&quot;:11}}">
            <div className="card-title" style={{ marginBottom: 6 }} data-qoder-id="qel-card-title-57c29714" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-57c29714&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:196,&quot;column&quot;:13}}">
              <CloseCircleFilled style={{ color: 'var(--err)' }}  data-qoder-id="qel-closecirclefilled-94f45b81" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-closecirclefilled-94f45b81&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;closecirclefilled&quot;,&quot;loc&quot;:{&quot;line&quot;:197,&quot;column&quot;:15}}"/> 引用完整性检查失败（rep-2026-0811-d）
            </div>
            <div className="muted" style={{ fontSize: 12.5, marginBottom: 6 }} data-qoder-id="qel-muted-41a367a8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-41a367a8&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:199,&quot;column&quot;:13}}">
              生成前检查所有引用的 Artifact / Spec 版本必须存在且可达，缺失时任务不启动：
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5 }} className="muted" data-qoder-id="qel-muted-7ab48877" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-7ab48877&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:202,&quot;column&quot;:13}}">
              <li data-qoder-id="qel-li-9e0e869c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-li-9e0e869c&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;li&quot;,&quot;loc&quot;:{&quot;line&quot;:203,&quot;column&quot;:15}}"><code data-qoder-id="qel-code-696a65ff" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-code-696a65ff&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;code&quot;,&quot;loc&quot;:{&quot;line&quot;:203,&quot;column&quot;:19}}">vspec-0388 v2</code>（已删除）</li>
              <li data-qoder-id="qel-li-a00e89c2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-li-a00e89c2&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;li&quot;,&quot;loc&quot;:{&quot;line&quot;:204,&quot;column&quot;:15}}"><code data-qoder-id="qel-code-6b6a6925" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-code-6b6a6925&quot;,&quot;filePath&quot;:&quot;react-vite/src/pages/Reports.jsx&quot;,&quot;componentName&quot;:&quot;Reports&quot;,&quot;elementRole&quot;:&quot;code&quot;,&quot;loc&quot;:{&quot;line&quot;:204,&quot;column&quot;:19}}">A-1019 v1</code>（已软删除，处于 30 天回收期）</li>
            </ul>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
