import React, { useMemo, useState } from 'react';
import {
  Modal, Drawer, Checkbox, Radio, Switch, InputNumber, Alert, Progress, Button,
  Collapse, Descriptions, Table, Tag, Segmented, Space, Typography, Tooltip
} from 'antd';
import {
  FileZipOutlined, FilePdfOutlined, FileImageOutlined, SafetyCertificateOutlined,
  CheckCircleFilled, CloseCircleFilled, StopFilled, CopyOutlined, ExperimentOutlined
} from '@ant-design/icons';
import { manifest, verifyResults } from '../data/mockData.js';

const { Text } = Typography;

/* ---------------- Export modal ---------------- */

export function ExportModal({ open, onClose, report }) {
  const [formats, setFormats] = useState(['HTML', 'PDF']);
  const [paper, setPaper] = useState('A4');
  const [width, setWidth] = useState(1920);
  const [dpr, setDpr] = useState(true);
  const [embedRaw, setEmbedRaw] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const estimate = useMemo(() => {
    if (!report) return 0;
    let base = report.sizeEstimateMB || 0;
    if (embedRaw) base += 148; // 内联全部原始时序数据
    if (!formats.includes('HTML')) base = Math.round(base * 0.42);
    return base;
  }, [report, formats, embedRaw]);

  const overLimit = estimate > 200;

  const reset = () => {
    setFormats(['HTML', 'PDF']);
    setEmbedRaw(false);
    setSubmitting(false);
  };

  return (
    <Modal
      title="导出报告"
      open={open}
      width={560}
      onCancel={() => { reset(); onClose(); }}
      footer={[
        <Button key="cancel" onClick={() => { reset(); onClose(); }} data-qoder-id="qel-button-abd46237" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-abd46237&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:47,&quot;column&quot;:9}}">取消</Button>,
        <Button
          key="submit"
          type="primary"
          disabled={formats.length === 0}
          onClick={() => setSubmitting(true)}
         data-qoder-id="qel-button-aad460a4" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-aad460a4&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:48,&quot;column&quot;:9}}">
          提交导出任务
        </Button>
      ]}
      destroyOnHidden
     data-qoder-id="qel-modal-bd5c50da" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-modal-bd5c50da&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;modal&quot;,&quot;loc&quot;:{&quot;line&quot;:41,&quot;column&quot;:5}}">
      <div data-component="Export Config" className="stack" style={{ gap: 16 }} data-qoder-id="qel-export-config-0cea2d09" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-export-config-0cea2d09&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;export-config&quot;,&quot;loc&quot;:{&quot;line&quot;:59,&quot;column&quot;:7}}">
        <div data-qoder-id="qel-div-09dd9536" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-09dd9536&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:60,&quot;column&quot;:9}}">
          <div className="caps" style={{ marginBottom: 8 }} data-qoder-id="qel-caps-f7168415" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-f7168415&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:61,&quot;column&quot;:11}}">输出格式（可多选）</div>
          <Checkbox.Group value={formats} onChange={setFormats} data-qoder-id="qel-checkbox-group-28c0b51f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-checkbox-group-28c0b51f&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;checkbox-group&quot;,&quot;loc&quot;:{&quot;line&quot;:62,&quot;column&quot;:11}}">
            <Space direction="vertical" data-qoder-id="qel-space-760b865d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-760b865d&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:63,&quot;column&quot;:13}}">
              <Checkbox value="HTML" data-qoder-id="qel-checkbox-0758fb60" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-checkbox-0758fb60&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;checkbox&quot;,&quot;loc&quot;:{&quot;line&quot;:64,&quot;column&quot;:15}}">
                <FileZipOutlined style={{ marginRight: 6 }}  data-qoder-id="qel-filezipoutlined-81d9595e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-filezipoutlined-81d9595e&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;filezipoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:65,&quot;column&quot;:17}}"/>
                离线 HTML（自包含单文件 · 内联全部 JS 依赖与数据）
              </Checkbox>
              <Checkbox value="PDF" data-qoder-id="qel-checkbox-f227416b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-checkbox-f227416b&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;checkbox&quot;,&quot;loc&quot;:{&quot;line&quot;:68,&quot;column&quot;:15}}">
                <FilePdfOutlined style={{ marginRight: 6 }}  data-qoder-id="qel-filepdfoutlined-7b8d1178" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-filepdfoutlined-7b8d1178&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;filepdfoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:69,&quot;column&quot;:17}}"/>
                PDF（三维/交互块以快照嵌入，附注说明）
              </Checkbox>
              <Checkbox value="PNG" data-qoder-id="qel-checkbox-f4274491" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-checkbox-f4274491&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;checkbox&quot;,&quot;loc&quot;:{&quot;line&quot;:72,&quot;column&quot;:15}}">
                <FileImageOutlined style={{ marginRight: 6 }}  data-qoder-id="qel-fileimageoutlined-94c7baee" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-fileimageoutlined-94c7baee&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;fileimageoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:73,&quot;column&quot;:17}}"/>
                PNG 快照（逐块）
              </Checkbox>
            </Space>
          </Checkbox.Group>
        </div>

        {formats.includes('PDF') && (
          <div className="row" data-qoder-id="qel-row-51cab214" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-51cab214&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:81,&quot;column&quot;:11}}">
            <span className="muted" style={{ width: 88 }} data-qoder-id="qel-muted-cc911317" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-cc911317&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:82,&quot;column&quot;:13}}">PDF 页面规格</span>
            <Radio.Group value={paper} onChange={(e) => setPaper(e.target.value)} size="small" data-qoder-id="qel-radio-group-4900f38a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-radio-group-4900f38a&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;radio-group&quot;,&quot;loc&quot;:{&quot;line&quot;:83,&quot;column&quot;:13}}">
              <Radio.Button value="A4" data-qoder-id="qel-radio-button-a3434b03" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-radio-button-a3434b03&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;radio-button&quot;,&quot;loc&quot;:{&quot;line&quot;:84,&quot;column&quot;:15}}">A4</Radio.Button>
              <Radio.Button value="Letter" data-qoder-id="qel-radio-button-a2434970" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-radio-button-a2434970&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;radio-button&quot;,&quot;loc&quot;:{&quot;line&quot;:85,&quot;column&quot;:15}}">Letter</Radio.Button>
            </Radio.Group>
          </div>
        )}

        {formats.includes('PNG') && (
          <div className="row" data-qoder-id="qel-row-bcc30bc0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-bcc30bc0&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:91,&quot;column&quot;:11}}">
            <span className="muted" style={{ width: 88 }} data-qoder-id="qel-muted-d193598d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-d193598d&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:92,&quot;column&quot;:13}}">快照宽度</span>
            <InputNumber size="small" min={640} max={3840} step={160} value={width} onChange={(v) => setWidth(v)} addonAfter="px"  data-qoder-id="qel-inputnumber-bec7a6b3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-inputnumber-bec7a6b3&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;inputnumber&quot;,&quot;loc&quot;:{&quot;line&quot;:93,&quot;column&quot;:13}}"/>
            <Switch size="small" checked={dpr} onChange={setDpr} checkedChildren="@2x" unCheckedChildren="@1x"  data-qoder-id="qel-switch-4a937714" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-switch-4a937714&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;switch&quot;,&quot;loc&quot;:{&quot;line&quot;:94,&quot;column&quot;:13}}"/>
          </div>
        )}

        <div className="row" data-qoder-id="qel-row-c0c3120c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-c0c3120c&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:98,&quot;column&quot;:9}}">
          <span className="muted" style={{ width: 88 }} data-qoder-id="qel-muted-cd935341" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-muted-cd935341&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;muted&quot;,&quot;loc&quot;:{&quot;line&quot;:99,&quot;column&quot;:11}}">附加选项</span>
          <Switch size="small" checked={embedRaw} onChange={setEmbedRaw}  data-qoder-id="qel-switch-4793725b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-switch-4793725b&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;switch&quot;,&quot;loc&quot;:{&quot;line&quot;:100,&quot;column&quot;:11}}"/>
          <span style={{ fontSize: 12.5 }} data-qoder-id="qel-span-1aab212c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-1aab212c&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:101,&quot;column&quot;:11}}">内联全部原始时序数据（约 +148 MB，用于完全离线复现）</span>
        </div>

        {overLimit ? (
          <Alert
            type="warning"
            showIcon
            message="数据量超过自包含上限（200 MB）"
            description="导出将切换为外部引用模式：数据以外链加载，报告头部与 Manifest 中会显著告警，不满足完全离线要求。建议拆分报告或取消附加选项。"
           data-qoder-id="qel-alert-d8645e11" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-d8645e11&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:105,&quot;column&quot;:11}}"/>
        ) : (
          <Alert
            type="info"
            showIcon
            message={
              <span>
                产物大小预估 <b className="tnum">{estimate} MB</b>
                {formats.includes('HTML') ? '（自包含模式，上限 200 MB）' : ''} · 导出任务异步执行，完成后回调通知
              </span>
            }
           data-qoder-id="qel-alert-d7645c7e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-d7645c7e&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:112,&quot;column&quot;:11}}"/>
        )}

        {submitting && (
          <div className="card card-tight" data-component="Export Progress" data-qoder-id="qel-export-progress-68e3ccfb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-export-progress-68e3ccfb&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;export-progress&quot;,&quot;loc&quot;:{&quot;line&quot;:125,&quot;column&quot;:11}}">
            <div className="row-between" data-qoder-id="qel-row-between-721ff28d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-721ff28d&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:126,&quot;column&quot;:13}}">
              <Text strong style={{ fontSize: 13 }} data-qoder-id="qel-text-01f1de8c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-text-01f1de8c&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;text&quot;,&quot;loc&quot;:{&quot;line&quot;:127,&quot;column&quot;:15}}">导出任务 task-8820</Text>
              <Tag color="processing" bordered={false} data-qoder-id="qel-tag-a6a52011" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-a6a52011&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:128,&quot;column&quot;:15}}">running</Tag>
            </div>
            <Progress percent={64} size="small" style={{ margin: '8px 0 4px' }}  data-qoder-id="qel-progress-27e18622" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-progress-27e18622&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;progress&quot;,&quot;loc&quot;:{&quot;line&quot;:130,&quot;column&quot;:13}}"/>
            <div className="faint" style={{ fontSize: 12 }} data-qoder-id="qel-faint-a61d6164" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-a61d6164&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ExportModal&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:131,&quot;column&quot;:13}}">
              阶段：块渲染装配（9/9）→ {formats.includes('PDF') ? 'PDF 排版 → ' : ''}快照截取 → Manifest 生成
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ---------------- Manifest drawer + reproducibility ---------------- */

const degradeTypeColor = {
  '快照替代交互视图': 'orange',
  '外链替代内联数据': 'gold',
  '错误占位块替代渲染失败块': 'red'
};

export function ManifestDrawer({ open, onClose, reportId }) {
  const [verifyMode, setVerifyMode] = useState('passed');
  const result = verifyResults[verifyMode];

  const artifactCols = [
    { title: 'ID', dataIndex: 'id', width: 74, render: (v) => <code style={{ fontSize: 11.5 }} data-qoder-id="qel-code-e48b929d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-code-e48b929d&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;code&quot;,&quot;loc&quot;:{&quot;line&quot;:154,&quot;column&quot;:63}}">{v}</code> },
    { title: '类别', dataIndex: 'kind', width: 56 },
    { title: '格式', dataIndex: 'format', width: 54 },
    { title: '内容哈希（SHA-256）', dataIndex: 'sha256', render: (v) => <code style={{ fontSize: 11 }} data-qoder-id="qel-code-e38b910a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-code-e38b910a&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;code&quot;,&quot;loc&quot;:{&quot;line&quot;:157,&quot;column&quot;:67}}">{v}</code> },
    { title: '版本', dataIndex: 'version', width: 52 },
    { title: '校验摘要 / 忽略记录', dataIndex: 'validation', render: (v, r) => (
      <div style={{ fontSize: 12 }} data-qoder-id="qel-div-1c8e5ff1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-1c8e5ff1&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:160,&quot;column&quot;:7}}">
        <div data-qoder-id="qel-div-1b8e5e5e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-1b8e5e5e&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:161,&quot;column&quot;:9}}">{v}</div>
        {r.ignored !== '—' && <div className="faint" data-qoder-id="qel-faint-cb8fed75" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-cb8fed75&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:162,&quot;column&quot;:31}}">{r.ignored}</div>}
      </div>
    ) }
  ];

  const specCols = [
    { title: 'Spec ID', dataIndex: 'id', render: (v) => <code style={{ fontSize: 11.5 }} data-qoder-id="qel-code-658e9c47" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-code-658e9c47&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;code&quot;,&quot;loc&quot;:{&quot;line&quot;:168,&quot;column&quot;:57}}">{v}</code> },
    { title: '版本', dataIndex: 'version', width: 60 },
    { title: '内容哈希', dataIndex: 'hash', render: (v) => <code style={{ fontSize: 11 }} data-qoder-id="qel-code-668e9dda" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-code-668e9dda&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;code&quot;,&quot;loc&quot;:{&quot;line&quot;:170,&quot;column&quot;:56}}">{v}</code> }
  ];

  const engineCols = [
    { title: '引擎', dataIndex: 'name', render: (v) => <code style={{ fontSize: 11.5 }} data-qoder-id="qel-code-678e9f6d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-code-678e9f6d&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;code&quot;,&quot;loc&quot;:{&quot;line&quot;:174,&quot;column&quot;:54}}">{v}</code> },
    { title: '版本', dataIndex: 'version', width: 110 },
    { title: '本报告中的角色', dataIndex: 'role' }
  ];

  const stateIcon = {
    passed: <CheckCircleFilled style={{ color: 'var(--ok)' }}  data-qoder-id="qel-checkcirclefilled-0826087e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-checkcirclefilled-0826087e&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;checkcirclefilled&quot;,&quot;loc&quot;:{&quot;line&quot;:180,&quot;column&quot;:13}}"/>,
    diff: <CloseCircleFilled style={{ color: 'var(--err)' }}  data-qoder-id="qel-closecirclefilled-1b95c921" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-closecirclefilled-1b95c921&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;closecirclefilled&quot;,&quot;loc&quot;:{&quot;line&quot;:181,&quot;column&quot;:11}}"/>,
    unavailable: <StopFilled style={{ color: 'var(--warn)' }}  data-qoder-id="qel-stopfilled-55b2b1b8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stopfilled-55b2b1b8&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;stopfilled&quot;,&quot;loc&quot;:{&quot;line&quot;:182,&quot;column&quot;:18}}"/>
  };

  return (
    <Drawer
      title={
        <Space data-qoder-id="qel-space-7e4b4c16" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-7e4b4c16&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:188,&quot;column&quot;:9}}">
          <SafetyCertificateOutlined  data-qoder-id="qel-safetycertificateoutlined-84466239" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-safetycertificateoutlined-84466239&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;safetycertificateoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:189,&quot;column&quot;:11}}"/>
          复现 Manifest
          <code className="hash-chip" data-qoder-id="qel-hash-chip-2889ce73" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-hash-chip-2889ce73&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;hash-chip&quot;,&quot;loc&quot;:{&quot;line&quot;:191,&quot;column&quot;:11}}">{reportId}</code>
        </Space>
      }
      open={open}
      onClose={onClose}
      width={680}
     data-qoder-id="qel-drawer-8793c1d1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-drawer-8793c1d1&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;drawer&quot;,&quot;loc&quot;:{&quot;line&quot;:186,&quot;column&quot;:5}}">
      <div data-component="Manifest" className="stack" data-qoder-id="qel-manifest-774b905c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-manifest-774b905c&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;manifest&quot;,&quot;loc&quot;:{&quot;line&quot;:198,&quot;column&quot;:7}}">
        <Collapse
          defaultActiveKey={['meta', 'artifacts', 'specs', 'env', 'degrade']}
          ghost
          items={[
            {
              key: 'meta',
              label: '报告标识',
              children: (
                <Descriptions
                  size="small"
                  column={1}
                  items={[
                    { key: '1', label: 'report_id', children: <code>{manifest.reportId}</code> },
                    { key: '2', label: '报告标题', children: manifest.title },
                    { key: '3', label: '生成时间', children: manifest.generatedAt },
                    { key: '4', label: '生成器版本', children: manifest.generator }
                  ]}
                />
              )
            },
            {
              key: 'artifacts',
              label: `Artifact 清单（${manifest.artifacts.length}）`,
              children: (
                <Table
                  size="small"
                  rowKey="id"
                  columns={artifactCols}
                  dataSource={manifest.artifacts}
                  pagination={false}
                  scroll={{ x: 620 }}
                />
              )
            },
            {
              key: 'specs',
              label: `Spec 清单（${manifest.specs.length}）`,
              children: (
                <Table size="small" rowKey="id" columns={specCols} dataSource={manifest.specs} pagination={false} />
              )
            },
            {
              key: 'env',
              label: '渲染环境与生成参数',
              children: (
                <div className="stack" style={{ gap: 10 }}>
                  <Table size="small" rowKey="name" columns={engineCols} dataSource={manifest.engines} pagination={false} />
                  <Descriptions
                    size="small"
                    column={1}
                    items={manifest.params.map((p, i) => ({ key: String(i), label: p.k, children: p.v }))}
                  />
                </div>
              )
            },
            {
              key: 'degrade',
              label: `降级记录（${manifest.degradations.length}）`,
              children: (
                <div className="stack" style={{ gap: 8 }}>
                  {manifest.degradations.map((d) => (
                    <div key={d.block} className="card card-tight">
                      <div className="row">
                        <Tag color={degradeTypeColor[d.type]} bordered={false}>{d.type}</Tag>
                        <Text type="secondary" style={{ fontSize: 12 }}>块 {d.block}</Text>
                      </div>
                      <div className="faint" style={{ fontSize: 12, marginTop: 4 }}>{d.reason}</div>
                    </div>
                  ))}
                </div>
              )
            }
          ]}
         data-qoder-id="qel-collapse-2d82fce7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-collapse-2d82fce7&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;collapse&quot;,&quot;loc&quot;:{&quot;line&quot;:199,&quot;column&quot;:9}}"/>

        <div className="row" style={{ justifyContent: 'space-between' }} data-qoder-id="qel-row-348785b3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-348785b3&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;row&quot;,&quot;loc&quot;:{&quot;line&quot;:274,&quot;column&quot;:9}}">
          <div data-qoder-id="qel-div-149d5de3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-149d5de3&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:275,&quot;column&quot;:11}}">
            <div className="caps" style={{ marginBottom: 4 }} data-qoder-id="qel-caps-70ef1f20" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-caps-70ef1f20&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;caps&quot;,&quot;loc&quot;:{&quot;line&quot;:276,&quot;column&quot;:13}}">整体校验和</div>
            <code style={{ fontSize: 11, wordBreak: 'break-all' }} data-qoder-id="qel-code-6490d94b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-code-6490d94b&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;code&quot;,&quot;loc&quot;:{&quot;line&quot;:277,&quot;column&quot;:13}}">{manifest.checksum}</code>
          </div>
          <Tooltip title="复制校验和" data-qoder-id="qel-tooltip-ed990556" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tooltip-ed990556&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;tooltip&quot;,&quot;loc&quot;:{&quot;line&quot;:279,&quot;column&quot;:11}}">
            <Button size="small" icon={<CopyOutlined />}  data-qoder-id="qel-button-8f769a1b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-8f769a1b&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:280,&quot;column&quot;:13}}"/>
          </Tooltip>
        </div>

        <div className="card" data-component="Reproducibility Check" data-qoder-id="qel-reproducibility-check-7f281448" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-reproducibility-check-7f281448&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;reproducibility-check&quot;,&quot;loc&quot;:{&quot;line&quot;:284,&quot;column&quot;:9}}">
          <div className="row-between" style={{ marginBottom: 10 }} data-qoder-id="qel-row-between-6a968cd2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-row-between-6a968cd2&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;row-between&quot;,&quot;loc&quot;:{&quot;line&quot;:285,&quot;column&quot;:11}}">
            <div className="card-title" data-qoder-id="qel-card-title-f70d6c37" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-card-title-f70d6c37&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;card-title&quot;,&quot;loc&quot;:{&quot;line&quot;:286,&quot;column&quot;:13}}">
              <ExperimentOutlined  data-qoder-id="qel-experimentoutlined-18d23cc8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-experimentoutlined-18d23cc8&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;experimentoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:287,&quot;column&quot;:15}}"/> 复现校验
            </div>
            <Segmented
              size="small"
              value={verifyMode}
              onChange={setVerifyMode}
              options={[
                { label: '通过', value: 'passed' },
                { label: '差异', value: 'diff' },
                { label: '不可复现', value: 'unavailable' }
              ]}
             data-qoder-id="qel-segmented-527d0b51" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-segmented-527d0b51&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;segmented&quot;,&quot;loc&quot;:{&quot;line&quot;:289,&quot;column&quot;:13}}"/>
          </div>
          <Alert
            type={verifyMode === 'passed' ? 'success' : verifyMode === 'diff' ? 'error' : 'warning'}
            showIcon
            icon={stateIcon[verifyMode]}
            message={result.title}
            description={result.desc}
           data-qoder-id="qel-alert-45d7cb9c" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-alert-45d7cb9c&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;alert&quot;,&quot;loc&quot;:{&quot;line&quot;:300,&quot;column&quot;:11}}"/>
          {verifyMode === 'diff' && (
            <Table
              size="small"
              style={{ marginTop: 10 }}
              rowKey="block"
              pagination={false}
              columns={[
                { title: '块', dataIndex: 'block', width: 60 },
                { title: '原始哈希', dataIndex: 'original', render: (v) => <code style={{ fontSize: 11 }}>{v}</code> },
                { title: '复现哈希', dataIndex: 'reproduced', render: (v) => <code style={{ fontSize: 11 }}>{v}</code> }
              ]}
              dataSource={result.detail}
             data-qoder-id="qel-table-449ad3bf" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-table-449ad3bf&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;table&quot;,&quot;loc&quot;:{&quot;line&quot;:308,&quot;column&quot;:13}}"/>
          )}
          <div className="faint" style={{ fontSize: 12, marginTop: 8 }} data-qoder-id="qel-faint-559543e1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-faint-559543e1&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ExportManifest.jsx&quot;,&quot;componentName&quot;:&quot;ManifestDrawer&quot;,&quot;elementRole&quot;:&quot;faint&quot;,&quot;loc&quot;:{&quot;line&quot;:321,&quot;column&quot;:11}}">
            {verifyMode === 'unavailable' ? result.detail : result.detail} · 校验以 Manifest 为输入，引擎版本不可得时明确返回「不可复现」，不静默降级比对
          </div>
        </div>
      </div>
    </Drawer>
  );
}
