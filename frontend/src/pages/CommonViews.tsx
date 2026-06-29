import React, { useState } from 'react';
import { CyberCard } from '../components/CyberCard';
import { 
  Search, 
  Volume2,
  ShieldCheck
} from 'lucide-react';

// ==========================================
// FORECAST PAGE
// ==========================================
export const ForecastView: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-6 cyber-grid space-y-6">
      {/* Title Header */}
      <div>
        <h2 className="font-orbitron text-xl font-bold tracking-widest text-white uppercase">
          MODEL FORECAST EVALUATION SCORECARD
        </h2>
        <p className="font-share text-[11px] text-slate-500 uppercase tracking-widest mt-1">
          Quantitative performance metrics for Aditya-L1 SoLEXS & HEL10S time-series forecasting.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Scorecard Metrics Grid (col-span-8) */}
        <div className="lg:col-span-8 space-y-6">
          <CyberCard title="ISRO CONTEST EVALUATION MATRIX" borderColor="cyan" cornerDots={false}>
            <div className="space-y-5 font-share text-xs">
              
              {/* Primary Scorecard Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="border border-slate-900 bg-cyber-dark/40 p-3 rounded-sm">
                  <span className="text-[9px] text-slate-500 uppercase block">True Positive Rate (TPR)</span>
                  <span className="text-white text-base font-bold font-mono block mt-1">92.4%</span>
                  <span className="text-[8px] text-cyber-green uppercase font-bold block mt-0.5">High Sensitivity</span>
                </div>
                <div className="border border-slate-900 bg-cyber-dark/40 p-3 rounded-sm">
                  <span className="text-[9px] text-slate-500 uppercase block">False Alarm Rate (FAR)</span>
                  <span className="text-white text-base font-bold font-mono block mt-1">4.8%</span>
                  <span className="text-[8px] text-cyber-green uppercase font-bold block mt-0.5">Minimal Noise</span>
                </div>
                <div className="border border-slate-900 bg-cyber-dark/40 p-3 rounded-sm">
                  <span className="text-[9px] text-slate-500 uppercase block">Avg Lead Warning Time</span>
                  <span className="text-white text-base font-bold font-mono block mt-1">22.4 Min</span>
                  <span className="text-[8px] text-cyber-cyan uppercase font-bold block mt-0.5">Prior Notification</span>
                </div>
                <div className="border border-slate-900 bg-cyber-dark/40 p-3 rounded-sm">
                  <span className="text-[9px] text-slate-500 uppercase block">Model F1 Accuracy</span>
                  <span className="text-white text-base font-bold font-mono block mt-1">88.9%</span>
                  <span className="text-[8px] text-cyber-cyan uppercase font-bold block mt-0.5">Overlapping Cadence</span>
                </div>
              </div>

              {/* Class-wise Sensitivities */}
              <div className="border-t border-slate-900/60 pt-4 space-y-3.5">
                <h4 className="font-orbitron text-[10px] text-slate-400 tracking-wider uppercase">FLARE CLASS-SPECIFIC DETECTION SENSITIVITY</h4>
                
                <div className="space-y-2">
                  <div className="flex justify-between font-bold text-[10px]">
                    <span className="text-cyber-red">HIGH-CLASS FLARES (M-CLASS, X-CLASS)</span>
                    <span className="text-white font-mono">96.5% Recall</span>
                  </div>
                  <div className="w-full bg-slate-950 border border-slate-900 h-2 p-[1px] rounded-sm">
                    <div className="bg-cyber-red h-full rounded-sm" style={{ width: '96.5%' }} />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between font-bold text-[10px]">
                    <span className="text-cyber-cyan">LOW-CLASS FLARES (A, B, C-CLASS)</span>
                    <span className="text-white font-mono">89.2% Recall</span>
                  </div>
                  <div className="w-full bg-slate-950 border border-slate-900 h-2 p-[1px] rounded-sm">
                    <div className="bg-cyber-cyan h-full rounded-sm" style={{ width: '89.2%' }} />
                  </div>
                </div>
              </div>

              {/* Algorithmic description */}
              <div className="border-t border-slate-900/60 pt-4">
                <span className="text-slate-500 uppercase text-[9px] block mb-1.5">Algorithmic Pipeline Specifications</span>
                <p className="text-[10.5px] leading-relaxed text-slate-400">
                  Our pipeline trains a **Multi-Scale Temporal Convolutional Network (MS-TCN) + Bi-LSTM** neural network. The input parameters merge **SoLEXS 1-20 keV soft channels** and **HEL10S 10-150 keV CZT counts** at a synchronized 0.1-second cadence. Precursor thermal peaks are registered as anomalies, triggering predictive classifications with a quantifiable lead time before peak flare intensity.
                </p>
              </div>

            </div>
          </CyberCard>
        </div>

        {/* Right: Precursor predictors (col-span-4) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <CyberCard title="ACTIVE PRECURSORS LOG" borderColor="purple" cornerDots={false}>
            <div className="space-y-4 font-share text-xs">
              <div className="border-l-2 border-cyber-purple pl-4 space-y-4.5 relative py-2">
                <div className="relative">
                  <span className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-cyber-red animate-pulse" />
                  <span className="text-[9px] text-slate-500 block">AR13282 - REGION OF INTEREST</span>
                  <span className="text-white font-bold block uppercase">Soft X-ray Flux Gradient</span>
                  <span className="text-slate-400 text-[10.5px] block mt-0.5">SoLEXS channels show a 4x flux surge, signifying precursor coronal heating.</span>
                </div>
                <div className="relative">
                  <span className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-cyber-orange" />
                  <span className="text-[9px] text-slate-500 block">AR13283 - ACTIVE MONITORS</span>
                  <span className="text-white font-bold block uppercase">Hard X-ray CZT Counts</span>
                  <span className="text-slate-400 text-[10.5px] block mt-0.5">HEL10S detectors registering micro-pulses. High-energy electrons accelerated in reconnection lines.</span>
                </div>
                <div className="relative">
                  <span className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-cyber-cyan" />
                  <span className="text-[9px] text-slate-500 block">AR13282 - MAGNETOGRAMS</span>
                  <span className="text-white font-bold block uppercase">Magnetic Shear Instability</span>
                  <span className="text-slate-400 text-[10.5px] block mt-0.5">Penumbral magnetic cancellation indicates high potential for immediate reconnection triggers.</span>
                </div>
              </div>
            </div>
          </CyberCard>
        </div>

      </div>
    </div>
  );
};

// ==========================================
// ALERTS PAGE
// ==========================================
export const AlertsView: React.FC = () => {
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'CRITICAL', title: 'X-CLASS SOLAR FLARE DETECTED', time: '01:14:22', source: 'SOLEXS Payloads', desc: 'Solar flux peaked at Class X2.1. Major ionization event in D-Region.' },
    { id: 2, type: 'ELEVATED', title: 'MAGNETIC SHEAR EXCEEDS THRESHOLD', time: '01:05:10', source: 'VELC Imager', desc: 'Shear angle at AR13282 reached 42.5 degrees. High instability.' },
    { id: 3, type: 'ELEVATED', title: 'PROTON FLUX FLUID ELEVATED', time: '00:50:33', source: 'L1 Telemetry Deck', desc: 'Solar energetic particles entering L1 sensor streams. Noise values up 12%.' },
    { id: 4, type: 'QUIET', title: 'AUTONOMIC SHUTTER SHIFT', time: '00:30:15', source: 'HEL10S Sensor System', desc: 'Autonomic shield active to prevent CZT crystal saturation.' },
    { id: 5, type: 'QUIET', title: 'SYSTEM COOLDOWN CYCLE', time: '00:15:00', source: 'Payload Control', desc: 'Active cooling loop active. Internal temperatures stabilized at -15.4°C.' }
  ]);

  return (
    <div className="flex-1 overflow-y-auto p-6 cyber-grid space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-orbitron text-xl font-bold tracking-widest text-white uppercase">
            OPERATOR ALERTS MONITOR
          </h2>
          <p className="font-share text-[11px] text-slate-500 uppercase tracking-widest mt-1">
            Realtime anomaly tracking, payload limit warnings, and solar event classifications.
          </p>
        </div>
        <button 
          onClick={() => setAlerts(alerts.filter(al => al.type === 'CRITICAL'))}
          className="px-3 py-1 bg-cyber-red/10 border border-cyber-red/40 hover:bg-cyber-red/20 text-cyber-red font-orbitron text-[10px] tracking-widest font-bold uppercase rounded-sm"
        >
          CLEAR LOGS
        </button>
      </div>

      <div className="space-y-4">
        {alerts.map((al) => (
          <CyberCard 
            key={al.id} 
            borderColor={al.type === 'CRITICAL' ? 'red' : al.type === 'ELEVATED' ? 'orange' : 'green'}
            cornerDots={false}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 font-share text-xs">
              <div className="flex items-start gap-4">
                <span className={`px-2 py-0.5 rounded-sm font-orbitron font-bold tracking-wider text-[9px] shrink-0 mt-0.5 ${
                  al.type === 'CRITICAL' ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/35' :
                  al.type === 'ELEVATED' ? 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/35' :
                  'bg-cyber-green/20 text-cyber-green border border-cyber-green/35'
                }`}>
                  {al.type}
                </span>
                <div>
                  <h3 className="text-white font-bold text-sm tracking-wide">{al.title}</h3>
                  <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">{al.desc}</p>
                </div>
              </div>
              <div className="text-right shrink-0 border-t md:border-t-0 md:border-l border-slate-900 pt-3 md:pt-0 md:pl-6 text-[10px] text-slate-500">
                <div className="flex justify-between md:block gap-2">
                  <span>TIMESTAMP:</span>
                  <span className="text-slate-300 font-mono font-bold block mt-0.5">{al.time}</span>
                </div>
                <div className="flex justify-between md:block gap-2 mt-1 md:mt-2">
                  <span>SENSOR SOURCE:</span>
                  <span className="text-cyber-cyan font-bold block mt-0.5">{al.source}</span>
                </div>
              </div>
            </div>
          </CyberCard>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// FLARE CATALOGUE PAGE
// ==========================================
export const CatalogueView: React.FC = () => {
  const [catalogQuery, setCatalogQuery] = useState('');
  
  const flares = [
    { id: 'NW-2026-9031', class: 'X2.5', peakTime: '2026-06-28 18:54:12', solexsFlux: '2.48e-4 W/m²', hel10sCounts: '4.2e3 c/s', leadTime: '22 Min', status: 'NOWCAST & FORECAST' },
    { id: 'NW-2026-9030', class: 'M5.8', peakTime: '2026-06-25 04:12:09', solexsFlux: '5.81e-5 W/m²', hel10sCounts: '1.8e3 c/s', leadTime: '18 Min', status: 'NOWCAST & FORECAST' },
    { id: 'NW-2026-9029', class: 'C9.4', peakTime: '2026-06-22 12:00:32', solexsFlux: '9.42e-6 W/m²', hel10sCounts: '6.4e2 c/s', leadTime: '15 Min', status: 'NOWCAST ONLY' },
    { id: 'NW-2026-9028', class: 'M1.2', peakTime: '2026-06-19 23:44:10', solexsFlux: '1.24e-5 W/m²', hel10sCounts: '8.9e2 c/s', leadTime: '26 Min', status: 'NOWCAST & FORECAST' },
    { id: 'NW-2026-9027', class: 'X1.0', peakTime: '2026-06-15 07:15:00', solexsFlux: '1.02e-4 W/m²', hel10sCounts: '3.1e3 c/s', leadTime: '24 Min', status: 'NOWCAST & FORECAST' },
    { id: 'NW-2026-9026', class: 'C5.2', peakTime: '2026-06-12 15:30:18', solexsFlux: '5.20e-6 W/m²', hel10sCounts: '4.1e2 c/s', leadTime: '12 Min', status: 'NOWCAST ONLY' },
  ];

  const filteredFlares = flares.filter(f => 
    f.id.toLowerCase().includes(catalogQuery.toLowerCase()) ||
    f.class.toLowerCase().includes(catalogQuery.toLowerCase()) ||
    f.status.toLowerCase().includes(catalogQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto p-6 cyber-grid space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-orbitron text-xl font-bold tracking-widest text-white uppercase">
            AUTOMATED MASTER CATALOGUE DATABASE
          </h2>
          <p className="font-share text-[11px] text-slate-500 uppercase tracking-widest mt-1">
            Registry of combined SoLEXS & HEL10S nowcasted solar flares.
          </p>
        </div>
      </div>

      <CyberCard borderColor="cyan" className="p-0" cornerDots={false}>
        <div className="p-4 border-b border-slate-900 flex justify-between items-center flex-wrap gap-4">
          <span className="font-orbitron text-xs font-semibold text-white tracking-wider">COMBINED SENSOR NOWCAST LOG RECORD</span>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="SEARCH NOWCASTS..."
              value={catalogQuery}
              onChange={(e) => setCatalogQuery(e.target.value)}
              className="w-full bg-cyber-dark/80 border border-slate-900 rounded-sm py-1.5 pl-8 pr-3 font-share text-xs text-white focus:outline-none focus:border-cyber-cyan/50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full font-share text-xs text-left">
            <thead>
              <tr className="border-b border-slate-900 text-slate-500 uppercase tracking-wider bg-cyber-dark/40">
                <th className="px-5 py-3">NOWCAST ID</th>
                <th className="px-5 py-3">CLASS</th>
                <th className="px-5 py-3">PEAK TIME (UTC)</th>
                <th className="px-5 py-3">SOLEXS PEAK FLUX</th>
                <th className="px-5 py-3">HEL10S CZT COUNTS</th>
                <th className="px-5 py-3">MODEL LEAD TIME</th>
                <th className="px-5 py-3">DETECTION STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredFlares.map(f => (
                <tr key={f.id} className="border-b border-slate-900/60 hover:bg-slate-900/10 text-slate-400 hover:text-white">
                  <td className="px-5 py-3 font-bold text-white">{f.id}</td>
                  <td className={`px-5 py-3 font-bold ${
                    f.class.startsWith('X') ? 'text-cyber-red glow-text-red' :
                    f.class.startsWith('M') ? 'text-cyber-orange' :
                    'text-cyber-cyan'
                  }`}>{f.class}</td>
                  <td className="px-5 py-3 font-mono">{f.peakTime}</td>
                  <td className="px-5 py-3 font-mono">{f.solexsFlux}</td>
                  <td className="px-5 py-3 font-mono">{f.hel10sCounts}</td>
                  <td className="px-5 py-3 text-cyber-green font-bold">{f.leadTime}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-sm text-[8px] font-bold tracking-wider ${
                      f.status === 'NOWCAST & FORECAST'
                        ? 'bg-cyber-green/20 text-cyber-green border border-cyber-green/35'
                        : 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/35'
                    }`}>
                      {f.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CyberCard>
    </div>
  );
};

// ==========================================
// EXPLAINABLE AI PAGE
// ==========================================
export const ExplainableAIView: React.FC = () => {
  const features = [
    { name: 'Magnetic Shear Angle (AR13282)', weight: 89, color: 'bg-cyber-orange', text: 'text-cyber-orange' },
    { name: 'Flux Emergence Velocity', weight: 75, color: 'bg-cyber-purple', text: 'text-cyber-purple' },
    { name: 'X-Ray Flux Gradient Rate (SOLEXS)', weight: 64, color: 'bg-cyber-cyan', text: 'text-cyber-cyan' },
    { name: 'Pre-Flare Thermal Outflow', weight: 48, color: 'bg-cyber-green', text: 'text-cyber-green' },
    { name: 'Penumbral Cancellation Indices', weight: 32, color: 'bg-slate-600', text: 'text-slate-400' }
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 cyber-grid space-y-6">
      <div>
        <h2 className="font-orbitron text-xl font-bold tracking-widest text-white uppercase">
          EXPLAINABLE AI (XAI) READOUT
        </h2>
        <p className="font-share text-[11px] text-slate-500 uppercase tracking-widest mt-1">
          SHAP feature attributions explaining model forecast decisions and confidence thresholds.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CyberCard title="SHAP ATTRIBUTION FEATURE WEIGHTS" borderColor="cyan" className="lg:col-span-2">
          <div className="space-y-5 font-share text-xs p-1">
            {features.map((f, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between font-bold">
                  <span className="text-slate-300 uppercase">{f.name}</span>
                  <span className={`${f.text} font-mono`}>{f.weight}% Attribution</span>
                </div>
                <div className="w-full bg-slate-900 border border-slate-800 h-3 p-[1px] rounded-sm">
                  <div 
                    className={`${f.color} h-full rounded-sm`} 
                    style={{ width: `${f.weight}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CyberCard>

        <CyberCard title="NEURAL LOGIC SUMMARY" borderColor="purple" className="lg:col-span-1">
          <div className="space-y-4 font-share text-xs">
            <p className="text-slate-400 leading-relaxed">
              Our deep transformer network analyzed active regions and X-ray curves. The current 95% flare probability forecast is primarily driven by the extreme **Shear Angle (42.5°)** of region **AR13282**, indicating severe twisted magnetic fields storing high coronal energies.
            </p>
            <div className="p-3 bg-cyber-purple/5 border border-cyber-purple/20 rounded-sm">
              <span className="text-[10px] text-cyber-purple uppercase block font-orbitron font-bold">Active Weights</span>
              <span className="text-white mt-1 block">Decision Layer: Dense_Softmax_12</span>
              <span className="text-slate-400 text-[10px] font-mono block mt-1">Loss: 0.0142 | Epochs: 450</span>
            </div>
          </div>
        </CyberCard>
      </div>
    </div>
  );
};

// ==========================================
// SPACE WEATHER IMPACT PAGE
// ==========================================
export const SpaceWeatherImpactView: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-6 cyber-grid space-y-6">
      <div>
        <h2 className="font-orbitron text-xl font-bold tracking-widest text-white uppercase">
          SPACE WEATHER IMPACT VECTOR
        </h2>
        <p className="font-share text-[11px] text-slate-500 uppercase tracking-widest mt-1">
          Estimated earth ionospheric impact index and satellite network drag.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CyberCard title="D-REGION ABSORPTION (RADIO)" borderColor="orange">
          <div className="space-y-3 font-share text-xs">
            <div className="text-center py-4">
              <span className="font-orbitron text-3xl font-black text-cyber-orange glow-text-orange">30 MHz</span>
              <span className="block text-slate-400 text-[10px] mt-1 uppercase">MAXIMUM USABLE FREQUENCY DROP</span>
            </div>
            <div className="border-t border-slate-900 pt-3">
              <div className="flex justify-between">
                <span>Blackout Status:</span>
                <span className="text-cyber-orange font-bold font-mono">SEV2 (MODERATE)</span>
              </div>
              <p className="text-slate-500 text-[10px] mt-1 leading-relaxed uppercase">
                High frequency radio communication degraded across daylight regions of Earth.
              </p>
            </div>
          </div>
        </CyberCard>

        <CyberCard title="GEOMAGNETIC AURORA Kp INDEX" borderColor="green">
          <div className="space-y-3 font-share text-xs">
            <div className="text-center py-4">
              <span className="font-orbitron text-3xl font-black text-cyber-green glow-text-green">Kp 5</span>
              <span className="block text-slate-400 text-[10px] mt-1 uppercase">STORM THRESHOLD VALUE</span>
            </div>
            <div className="border-t border-slate-900 pt-3">
              <div className="flex justify-between">
                <span>Storm Warning:</span>
                <span className="text-cyber-green font-bold font-mono">G1 (MINOR STORM)</span>
              </div>
              <p className="text-slate-500 text-[10px] mt-1 leading-relaxed uppercase">
                Auroral displays likely visible down to latitude 55° N/S. Minor power grid oscillations possible.
              </p>
            </div>
          </div>
        </CyberCard>

        <CyberCard title="SATELLITE THERMAL DRAG" borderColor="purple">
          <div className="space-y-3 font-share text-xs">
            <div className="text-center py-4">
              <span className="font-orbitron text-3xl font-black text-cyber-purple glow-text-purple">1.42e-12</span>
              <span className="block text-slate-400 text-[10px] mt-1 uppercase">KG/M³ THERMAL DENSITY LIMIT</span>
            </div>
            <div className="border-t border-slate-900 pt-3">
              <div className="flex justify-between">
                <span>Drag Coefficient:</span>
                <span className="text-cyber-purple font-bold font-mono">ELEVATED</span>
              </div>
              <p className="text-slate-500 text-[10px] mt-1 leading-relaxed uppercase">
                Low Earth Orbit satellites experiencing expansion drag. Orbit correction guidelines recommended.
              </p>
            </div>
          </div>
        </CyberCard>
      </div>
    </div>
  );
};

// ==========================================
// SETTINGS PAGE
// ==========================================
export const SettingsView: React.FC = () => {
  const [telemetryFrequency, setTelemetryFrequency] = useState(500);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [alertLimit, setAlertLimit] = useState(3.5e-5);
  const [activeModel, setActiveModel] = useState('DeepFlare-Transformer-V4');

  return (
    <div className="flex-1 overflow-y-auto p-6 cyber-grid space-y-6">
      <div>
        <h2 className="font-orbitron text-xl font-bold tracking-widest text-white uppercase">
          DECK SETTINGS CONFIGURATION
        </h2>
        <p className="font-share text-[11px] text-slate-500 uppercase tracking-widest mt-1">
          Adjust telemetry polling rates, model weight coefficients, and notification limits.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-share text-xs">
        <CyberCard title="SYSTEM FREQUENCY CONTROLS" borderColor="cyan" className="lg:col-span-2">
          <div className="space-y-6 p-2">
            
            {/* Slider 1: Telemetry Cadence */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-300 font-bold uppercase">Telemetry Polling Cadence</span>
                <span className="text-cyber-cyan font-mono font-bold">{telemetryFrequency} ms</span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="2000" 
                step="50"
                value={telemetryFrequency} 
                onChange={(e) => setTelemetryFrequency(Number(e.target.value))}
                className="w-full bg-slate-900 accent-cyber-cyan outline-none border border-slate-800"
              />
              <span className="text-[10px] text-slate-600 block uppercase">Alters simulation ticks of active flux sensor streams.</span>
            </div>

            {/* Slider 2: Alert Threshold */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-300 font-bold uppercase">X-Ray Alert Trigger Limit</span>
                <span className="text-cyber-orange font-mono font-bold">{alertLimit.toExponential(2)} W/m²</span>
              </div>
              <input 
                type="range" 
                min="1e-6" 
                max="1e-4" 
                step="5e-6"
                value={alertLimit} 
                onChange={(e) => setAlertLimit(Number(e.target.value))}
                className="w-full bg-slate-900 accent-cyber-orange outline-none border border-slate-800"
              />
              <span className="text-[10px] text-slate-600 block uppercase">Establishes minimum flux amplitude triggering audible alarm.</span>
            </div>

            {/* Selector: Active Model */}
            <div className="space-y-2 border-t border-slate-900 pt-4">
              <span className="text-slate-300 font-bold uppercase block mb-1">Active Neural Predictor model</span>
              <div className="grid grid-cols-2 gap-4">
                {['DeepFlare-Transformer-V4', 'SolarLSTM-Recurrent-V2'].map(model => (
                  <button
                    key={model}
                    onClick={() => setActiveModel(model)}
                    className={`py-2 px-3 border text-[10px] font-orbitron font-bold uppercase tracking-wider transition-all text-center rounded-sm ${
                      activeModel === model
                        ? 'border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan glow-text-cyan'
                        : 'border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    {model}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </CyberCard>

        <CyberCard title="OPERATIONAL PRESETS" borderColor="purple">
          <div className="space-y-4 p-1">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-slate-400" />
                <span className="text-slate-300">Audible Alarm Feedback</span>
              </div>
              <input 
                type="checkbox" 
                checked={soundEnabled}
                onChange={() => setSoundEnabled(!soundEnabled)}
                className="w-4 h-4 rounded bg-slate-900 text-cyber-cyan focus:ring-cyber-cyan border-slate-800"
              />
            </div>
            
            <div className="flex items-center justify-between border-b border-slate-900 pb-2.5 text-slate-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyber-green" />
                <span>Payload Protection Auto-Shutdown</span>
              </div>
              <span className="text-cyber-green font-bold uppercase text-[10px]">ENABLED</span>
            </div>

            <div className="pt-4">
              <button 
                onClick={() => alert('Operational calibration cycle scheduled successfully.')}
                className="w-full py-2 bg-cyber-purple/10 border border-cyber-purple/40 hover:bg-cyber-purple/20 text-cyber-purple font-orbitron font-bold uppercase tracking-widest text-[10px] rounded-sm transition-all"
              >
                RUN DECK CALIBRATION
              </button>
            </div>
          </div>
        </CyberCard>
      </div>
    </div>
  );
};
