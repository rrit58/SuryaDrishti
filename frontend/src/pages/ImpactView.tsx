import React, { useState, useEffect } from 'react';
import { CyberCard } from '../components/CyberCard';
import { Sun, Moon, RefreshCw } from 'lucide-react';

interface CountryImpact {
  name: string;
  code: string;
  longitude: number; // degrees E (+ve) or W (-ve)
  latitude: number;
}

export const ImpactView: React.FC = () => {
  const [utcTime, setUtcTime] = useState<Date>(new Date());
  const [isLive, setIsLive] = useState<boolean>(true);
  const [simHours, setSimHours] = useState<number>(12);
  const [simMinutes, setSimMinutes] = useState<number>(0);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('IN');

  // Update time for subsolar point calculations (only if in Live mode)
  useEffect(() => {
    if (!isLive) return;
    const timer = setInterval(() => {
      setUtcTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, [isLive]);

  // Sync simulated hours/minutes to current UTC on mode toggle
  useEffect(() => {
    if (!isLive) {
      const now = new Date();
      setSimHours(now.getUTCHours());
      setSimMinutes(now.getUTCMinutes());
    }
  }, [isLive]);

  // Standard countries database
  const countries: CountryImpact[] = [
    { name: 'India (New Delhi)', code: 'IN', longitude: 77.2, latitude: 28.6 },
    { name: 'United States (Washington DC)', code: 'US_EST', longitude: -77.0, latitude: 38.9 },
    { name: 'United States (Los Angeles)', code: 'US_PST', longitude: -118.2, latitude: 34.0 },
    { name: 'United Kingdom (London)', code: 'GB', longitude: 0.1, latitude: 51.5 },
    { name: 'Saudi Arabia (Riyadh)', code: 'SA', longitude: 46.7, latitude: 24.7 },
    { name: 'Japan (Tokyo)', code: 'JP', longitude: 139.7, latitude: 35.7 },
    { name: 'Australia (Sydney)', code: 'AU', longitude: 151.2, latitude: -33.9 },
    { name: 'Brazil (Brasília)', code: 'BR', longitude: -47.9, latitude: -15.8 },
  ];

  // Calculate decimal hours based on Live vs Simulated state
  const getDecimalHours = () => {
    if (isLive) {
      return utcTime.getUTCHours() + utcTime.getUTCMinutes() / 60 + utcTime.getUTCSeconds() / 3600;
    }
    return simHours + simMinutes / 60;
  };

  const decimalHours = getDecimalHours();

  // Calculate Subsolar Longitude (Approximate)
  const getSubsolarLongitude = () => {
    let subsolar = 180 - decimalHours * 15;
    if (subsolar > 180) subsolar -= 360;
    if (subsolar < -180) subsolar += 360;
    return subsolar;
  };

  const subsolarLon = getSubsolarLongitude();

  // Recalculate stats for a country
  const getCountryStats = (c: CountryImpact) => {
    // Difference in longitude
    let diffLon = Math.abs(c.longitude - subsolarLon);
    if (diffLon > 180) diffLon = 360 - diffLon;

    // Solar elevation angle (Sun altitude above horizon)
    const sunElevation = 90 - diffLon;
    const isDaylight = sunElevation > 0;

    // Attenuation model (D-RAP peak of 32.0 dB absorption at subsolar epicenter)
    const maxAbsorption = 32.0;
    const absorption = isDaylight 
      ? maxAbsorption * Math.sin((sunElevation * Math.PI) / 180)
      : 0.0;

    // Determine warning status based on absorption severity
    let status: 'CRITICAL' | 'ELEVATED' | 'SHIELDED' = 'SHIELDED';
    if (isDaylight) {
      status = absorption > 20 ? 'CRITICAL' : 'ELEVATED';
    }

    // Calculate local solar time based on longitude offset
    const timeDiffHours = c.longitude / 15;
    const baseMs = isLive ? utcTime.getTime() : new Date().setUTCHours(simHours, simMinutes, 0, 0);
    const localTime = new Date(baseMs + timeDiffHours * 60 * 60 * 1000);
    
    const timeStr = localTime.getUTCHours().toString().padStart(2, '0') + ':' + 
                    localTime.getUTCMinutes().toString().padStart(2, '0');

    return {
      elevation: sunElevation,
      isDaylight,
      absorption,
      status,
      localTime: timeStr,
      distanceDegrees: diffLon,
    };
  };

  const selectedCountry = countries.find(c => c.code === selectedCountryCode) || countries[0];
  const selectedStats = getCountryStats(selectedCountry);

  // Formatted simulated time display
  const formatSimTime = () => {
    const hh = simHours.toString().padStart(2, '0');
    const mm = simMinutes.toString().padStart(2, '0');
    return `${hh}:${mm} UTC`;
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 cyber-grid space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-orbitron text-xl font-bold tracking-widest text-white uppercase">
            DAY-SIDE TARGETED IMPACT ANALYZER
          </h2>
          <p className="font-share text-[11px] text-slate-400 uppercase tracking-widest mt-1">
            Simulate and trace the ionospheric D-Region HF blackout impacts across continents.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setIsLive(!isLive)}
            className={`flex items-center gap-1.5 px-3 py-1 font-orbitron text-[10px] font-bold tracking-wider uppercase rounded-sm border transition-all ${
              isLive 
                ? 'bg-cyber-cyan/10 border-cyber-cyan text-cyber-cyan shadow-[0_0_8px_rgba(0,243,255,0.1)]' 
                : 'bg-slate-900/60 border-slate-800 text-slate-400'
            }`}
          >
            <RefreshCw className={`w-3 h-3 ${isLive ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
            {isLive ? 'LIVE UTC SYNC ACTIVE' : 'MANUAL SIMULATION ACTIVE'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Map & Controls (col-span-8) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <CyberCard title="DIRECT LIGHT-SPEED EXPOSURE SIMULATOR" borderColor="cyan" cornerDots={false} className="p-1">
            <div className="flex flex-col h-full justify-between">
              
              {/* Map Subheader metrics */}
              <div className="flex justify-between items-center font-share text-[10px] text-slate-400 border-b border-slate-900 pb-2.5 mb-3 px-1">
                <span>SIMULATOR VIEWPORT [GRID-PROJECTION]</span>
                <span className="font-mono text-white font-bold bg-slate-950 px-2 py-0.5 border border-slate-900 rounded-sm">
                  {isLive 
                    ? `LIVE: ${utcTime.toISOString().substring(11, 19)} UTC` 
                    : `SIMULATED: ${formatSimTime()}`}
                </span>
              </div>

              {/* Map SVG */}
              <div className="relative w-full aspect-[2/1] bg-slate-950/90 border border-slate-900 rounded-sm overflow-hidden flex items-center justify-center">
                <svg viewBox="-180 -90 360 180" className="w-full h-full select-none">
                  
                  {/* Grid Lines */}
                  {[-120, -60, 0, 60, 120].map(lon => (
                    <line key={lon} x1={lon} y1={-90} x2={lon} y2={90} stroke="#090e1a" strokeWidth="0.5" strokeDasharray="3,3" />
                  ))}
                  {[-60, -30, 0, 30, 60].map(lat => (
                    <line key={lat} x1={-180} y1={lat} x2={180} y2={lat} stroke="#090e1a" strokeWidth="0.5" strokeDasharray="3,3" />
                  ))}

                  {/* Daylit Area / Peak Epicenter Radial Gradient definition */}
                  <defs>
                    <radialGradient id="impactGradient" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#ff3333" stopOpacity="0.45" /> {/* Severe/Center */}
                      <stop offset="35%" stopColor="#ff7b00" stopOpacity="0.25" /> {/* Moderate */}
                      <stop offset="70%" stopColor="#00f3ff" stopOpacity="0.12" /> {/* Weak boundary */}
                      <stop offset="100%" stopColor="#000000" stopOpacity="0.0" />
                    </radialGradient>
                  </defs>

                  {/* High-Fidelity Vector World Continents Paths (Corrected orientations) */}
                  <g fill="#090f1e" stroke="#102142" strokeWidth="0.75">
                    {/* Greenland */}
                    <path d="M -73,-70 C -70,-78 -55,-84 -40,-82 C -35,-80 -25,-75 -22,-71 C -25,-60 -35,-58 -48,-58 C -55,-58 -70,-60 -73,-70 Z" />
                    
                    {/* North America */}
                    <path d="M -168,-65 C -150,-70 -130,-72 -110,-72 C -95,-72 -80,-80 -65,-75 C -55,-65 -70,-55 -55,-48 C -52,-45 -65,-30 -75,-25 C -82,-24 -83,-18 -81,-8 C -80,0 -83,-5 -85,-10 L -80,-15 L -98,-7 C -102,-3 -102,5 -100,10 C -108,12 -110,20 -120,22 C -122,30 -125,35 -125,45 C -135,48 -145,50 -168,60 Z" transform="scale(1, -1)" />
                    
                    {/* South America */}
                    <path d="M -80,12 C -72,12 -65,6 -55,3 C -45,0 -40,-8 -35,-15 C -32,-22 -35,-32 -45,-42 C -50,-46 -60,-52 -72,-56 C -75,-48 -70,-35 -75,-25 C -78,-20 -82,-15 -80,12 Z" transform="scale(1, -1)" />
                    
                    {/* Africa */}
                    <path d="M -17,32 C -10,32 0,35 15,32 C 30,30 38,20 48,15 C 52,10 52,0 45,-12 C 40,-22 42,-34 38,-34 C 30,-34 25,-25 22,-18 C 20,-12 18,-2 15,4 C 12,10 5,8 -5,12 C -10,15 -18,22 -17,32 Z" transform="scale(1, -1)" />
                    
                    {/* Eurasia / Europe / East Asia */}
                    <path d="M -10,65 C 10,72 30,75 50,72 C 70,72 90,75 110,72 C 130,72 150,70 170,70 C 172,50 160,40 140,35 C 130,35 125,25 120,15 C 115,10 108,2 100,5 C 95,8 90,0 85,-6 C 75,-2 70,8 65,12 C 60,10 50,15 45,22 C 35,22 30,12 25,18 C 20,25 10,28 0,38 C -10,48 -12,58 -10,65 Z" transform="scale(1, -1)" />
                    
                    {/* India Highlighted Vector */}
                    <path d="M 68,24 C 70,26 78,32 80,32 C 82,32 88,24 88,22 C 88,20 85,15 80,8 Z" fill="#0b1730" stroke="#00f3ff" strokeWidth="0.5" transform="scale(1, -1)" />
                    
                    {/* Australia */}
                    <path d="M 113,-22 L 153,-15 L 150,-38 L 115,-35 Z" transform="scale(1, -1)" />

                    {/* Antarctica */}
                    <path d="M -180,75 L 180,75 L 180,85 L -180,85 Z" />
                  </g>

                  {/* Equator & Meridian Line references */}
                  <line x1={-180} y1={0} x2={180} y2={0} stroke="rgba(0, 243, 255, 0.08)" strokeWidth="0.8" />
                  <line x1={0} y1={-90} x2={0} y2={90} stroke="rgba(0, 243, 255, 0.08)" strokeWidth="0.8" />

                  {/* Glowing Impact Circle (Centered at subsolarPoint coordinate) */}
                  <rect 
                    x={subsolarLon - 90} 
                    y={-90} 
                    width={180} 
                    height={180} 
                    fill="url(#impactGradient)"
                    className="transition-all duration-300 ease-out"
                  />
                  {/* Wrap-around duplicates if subsolar point is near edges */}
                  {subsolarLon + 90 > 180 && (
                    <rect 
                      x={-180} 
                      y={-90} 
                      width={(subsolarLon + 90) - 180} 
                      height={180} 
                      fill="url(#impactGradient)"
                    />
                  )}
                  {subsolarLon - 90 < -180 && (
                    <rect 
                      x={180 + (subsolarLon - 90)} 
                      y={-90} 
                      width={-(subsolarLon - 90) - 180} 
                      height={180} 
                      fill="url(#impactGradient)"
                    />
                  )}

                  {/* Subsolar Epicenter Target Crosshairs */}
                  <g transform={`translate(${subsolarLon}, 0)`} className="transition-all duration-300 ease-out">
                    {/* Flashing alert ring indicating maximum energy impact */}
                    <circle r="7" fill="none" stroke="#ff3333" strokeWidth="1" className="animate-pulse" />
                    <circle r="4" fill="#ff7b00" className="animate-ping" />
                    <circle r="2.5" fill="#ff7b00" />
                    <line x1={0} y1={-12} x2={0} y2={12} stroke="#ff3333" strokeWidth="0.8" />
                    <line x1={-12} y1={0} x2={12} y2={0} stroke="#ff3333" strokeWidth="0.8" />
                  </g>

                  {/* Global capital coordinate markers */}
                  {countries.map(c => {
                    const stats = getCountryStats(c);
                    const isSelected = selectedCountryCode === c.code;
                    return (
                      <g 
                        key={c.code}
                        transform={`translate(${c.longitude}, ${-c.latitude})`}
                        className="cursor-pointer group"
                        onClick={() => setSelectedCountryCode(c.code)}
                      >
                        {isSelected && (
                          <circle r="6.5" fill="none" stroke={stats.isDaylight ? '#ff3333' : '#00f3ff'} strokeWidth="1.2" className="animate-pulse" />
                        )}
                        <circle 
                          r="3" 
                          fill={stats.isDaylight ? (stats.status === 'CRITICAL' ? '#ff3333' : '#ff7b00') : '#475569'} 
                          stroke={isSelected ? '#ffffff' : '#1e293b'}
                          strokeWidth="0.75"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Subsolar Point Location Overlay */}
                <div className="absolute bottom-2.5 left-3 font-share text-[9px] text-slate-400 uppercase tracking-widest bg-cyber-dark/85 px-2.5 py-1 border border-slate-900 rounded-sm flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-cyber-orange animate-spin" style={{ animationDuration: '20s' }} />
                  Epicenter Subsolar Point: <span className="text-cyber-red font-mono font-bold">{subsolarLon.toFixed(1)}° Longitude</span>
                </div>
              </div>

              {/* Time Configuration sliders (Only visible in manual mode) */}
              {!isLive && (
                <div className="mt-4 p-4 border border-slate-900 bg-cyber-panel/60 rounded-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-orbitron text-[10px] font-bold text-cyber-orange tracking-wider uppercase">
                      MANUAL UTC TIMEFRAME SIMULATOR
                    </span>
                    <span className="font-mono text-white text-xs font-bold bg-slate-950 border border-slate-900 px-2 py-0.5 rounded-sm">
                      {formatSimTime()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Hour slider */}
                    <div className="space-y-1 font-share text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span>HOUR SELECTOR</span>
                        <span className="text-white font-mono">{simHours.toString().padStart(2, '0')}h</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="23"
                        value={simHours}
                        onChange={(e) => setSimHours(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-cyber-orange border border-slate-800"
                      />
                    </div>
                    {/* Minute slider */}
                    <div className="space-y-1 font-share text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span>MINUTE SELECTOR</span>
                        <span className="text-white font-mono">{simMinutes.toString().padStart(2, '0')}m</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="59"
                        value={simMinutes}
                        onChange={(e) => setSimMinutes(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-cyber-orange border border-slate-800"
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>
          </CyberCard>
        </div>

        {/* Right: Target country details (col-span-4) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Target Country Details Card */}
          <CyberCard 
            title="TARGETED TELEMETRY INSPECTOR" 
            subtitle="Local space weather attenuation stats"
            borderColor={selectedStats.status === 'CRITICAL' ? 'red' : selectedStats.status === 'ELEVATED' ? 'orange' : 'default'}
            glow={selectedStats.status === 'CRITICAL'}
          >
            <div className="space-y-4 font-share text-xs">
              
              {/* Country selection dropdown */}
              <div className="space-y-1">
                <label className="text-slate-400 uppercase text-[9px] block">SELECT TARGET COUNTRY:</label>
                <select
                  value={selectedCountryCode}
                  onChange={(e) => setSelectedCountryCode(e.target.value)}
                  className="w-full bg-cyber-dark border border-slate-900 rounded-sm py-2 px-3 font-orbitron text-xs font-semibold text-white focus:outline-none focus:border-cyber-cyan"
                >
                  {countries.map(c => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Header info */}
              <div className="flex items-center justify-between border-b border-slate-900/60 pb-3 mt-4">
                <div>
                  <span className="text-slate-400 text-[9px] uppercase block">HF Attenuation Status:</span>
                  <span className={`text-sm font-orbitron font-bold tracking-wider ${
                    selectedStats.status === 'CRITICAL' ? 'text-cyber-red glow-text-red animate-[pulse_2s_infinite]' :
                    selectedStats.status === 'ELEVATED' ? 'text-cyber-orange' :
                    'text-slate-400'
                  }`}>
                    {selectedStats.status === 'SHIELDED' ? 'SHIELDED (NIGHT SIDE)' : `${selectedStats.status} IMPACT`}
                  </span>
                </div>
                <div className="p-2 rounded-sm border border-slate-900 bg-cyber-dark/40">
                  {selectedStats.isDaylight ? (
                    <Sun className={`w-5 h-5 ${selectedStats.status === 'CRITICAL' ? 'text-cyber-red animate-spin' : 'text-cyber-orange'}`} style={{ animationDuration: '25s' }} />
                  ) : (
                    <Moon className="w-5 h-5 text-cyber-cyan" />
                  )}
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 text-[9px] uppercase block">LOCAL TIME AT Coordinates:</span>
                  <span className="text-white text-xs font-bold font-mono tracking-wide">{selectedStats.localTime}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[9px] uppercase block">SUN ELEVATION ANGLE:</span>
                  <span className="text-white text-xs font-bold font-mono tracking-wide">
                    {selectedStats.isDaylight ? `${selectedStats.elevation.toFixed(1)}°` : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[9px] uppercase block">EPICENTER DISTANCE:</span>
                  <span className="text-white text-xs font-bold font-mono tracking-wide">
                    {selectedStats.isDaylight ? `${selectedStats.distanceDegrees.toFixed(1)}° Long` : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[9px] uppercase block">10 MHz ABSORPTION INDEX:</span>
                  <span className={`text-sm font-mono font-bold ${
                    selectedStats.status === 'CRITICAL' ? 'text-cyber-red' :
                    selectedStats.status === 'ELEVATED' ? 'text-cyber-orange' :
                    'text-cyber-green'
                  }`}>
                    {selectedStats.absorption.toFixed(1)} dB
                  </span>
                </div>
              </div>

              {/* Graphical Epicenter Proximity Slider */}
              {selectedStats.isDaylight && (
                <div className="border border-slate-900 bg-cyber-dark/40 p-3 rounded-sm space-y-2">
                  <div className="flex justify-between text-[9px] text-slate-400 uppercase">
                    <span>EPICENTER PROXIMITY</span>
                    <span className={selectedStats.status === 'CRITICAL' ? 'text-cyber-red font-bold' : 'text-cyber-orange font-bold'}>
                      {selectedStats.status === 'CRITICAL' ? 'MAXIMUM IMPACT ZONE' : 'PERIPHERAL'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 border border-slate-900 h-2 p-[1px] rounded-sm">
                    <div 
                      className={`h-full rounded-sm transition-all duration-300 ${
                        selectedStats.status === 'CRITICAL' ? 'bg-cyber-red' : 'bg-cyber-orange'
                      }`} 
                      style={{ width: `${Math.max(5, 100 - (selectedStats.distanceDegrees / 90) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Physics log summary */}
              <div className="border-t border-slate-900/60 pt-3 mt-4">
                <span className="text-slate-400 uppercase text-[9px] block mb-1 font-orbitron font-semibold">IONOSPHERIC TELEMETRY DATA LOG</span>
                <p className="text-[10.5px] leading-relaxed text-slate-400">
                  {selectedStats.isDaylight ? (
                    `Under the chosen simulated solar flare timeframe, coordinates are located in direct solar line-of-sight exposure. Epicenter proximity is ${selectedStats.distanceDegrees.toFixed(1)}° longitude from the subsolar point. Severe ionization of D-Region electron layers (now ${(1.5 + (selectedStats.absorption / 32) * 5).toFixed(1)}e4 e/cm³) triggers an attenuation index of ${selectedStats.absorption.toFixed(1)} dB at 10 MHz. HF radio communications are heavily degraded.`
                  ) : (
                    `The coordinates are shielded by the Earth's main mass. Standard nocturnal baseline conditions (under 10³ e/cm³) are active. No solar flare direct radiation impact observed.`
                  )}
                </p>
              </div>

            </div>
          </CyberCard>
        </div>

      </div>
    </div>
  );
};
