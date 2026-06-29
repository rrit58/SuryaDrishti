import React from 'react';
import { CyberCard } from '../components/CyberCard';
import { TelemetryChart } from '../components/TelemetryChart';

interface ChartPoint {
  time: string;
  value: number;
}

export interface EventMarker {
  time: string;
  label: string;
  color: string;
}

interface XRayViewProps {
  solexsData: ChartPoint[];
  hel10sData: ChartPoint[];
  solexsRange: '30m' | '1h' | '3h' | '6h';
  hel10sRange: '30m' | '1h' | '3h' | '6h';
  setSolexsRange: (range: '30m' | '1h' | '3h' | '6h') => void;
  setHel10sRange: (range: '30m' | '1h' | '3h' | '6h') => void;
  eventMarkers?: EventMarker[];
  isForecastActive?: boolean;
  isNowcastActive?: boolean;
  forecastLeadTime?: number;
  forecastClass?: string;
  nowcastClass?: string;
}

export const XRayView: React.FC<XRayViewProps> = ({
  solexsData,
  hel10sData,
  solexsRange,
  hel10sRange,
  setSolexsRange,
  setHel10sRange,
  eventMarkers = [],
  isForecastActive = false,
  isNowcastActive = false,
  forecastLeadTime = 0,
  forecastClass = 'M2.5',
  nowcastClass = 'X1.4',
}) => {
  return (
    <div className="flex-1 overflow-y-auto p-6 cyber-grid space-y-6">
      
      {/* Title & Description */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-orbitron text-xl font-bold tracking-widest text-white uppercase">
            X-RAY TELEMETRY RECORDER
          </h2>
          <p className="font-share text-[11px] text-slate-500 uppercase tracking-widest mt-1">
            Analyzing high-energy radiation flux from SoLEXS & HEL10S payload sensors.
          </p>
        </div>
      </div>

      {/* Real-time Algorithmic Nowcast/Forecast Alerts */}
      {(isForecastActive || isNowcastActive) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isForecastActive && (
            <div className="border border-cyber-orange/60 bg-cyber-orange/5 p-4 rounded-sm flex items-center justify-between animate-pulse">
              <div>
                <span className="font-orbitron text-xs font-bold text-cyber-orange uppercase tracking-wider block">
                  ▲ PRECURSOR FORECAST WARNING
                </span>
                <p className="font-share text-[11px] text-slate-300 mt-1 uppercase leading-relaxed">
                  Time-series precursor patterns identified. Eruption Imminent.
                </p>
              </div>
              <div className="text-right font-share">
                <span className="text-[10px] text-slate-400 block uppercase">Forecast Peak</span>
                <span className="text-cyber-orange font-bold text-base block font-mono">Class {forecastClass}</span>
                <span className="text-[9px] text-slate-400 block uppercase font-bold mt-0.5">Lead Time: {forecastLeadTime}s</span>
              </div>
            </div>
          )}

          {isNowcastActive && (
            <div className="border border-cyber-red/60 bg-cyber-red/5 p-4 rounded-sm flex items-center justify-between shadow-[0_0_15px_rgba(255,51,51,0.1)] animate-pulse">
              <div>
                <span className="font-orbitron text-xs font-bold text-cyber-red uppercase tracking-wider block">
                  ★ AUTOMATED FLARE NOWCAST DETECTED
                </span>
                <p className="font-share text-[11px] text-slate-300 mt-1 uppercase leading-relaxed">
                  Active flare flux detected. Automated classification trigger.
                </p>
              </div>
              <div className="text-right font-share">
                <span className="text-[10px] text-slate-400 block uppercase">Eruption Type</span>
                <span className="text-cyber-red font-bold text-base block font-mono glow-text-red">Class {nowcastClass}</span>
                <span className="text-[9px] text-slate-400 block uppercase font-bold mt-0.5">STATUS: ACTIVE FLUX</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SOLEXS Module Container */}
      <CyberCard borderColor={isNowcastActive ? 'red' : isForecastActive ? 'orange' : 'cyan'} glow={isNowcastActive} cornerDots={false} className="p-1">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 p-2">
          {/* Chart Section */}
          <div className="lg:col-span-3">
            <TelemetryChart
              data={solexsData}
              strokeColor="cyan"
              title="SOFT X-RAY SPECTROMETER (SOLEXS) - SOLAR SENSOR TELEMETRY"
              timeRange={solexsRange}
              onTimeRangeChange={setSolexsRange}
              valueSuffix="Flux"
              maxValue={2.5}
              minValue={0.5}
              height={260}
              eventMarkers={eventMarkers}
            />
          </div>

          {/* Specs Sidebar Section */}
          <div className="lg:col-span-1 border-l border-slate-900/60 pl-6 flex flex-col justify-between font-share h-full py-2">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-900 pb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyber-cyan" />
                <h4 className="font-orbitron text-[11px] font-bold text-cyber-cyan uppercase tracking-wider">
                  PAYLOAD SPECS
                </h4>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">Spectral Range</span>
                  <span className="text-white font-mono">1 - 25 keV</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">Detector Type</span>
                  <span className="text-white font-mono">Silicon Drift</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">Resolution</span>
                  <span className="text-white font-mono">&lt; 150 eV</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">Flux Threshold</span>
                  <span className="text-white font-mono">3.5e-5 W/m²</span>
                </div>
              </div>
            </div>

            {/* Payload Status text */}
            <div className="mt-6 border-t border-slate-900/60 pt-4">
              <h5 className="font-orbitron text-[9px] font-semibold text-cyber-cyan tracking-wider uppercase mb-1.5">
                SoLEXS Status
              </h5>
              <p className="text-[11px] leading-relaxed text-slate-400 leading-relaxed">
                SoLEXS is tracking solar flares with high cadence. No sensor saturation or saturation flags are active in telemetry blocks.
              </p>
            </div>
          </div>
        </div>
      </CyberCard>

      {/* HEL10S Module Container */}
      <CyberCard borderColor={isNowcastActive ? 'red' : isForecastActive ? 'orange' : 'purple'} glow={isNowcastActive} cornerDots={false} className="p-1">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 p-2">
          {/* Chart Section */}
          <div className="lg:col-span-3">
            <TelemetryChart
              data={hel10sData}
              strokeColor="purple"
              title="HIGH ENERGY L1 ORBITING X-RAY SPECTROMETER (HEL10S) - TELEMETRY DECK"
              timeRange={hel10sRange}
              onTimeRangeChange={setHel10sRange}
              valueSuffix="Flux"
              maxValue={0.4}
              minValue={0.15}
              height={260}
              eventMarkers={eventMarkers}
            />
          </div>

          {/* Specs Sidebar Section */}
          <div className="lg:col-span-1 border-l border-slate-900/60 pl-6 flex flex-col justify-between font-share h-full py-2">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-900 pb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyber-purple" />
                <h4 className="font-orbitron text-[11px] font-bold text-cyber-purple uppercase tracking-wider">
                  DETECTOR DIAGNOSTICS
                </h4>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">Spectral Range</span>
                  <span className="text-white font-mono">10 - 150 keV</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">Detector Area</span>
                  <span className="text-white font-mono">CZT Sensors</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">Sampling Rate</span>
                  <span className="text-white font-mono">0.1 s Cadence</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 uppercase">Trigger Threshold</span>
                  <span className="text-white font-mono">8.0e-6 W/m²</span>
                </div>
              </div>
            </div>

            {/* Detector Diagnostics text */}
            <div className="mt-6 border-t border-slate-900/60 pt-4">
              <h5 className="font-orbitron text-[9px] font-semibold text-cyber-purple tracking-wider uppercase mb-1.5">
                Diagnostics Info
              </h5>
              <p className="text-[11px] leading-relaxed text-slate-400 leading-relaxed">
                HEL10S ambient temperature is regulated at -15.4°C. Active pulse height analysis channels are running at 99.8% stability limit.
              </p>
            </div>
          </div>
        </div>
      </CyberCard>
    </div>
  );
};
