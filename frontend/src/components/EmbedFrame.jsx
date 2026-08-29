/* ============================================================
   AI4E VizReport — 后端可视化 iframe 嵌入容器
   加载策略：先用 no-cors fetch 探测后端端口是否存活，
   存活则挂载 iframe；离线时显示静态降级视图与启动指引。
   ============================================================ */
import { useEffect, useState } from 'react';
import { Button, Space, Spin, Tag } from 'antd';
import { LinkOutlined, ReloadOutlined, ThunderboltOutlined, WarningOutlined } from '@ant-design/icons';
import { ENGINE_LABEL } from '../config/backend.js';

const PROBE_TIMEOUT = 6000;

export default function EmbedFrame({ src, engine, title, height = 480, fallback, onOpenFallback, ...qoderProps }) {
  const [status, setStatus] = useState('probing'); // probing | online | offline
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('probing');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT);

    fetch(src, { mode: 'no-cors', cache: 'no-store', signal: controller.signal })
      .then(() => !cancelled && setStatus('online'))
      .catch(() => !cancelled && setStatus('offline'))
      .finally(() => clearTimeout(timer));

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [src, attempt]);

  const retry = () => setAttempt((a) => a + 1);

  const frame = (
    <iframe
      title={title}
      src={src}
      style={{
        width: '100%',
        height,
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        background: '#0d1117',
        display: 'block'
      }}
      allow="fullscreen"
      data-component="backend-iframe"
     data-qoder-id="qel-backend-iframe-8dd4deeb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-backend-iframe-8dd4deeb&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;backend-iframe&quot;,&quot;loc&quot;:{&quot;line&quot;:38,&quot;column&quot;:5}}"/>
  );

  return (
    <div data-component="embed-frame" data-qoder-id="qel-embed-frame-aacdd8f3" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-embed-frame-aacdd8f3&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;embed-frame&quot;,&quot;loc&quot;:{&quot;line&quot;:55,&quot;column&quot;:5}}" style={qoderProps?.style} className={qoderProps?.className}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }} data-qoder-id="qel-div-fd7706c2" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-fd7706c2&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:56,&quot;column&quot;:7}}">
        <Tag color={engine === 'trame' ? 'volcano' : 'blue'} style={{ marginInlineEnd: 0 }} data-qoder-id="qel-tag-69004a1f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-tag-69004a1f&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;tag&quot;,&quot;loc&quot;:{&quot;line&quot;:57,&quot;column&quot;:9}}">
          {ENGINE_LABEL[engine] ?? engine}
        </Tag>
        <span style={{ fontSize: 13, fontWeight: 600 }} data-qoder-id="qel-span-ae8afd04" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-ae8afd04&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:60,&quot;column&quot;:9}}">{title}</span>
        {status === 'online' && (
          <span style={{ fontSize: 11.5, color: 'var(--ok)' }} data-qoder-id="qel-span-b18b01bd" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-b18b01bd&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:62,&quot;column&quot;:11}}">● 服务已连接</span>
        )}
        {status === 'probing' && (
          <span style={{ fontSize: 11.5, color: 'var(--fg-3)' }} data-qoder-id="qel-span-b08b002a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-b08b002a&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:65,&quot;column&quot;:11}}">
            <Spin size="small" style={{ marginInlineEnd: 6 }}  data-qoder-id="qel-spin-2e0bfc13" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-spin-2e0bfc13&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;spin&quot;,&quot;loc&quot;:{&quot;line&quot;:66,&quot;column&quot;:13}}"/>
            正在连接后端…
          </span>
        )}
        {status === 'offline' && (
          <span style={{ fontSize: 11.5, color: 'var(--warn)' }} data-qoder-id="qel-span-a28aea20" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-a28aea20&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:71,&quot;column&quot;:11}}">
            <WarningOutlined style={{ marginInlineEnd: 4 }}  data-qoder-id="qel-warningoutlined-c5efda50" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-warningoutlined-c5efda50&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;warningoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:72,&quot;column&quot;:13}}"/>
            后端未连接
          </span>
        )}
      </div>

      {status === 'online' && frame}

      {status === 'probing' && (
        <div
          style={{
            height,
            display: 'grid',
            placeItems: 'center',
            border: '1px dashed var(--border-2)',
            borderRadius: 'var(--radius)',
            background: 'var(--surface-2)',
            color: 'var(--fg-3)',
            fontSize: 12.5
          }}
         data-qoder-id="qel-div-895ac957" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-895ac957&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:81,&quot;column&quot;:9}}">
          <Space direction="vertical" align="center" size={6} data-qoder-id="qel-space-cf770a82" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-cf770a82&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:93,&quot;column&quot;:11}}">
            <Spin  data-qoder-id="qel-spin-acef48b1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-spin-acef48b1&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;spin&quot;,&quot;loc&quot;:{&quot;line&quot;:94,&quot;column&quot;:13}}"/>
            <span data-qoder-id="qel-span-04c21e64" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-span-04c21e64&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;span&quot;,&quot;loc&quot;:{&quot;line&quot;:95,&quot;column&quot;:13}}">正在探测可视化服务端口…</span>
          </Space>
        </div>
      )}

      {status === 'offline' && (
        <div
          style={{
            border: '1px dashed var(--border-2)',
            borderRadius: 'var(--radius)',
            background: 'var(--surface-2)',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 12
          }}
          data-component="embed-offline"
         data-qoder-id="qel-embed-offline-c4cbc48f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-embed-offline-c4cbc48f&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;embed-offline&quot;,&quot;loc&quot;:{&quot;line&quot;:101,&quot;column&quot;:9}}">
          <div style={{ fontSize: 12.5, color: 'var(--fg-2)', lineHeight: 1.7 }} data-qoder-id="qel-div-865ac49e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-865ac49e&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:113,&quot;column&quot;:11}}">
            交互式可视化后端未运行。请在终端执行以下命令启动（首次启动约 1 分钟）：
            <div
              style={{
                margin: '8px 0',
                padding: '8px 12px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                fontFamily: 'var(--font-mono)',
                fontSize: 12
              }}
             data-qoder-id="qel-div-875ac631" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-875ac631&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:115,&quot;column&quot;:13}}">
              cd backend && ./.venv/bin/python run.py
            </div>
            启动后 Trame/vtk.js 场数据服务位于 <b data-qoder-id="qel-b-e9287868" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-b-e9287868&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;b&quot;,&quot;loc&quot;:{&quot;line&quot;:128,&quot;column&quot;:31}}">127.0.0.1:8090</b>，标准图表由浏览器端 ECharts/Perspective 渲染。
          </div>
          <Space data-qoder-id="qel-space-df7ddf77" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-space-df7ddf77&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;space&quot;,&quot;loc&quot;:{&quot;line&quot;:130,&quot;column&quot;:11}}">
            <Button size="small" icon={<ReloadOutlined  data-qoder-id="qel-reloadoutlined-deba0e17" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-reloadoutlined-deba0e17&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;reloadoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:131,&quot;column&quot;:40}}"/>} onClick={retry} data-qoder-id="qel-button-b008d294" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-b008d294&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:131,&quot;column&quot;:13}}">
              重新连接
            </Button>
            {fallback && (
              <Button size="small" icon={<LinkOutlined  data-qoder-id="qel-linkoutlined-23c37db7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-linkoutlined-23c37db7&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;linkoutlined&quot;,&quot;loc&quot;:{&quot;line&quot;:135,&quot;column&quot;:42}}"/>} onClick={onOpenFallback} data-qoder-id="qel-button-b208d5ba" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-button-b208d5ba&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;button&quot;,&quot;loc&quot;:{&quot;line&quot;:135,&quot;column&quot;:15}}">
                查看静态降级视图
              </Button>
            )}
          </Space>
          {fallback && <div style={{ marginTop: 4 }} data-qoder-id="qel-div-f5622f20" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-div-f5622f20&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/EmbedFrame.jsx&quot;,&quot;componentName&quot;:&quot;EmbedFrame&quot;,&quot;elementRole&quot;:&quot;div&quot;,&quot;loc&quot;:{&quot;line&quot;:140,&quot;column&quot;:24}}">{fallback}</div>}
        </div>
      )}
    </div>
  );
}
