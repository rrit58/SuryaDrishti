import React, { useRef, useState } from 'react';

interface ChartDataPoint {
  time: string;
  value: number;
}

export interface EventMarker {
  time: string;
  label: string;
  color: string;
}

interface TelemetryChartProps {
  data: ChartDataPoint[];
  strokeColor?: 'cyan' | 'purple' | 'orange' | 'green';
  title?: string;
  subtitle?: string;
  timeRange: '30m' | '1h' | '3h' | '6h';
  onTimeRangeChange?: (range: '30m' | '1h' | '3h' | '6h') => void;
  live?: boolean;
  valueSuffix?: string;
  maxValue?: number;
  minValue?: number;
  height?: number;
  eventMarkers?: EventMarker[];
}

export const TelemetryChart: React.FC<TelemetryChartProps> = ({
  data,
  strokeColor = 'cyan',
  title,
  timeRange,
  onTimeRangeChange,
  live = true,
  valueSuffix = 'Flux',
  maxValue = 3.0,
  minValue = 0.0,
  height = 280,
  eventMarkers = [],
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);

  const getThemeColors = () => {
    switch (strokeColor) {
      case 'purple':
        return {
          stroke: '#bc3bfb',
          glow: 'rgba(188, 59, 251, 0.4)',
          text: 'text-cyber-purple',
          border: 'border-cyber-purple/35',
          bg: 'bg-cyber-purple/10',
        };
      case 'orange':
        return {
          stroke: '#ff7b00',
          glow: 'rgba(255, 123, 0, 0.4)',
          text: 'text-cyber-orange',
          border: 'border-cyber-orange/35',
          bg: 'bg-cyber-orange/10',
        };
      case 'green':
        return {
          stroke: '#00ff66',
          glow: 'rgba(0, 255, 102, 0.4)',
          text: 'text-cyber-green',
          border: 'border-cyber-green/35',
          bg: 'bg-cyber-green/10',
        };
      default:
        return {
          stroke: '#00f3ff',
          glow: 'rgba(0, 243, 255, 0.4)',
          text: 'text-cyber-cyan',
          border: 'border-cyber-cyan/35',
          bg: 'bg-cyber-cyan/10',
        };
    }
  };

  const colors = getThemeColors();

  // Width and margins
  const svgWidth = 800;
  const svgHeight = height;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  if (!data || data.length === 0) return null;

  // Filter data by timeRange length
  const getFilteredData = () => {
    const limit = timeRange === '30m' ? 30 : timeRange === '1h' ? 60 : timeRange === '3h' ? 180 : 360;
    return data.slice(-limit);
  };

  const visibleData = getFilteredData();

  // Convert points to SVG coords
  const points = visibleData.map((d, index) => {
    const x = paddingLeft + (index / (visibleData.length - 1 || 1)) * chartWidth;
    // Normalize value
    const normalizedVal = (d.value - minValue) / ((maxValue - minValue) || 1);
    // Invert Y coordinate for SVG
    const y = paddingTop + chartHeight - normalizedVal * chartHeight;
    return { x, y, ...d };
  });

  // Create SVG path using cubic bezier curves for smooth styling
  let dPath = '';
  if (points.length > 0) {
    dPath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const cpX1 = curr.x + (next.x - curr.x) / 3;
      const cpY1 = curr.y;
      const cpX2 = curr.x + (2 * (next.x - curr.x)) / 3;
      const cpY2 = next.y;
      dPath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${next.x} ${next.y}`;
    }
  }

  // Handle Mouse Hover Interactions
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;

    // Convert clientX to chart coordinate index
    const percentX = (clientX - paddingLeft) / chartWidth;
    let closestIndex = Math.round(percentX * (points.length - 1));
    closestIndex = Math.max(0, Math.min(points.length - 1, closestIndex));

    if (points[closestIndex]) {
      setHoverIndex(closestIndex);
      setHoverPos({ x: points[closestIndex].x, y: points[closestIndex].y });
    }
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
    setHoverPos(null);
  };

  // Generate grid values
  const gridLinesY = 4;
  const gridLinesX = 8;

  return (
    <div className={`relative flex flex-col w-full border ${colors.border} bg-cyber-panel/40 p-4 rounded-sm transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.2)]`}>
      {/* Header Inside Card */}
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${colors.stroke === '#00ff66' ? 'bg-cyber-green' : 'bg-cyber-cyan'} ${live ? 'animate-ping' : ''}`} style={{ backgroundColor: colors.stroke }} />
            <h4 className="font-orbitron text-xs font-semibold uppercase tracking-wider text-slate-300">
              {title || 'Payload Telemetry'}
            </h4>
          </div>
          {live && (
            <span className="flex items-center gap-1.5 px-2 py-0.5 border border-cyber-green/30 bg-cyber-green/5 rounded-sm text-[9px] font-share text-cyber-green font-bold uppercase tracking-wider leading-none">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse" />
              LIVE TELEMETRY
            </span>
          )}
        </div>

        {/* Filters and Tabs */}
        {onTimeRangeChange && (
          <div className="flex items-center border border-slate-900 bg-cyber-dark/80 p-0.5 rounded-sm">
            {(['30m', '1h', '3h', '6h'] as const).map((r) => (
              <button
                key={r}
                onClick={() => onTimeRangeChange(r)}
                className={`px-3 py-1 font-share text-[10px] font-bold tracking-widest uppercase transition-all ${
                  timeRange === r
                    ? `bg-slate-900 border-b-2 border-current ${colors.text}`
                    : 'text-slate-500 hover:text-slate-300'
                }`}
                style={{ borderColor: timeRange === r ? colors.stroke : 'transparent' }}
              >
                LAST {r.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Chart SVG */}
      <div className="relative w-full overflow-hidden select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Defs for glowing filter paths */}
          <defs>
            <linearGradient id={`gradient-${strokeColor}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors.stroke} stopOpacity="0.15" />
              <stop offset="100%" stopColor={colors.stroke} stopOpacity="0.0" />
            </linearGradient>
            <filter id={`glow-${strokeColor}`}>
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal Grid lines */}
          {Array.from({ length: gridLinesY + 1 }).map((_, i) => {
            const y = paddingTop + (i / gridLinesY) * chartHeight;
            const value = maxValue - (i / gridLinesY) * (maxValue - minValue);
            return (
              <g key={`y-${i}`}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={svgWidth - paddingRight}
                  y2={y}
                  stroke="#101827"
                  strokeWidth="1"
                  strokeDasharray="2,3"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 3}
                  className="font-share text-[9px] text-slate-600 font-bold text-right"
                  fill="currentColor"
                >
                  {value.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Vertical Grid lines */}
          {Array.from({ length: gridLinesX + 1 }).map((_, i) => {
            const x = paddingLeft + (i / gridLinesX) * chartWidth;
            const ptIdx = Math.round((i / gridLinesX) * (points.length - 1));
            const time = points[ptIdx]?.time || '';
            return (
              <g key={`x-${i}`}>
                <line
                  x1={x}
                  y1={paddingTop}
                  x2={x}
                  y2={svgHeight - paddingBottom}
                  stroke="#101827"
                  strokeWidth="1"
                  strokeDasharray="2,3"
                />
                {time && (
                  <text
                    x={x}
                    y={svgHeight - paddingBottom + 14}
                    className="font-share text-[9px] text-slate-600 font-bold text-center"
                    fill="currentColor"
                  >
                    {time}
                  </text>
                )}
              </g>
            );
          })}

          {/* Under Area Gradient fill */}
          {dPath && (
            <path
              d={`${dPath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`}
              fill={`url(#gradient-${strokeColor})`}
            />
          )}

          {/* Glowing Stroke Telemetry Line */}
          {dPath && (
            <path
              d={dPath}
              fill="none"
              stroke={colors.stroke}
              strokeWidth="2"
              filter={`url(#glow-${strokeColor})`}
            />
          )}

          {/* Event markers for nowcasting and forecasting */}
          {eventMarkers && eventMarkers.map((marker, idx) => {
            const matchingPtIndex = visibleData.findIndex(d => d.time === marker.time);
            if (matchingPtIndex === -1) return null;
            const pt = points[matchingPtIndex];
            return (
              <g key={`marker-${idx}`}>
                <line
                  x1={pt.x}
                  y1={paddingTop}
                  x2={pt.x}
                  y2={svgHeight - paddingBottom}
                  stroke={marker.color}
                  strokeWidth="1.2"
                  strokeDasharray="3,3"
                />
                <rect
                  x={pt.x - 30}
                  y={paddingTop + 2}
                  width="60"
                  height="12"
                  fill="#03060f"
                  stroke={marker.color}
                  strokeWidth="1"
                  rx="1"
                />
                <text
                  x={pt.x}
                  y={paddingTop + 10}
                  fill={marker.color}
                  className="font-share text-[8px] font-bold"
                  textAnchor="middle"
                >
                  {marker.label}
                </text>
              </g>
            );
          })}

          {/* Scanning crosshairs & Hover highlight */}
          {hoverIndex !== null && hoverPos && (
            <g>
              {/* Vertical tracking cursor line */}
              <line
                x1={hoverPos.x}
                y1={paddingTop}
                x2={hoverPos.x}
                y2={svgHeight - paddingBottom}
                stroke={colors.stroke}
                strokeWidth="1.5"
                strokeDasharray="4,4"
                opacity="0.65"
              />
              {/* Horizontal tracking cursor line */}
              <line
                x1={paddingLeft}
                y1={hoverPos.y}
                x2={svgWidth - paddingRight}
                y2={hoverPos.y}
                stroke={colors.stroke}
                strokeWidth="1.5"
                strokeDasharray="4,4"
                opacity="0.45"
              />
              {/* Active Node bubble with double halo rings */}
              <circle
                cx={hoverPos.x}
                cy={hoverPos.y}
                r="6"
                fill={colors.stroke}
                className="animate-ping"
                opacity="0.7"
              />
              <circle
                cx={hoverPos.x}
                cy={hoverPos.y}
                r="4.5"
                fill="#03060f"
                stroke={colors.stroke}
                strokeWidth="2.5"
              />
            </g>
          )}
        </svg>

        {/* Dynamic Glowing Tooltip Panel over the cursor */}
        {hoverIndex !== null && hoverPos && points[hoverIndex] && (
          <div
            className={`absolute pointer-events-none border bg-cyber-dark/95 ${colors.border} px-3 py-2 rounded shadow-2xl flex flex-col font-share text-[11px] min-w-[140px] z-20`}
            style={{
              left: `${Math.min(
                (hoverPos.x / svgWidth) * 100 + 1,
                80
              )}%`,
              top: `${Math.min(
                (hoverPos.y / svgHeight) * 100 - 8,
                70
              )}%`,
            }}
          >
            <div className="flex justify-between items-center text-slate-500 border-b border-slate-900/60 pb-1 mb-1">
              <span>SCAN COORDS</span>
              <span className={`w-1.5 h-1.5 rounded-full ${colors.text} animate-ping`} style={{ backgroundColor: colors.stroke }} />
            </div>
            <div className="flex justify-between text-slate-300 font-bold">
              <span>Time:</span>
              <span className="font-mono text-white">{points[hoverIndex].time}</span>
            </div>
            <div className="flex justify-between text-slate-300 mt-0.5">
              <span>{valueSuffix}:</span>
              <span className={`font-mono font-bold ${colors.text}`}>
                {points[hoverIndex].value.toFixed(3)} Units
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
