import React from 'react';
import { VIRIDIS, viridis } from '../data/mockData.js';

/* ------------------------------------------------------------
   Inline SVG chart primitives (ECharts-style, no chart library).
   Every chart exposes role="img" + aria-label + <title>.
   ------------------------------------------------------------ */

export function LineChart({
  seriesData,
  height = 240,
  xTicks = [],
  yFmt = (v) => v.toFixed(1),
  xLabel,
  yLabel,
  ariaLabel,
  band = null, ...qoderProps
}) {
  const W = 680;
  const H = height;
  const pad = { l: 52, r: 14, t: 16, b: 34 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;

  const all = seriesData.flatMap((s) => s.data);
  let min = Math.min(...all);
  let max = Math.max(...all);
  const span = max - min || 1;
  min -= span * 0.08;
  max += span * 0.08;

  const px = (i, n) => pad.l + (i / (n - 1)) * iw;
  const py = (v) => pad.t + ih - ((v - min) / (max - min)) * ih;

  const gridLines = [0.25, 0.5, 0.75].map((f) => pad.t + ih * f);
  const yTicks = [min, (min + max) / 2, max];

  return (
    <svg
      className={["chart-svg", qoderProps?.className].filter(Boolean).join(" ")}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={ariaLabel}
     style={qoderProps?.style} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <title data-qoder-id="qel-title-c460e307" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-title-c460e307&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;title&quot;,&quot;loc&quot;:{&quot;line&quot;:45,&quot;column&quot;:7}}">{ariaLabel}</title>
      {gridLines.map((y, i) => (
        <line key={i} className="chart-grid" x1={pad.l} x2={W - pad.r} y1={y} y2={y}  data-qoder-id="qel-chart-grid-72183ba1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-grid-72183ba1&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;chart-grid&quot;,&quot;loc&quot;:{&quot;line&quot;:47,&quot;column&quot;:9}}"/>
      ))}
      {band && (
        <rect
          x={px(band.from, band.n)}
          y={pad.t}
          width={px(band.to, band.n) - px(band.from, band.n)}
          height={ih}
          fill="var(--warn-tint)"
          opacity="0.7"
         data-qoder-id="qel-rect-fa485e2d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rect-fa485e2d&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;rect&quot;,&quot;loc&quot;:{&quot;line&quot;:50,&quot;column&quot;:9}}"/>
      )}
      <line className="chart-axis" x1={pad.l} x2={pad.l} y1={pad.t} y2={pad.t + ih}  data-qoder-id="qel-chart-axis-8dac247a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-axis-8dac247a&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;chart-axis&quot;,&quot;loc&quot;:{&quot;line&quot;:59,&quot;column&quot;:7}}"/>
      <line className="chart-axis" x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih}  data-qoder-id="qel-chart-axis-8cac22e7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-axis-8cac22e7&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;chart-axis&quot;,&quot;loc&quot;:{&quot;line&quot;:60,&quot;column&quot;:7}}"/>
      {yTicks.map((v, i) => (
        <text key={i} className="chart-tick" x={pad.l - 8} y={py(v) + 3} textAnchor="end" data-qoder-id="qel-chart-tick-5c1f4e13" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-5c1f4e13&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:62,&quot;column&quot;:9}}">
          {yFmt(v)}
        </text>
      ))}
      {xTicks.map((t, i) => {
        const x = pad.l + (t.pos / 100) * iw;
        return (
          <text key={i} className="chart-tick" x={x} y={H - pad.b + 16} textAnchor="middle" data-qoder-id="qel-chart-tick-691f628a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-691f628a&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:69,&quot;column&quot;:11}}">
            {t.label}
          </text>
        );
      })}
      {seriesData.map((s, si) => {
        const pts = s.data.map((v, i) => `${px(i, s.data.length)},${py(v)}`).join(' ');
        const color = s.color || (si === 0 ? 'var(--seed-primary)' : '#d97706');
        return (
          <g key={si} data-qoder-id="qel-g-c483d62e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-g-c483d62e&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;g&quot;,&quot;loc&quot;:{&quot;line&quot;:78,&quot;column&quot;:11}}">
            {si === 0 && (
              <polygon
                points={`${pad.l},${pad.t + ih} ${pts} ${W - pad.r},${pad.t + ih}`}
                fill={color}
                opacity="0.06"
               data-qoder-id="qel-polygon-18a22f4e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-polygon-18a22f4e&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;polygon&quot;,&quot;loc&quot;:{&quot;line&quot;:80,&quot;column&quot;:15}}"/>
            )}
            <polyline
              points={pts}
              fill="none"
              stroke={color}
              strokeWidth="1.8"
              strokeDasharray={s.type === 'dashed' ? '5 4' : undefined}
             data-qoder-id="qel-polyline-d0e6b14d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-polyline-d0e6b14d&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;polyline&quot;,&quot;loc&quot;:{&quot;line&quot;:86,&quot;column&quot;:13}}"/>
          </g>
        );
      })}
      {xLabel && (
        <text className="chart-label" x={W - pad.r} y={H - 4} textAnchor="end" data-qoder-id="qel-chart-label-10b7c606" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-label-10b7c606&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;chart-label&quot;,&quot;loc&quot;:{&quot;line&quot;:97,&quot;column&quot;:9}}">
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text className="chart-label" x={10} y={12} data-qoder-id="qel-chart-label-11b7c799" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-label-11b7c799&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;chart-label&quot;,&quot;loc&quot;:{&quot;line&quot;:102,&quot;column&quot;:9}}">
          {yLabel}
        </text>
      )}
      {/* legend */}
      <g transform={`translate(${pad.l + 8}, ${pad.t + 2})`} data-qoder-id="qel-g-65766a06" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-g-65766a06&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;g&quot;,&quot;loc&quot;:{&quot;line&quot;:107,&quot;column&quot;:7}}">
        {seriesData.map((s, i) => {
          const color = s.color || (i === 0 ? 'var(--seed-primary)' : '#d97706');
          const off = i * 128;
          return (
            <g key={i} transform={`translate(${off},0)`} data-qoder-id="qel-g-66766b99" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-g-66766b99&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;g&quot;,&quot;loc&quot;:{&quot;line&quot;:112,&quot;column&quot;:13}}">
              <line x1="0" x2="18" y1="5" y2="5" stroke={color} strokeWidth="2" strokeDasharray={s.type === 'dashed' ? '5 4' : undefined}  data-qoder-id="qel-line-1e93d018" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-line-1e93d018&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;line&quot;,&quot;loc&quot;:{&quot;line&quot;:113,&quot;column&quot;:15}}"/>
              <text className="chart-label" x="24" y="9" data-qoder-id="qel-chart-label-15b7cde5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-label-15b7cde5&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;LineChart&quot;,&quot;elementRole&quot;:&quot;chart-label&quot;,&quot;loc&quot;:{&quot;line&quot;:114,&quot;column&quot;:15}}">
                {s.name}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function Histogram({ bins, height = 132, range, ariaLabel, ...qoderProps }) {
  const W = 680;
  const H = height;
  const pad = { l: 52, r: 14, t: 10, b: 26 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const maxC = Math.max(...bins);
  const bw = iw / bins.length;

  return (
    <svg className={["chart-svg", qoderProps?.className].filter(Boolean).join(" ")} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} style={qoderProps?.style} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <title data-qoder-id="qel-title-1880a589" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-title-1880a589&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Histogram&quot;,&quot;elementRole&quot;:&quot;title&quot;,&quot;loc&quot;:{&quot;line&quot;:136,&quot;column&quot;:7}}">{ariaLabel}</title>
      <line className="chart-axis" x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih}  data-qoder-id="qel-chart-axis-3dd15f61" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-axis-3dd15f61&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Histogram&quot;,&quot;elementRole&quot;:&quot;chart-axis&quot;,&quot;loc&quot;:{&quot;line&quot;:137,&quot;column&quot;:7}}"/>
      {bins.map((c, i) => {
        const h = (c / maxC) * ih;
        return (
          <rect
            key={i}
            x={pad.l + i * bw + 1}
            y={pad.t + ih - h}
            width={bw - 2}
            height={h}
            rx="1"
            fill="var(--seed-primary)"
            opacity={0.28 + 0.6 * (c / maxC)}
           data-qoder-id="qel-rect-5780a3ee" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rect-5780a3ee&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Histogram&quot;,&quot;elementRole&quot;:&quot;rect&quot;,&quot;loc&quot;:{&quot;line&quot;:141,&quot;column&quot;:11}}"/>
        );
      })}
      <text className="chart-tick" x={pad.l} y={H - 8} data-qoder-id="qel-chart-tick-f4ee7e8a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-f4ee7e8a&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Histogram&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:153,&quot;column&quot;:7}}">
        {range.min}
      </text>
      <text className="chart-tick" x={W - pad.r} y={H - 8} textAnchor="end" data-qoder-id="qel-chart-tick-f5ee801d" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-f5ee801d&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Histogram&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:156,&quot;column&quot;:7}}">
        {range.max} {range.unit}
      </text>
      <text className="chart-tick" x={pad.l - 8} y={pad.t + 8} textAnchor="end" data-qoder-id="qel-chart-tick-eeee7518" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-eeee7518&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Histogram&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:159,&quot;column&quot;:7}}">
        {maxC}
      </text>
    </svg>
  );
}

export function Heatmap({ matrix, colorScale = viridis, showColorbar = true, ariaLabel, unit, ...qoderProps }) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const cell = 18;
  const pad = { l: 40, t: 8 };
  const W = pad.l + cols * cell + (showColorbar ? 64 : 8);
  const H = pad.t + rows * cell + 26;

  return (
    <svg className={["chart-svg", qoderProps?.className].filter(Boolean).join(" ")} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} style={qoderProps?.style} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <title data-qoder-id="qel-title-a14c5449" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-title-a14c5449&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;title&quot;,&quot;loc&quot;:{&quot;line&quot;:176,&quot;column&quot;:7}}">{ariaLabel}</title>
      {matrix.map((row, r) =>
        row.map((v, c) => (
          <rect
            key={`${r}-${c}`}
            x={pad.l + c * cell}
            y={pad.t + r * cell}
            width={cell - 0.6}
            height={cell - 0.6}
            fill={colorScale(v)}
           data-qoder-id="qel-rect-e80238ba" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rect-e80238ba&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;rect&quot;,&quot;loc&quot;:{&quot;line&quot;:179,&quot;column&quot;:11}}"/>
        ))
      )}
      <text className="chart-tick" x={pad.l} y={H - 8} data-qoder-id="qel-chart-tick-8df5dd06" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-8df5dd06&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:189,&quot;column&quot;:7}}">
        dim₂ = 0
      </text>
      <text className="chart-tick" x={pad.l + cols * cell} y={H - 8} textAnchor="end" data-qoder-id="qel-chart-tick-8ef5de99" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-8ef5de99&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:192,&quot;column&quot;:7}}">
        dim₂ = {cols * 16}
      </text>
      <text className="chart-tick" x={pad.l - 8} y={pad.t + 10} textAnchor="end" data-qoder-id="qel-chart-tick-9bf831a7" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-9bf831a7&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:195,&quot;column&quot;:7}}">
        0
      </text>
      <text className="chart-tick" x={pad.l - 8} y={pad.t + rows * cell} textAnchor="end" data-qoder-id="qel-chart-tick-9af83014" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-9af83014&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:198,&quot;column&quot;:7}}">
        {rows * 16}
      </text>
      {showColorbar && (
        <g transform={`translate(${pad.l + cols * cell + 18}, ${pad.t})`} data-qoder-id="qel-g-25c9ed54" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-g-25c9ed54&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;g&quot;,&quot;loc&quot;:{&quot;line&quot;:202,&quot;column&quot;:9}}">
          {VIRIDIS.map((c, i) => (
            <rect
              key={i}
              x="0"
              y={(rows * cell * (VIRIDIS.length - 1 - i)) / VIRIDIS.length}
              width="12"
              height={(rows * cell) / VIRIDIS.length + 0.5}
              fill={c}
             data-qoder-id="qel-rect-dbffe73f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rect-dbffe73f&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;rect&quot;,&quot;loc&quot;:{&quot;line&quot;:204,&quot;column&quot;:13}}"/>
          ))}
          <text className="chart-tick" x="18" y="10" data-qoder-id="qel-chart-tick-97f82b5b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-97f82b5b&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:213,&quot;column&quot;:11}}">
            {unit ? unit.max : ''}
          </text>
          <text className="chart-tick" x="18" y={rows * cell} data-qoder-id="qel-chart-tick-96f829c8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-96f829c8&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:216,&quot;column&quot;:11}}">
            {unit ? unit.min : ''}
          </text>
          {unit && (
            <text className="chart-tick" x="18" y={rows * cell / 2} data-qoder-id="qel-chart-tick-99f82e81" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-99f82e81&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Heatmap&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:220,&quot;column&quot;:13}}">
              {unit.name}
            </text>
          )}
        </g>
      )}
    </svg>
  );
}

/* Stylized turbine-blade wireframe used for 3D snapshot blocks. */
export function MeshSnapshot({ height = 300, ariaLabel, ...qoderProps }) {
  const airfoil = (cx, cy, chord, camber) => {
    const up = [];
    const lo = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = t * chord;
      const th = 0.11 * chord * (2.969 * Math.sqrt(t) - 1.26 * t - 3.516 * t ** 2 + 2.843 * t ** 3 - 1.015 * t ** 4);
      const cam = camber * chord * Math.sin(Math.PI * t ** 0.72);
      up.push([cx + x, cy - cam - th]);
      lo.push([cx + x, cy - cam + th]);
    }
    const fwd = up.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const back = [...lo].reverse().map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    return `${fwd} ${back}`;
  };

  const sections = [0, 1, 2, 3, 4].map((k) => ({
    pts: airfoil(70 + k * 52, 232 - k * 26, 168 - k * 10, 0.045 + k * 0.004),
    k
  }));

  return (
    <svg className={["chart-svg", qoderProps?.className].filter(Boolean).join(" ")} viewBox="0 0 480 300" style={{ ...({ height }), ...(qoderProps?.style) }} role="img" aria-label={ariaLabel} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
      <title data-qoder-id="qel-title-5bb3798f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-title-5bb3798f&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;title&quot;,&quot;loc&quot;:{&quot;line&quot;:255,&quot;column&quot;:7}}">{ariaLabel}</title>
      <defs data-qoder-id="qel-defs-ebe7a770" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-defs-ebe7a770&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;defs&quot;,&quot;loc&quot;:{&quot;line&quot;:256,&quot;column&quot;:7}}">
        <linearGradient id="pressGrad" x1="0" y1="0" x2="1" y2="0" data-qoder-id="qel-pressgrad-3d7c5492" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-pressgrad-3d7c5492&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;pressgrad&quot;,&quot;loc&quot;:{&quot;line&quot;:257,&quot;column&quot;:9}}">
          <stop offset="0%" stopColor="#26828e"  data-qoder-id="qel-stop-46642ebf" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stop-46642ebf&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;stop&quot;,&quot;loc&quot;:{&quot;line&quot;:258,&quot;column&quot;:11}}"/>
          <stop offset="45%" stopColor="#35b779"  data-qoder-id="qel-stop-47643052" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stop-47643052&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;stop&quot;,&quot;loc&quot;:{&quot;line&quot;:259,&quot;column&quot;:11}}"/>
          <stop offset="75%" stopColor="#b5de2b"  data-qoder-id="qel-stop-486431e5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stop-486431e5&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;stop&quot;,&quot;loc&quot;:{&quot;line&quot;:260,&quot;column&quot;:11}}"/>
          <stop offset="100%" stopColor="#fde725"  data-qoder-id="qel-stop-416426e0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-stop-416426e0&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;stop&quot;,&quot;loc&quot;:{&quot;line&quot;:261,&quot;column&quot;:11}}"/>
        </linearGradient>
      </defs>
      {sections.map((s) => (
        <polygon
          key={s.k}
          points={s.pts}
          fill={s.k === 2 ? 'url(#pressGrad)' : 'none'}
          fillOpacity={s.k === 2 ? 0.32 : 0}
          stroke="var(--fg-3)"
          strokeOpacity={s.k === 2 ? 0.95 : 0.55}
          strokeWidth={s.k === 2 ? 1.4 : 1}
         data-qoder-id="qel-polygon-e9ddd72f" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-polygon-e9ddd72f&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;polygon&quot;,&quot;loc&quot;:{&quot;line&quot;:265,&quot;column&quot;:9}}"/>
      ))}
      {[0, 1, 2, 3, 4].map((k) => (
        <line
          key={`le-${k}`}
          x1={70 + k * 52}
          y1={232 - k * 26}
          x2={70 + (k + 1) * 52}
          y2={232 - (k + 1) * 26}
          stroke="var(--fg-3)"
          strokeOpacity="0.4"
          strokeWidth="0.8"
         data-qoder-id="qel-line-9b2e4942" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-line-9b2e4942&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;line&quot;,&quot;loc&quot;:{&quot;line&quot;:276,&quot;column&quot;:9}}"/>
      ))}
      {[0, 1, 2, 3, 4].map((k) => (
        <line
          key={`te-${k}`}
          x1={70 + k * 52 + 168 - k * 10}
          y1={232 - k * 26 - (0.045 + k * 0.004) * (168 - k * 10) * Math.sin(Math.PI)}
          x2={70 + (k + 1) * 52 + 168 - (k + 1) * 10}
          y2={232 - (k + 1) * 26}
          stroke="var(--fg-3)"
          strokeOpacity="0.4"
          strokeWidth="0.8"
         data-qoder-id="qel-line-9c2e4ad5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-line-9c2e4ad5&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;line&quot;,&quot;loc&quot;:{&quot;line&quot;:288,&quot;column&quot;:9}}"/>
      ))}
      <g transform="translate(360, 36)" data-qoder-id="qel-g-12553294" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-g-12553294&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;g&quot;,&quot;loc&quot;:{&quot;line&quot;:299,&quot;column&quot;:7}}">
        {VIRIDIS.map((c, i) => (
          <rect key={c} x="0" y={(9 - i) * 12} width="9" height="12.5" fill={c}  data-qoder-id="qel-rect-10cf4007" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rect-10cf4007&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;rect&quot;,&quot;loc&quot;:{&quot;line&quot;:301,&quot;column&quot;:11}}"/>
        ))}
        <text className="chart-tick" x="14" y="10" data-qoder-id="qel-chart-tick-8fba82d0" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-8fba82d0&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:303,&quot;column&quot;:9}}">
          41.2 kPa
        </text>
        <text className="chart-tick" x="14" y="126" data-qoder-id="qel-chart-tick-90ba8463" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-chart-tick-90ba8463&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;MeshSnapshot&quot;,&quot;elementRole&quot;:&quot;chart-tick&quot;,&quot;loc&quot;:{&quot;line&quot;:306,&quot;column&quot;:9}}">
          9.8 kPa
        </text>
      </g>
    </svg>
  );
}

/* Small candidate glyphs for recommendation cards. */
export function Glyph({ type, size = 46, ...qoderProps }) {
  const h = size * 0.72;
  const common = {
    className: 'chart-svg',
    viewBox: `0 0 ${size} ${h}`,
    width: size,
    height: h,
    'aria-hidden': true
  };
  switch (type) {
    case 'line':
      return (
        <svg {...common} style={qoderProps?.style} className={qoderProps?.className} data-qoder-id={qoderProps?.["data-qoder-id"]} data-qoder-source={qoderProps?.["data-qoder-source"]}>
          <polyline points={`2,${h - 4} ${size * 0.3},${h * 0.32} ${size * 0.55},${h * 0.52} ${size - 2},6`} fill="none" stroke="var(--seed-primary)" strokeWidth="2"  data-qoder-id="qel-polyline-d75f6367" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-polyline-d75f6367&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;polyline&quot;,&quot;loc&quot;:{&quot;line&quot;:328,&quot;column&quot;:11}}"/>
        </svg>
      );
    case 'table':
      return (
        <svg {...common} data-qoder-id="qel-svg-29c3b85e" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-svg-29c3b85e&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;svg&quot;,&quot;loc&quot;:{&quot;line&quot;:333,&quot;column&quot;:9}}">
          {[0, 1, 2].map((r) => (
            <g key={r} data-qoder-id="qel-g-d8d268b9" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-g-d8d268b9&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;g&quot;,&quot;loc&quot;:{&quot;line&quot;:335,&quot;column&quot;:13}}">
              {[0, 1, 2].map((c) => (
                <rect key={c} x={2 + c * (size / 3)} y={2 + r * (h / 3)} width={size / 3 - 3} height={h / 3 - 3} rx="1.5" fill="var(--seed-primary)" opacity={0.16 + ((r + c) % 3) * 0.22}  data-qoder-id="qel-rect-54a5ac48" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rect-54a5ac48&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;rect&quot;,&quot;loc&quot;:{&quot;line&quot;:337,&quot;column&quot;:17}}"/>
              ))}
            </g>
          ))}
        </svg>
      );
    case 'heatmap':
      return (
        <svg {...common} data-qoder-id="qel-svg-28c3b6cb" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-svg-28c3b6cb&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;svg&quot;,&quot;loc&quot;:{&quot;line&quot;:345,&quot;column&quot;:9}}">
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <rect key={`${r}${c}`} x={1 + c * (size / 5)} y={1 + r * (h / 4)} width={size / 5 - 1.4} height={h / 4 - 1.4} fill={viridis(((r * 5 + c) % 11) / 10)} opacity="0.92" rx="1"  data-qoder-id="qel-rect-52a5a922" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rect-52a5a922&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;rect&quot;,&quot;loc&quot;:{&quot;line&quot;:348,&quot;column&quot;:15}}"/>
            ))
          )}
        </svg>
      );
    case 'mesh':
      return (
        <svg {...common} data-qoder-id="qel-svg-26c3b3a5" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-svg-26c3b3a5&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;svg&quot;,&quot;loc&quot;:{&quot;line&quot;:355,&quot;column&quot;:9}}">
          <path d={`M4 ${h - 5} Q ${size * 0.3} 2 ${size - 4} ${h * 0.38}`} fill="none" stroke="var(--seed-primary)" strokeWidth="1.6"  data-qoder-id="qel-path-36c2728b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-path-36c2728b&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;path&quot;,&quot;loc&quot;:{&quot;line&quot;:356,&quot;column&quot;:11}}"/>
          <path d={`M4 ${h - 5} Q ${size * 0.42} ${h * 0.52} ${size - 4} ${h * 0.38}`} fill="none" stroke="var(--seed-primary)" strokeWidth="1.2" opacity="0.55"  data-qoder-id="qel-path-35c270f8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-path-35c270f8&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;path&quot;,&quot;loc&quot;:{&quot;line&quot;:357,&quot;column&quot;:11}}"/>
          <path d={`M ${size * 0.3} 6 L ${size * 0.42} ${h * 0.52}`} stroke="var(--seed-primary)" strokeWidth="1" opacity="0.45"  data-qoder-id="qel-path-38c275b1" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-path-38c275b1&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;path&quot;,&quot;loc&quot;:{&quot;line&quot;:358,&quot;column&quot;:11}}"/>
        </svg>
      );
    case 'volume':
      return (
        <svg {...common} data-qoder-id="qel-svg-24c171e8" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-svg-24c171e8&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;svg&quot;,&quot;loc&quot;:{&quot;line&quot;:363,&quot;column&quot;:9}}">
          {[0, 1, 2].map((i) => (
            <rect key={i} x={4 + i * 5} y={4 + i * 4} width={size - 16} height={h - 12} rx="3" fill="none" stroke="var(--seed-primary)" strokeWidth="1.4" opacity={0.35 + i * 0.3}  data-qoder-id="qel-rect-58a373fd" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rect-58a373fd&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;rect&quot;,&quot;loc&quot;:{&quot;line&quot;:365,&quot;column&quot;:13}}"/>
          ))}
        </svg>
      );
    case 'trajectory':
      return (
        <svg {...common} data-qoder-id="qel-svg-2ac17b5a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-svg-2ac17b5a&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;svg&quot;,&quot;loc&quot;:{&quot;line&quot;:371,&quot;column&quot;:9}}">
          <path d={`M3 ${h - 4} C ${size * 0.3} ${h - 4}, ${size * 0.4} 6, ${size - 8} 8`} fill="none" stroke="var(--seed-primary)" strokeWidth="1.8" strokeDasharray="4 3"  data-qoder-id="qel-path-3cc27bfd" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-path-3cc27bfd&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;path&quot;,&quot;loc&quot;:{&quot;line&quot;:372,&quot;column&quot;:11}}"/>
          <circle cx={size - 6} cy="8" r="3" fill="var(--seed-primary)"  data-qoder-id="qel-circle-a7005c60" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-circle-a7005c60&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;circle&quot;,&quot;loc&quot;:{&quot;line&quot;:373,&quot;column&quot;:11}}"/>
        </svg>
      );
    case 'scatter':
      return (
        <svg {...common} data-qoder-id="qel-svg-1fc16a09" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-svg-1fc16a09&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;svg&quot;,&quot;loc&quot;:{&quot;line&quot;:378,&quot;column&quot;:9}}">
          {[[0.12, 0.78], [0.26, 0.62], [0.38, 0.7], [0.5, 0.44], [0.62, 0.52], [0.74, 0.3], [0.86, 0.38], [0.58, 0.24], [0.3, 0.32]].map(([fx, fy], i) => (
            <circle key={i} cx={size * fx} cy={h * fy} r="2.1" fill="var(--seed-primary)" opacity={0.45 + (i % 3) * 0.25}  data-qoder-id="qel-circle-b500726a" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-circle-b500726a&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;circle&quot;,&quot;loc&quot;:{&quot;line&quot;:380,&quot;column&quot;:13}}"/>
          ))}
        </svg>
      );
    case 'histogram':
      return (
        <svg {...common} data-qoder-id="qel-svg-a1be6518" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-svg-a1be6518&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;svg&quot;,&quot;loc&quot;:{&quot;line&quot;:386,&quot;column&quot;:9}}">
          {[0.28, 0.5, 0.86, 1, 0.72, 0.42, 0.2].map((v, i) => (
            <rect key={i} x={2 + i * (size / 7)} y={h - 3 - (h - 8) * v} width={size / 7 - 2.4} height={(h - 8) * v} rx="1" fill="var(--seed-primary)" opacity={0.5 + v * 0.5}  data-qoder-id="qel-rect-4fa1273b" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-rect-4fa1273b&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;rect&quot;,&quot;loc&quot;:{&quot;line&quot;:388,&quot;column&quot;:13}}"/>
          ))}
        </svg>
      );
    case 'field':
      return (
        <svg {...common} data-qoder-id="qel-svg-field-glyph" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-svg-field-glyph&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;svg&quot;,&quot;loc&quot;:{&quot;line&quot;:392,&quot;column&quot;:9}}">
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M2 ${h - 5 - i * 4.5} C ${size * 0.35} ${h * 0.12 + i * 3}, ${size * 0.6} ${h * 0.72 - i * 3}, ${size - 2} ${h * 0.2 + i * 5}`} fill="none" stroke="var(--seed-primary)" strokeWidth="1.3" opacity={0.3 + i * 0.22}  data-qoder-id="qel-path-2fc028ef" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-path-2fc028ef&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;path&quot;,&quot;loc&quot;:{&quot;line&quot;:396,&quot;column&quot;:13}}"/>
          ))}
          <circle cx={size * 0.4} cy={h * 0.32} r="1.8" fill="var(--seed-primary)" opacity="0.7"  data-qoder-id="qel-circle-a3fe1910" data-qoder-source="{&quot;qoderId&quot;:&quot;qel-circle-a3fe1910&quot;,&quot;filePath&quot;:&quot;react-vite/src/components/ChartPrimitives.jsx&quot;,&quot;componentName&quot;:&quot;Glyph&quot;,&quot;elementRole&quot;:&quot;circle&quot;,&quot;loc&quot;:{&quot;line&quot;:398,&quot;column&quot;:11}}"/>
        </svg>
      );
    default:
      return null;
  }
}
