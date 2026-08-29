/* ============================================================
   AI4E VizReport — 应用外壳
   侧边导航 + 顶栏 + 页面状态机；主题由 --seed-* 令牌驱动，
   通过 MutationObserver 同步到 antd ConfigProvider，
   使 Canvas Nudge 的 Appearance 预设同时作用于 CSS 与 antd。
   ============================================================ */
import { useEffect, useMemo, useState } from 'react';
import { ConfigProvider, theme, Avatar, Badge, Divider, Popover, Space, Tag, Tooltip, Typography, message } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import {
  DatabaseOutlined,
  BulbOutlined,
  CodeOutlined,
  FileTextOutlined,
  SyncOutlined,
  CloudUploadOutlined,
  BellOutlined,
  QuestionCircleOutlined
} from '@ant-design/icons';
import DataAssets from './pages/DataAssets.jsx';
import ArtifactDetail from './pages/ArtifactDetail.jsx';
import Recommendations from './pages/Recommendations.jsx';
import SpecEditor from './pages/SpecEditor.jsx';
import Reports from './pages/Reports.jsx';
import ReportViewer from './pages/ReportViewer.jsx';
import { ExportModal, ManifestDrawer } from './components/ExportManifest.jsx';
import { workspace, runningTasks } from './data/mockData.js';

const { Text } = Typography;

const NAV_ITEMS = [
  { key: 'assets', label: '数据资产', icon: <DatabaseOutlined  data-qoder-id="qel-databaseoutlined-413978d8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-databaseoutlined-413978d8&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;databaseoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:32,&quot;column&quot;:41}}"/>, desc: 'Artifact 列表 · 校验 · 剖析' },
  { key: 'recommendations', label: '可视化推荐', icon: <BulbOutlined  data-qoder-id="qel-bulboutlined-8b5f4101" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-bulboutlined-8b5f4101&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;bulboutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:33,&quot;column&quot;:51}}"/>, desc: '确定性候选与置信度' },
  { key: 'spec', label: 'Spec 管理', icon: <CodeOutlined  data-qoder-id="qel-codeoutlined-5d02ea8a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-codeoutlined-5d02ea8a&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;codeoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:34,&quot;column&quot;:42}}"/>, desc: 'VisualizationSpec 版本化编辑' },
  { key: 'reports', label: '报告中心', icon: <FileTextOutlined  data-qoder-id="qel-filetextoutlined-fb3ca30f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-filetextoutlined-fb3ca30f&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;Unknown&quot;,&quot;elementRole&quot;:&quot;filetextoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:35,&quot;column&quot;:42}}"/>, desc: '生成任务 · 浏览 · 导出' }
];

const TASK_STATE_META = {
  running: { color: 'var(--seed-primary)', label: '运行中' },
  queued: { color: 'var(--warn)', label: '排队中' }
};

/* seed 令牌的事实来源是 styles.css 的 :root 定义；此处只读取，不保留硬编码副本。 */
function readSeedTokens() {
  const cs = getComputedStyle(document.documentElement);
  const get = (name) => cs.getPropertyValue(name).trim();
  const radius = parseInt(get('--seed-radius'), 10);
  return {
    bg: get('--seed-bg'),
    surface: get('--seed-surface'),
    fg: get('--seed-fg'),
    primary: get('--seed-primary'),
    accent: get('--seed-accent'),
    radius: Number.isFinite(radius) ? radius : 8
  };
}

function luminance(hex) {
  const m = (hex || '').replace('#', '');
  if (m.length < 6) return 1;
  const r = parseInt(m.slice(0, 2), 16) / 255;
  const g = parseInt(m.slice(2, 4), 16) / 255;
  const b = parseInt(m.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export default function App() {
  const [route, setRoute] = useState({ name: 'assets' });
  const [seed, setSeed] = useState(readSeedTokens);
  const [exportReport, setExportReport] = useState(null);
  const [manifestReportId, setManifestReportId] = useState(null);

  /* 观察 <html> 上的 style/class 变化，把 seed 令牌同步进 antd 主题。 */
  useEffect(() => {
    let raf = 0;
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setSeed(readSeedTokens()));
    };
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-theme'] });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const isDark = luminance(seed.bg) < 0.45;

  const navKey = route.name === 'detail' || route.name === 'recommend' ? 'assets' : route.name;

  const goto = (key) => setRoute({ name: key });
  const openDetail = (artifactId) => setRoute({ name: 'detail', artifactId });
  const openRecommend = (artifactId) => setRoute({ name: 'recommend', artifactId });
  const openSpec = (artifactId) => setRoute({ name: 'spec', artifactId });
  const openViewer = (reportId) => setRoute({ name: 'viewer', reportId });
  const openExport = (report) => setExportReport(report);
  const openManifest = (reportId) => setManifestReportId(reportId);

  const crumbs = useMemo(() => {
    const base = NAV_ITEMS.find((n) => n.key === navKey)?.label ?? '';
    switch (route.name) {
      case 'detail':
        return [base, 'Artifact 详情', route.artifactId];
      case 'recommend':
        return [base, '可视化推荐', route.artifactId];
      case 'viewer':
        return ['报告中心', '报告浏览', route.reportId];
      default:
        return [base];
    }
  }, [route, navKey]);

  const taskPopover = (
    <div style={{ width: 320 }} data-component="task-popover" data-qoder-id="qel-task-popover-24f31677" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-task-popover-24f31677&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;task-popover&quot;,&quot;loc&quot;:{&quot;line&quot;:114,&quot;column&quot;:5}}">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }} data-qoder-id="qel-div-f28194f6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-f28194f6&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:115,&quot;column&quot;:7}}">
        <Text strong style={{ fontSize: 13 }} data-qoder-id="qel-text-8565ee5f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-text-8565ee5f&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;text&quot;,&quot;loc&quot;:{&quot;line&quot;:116,&quot;column&quot;:9}}">进行中的任务</Text>
        <Text type="secondary" style={{ fontSize: 12 }} data-qoder-id="qel-text-8a65f63e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-text-8a65f63e&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;text&quot;,&quot;loc&quot;:{&quot;line&quot;:117,&quot;column&quot;:9}}">并发上限 10</Text>
      </div>
      {runningTasks.map((t) => {
        const meta = TASK_STATE_META[t.state] ?? TASK_STATE_META.queued;
        return (
          <div
            key={t.id}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 0', borderBottom: '1px solid var(--border)' }}
           data-qoder-id="qel-div-fd81a647" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-fd81a647&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:122,&quot;column&quot;:11}}">
            <span className="dot" style={{ width: 6, height: 6, borderRadius: 3, background: meta.color, flex: 'none' }}  data-qoder-id="qel-dot-02910fec" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-dot-02910fec&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;dot&quot;,&quot;loc&quot;:{&quot;line&quot;:126,&quot;column&quot;:13}}"/>
            <div style={{ minWidth: 0, flex: 1 }} data-qoder-id="qel-div-1904d3ba" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-1904d3ba&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:127,&quot;column&quot;:13}}">
              <div style={{ fontSize: 12.5, fontWeight: 500 }} data-qoder-id="qel-div-1804d227" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-1804d227&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:128,&quot;column&quot;:15}}">{t.kind} <Text type="secondary" style={{ fontSize: 12 }} data-qoder-id="qel-text-e37100be" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-text-e37100be&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;text&quot;,&quot;loc&quot;:{&quot;line&quot;:128,&quot;column&quot;:73}}">· {t.target}</Text></div>
              <div style={{ fontSize: 11.5, color: 'var(--fg-3)' }} data-qoder-id="qel-div-1604cf01" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-1604cf01&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:129,&quot;column&quot;:15}}">{t.id}</div>
            </div>
            <Tag color={t.state === 'running' ? 'processing' : 'warning'} style={{ marginInlineEnd: 0 }} data-qoder-id="qel-tag-03517eda" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-03517eda&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:131,&quot;column&quot;:13}}">{meta.label}</Tag>
          </div>
        );
      })}
      <div style={{ paddingTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} data-qoder-id="qel-div-1404cbdb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-1404cbdb&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:135,&quot;column&quot;:7}}">
        <Text type="secondary" style={{ fontSize: 12 }} data-qoder-id="qel-text-e771070a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-text-e771070a&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;text&quot;,&quot;loc&quot;:{&quot;line&quot;:136,&quot;column&quot;:9}}">任务状态机：queued → running → succeeded / failed</Text>
        <a style={{ fontSize: 12 }} onClick={() => goto('reports')} data-qoder-id="qel-a-2aef4611" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-a-2aef4611&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;a&quot;,&quot;loc&quot;:{&quot;line&quot;:137,&quot;column&quot;:9}}">报告任务</a>
      </div>
    </div>
  );

  let page = null;
  switch (route.name) {
    case 'detail':
      page = (
        <ArtifactDetail
          artifactId={route.artifactId ?? 'A-1025'}
          onBack={() => goto('assets')}
          onOpenRecommend={openRecommend}
         data-qoder-id="qel-artifactdetail-2b67cd58" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-artifactdetail-2b67cd58&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;artifactdetail&quot;,&quot;loc&quot;:{&quot;line&quot;:146,&quot;column&quot;:9}}"/>
      );
      break;
    case 'recommend':
      page = (
        <Recommendations
          artifactId={route.artifactId ?? 'A-1026'}
          onOpenSpec={openSpec}
          onBackToDetail={() => openDetail(route.artifactId ?? 'A-1025')}
         data-qoder-id="qel-recommendations-4805045a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-recommendations-4805045a&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;recommendations&quot;,&quot;loc&quot;:{&quot;line&quot;:155,&quot;column&quot;:9}}"/>
      );
      break;
    case 'spec':
      page = (
        <SpecEditor
          artifactId={route.artifactId ?? 'A-1026'}
          onAddToReport={() => {
            message.success('已将该 Spec 新版本加入报告草稿 rep-2026-0820（块 4-3）');
            goto('reports');
          }}
         data-qoder-id="qel-speceditor-e6b63cb5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-speceditor-e6b63cb5&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;speceditor&quot;,&quot;loc&quot;:{&quot;line&quot;:164,&quot;column&quot;:9}}"/>
      );
      break;
    case 'reports':
      page = <Reports onOpenViewer={openViewer} onOpenExport={openExport}  data-qoder-id="qel-reports-9321fb70" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-reports-9321fb70&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;reports&quot;,&quot;loc&quot;:{&quot;line&quot;:174,&quot;column&quot;:14}}"/>;
      break;
    case 'viewer':
      page = (
        <ReportViewer
          reportId={route.reportId ?? 'rep-2026-0818-a'}
          onBack={() => goto('reports')}
          onOpenExport={openExport}
          onOpenManifest={openManifest}
         data-qoder-id="qel-reportviewer-647b3127" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-reportviewer-647b3127&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;reportviewer&quot;,&quot;loc&quot;:{&quot;line&quot;:178,&quot;column&quot;:9}}"/>
      );
      break;
    default:
      page = <DataAssets onOpenDetail={openDetail} onOpenRecommend={openRecommend}  data-qoder-id="qel-dataassets-ba98fc00" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-dataassets-ba98fc00&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;dataassets&quot;,&quot;loc&quot;:{&quot;line&quot;:187,&quot;column&quot;:14}}"/>;
  }

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        cssVar: true,
        hashed: false,
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: seed.primary,
          colorInfo: seed.primary,
          colorLink: seed.primary,
          colorBgLayout: seed.bg,
          colorBgContainer: seed.surface,
          colorText: seed.fg,
          borderRadius: seed.radius
        }
      }}
     data-qoder-id="qel-configprovider-ec035a6b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-configprovider-ec035a6b&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;configprovider&quot;,&quot;loc&quot;:{&quot;line&quot;:191,&quot;column&quot;:5}}">
      <div className="app-shell" data-component="app-shell" data-qoder-id="qel-app-shell-8911c385" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-app-shell-8911c385&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;app-shell&quot;,&quot;loc&quot;:{&quot;line&quot;:208,&quot;column&quot;:7}}">
        <aside className="app-sidebar" data-component="app-sidebar" data-qoder-id="qel-app-sidebar-2b43d7ed" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-app-sidebar-2b43d7ed&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;app-sidebar&quot;,&quot;loc&quot;:{&quot;line&quot;:209,&quot;column&quot;:9}}">
          <div className="brand" data-qoder-id="qel-brand-c452694c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-brand-c452694c&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;brand&quot;,&quot;loc&quot;:{&quot;line&quot;:210,&quot;column&quot;:11}}">
            <div className="brand-mark" aria-hidden="true" data-qoder-id="qel-brand-mark-6e71845d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-brand-mark-6e71845d&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;brand-mark&quot;,&quot;loc&quot;:{&quot;line&quot;:211,&quot;column&quot;:13}}">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" data-qoder-id="qel-svg-510d31eb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-svg-510d31eb&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;svg&quot;,&quot;loc&quot;:{&quot;line&quot;:212,&quot;column&quot;:15}}">
                <path d="M2.5 14.5 7 6l3.4 5.6L13 8.4l4.5 6.1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"  data-qoder-id="qel-path-2fc565de" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-path-2fc565de&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;path&quot;,&quot;loc&quot;:{&quot;line&quot;:213,&quot;column&quot;:17}}"/>
                <circle cx="7" cy="6" r="1.5" fill="currentColor"  data-qoder-id="qel-circle-fa6d8cc9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-circle-fa6d8cc9&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;circle&quot;,&quot;loc&quot;:{&quot;line&quot;:214,&quot;column&quot;:17}}"/>
              </svg>
            </div>
            <div data-qoder-id="qel-div-8709fe12" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-8709fe12&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:217,&quot;column&quot;:13}}">
              <div className="brand-name" data-qoder-id="qel-brand-name-21721d2d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-brand-name-21721d2d&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;brand-name&quot;,&quot;loc&quot;:{&quot;line&quot;:218,&quot;column&quot;:15}}">AI4E VizReport</div>
              <div className="brand-sub" data-qoder-id="qel-brand-sub-3f3b3083" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-brand-sub-3f3b3083&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;brand-sub&quot;,&quot;loc&quot;:{&quot;line&quot;:219,&quot;column&quot;:15}}">科学数据可视化报告平台</div>
            </div>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 12px' }} data-component="app-nav" data-qoder-id="qel-app-nav-ebd34193" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-app-nav-ebd34193&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;app-nav&quot;,&quot;loc&quot;:{&quot;line&quot;:223,&quot;column&quot;:11}}">
            {NAV_ITEMS.map((item) => (
              <Tooltip key={item.key} title={item.desc} placement="right" mouseEnterDelay={0.4} data-qoder-id="qel-tooltip-768c5c2e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-768c5c2e&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:225,&quot;column&quot;:15}}">
                <div
                  className={`nav-item${navKey === item.key ? ' active' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => goto(item.key)}
                  onKeyDown={(e) => e.key === 'Enter' && goto(item.key)}
                 data-qoder-id="qel-div-8e0a0917" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-8e0a0917&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:226,&quot;column&quot;:17}}">
                  {item.icon}
                  <span className="label" data-qoder-id="qel-label-0218ddee" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-label-0218ddee&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;label&quot;,&quot;loc&quot;:{&quot;line&quot;:234,&quot;column&quot;:19}}">{item.label}</span>
                  {item.key === 'reports' && <span className="nav-badge" data-qoder-id="qel-nav-badge-64f1fedd" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-nav-badge-64f1fedd&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;nav-badge&quot;,&quot;loc&quot;:{&quot;line&quot;:235,&quot;column&quot;:46}}">{runningTasks.length}</span>}
                </div>
              </Tooltip>
            ))}
          </nav>

          <div className="sidebar-footer" data-component="workspace-card" data-qoder-id="qel-workspace-card-489aa556" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-workspace-card-489aa556&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;workspace-card&quot;,&quot;loc&quot;:{&quot;line&quot;:241,&quot;column&quot;:11}}">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} data-qoder-id="qel-div-7df8a6c6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-7df8a6c6&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:242,&quot;column&quot;:13}}">
              <CloudUploadOutlined style={{ color: 'var(--primary)' }}  data-qoder-id="qel-clouduploadoutlined-baa2300d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-clouduploadoutlined-baa2300d&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;clouduploadoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:243,&quot;column&quot;:15}}"/>
              <div style={{ minWidth: 0 }} data-qoder-id="qel-div-7ff8a9ec" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-7ff8a9ec&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:244,&quot;column&quot;:15}}">
                <div className="ws-name" data-qoder-id="qel-ws-name-1c3495b0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-ws-name-1c3495b0&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;ws-name&quot;,&quot;loc&quot;:{&quot;line&quot;:245,&quot;column&quot;:17}}">AI4E可视化平台</div>
                <div className="ws-meta" data-qoder-id="qel-ws-meta-fd05c1b7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-ws-meta-fd05c1b7&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;ws-meta&quot;,&quot;loc&quot;:{&quot;line&quot;:246,&quot;column&quot;:17}}">{workspace.id} · 租户工作区</div>
              </div>
            </div>
            <div style={{ marginTop: 10 }} data-qoder-id="qel-div-82f8aea5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-82f8aea5&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:249,&quot;column&quot;:13}}">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--fg-3)', marginBottom: 4 }} data-qoder-id="qel-div-83f8b038" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-83f8b038&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:250,&quot;column&quot;:15}}">
                <span data-qoder-id="qel-span-e67f2c97" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-e67f2c97&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:251,&quot;column&quot;:17}}">存储用量</span>
                <span data-qoder-id="qel-span-e3816675" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-e3816675&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:252,&quot;column&quot;:17}}">{workspace.storageUsedGB} / {workspace.storageQuotaGB} GB</span>
              </div>
              <div style={{ height: 4, borderRadius: 2, background: 'var(--surface-2)', overflow: 'hidden' }} data-qoder-id="qel-div-80faea16" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-80faea16&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:254,&quot;column&quot;:15}}">
                <div
                  style={{
                    width: `${(workspace.storageUsedGB / workspace.storageQuotaGB) * 100}%`,
                    height: '100%',
                    borderRadius: 2,
                    background: 'var(--seed-primary)'
                  }}
                 data-qoder-id="qel-div-7ffae883" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-7ffae883&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:255,&quot;column&quot;:17}}"/>
              </div>
            </div>
          </div>
        </aside>

        <header className="app-topbar" data-component="app-topbar" data-qoder-id="qel-app-topbar-3639cbcb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-app-topbar-3639cbcb&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;app-topbar&quot;,&quot;loc&quot;:{&quot;line&quot;:268,&quot;column&quot;:9}}">
          <div className="topbar-title" data-qoder-id="qel-topbar-title-c6e3855b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-topbar-title-c6e3855b&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;topbar-title&quot;,&quot;loc&quot;:{&quot;line&quot;:269,&quot;column&quot;:11}}">
            {crumbs.map((c, i) => (
              <span key={`${c}-${i}`} data-qoder-id="qel-span-de815e96" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-de815e96&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:271,&quot;column&quot;:15}}">
                {i > 0 && <span className="topbar-crumb-sep" data-qoder-id="qel-topbar-crumb-sep-93284b62" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-topbar-crumb-sep-93284b62&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;topbar-crumb-sep&quot;,&quot;loc&quot;:{&quot;line&quot;:272,&quot;column&quot;:27}}">/</span>}
                <span style={i === crumbs.length - 1 ? undefined : { color: 'var(--fg-3)', fontWeight: 400 }} data-qoder-id="qel-span-dc815b70" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-dc815b70&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:273,&quot;column&quot;:17}}">{c}</span>
              </span>
            ))}
          </div>
          <div className="topbar-spacer"  data-qoder-id="qel-topbar-spacer-cdf31679" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-topbar-spacer-cdf31679&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;topbar-spacer&quot;,&quot;loc&quot;:{&quot;line&quot;:277,&quot;column&quot;:11}}"/>
          <Space size={10} data-qoder-id="qel-space-9771e69e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-9771e69e&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:278,&quot;column&quot;:11}}">
            <Popover content={taskPopover} trigger="click" placement="bottomRight" data-qoder-id="qel-popover-155bf79e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-popover-155bf79e&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;popover&quot;,&quot;loc&quot;:{&quot;line&quot;:279,&quot;column&quot;:13}}">
              <span className="task-chip" role="button" tabIndex={0} data-component="task-chip" data-qoder-id="qel-task-chip-c1cac1bb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-task-chip-c1cac1bb&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;task-chip&quot;,&quot;loc&quot;:{&quot;line&quot;:280,&quot;column&quot;:15}}">
                <SyncOutlined spin style={{ fontSize: 12 }}  data-qoder-id="qel-syncoutlined-5e4864d6" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-syncoutlined-5e4864d6&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;syncoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:281,&quot;column&quot;:17}}"/>
                <span className="dot"  data-qoder-id="qel-dot-fd8ec976" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-dot-fd8ec976&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;dot&quot;,&quot;loc&quot;:{&quot;line&quot;:282,&quot;column&quot;:17}}"/>
                {runningTasks.length} 个任务进行中
              </span>
            </Popover>
            <Badge dot={false} data-qoder-id="qel-badge-5448ec46" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-badge-5448ec46&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;badge&quot;,&quot;loc&quot;:{&quot;line&quot;:286,&quot;column&quot;:13}}">
              <BellOutlined style={{ fontSize: 15, color: 'var(--fg-2)' }} aria-label="通知"  data-qoder-id="qel-belloutlined-576786e3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-belloutlined-576786e3&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;belloutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:287,&quot;column&quot;:15}}"/>
            </Badge>
            <QuestionCircleOutlined style={{ fontSize: 15, color: 'var(--fg-2)' }} aria-label="帮助"  data-qoder-id="qel-questioncircleoutlined-826436cc" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-questioncircleoutlined-826436cc&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;questioncircleoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:289,&quot;column&quot;:13}}"/>
            <Divider type="vertical" style={{ height: 22 }}  data-qoder-id="qel-divider-fd2caaef" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-divider-fd2caaef&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;divider&quot;,&quot;loc&quot;:{&quot;line&quot;:290,&quot;column&quot;:13}}"/>
            <Space size={8} data-qoder-id="qel-space-9e74303a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-9e74303a&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:291,&quot;column&quot;:13}}">
              <Avatar size={28} style={{ background: 'color-mix(in srgb, var(--seed-primary) 18%, var(--seed-surface))', color: 'var(--primary)', fontSize: 12 }} data-qoder-id="qel-avatar-96f8476b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-avatar-96f8476b&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;avatar&quot;,&quot;loc&quot;:{&quot;line&quot;:292,&quot;column&quot;:15}}">
                {workspace.user.slice(0, 1)}
              </Avatar>
              <div style={{ lineHeight: 1.25 }} data-qoder-id="qel-div-0e00453b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-0e00453b&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:295,&quot;column&quot;:15}}">
                <div style={{ fontSize: 12.5, fontWeight: 600 }} data-qoder-id="qel-div-0d0043a8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-0d0043a8&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:296,&quot;column&quot;:17}}">{workspace.user}</div>
                <div style={{ fontSize: 11, color: 'var(--fg-3)' }} data-qoder-id="qel-div-10004861" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-10004861&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:297,&quot;column&quot;:17}}">{workspace.role}</div>
              </div>
            </Space>
          </Space>
        </header>

        <main className="app-main" data-component="app-main" data-qoder-id="qel-app-main-77b80522" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-app-main-77b80522&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;app-main&quot;,&quot;loc&quot;:{&quot;line&quot;:303,&quot;column&quot;:9}}">
          <div className="page" key={JSON.stringify(route)} data-qoder-id="qel-page-05ea5a15" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-page-05ea5a15&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;page&quot;,&quot;loc&quot;:{&quot;line&quot;:304,&quot;column&quot;:11}}">
            {page}
          </div>
        </main>
      </div>

      <ExportModal open={exportReport != null} report={exportReport} onClose={() => setExportReport(null)}  data-qoder-id="qel-exportmodal-e3cd035c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-exportmodal-e3cd035c&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;exportmodal&quot;,&quot;loc&quot;:{&quot;line&quot;:310,&quot;column&quot;:7}}"/>
      <ManifestDrawer
        open={manifestReportId != null}
        reportId={manifestReportId ?? 'rep-2026-0818-a'}
        onClose={() => setManifestReportId(null)}
       data-qoder-id="qel-manifestdrawer-96643639" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-manifestdrawer-96643639&quot;,&quot;filePath&quot;:&quot;react-vite/src/App.jsx&quot;,&quot;componentName&quot;:&quot;App&quot;,&quot;elementRole&quot;:&quot;manifestdrawer&quot;,&quot;loc&quot;:{&quot;line&quot;:311,&quot;column&quot;:7}}"/>
    </ConfigProvider>
  );
}
