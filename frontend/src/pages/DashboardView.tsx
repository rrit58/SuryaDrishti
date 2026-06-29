import React, { useState, useEffect } from 'react';
import { DualStreamChart } from '../components/DualStreamChart';
import {
  TrendingUp, Clock, AlertTriangle, Radio, Zap, Shield,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface ChartPoint { time: string; value: number; }

interface DashboardViewProps {
  solexsData: ChartPoint[];
  hel10sData: ChartPoint[];
  magData: ChartPoint[];
  solexsRange: '30m' | '1h' | '3h' | '6h';
  hel10sRange: '30m' | '1h' | '3h' | '6h';
  setSolexsRange: (range: '30m' | '1h' | '3h' | '6h') => void;
  setHel10sRange: (range: '30m' | '1h' | '3h' | '6h') => void;
  onNavigate: (route: string) => void;
}

// ─── Compact probability bar ──────────────────────────────────────────────────
const ProbRow = ({
  cls, label, pct, color,
}: { cls: string; label: string; pct: number; color: string }) => (
  <div className="flex items-center gap-2">
    <span className="font-orbitron text-[9px] font-black w-4 shrink-0" style={{ color }}>{cls}</span>
    <div className="flex-1 h-[5px] bg-slate-900 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{
          width: `${pct}%`,
          background: `linear-gradient(to right, ${color}44, ${color})`,
          boxShadow: `0 0 5px ${color}55`,
        }}
      />
    </div>
    <span className="font-mono text-[10px] font-bold w-9 text-right shrink-0" style={{ color }}>
      {pct}%
    </span>
  </div>
);

// ─── Corner brackets ──────────────────────────────────────────────────────────
const Corners = ({ color }: { color: string }) => (
  <>
    <span className={`absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 ${color}`} />
    <span className={`absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 ${color}`} />
    <span className={`absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 ${color}`} />
    <span className={`absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 ${color}`} />
  </>
);

// ─── Sparkline ────────────────────────────────────────────────────────────────
const Sparkline = ({ values, color }: { values: number[]; color: string }) => {
  const w = 76, h = 22;
  const mx = Math.max(...values), mn = Math.min(...values), rng = mx - mn || 1;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - ((v - mn) / rng) * (h - 2) - 1;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const last = values[values.length - 1];
  const lx = w, ly = h - ((last - mn) / rng) * (h - 2) - 1;
  return (
    <svg width={w} height={h} className="overflow-visible shrink-0">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r="2.5" fill={color} />
    </svg>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export const DashboardView: React.FC<DashboardViewProps> = ({
  solexsData,
  hel10sData,
  magData,
  solexsRange,
  hel10sRange,
  setSolexsRange,
  setHel10sRange,
  onNavigate,
}) => {
  const [countdownSecs, setCountdownSecs] = useState<number>(502);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setCountdownSecs((p) => (p > 0 ? p - 1 : 502));
      setTick((n) => n + 1);
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Unified chart range
  const chartRange = solexsRange;
  const setChartRange = (r: '30m' | '1h' | '3h' | '6h') => {
    setSolexsRange(r);
    setHel10sRange(r);
  };

  const mm = Math.floor((countdownSecs % 3600) / 60).toString().padStart(2, '0');
  const ss = (countdownSecs % 60).toString().padStart(2, '0');
  const transitPct = ((502 - countdownSecs) / 502) * 100;

  // Subsolar longitude → blackout zone
  const now = new Date();
  const decH = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
  let subsolarLon = 180 - decH * 15;
  if (subsolarLon > 180) subsolarLon -= 360;
  if (subsolarLon < -180) subsolarLon += 360;

  const getImpact = (lon: number) => {
    if (lon >= -30 && lon < 60)  return { site: 'Europe / Africa / M. East',  regions: ['Middle East', 'W. Europe', 'C. Africa'], severity: 'R3 – Strong',   color: '#ff7b00' };
    if (lon >= 60  && lon < 150) return { site: 'Indian Ocean / South Asia',   regions: ['India', 'SE Asia', 'E. Africa'],          severity: 'R2 – Moderate', color: '#ffd700' };
    if (lon >= 150 || lon < -120) return { site: 'Pacific / East Asia',         regions: ['Japan', 'Australia', 'Pacific'],          severity: 'R3 – Strong',   color: '#ff7b00' };
    return                              { site: 'Americas / Atlantic',          regions: ['North America', 'C. America', 'S. America'], severity: 'R2 – Moderate', color: '#ffd700' };
  };
  const impact = getImpact(subsolarLon);

  // Updated label
  const updatedLabel = tick % 60 === 0 ? 'just now' : `${tick % 60}s ago`;

  return (
    <div className="flex-1 overflow-y-auto p-5 cyber-grid space-y-4">

      {/* ══════════════════════════════════════════════════════════════════════
          WIDGET ROW — 4 equal columns
      ══════════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

        {/* ── Widget 1: Flare Forecast ─────────────────────────────────────── */}
        <div className="relative bg-cyber-panel/40 border border-cyber-purple/35 hover:border-cyber-purple/60 transition-all duration-300 p-4 flex flex-col gap-3">
          <Corners color="border-cyber-purple" />

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-cyber-purple" />
              <p className="font-orbitron text-[8px] text-slate-400 uppercase tracking-widest">Flare Forecast</p>
            </div>
            <button
              onClick={() => onNavigate('forecast')}
              className="font-share text-[8px] text-cyber-purple/70 hover:text-cyber-purple uppercase tracking-wider transition-colors border-0 bg-transparent cursor-pointer"
            >
              Full ↗
            </button>
          </div>

          {/* Probability bars */}
          <div className="space-y-2 flex-1">
            <ProbRow cls="X" label="Class X" pct={45.2} color="#ff3333" />
            <ProbRow cls="M" label="Class M" pct={78.5} color="#ff7b00" />
            <ProbRow cls="C" label="Class C" pct={98.9} color="#00f3ff" />
            <ProbRow cls="B" label="Class B" pct={99.9} color="#64748b" />
          </div>

          {/* Footer */}
          <div className="border-t border-slate-800/60 pt-2 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-purple animate-pulse" />
              <span className="font-share text-[8px] text-slate-400">LSTM+RF Ensemble</span>
            </div>
            <span className="font-share text-[8px] text-slate-500">{updatedLabel}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-share text-[8px] text-slate-400">CME Impact</span>
            <span className="font-orbitron text-[8px] font-bold text-cyber-orange px-1.5 py-0.5 bg-cyber-orange/10 border border-cyber-orange/30 rounded-sm">
              MODERATE
            </span>
          </div>
        </div>

        {/* ── Widget 2: Threat Status & Class ──────────────────────────────── */}
        <div className="relative bg-cyber-panel/40 border border-cyber-red/35 hover:border-cyber-red/60 transition-all duration-300 p-4 flex flex-col gap-3">
          <Corners color="border-cyber-red" />

          {/* Alert + Class */}
          <div className="flex items-start justify-between">
            <div>
              <p className="font-orbitron text-[8px] text-slate-400 uppercase tracking-widest mb-1.5">Alert Level</p>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-cyber-red/15 text-cyber-red border border-cyber-red/40 font-orbitron font-black text-[8px] tracking-widest animate-[pulse_1.5s_infinite]">
                <AlertTriangle className="w-2.5 h-2.5" /> CRITICAL
              </span>
            </div>
            <div className="text-right">
              <p className="font-orbitron text-[8px] text-slate-400 uppercase tracking-widest mb-0.5">Predicted Class</p>
              <span
                className="text-[2rem] leading-none font-orbitron font-black text-cyber-red"
                style={{ textShadow: '0 0 18px rgba(255,51,51,0.75)' }}
              >
                X2.5
              </span>
            </div>
          </div>

          {/* Metrics */}
          <div className="border-t border-slate-800/60 pt-2 grid grid-cols-3 gap-2 flex-1">
            {[
              { l: 'Peak Flux', v: '2.5×10⁻⁴', u: 'W·m⁻²',  c: 'text-white' },
              { l: 'Duration',  v: '~18 min',   u: 'Est.',    c: 'text-white' },
              { l: 'Region',    v: 'AR13282',   u: 'Active',  c: 'text-cyber-orange' },
            ].map(({ l, v, u, c }) => (
              <div key={l}>
                <p className="font-share text-[8px] text-slate-400 uppercase">{l}</p>
                <p className={`font-mono text-[10px] font-bold mt-0.5 ${c}`}>{v}</p>
                <p className="font-share text-[7px] text-slate-600">{u}</p>
              </div>
            ))}
          </div>

          {/* Sparkline */}
          <div className="flex items-center justify-between border-t border-slate-800/60 pt-2">
            <span className="text-slate-400 text-[8px] uppercase tracking-wider font-share flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-cyber-red" /> Flux Trend
            </span>
            <Sparkline values={[1.0, 1.15, 1.4, 1.6, 2.1, 2.3, 2.5, 2.5]} color="#ff3333" />
          </div>
        </div>

        {/* ── Widget 3: Impact Countdown ────────────────────────────────────── */}
        <div className="relative bg-cyber-panel/40 border border-cyber-cyan/35 hover:border-cyber-cyan/60 transition-all duration-300 p-4 flex flex-col gap-3">
          <Corners color="border-cyber-cyan" />

          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-cyber-cyan" />
            <p className="font-orbitron text-[8px] text-slate-400 uppercase tracking-widest">Est. Arrival · L1→Earth</p>
          </div>

          {/* Big countdown */}
          <div className="flex items-center justify-center gap-1 py-0.5">
            <span className="font-mono text-[10px] text-slate-500 self-start mt-0.5">T−</span>
            <div className="text-center">
              <span
                className="font-mono font-black tracking-widest text-cyber-cyan"
                style={{ fontSize: '2.2rem', lineHeight: 1, textShadow: '0 0 20px rgba(0,243,255,0.65)' }}
              >
                {mm}
              </span>
              <p className="font-share text-[7px] text-slate-500 uppercase">min</p>
            </div>
            <span className="font-mono text-xl text-cyber-cyan/50 self-center mb-3">:</span>
            <div className="text-center">
              <span
                className="font-mono font-black tracking-widest text-cyber-cyan"
                style={{ fontSize: '2.2rem', lineHeight: 1, textShadow: '0 0 20px rgba(0,243,255,0.65)' }}
              >
                {ss}
              </span>
              <p className="font-share text-[7px] text-slate-500 uppercase">sec</p>
            </div>
          </div>

          {/* Transit progress */}
          <div className="space-y-1">
            <div className="flex justify-between text-[8px] font-share text-slate-400 uppercase">
              <span>L1</span>
              <span className="text-cyber-cyan font-bold">{transitPct.toFixed(1)}%</span>
              <span>Earth</span>
            </div>
            <div className="relative w-full h-1.5 bg-slate-950 border border-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${transitPct}%`,
                  background: 'linear-gradient(to right, #00f3ff33, #00f3ff)',
                  boxShadow: '0 0 8px rgba(0,243,255,0.7)',
                }}
              />
            </div>
          </div>

          {/* Speed / baseline */}
          <div className="grid grid-cols-2 gap-2 border-t border-slate-800/60 pt-2 mt-auto">
            <div>
              <p className="font-share text-[8px] text-slate-400 uppercase">Speed</p>
              <p className="font-mono text-[9px] text-white font-bold">c · 3×10⁸ m/s</p>
            </div>
            <div>
              <p className="font-share text-[8px] text-slate-400 uppercase">Baseline</p>
              <p className="font-mono text-[10px] text-white font-bold">8m 22s</p>
            </div>
          </div>
        </div>

        {/* ── Widget 4: Radio Blackout Zone ─────────────────────────────────── */}
        <div className="relative bg-cyber-panel/40 border border-cyber-orange/35 hover:border-cyber-orange/60 transition-all duration-300 p-4 flex flex-col gap-3">
          <Corners color="border-cyber-orange" />
          <span className="absolute top-[-3px] left-3 w-1.5 h-1.5 rounded-full bg-cyber-orange animate-pulse" />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Radio className="w-3 h-3 text-cyber-orange" />
              <p className="font-orbitron text-[8px] text-slate-400 uppercase tracking-widest">Radio Blackout</p>
            </div>
            <span
              className="font-orbitron text-[8px] font-bold px-1.5 py-0.5 rounded-sm border"
              style={{ color: impact.color, borderColor: `${impact.color}55`, background: `${impact.color}12` }}
            >
              {impact.severity}
            </span>
          </div>

          {/* Subsolar info */}
          <div className="border border-slate-800/60 bg-slate-950/40 p-2 rounded-sm space-y-0.5">
            <p className="font-share text-[8px] text-slate-400 uppercase">Subsolar Zenith</p>
            <p className="font-mono text-[11px] text-white font-bold">
              23.5°N · {Math.abs(subsolarLon).toFixed(1)}°{subsolarLon >= 0 ? 'E' : 'W'}
            </p>
            {/* <p className="font-share text-[9px] font-bold leading-tight" style={{ color: impact.color }}>
              {impact.site}
            </p> */}
          </div>

          {/* Blocked regions */}
          <div className="flex-1">
            <p className="font-share text-[8px] text-slate-400 uppercase mb-1.5 flex items-center gap-1">
              <Shield className="w-2.5 h-2.5" /> HF Blocked
            </p>
            <div className="flex flex-wrap gap-1">
              {impact.regions.map((r) => (
                <span
                  key={r}
                  className="px-1.5 py-0.5 bg-cyber-orange/10 border border-cyber-orange/30 rounded-sm font-share text-[9px] text-slate-200 font-bold"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>

          {/* Impact assessment footer */}
          <div className="border-t border-slate-800/60 pt-2 grid grid-cols-2 gap-1">
            {[
              { l: 'CME Impact',   v: 'MODERATE',   c: '#ff7b00' },
              // { l: 'Geomag.',      v: 'G3 Strong',  c: '#ff7b00' },
              { l: 'Radiation',    v: 'S1 Minor',   c: '#ffd700' },
              // { l: 'Next X-class', v: '~T+02:15',   c: '#bc3bfb' },
            ].map(({ l, v, c }) => (
              <div key={l} className="flex flex-col">
                <span className="font-share text-[7px] text-slate-500 uppercase">{l}</span>
                <span className="font-mono text-[9px] font-bold" style={{ color: c }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          COMBINED TRI-STREAM CHART — SoLEXS · HEL1OS · MAG |B|
      ══════════════════════════════════════════════════════════════════════ */}
      <DualStreamChart
        primaryData={solexsData}
        secondaryData={hel10sData}
        tertiaryData={magData}
        timeRange={chartRange}
        onTimeRangeChange={setChartRange}
        primaryLabel="SoLEXS Flux"
        secondaryLabel="HEL1OS Flux"
        tertiaryLabel="MAG |B|"
        primaryMin={0.5}
        primaryMax={2.5}
        secondaryMin={0.15}
        secondaryMax={0.4}
        tertiaryMin={4}
        tertiaryMax={18}
        mClassThreshold={1.0}
      />

    </div>
  );
};
