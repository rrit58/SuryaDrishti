import React, { useRef, useState } from 'react';

interface DataPoint {
  time: string;
  value: number;
}

interface DualStreamChartProps {
  primaryData: DataPoint[];
  secondaryData: DataPoint[];
  tertiaryData?: DataPoint[];
  timeRange: '30m' | '1h' | '3h' | '6h';
  onTimeRangeChange: (r: '30m' | '1h' | '3h' | '6h') => void;
  primaryLabel?: string;
  secondaryLabel?: string;
  tertiaryLabel?: string;
  primaryMin?: number;
  primaryMax?: number;
  secondaryMin?: number;
  secondaryMax?: number;
  tertiaryMin?: number;
  tertiaryMax?: number;
  mClassThreshold?: number;
}

const SVG_W = 900;
const SVG_H = 290;
const PAD_L = 52;
const PAD_R = 58;
const PAD_T = 30;
const PAD_B = 64;
const CHART_W = SVG_W - PAD_L - PAD_R;
const CHART_H = SVG_H - PAD_T - PAD_B;
const BRUSH_Y = PAD_T + CHART_H + 18;
const BRUSH_H = 22;

// Colors
const C_PRIMARY   = '#00f3ff'; // SoLEXS — cyan
const C_SECONDARY = '#bc3bfb'; // HEL1OS — purple
const C_TERTIARY  = '#fbbf24'; // MAG |B| — amber/gold (matches reference)

export const DualStreamChart: React.FC<DualStreamChartProps> = ({
  primaryData,
  secondaryData,
  tertiaryData = [],
  timeRange,
  onTimeRangeChange,
  primaryLabel   = 'SoLEXS Flux',
  secondaryLabel = 'HEL1OS Flux',
  tertiaryLabel  = 'MAG |B|',
  primaryMin   = 0.5,
  primaryMax   = 2.5,
  secondaryMin = 0.15,
  secondaryMax = 0.4,
  tertiaryMin  = 4,
  tertiaryMax  = 18,
  mClassThreshold = 1.0,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const limit = timeRange === '30m' ? 30 : timeRange === '1h' ? 60 : timeRange === '3h' ? 180 : 360;
  const pData = primaryData.slice(-limit);
  const sData = secondaryData.slice(-limit);
  const tData = tertiaryData.slice(-limit);
  const n = pData.length;

  if (n === 0) return null;

  const toX  = (i: number) => PAD_L + (i / (n - 1 || 1)) * CHART_W;
  const toPY = (v: number) => PAD_T + CHART_H - ((v - primaryMin)   / ((primaryMax   - primaryMin)   || 1)) * CHART_H;
  const toSY = (v: number) => PAD_T + CHART_H - ((v - secondaryMin) / ((secondaryMax - secondaryMin) || 1)) * CHART_H;
  const toTY = (v: number) => PAD_T + CHART_H - ((v - tertiaryMin)  / ((tertiaryMax  - tertiaryMin)  || 1)) * CHART_H;

  // Build smooth cubic-bezier path
  const buildPath = (pts: { x: number; y: number }[]) => {
    if (!pts.length) return '';
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const c = pts[i], nx = pts[i + 1];
      const cp1x = c.x + (nx.x - c.x) / 3;
      const cp2x = c.x + (2 * (nx.x - c.x)) / 3;
      d += ` C ${cp1x.toFixed(1)} ${c.y.toFixed(1)}, ${cp2x.toFixed(1)} ${nx.y.toFixed(1)}, ${nx.x.toFixed(1)} ${nx.y.toFixed(1)}`;
    }
    return d;
  };

  const pPts = pData.map((d, i) => ({ x: toX(i), y: toPY(d.value), ...d }));
  const sPts = sData.map((d, i) => ({ x: toX(i), y: toSY(d.value), ...d }));
  const tPts = tData.map((d, i) => ({ x: toX(i), y: toTY(d.value), ...d }));

  const pPath = buildPath(pPts);
  const sPath = buildPath(sPts);
  const tPath = buildPath(tPts);

  const pAreaPath = pPath ? `${pPath} L ${pPts[pPts.length-1].x} ${PAD_T+CHART_H} L ${pPts[0].x} ${PAD_T+CHART_H} Z` : '';
  const sAreaPath = sPath ? `${sPath} L ${sPts[sPts.length-1].x} ${PAD_T+CHART_H} L ${sPts[0].x} ${PAD_T+CHART_H} Z` : '';
  const tAreaPath = tPath ? `${tPath} L ${tPts[tPts.length-1].x} ${PAD_T+CHART_H} L ${tPts[0].x} ${PAD_T+CHART_H} Z` : '';

  const threshY = toPY(mClassThreshold);
  const showThresh = mClassThreshold >= primaryMin && mClassThreshold <= primaryMax;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const svgX  = (e.clientX - rect.left) * (SVG_W / rect.width);
    const pct   = (svgX - PAD_L) / CHART_W;
    const idx   = Math.round(pct * (n - 1));
    setHoverIdx(Math.max(0, Math.min(n - 1, idx)));
  };

  const Y_LINES = 5;
  const X_LINES = 8;
  const hasTertiary = tData.length > 0;

  // Brush mini-paths (simple polyline)
  const brushLine = (data: DataPoint[], minV: number, maxV: number) =>
    data.length > 1
      ? data.map((d, i) => {
          const bx = PAD_L + (i / (n - 1)) * CHART_W;
          const by = BRUSH_Y + BRUSH_H - ((d.value - minV) / (maxV - minV)) * BRUSH_H;
          return `${i === 0 ? 'M' : 'L'} ${bx.toFixed(1)} ${by.toFixed(1)}`;
        }).join(' ')
      : '';

  return (
    <div className="relative w-full bg-cyber-panel/40 border border-slate-700/40 hover:border-slate-600/50 transition-all duration-300 p-4">
      {/* Corner brackets — dual color */}
      <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-cyber-cyan" />
      <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2" style={{ borderColor: C_TERTIARY }} />
      <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-cyber-cyan" />
      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2" style={{ borderColor: C_TERTIARY }} />

      {/* ─── Header ─── */}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: C_PRIMARY }} />
            <h4 className="font-orbitron text-xs font-semibold uppercase tracking-wider text-slate-200">
              Integrated X-Ray &amp; Magnetic Flux · Dual Spectrometer
            </h4>
          </div>
          <span className="flex items-center gap-1.5 px-2 py-0.5 border border-cyber-green/30 bg-cyber-green/5 rounded-sm text-[9px] font-share text-cyber-green font-bold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse" />
            LIVE TELEMETRY
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Legend */}
          <div className="flex items-center gap-4">
            {[
              { color: C_PRIMARY,   label: primaryLabel },
              { color: C_SECONDARY, label: secondaryLabel },
              ...(hasTertiary ? [{ color: C_TERTIARY, label: tertiaryLabel }] : []),
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <svg width="20" height="10">
                  <line x1="0" y1="5" x2="20" y2="5" stroke={color} strokeWidth="2.5" />
                </svg>
                <span className="font-share text-[10px] text-slate-300">{label}</span>
              </div>
            ))}
            {showThresh && (
              <div className="flex items-center gap-1.5">
                <svg width="20" height="10">
                  <line x1="0" y1="5" x2="20" y2="5" stroke="#ff3333" strokeWidth="1.5" strokeDasharray="4,3" />
                </svg>
                <span className="font-share text-[10px] text-slate-400">M-class</span>
              </div>
            )}
          </div>
          {/* Time range */}
          <div className="flex items-center border border-slate-800 bg-slate-950/80 p-0.5 rounded-sm">
            {(['30m', '1h', '3h', '6h'] as const).map((r) => (
              <button key={r} onClick={() => onTimeRangeChange(r)}
                className={`px-3 py-0.5 font-share text-[10px] font-bold tracking-wider uppercase transition-all rounded-sm ${
                  timeRange === r ? 'bg-slate-800 text-cyber-cyan' : 'text-slate-500 hover:text-slate-300'
                }`}>
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── SVG Chart ─── */}
      <div className="relative w-full overflow-hidden select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-auto cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="dsc-gp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C_PRIMARY}   stopOpacity="0.13" />
              <stop offset="100%" stopColor={C_PRIMARY} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="dsc-gs" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C_SECONDARY}   stopOpacity="0.08" />
              <stop offset="100%" stopColor={C_SECONDARY} stopOpacity="0" />
            </linearGradient>
            <linearGradient id="dsc-gt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C_TERTIARY}   stopOpacity="0.10" />
              <stop offset="100%" stopColor={C_TERTIARY} stopOpacity="0" />
            </linearGradient>
            <filter id="dsc-fw-p">
              <feGaussianBlur stdDeviation="2.5" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="dsc-fw-s">
              <feGaussianBlur stdDeviation="2" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="dsc-fw-t">
              <feGaussianBlur stdDeviation="2.5" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* Chart background */}
          <rect x={PAD_L} y={PAD_T} width={CHART_W} height={CHART_H} fill="#030813" />

          {/* Y grid + Left labels (primary SoLEXS) + Right labels (tertiary MAG) */}
          {Array.from({ length: Y_LINES + 1 }).map((_, i) => {
            const y  = PAD_T + (i / Y_LINES) * CHART_H;
            const pv = primaryMax  - (i / Y_LINES) * (primaryMax  - primaryMin);
            const tv = tertiaryMax - (i / Y_LINES) * (tertiaryMax - tertiaryMin);
            return (
              <g key={`yg-${i}`}>
                <line x1={PAD_L} y1={y} x2={SVG_W - PAD_R} y2={y}
                  stroke="#0c1827" strokeWidth="1" strokeDasharray="3,5" />
                {/* Left: SoLEXS scale */}
                <text x={PAD_L - 6} y={y + 4} fill="#64748b" fontSize="10"
                  textAnchor="end" fontFamily="monospace">
                  {pv.toFixed(2)}
                </text>
                {/* Right: MAG |B| scale (only when tertiary present) */}
                {hasTertiary && (
                  <text x={SVG_W - PAD_R + 6} y={y + 4} fill="#a16207" fontSize="10"
                    textAnchor="start" fontFamily="monospace">
                    {tv.toFixed(1)}
                  </text>
                )}
              </g>
            );
          })}

          {/* X grid + time labels */}
          {Array.from({ length: X_LINES + 1 }).map((_, i) => {
            const x    = PAD_L + (i / X_LINES) * CHART_W;
            const ptIdx = Math.round((i / X_LINES) * (n - 1));
            const t    = pPts[ptIdx]?.time || '';
            return (
              <g key={`xg-${i}`}>
                <line x1={x} y1={PAD_T} x2={x} y2={PAD_T + CHART_H}
                  stroke="#0c1827" strokeWidth="1" strokeDasharray="3,5" />
                <text x={x} y={PAD_T + CHART_H + 14} fill="#64748b" fontSize="9"
                  textAnchor="middle" fontFamily="monospace">{t}</text>
              </g>
            );
          })}

          {/* Axis border lines */}
          <line x1={PAD_L}          y1={PAD_T} x2={PAD_L}          y2={PAD_T + CHART_H} stroke="#1a3a5c" strokeWidth="1" />
          <line x1={SVG_W - PAD_R}  y1={PAD_T} x2={SVG_W - PAD_R}  y2={PAD_T + CHART_H}
            stroke={hasTertiary ? '#7c5b0a' : '#1a3a5c'} strokeWidth="1" />
          <line x1={PAD_L}          y1={PAD_T + CHART_H} x2={SVG_W - PAD_R} y2={PAD_T + CHART_H} stroke="#0c1827" strokeWidth="1" />

          {/* M-class threshold */}
          {showThresh && (
            <g>
              <line x1={PAD_L} y1={threshY} x2={SVG_W - PAD_R} y2={threshY}
                stroke="#ff3333" strokeWidth="1.2" strokeDasharray="6,4" opacity="0.65" />
              <rect x={PAD_L + 4} y={threshY - 13} width={90} height={13} fill="#030813" />
              <text x={PAD_L + 8} y={threshY - 3} fill="#ff3333" fontSize="9" fontFamily="monospace">
                M-class threshold
              </text>
            </g>
          )}

          {/* Area fills — draw tertiary first (bottom), then secondary, then primary on top */}
          {hasTertiary && tAreaPath && <path d={tAreaPath} fill="url(#dsc-gt)" />}
          {sAreaPath && <path d={sAreaPath} fill="url(#dsc-gs)" />}
          {pAreaPath && <path d={pAreaPath} fill="url(#dsc-gp)" />}

          {/* Lines — tertiary behind, secondary behind primary */}
          {hasTertiary && tPath && (
            <path d={tPath} fill="none" stroke={C_TERTIARY} strokeWidth="2" filter="url(#dsc-fw-t)" />
          )}
          {sPath && (
            <path d={sPath} fill="none" stroke={C_SECONDARY} strokeWidth="2" filter="url(#dsc-fw-s)" />
          )}
          {pPath && (
            <path d={pPath} fill="none" stroke={C_PRIMARY} strokeWidth="2.3" filter="url(#dsc-fw-p)" />
          )}

          {/* ─── Hover elements ─── */}
          {hoverIdx !== null && pPts[hoverIdx] && (() => {
            const hx = pPts[hoverIdx].x;
            return (
              <g>
                <line x1={hx} y1={PAD_T} x2={hx} y2={PAD_T + CHART_H}
                  stroke={C_PRIMARY} strokeWidth="1" strokeDasharray="4,3" opacity="0.4" />
                {/* Primary dot */}
                <circle cx={hx} cy={pPts[hoverIdx].y} r="5" fill={C_PRIMARY} opacity="0.2" />
                <circle cx={hx} cy={pPts[hoverIdx].y} r="3.5" fill="#030813" stroke={C_PRIMARY} strokeWidth="2" />
                {/* Secondary dot */}
                {sPts[hoverIdx] && (
                  <>
                    <circle cx={hx} cy={sPts[hoverIdx].y} r="4.5" fill={C_SECONDARY} opacity="0.2" />
                    <circle cx={hx} cy={sPts[hoverIdx].y} r="3" fill="#030813" stroke={C_SECONDARY} strokeWidth="2" />
                  </>
                )}
                {/* Tertiary dot */}
                {hasTertiary && tPts[hoverIdx] && (
                  <>
                    <circle cx={hx} cy={tPts[hoverIdx].y} r="4.5" fill={C_TERTIARY} opacity="0.2" />
                    <circle cx={hx} cy={tPts[hoverIdx].y} r="3" fill="#030813" stroke={C_TERTIARY} strokeWidth="2" />
                  </>
                )}
              </g>
            );
          })()}

          {/* ─── Brush bar ─── */}
          <rect x={PAD_L} y={BRUSH_Y} width={CHART_W} height={BRUSH_H} fill="#05091a" rx="2" />
          {brushLine(pData, primaryMin,   primaryMax)   && <path d={brushLine(pData, primaryMin,   primaryMax)}   fill="none" stroke={C_PRIMARY}   strokeWidth="1" opacity="0.35" />}
          {brushLine(sData, secondaryMin, secondaryMax) && <path d={brushLine(sData, secondaryMin, secondaryMax)} fill="none" stroke={C_SECONDARY} strokeWidth="1" opacity="0.28" />}
          {hasTertiary && brushLine(tData, tertiaryMin, tertiaryMax) && (
            <path d={brushLine(tData, tertiaryMin, tertiaryMax)} fill="none" stroke={C_TERTIARY} strokeWidth="1" opacity="0.3" />
          )}
          {/* Full-range handle */}
          <rect x={PAD_L} y={BRUSH_Y} width={CHART_W} height={BRUSH_H}
            fill={C_PRIMARY} fillOpacity="0.04" rx="2"
            stroke={C_PRIMARY} strokeWidth="0.5" strokeOpacity="0.2" />
          <rect x={PAD_L}                  y={BRUSH_Y} width="6" height={BRUSH_H} fill={C_PRIMARY} fillOpacity="0.35" rx="1" />
          <rect x={PAD_L + CHART_W - 6} y={BRUSH_Y} width="6" height={BRUSH_H} fill={C_PRIMARY} fillOpacity="0.35" rx="1" />

          {/* Axis unit labels */}
          <text x={PAD_L - 44} y={PAD_T + CHART_H / 2} fill={C_PRIMARY} fontSize="9"
            fontFamily="monospace" textAnchor="middle"
            transform={`rotate(-90, ${PAD_L - 40}, ${PAD_T + CHART_H / 2})`}>
            Flux (W·m⁻²)
          </text>
          {hasTertiary && (
            <text x={SVG_W - PAD_R + 46} y={PAD_T + CHART_H / 2} fill={C_TERTIARY} fontSize="9"
              fontFamily="monospace" textAnchor="middle"
              transform={`rotate(90, ${SVG_W - PAD_R + 44}, ${PAD_T + CHART_H / 2})`}>
              MAG |B| (nT)
            </text>
          )}
        </svg>

        {/* ─── Hover Tooltip ─── */}
        {hoverIdx !== null && pPts[hoverIdx] && (
          <div
            className="absolute pointer-events-none bg-[#03060f]/96 border border-slate-700/80 px-3 py-2.5 rounded-sm shadow-2xl font-share text-[11px] z-20"
            style={{
              minWidth: hasTertiary ? 185 : 165,
              left: `${Math.min((pPts[hoverIdx].x / SVG_W) * 100 + 1.5, 70)}%`,
              top:  `${Math.max((pPts[hoverIdx].y / SVG_H) * 100 - 22, 2)}%`,
            }}
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-1.5 mb-2">
              <span className="font-orbitron text-[8px] uppercase text-slate-500">Scan Coords</span>
              <span className="font-mono text-[11px] text-slate-200 font-bold">{pPts[hoverIdx].time}</span>
            </div>
            {/* Primary */}
            <div className="flex justify-between items-center mb-1.5">
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2 h-2 rounded-full" style={{ background: C_PRIMARY }} />
                {primaryLabel}
              </span>
              <span className="font-mono font-bold" style={{ color: C_PRIMARY }}>
                {pData[hoverIdx]?.value.toFixed(3)}
              </span>
            </div>
            {/* Secondary */}
            {sPts[hoverIdx] && (
              <div className="flex justify-between items-center mb-1.5">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <span className="w-2 h-2 rounded-full" style={{ background: C_SECONDARY }} />
                  {secondaryLabel}
                </span>
                <span className="font-mono font-bold" style={{ color: C_SECONDARY }}>
                  {sData[hoverIdx]?.value.toFixed(3)}
                </span>
              </div>
            )}
            {/* Tertiary */}
            {hasTertiary && tData[hoverIdx] && (
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <span className="w-2 h-2 rounded-full" style={{ background: C_TERTIARY }} />
                  {tertiaryLabel}
                </span>
                <span className="font-mono font-bold" style={{ color: C_TERTIARY }}>
                  {tData[hoverIdx]?.value.toFixed(1)} nT
                </span>
              </div>
            )}
            {/* Above threshold warning */}
            {showThresh && pData[hoverIdx]?.value > mClassThreshold && (
              <div className="mt-1.5 pt-1.5 border-t border-slate-800">
                <span className="text-cyber-red font-bold text-[9px] uppercase tracking-wider">
                  ⚠ Above M-Class Threshold
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
