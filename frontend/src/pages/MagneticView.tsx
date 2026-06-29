import React, { useState } from 'react';
import { CyberCard } from '../components/CyberCard';
import { Search } from 'lucide-react';

interface ActiveRegion {
  id: string;
  flux: string;
  gradient: string;
  shearAngle: string;
  complexity: string;
  status: 'CRITICAL' | 'ELEVATED' | 'QUIET';
  description: string;
  // Coordinates on our visual SVG sun (cx, cy)
  coords: { x: number; y: number; color: string };
}

export const MagneticView: React.FC = () => {
  const regions: ActiveRegion[] = [
    {
      id: 'AR13282',
      flux: '4.2e22 Mx',
      gradient: '8.4e16 Mx/km',
      shearAngle: '42.5°',
      complexity: 'Beta-Gamma-Delta',
      status: 'CRITICAL',
      description: 'Highly sheared magnetic neutral line. Spot grouping indicates high flux emergence.',
      coords: { x: 230, y: 150, color: '#ff3333' }, // red/orange spot
    },
    {
      id: 'AR13283',
      flux: '2.8e22 Mx',
      gradient: '5.1e16 Mx/km',
      shearAngle: '28.1°',
      complexity: 'Beta-Gamma',
      status: 'ELEVATED',
      description: 'Moderate complexity. Developing penumbral structures with flux cancellation.',
      coords: { x: 140, y: 110, color: '#ff7b00' }, // orange spot
    },
    {
      id: 'AR13284',
      flux: '1.1e22 Mx',
      gradient: '1.2e16 Mx/km',
      shearAngle: '12.4°',
      complexity: 'Alpha',
      status: 'QUIET',
      description: 'Unipolar sunspot grouping. Clean field orientation with minimal polarity shear.',
      coords: { x: 180, y: 220, color: '#00ff66' }, // green spot
    },
  ];

  const [selectedRegionId, setSelectedRegionId] = useState<string>('AR13282');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedRegion = regions.find((r) => r.id === selectedRegionId) || regions[0];

  const filteredRegions = regions.filter(
    (r) =>
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.complexity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto p-6 cyber-grid space-y-6">
      {/* Title Header */}
      <div>
        <h2 className="font-orbitron text-xl font-bold tracking-widest text-white uppercase">
          MAGNETIC FIELD STABILITY ANALYZER
        </h2>
        <p className="font-share text-[11px] text-slate-400 uppercase tracking-widest mt-1">
          Monitoring solar photospheric magnetic complexity via magnetograms and vector magnetic configurations.
        </p>
      </div>

      {/* Sun Photosphere Magnetogram Map */}
      <CyberCard borderColor="cyan" glow={true} cornerDots={false} className="p-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-3">
          
          {/* Left: Solar Vector Imager (SVG) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center relative">
            <div className="flex justify-between w-full font-share text-[10px] text-slate-400 border-b border-slate-900 pb-2 mb-4">
              <span>SURYADRISHTI VELC IMAGER</span>
              <span>FILTER: FE XIV 530.3 NM</span>
            </div>

            <div className="relative w-full max-w-[340px] aspect-square flex items-center justify-center">
              {/* Outer scanning alignment rings */}
              <div className="absolute inset-0 border border-cyber-cyan/15 rounded-full animate-[spin_80s_linear_infinite]" />
              <div className="absolute inset-4 border border-dashed border-cyber-cyan/25 rounded-full animate-[spin_60s_linear_infinite_reverse]" />
              <div className="absolute inset-8 border border-cyber-cyan/5 rounded-full" />
              
              {/* Compass ticks */}
              <div className="absolute top-0 w-[1px] h-3 bg-cyber-cyan/40" />
              <div className="absolute bottom-0 w-[1px] h-3 bg-cyber-cyan/40" />
              <div className="absolute left-0 h-[1px] w-3 bg-cyber-cyan/40" />
              <div className="absolute right-0 h-[1px] w-3 bg-cyber-cyan/40" />

              {/* Main solar sphere */}
              <div className="w-[82%] h-[82%] rounded-full bg-slate-950 border border-cyber-cyan/50 overflow-hidden relative shadow-[0_0_40px_rgba(0,243,255,0.12)]">
                {/* Custom glowing sunspot texture */}
                <div className="absolute inset-0 bg-radial-gradient from-cyan-950/20 to-slate-950" />
                
                {/* SVG for Magnetic field lines and spots */}
                <svg viewBox="0 0 300 300" className="absolute inset-0 w-full h-full">
                  {/* Coordinate grid overlay */}
                  <path d="M 0 150 L 300 150" stroke="rgba(0,243,255,0.06)" strokeWidth="1" strokeDasharray="3,3" />
                  <path d="M 150 0 L 150 300" stroke="rgba(0,243,255,0.06)" strokeWidth="1" strokeDasharray="3,3" />
                  <circle cx="150" cy="150" r="100" fill="none" stroke="rgba(0,243,255,0.06)" strokeWidth="1" strokeDasharray="5,5" />
                  <circle cx="150" cy="150" r="50" fill="none" stroke="rgba(0,243,255,0.04)" strokeWidth="1" />

                  {/* Dynamic Magnetic Loops (Arctangent vector lines) */}
                  <g opacity="0.35">
                    {/* Loop 1: Cyan */}
                    <path d="M 100 130 C 130 90, 200 90, 230 150" fill="none" stroke="#00f3ff" strokeWidth="1.5" />
                    <path d="M 90 120 C 130 70, 210 70, 240 160" fill="none" stroke="#00f3ff" strokeWidth="1" strokeDasharray="2,2" />
                    {/* Loop 2: Orange */}
                    <path d="M 120 120 C 140 160, 210 180, 230 150" fill="none" stroke="#ff7b00" strokeWidth="1.5" />
                    <path d="M 110 100 C 140 180, 220 200, 240 140" fill="none" stroke="#ff7b00" strokeWidth="1" />
                    {/* Loop 3: Red */}
                    <path d="M 140 110 C 180 80, 210 110, 230 150" fill="none" stroke="#ff3333" strokeWidth="2" filter="drop-shadow(0 0 3px #ff3333)" />
                    {/* Loop 4: Purple */}
                    <path d="M 140 110 C 120 150, 160 210, 180 220" fill="none" stroke="#bc3bfb" strokeWidth="1.5" />
                  </g>

                  {/* Active spot nodes */}
                  {regions.map((r) => {
                    const isSelected = selectedRegionId === r.id;
                    return (
                      <g 
                        key={r.id}
                        className="cursor-pointer group"
                        onClick={() => setSelectedRegionId(r.id)}
                      >
                        {/* Selector indicator */}
                        {isSelected && (
                          <circle
                            cx={r.coords.x}
                            cy={r.coords.y}
                            r="15"
                            fill="none"
                            stroke={r.coords.color}
                            strokeWidth="1.5"
                            className="animate-ping"
                            opacity="0.4"
                          />
                        )}
                        <circle
                          cx={r.coords.x}
                          cy={r.coords.y}
                          r={isSelected ? "9" : "6"}
                          fill="none"
                          stroke={r.coords.color}
                          strokeWidth="2.5"
                          className="transition-all duration-300"
                        />
                        <circle
                          cx={r.coords.x}
                          cy={r.coords.y}
                          r="3"
                          fill={r.coords.color}
                          className={isSelected ? "animate-pulse" : ""}
                        />
                        
                        {/* Label text */}
                        <text
                          x={r.coords.x + 12}
                          y={r.coords.y + 4}
                          fill={isSelected ? '#ffffff' : '#94a3b8'}
                          className="font-share text-[10px] font-bold select-none"
                        >
                          {r.id}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>

          {/* Right: Selected Active Region Details */}
          <div className="lg:col-span-5 border-l border-slate-900/60 pl-6 flex flex-col justify-between font-share h-full py-2">
            <div>
              {/* Header card details */}
              <div className="flex justify-between items-center border-b border-slate-900 pb-2.5">
                <h3 className="font-orbitron text-sm font-bold text-white tracking-wider">
                  Active Region {selectedRegion.id}
                </h3>
                <span className={`px-2.5 py-0.5 rounded-sm text-[9px] font-orbitron font-bold tracking-wider ${
                  selectedRegion.status === 'CRITICAL' ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/40 animate-[pulse_2s_infinite]' :
                  selectedRegion.status === 'ELEVATED' ? 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/40' :
                  'bg-cyber-green/20 text-cyber-green border border-cyber-green/40'
                }`}>
                  {selectedRegion.status}
                </span>
              </div>

              {/* Stats Matrix Grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-5 mt-6">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block tracking-wider">MAGNETIC FLUX</span>
                  <span className="text-cyber-cyan text-base font-bold font-mono tracking-wide">{selectedRegion.flux}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5 uppercase">Max flux density index</span>
                </div>
                
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block tracking-wider">FLUX GRADIENT</span>
                  <span className="text-cyber-purple text-base font-bold font-mono tracking-wide">{selectedRegion.gradient}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5 uppercase">Local field intensity change</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase block tracking-wider">SHEAR ANGLE</span>
                  <span className="text-cyber-orange text-base font-bold font-mono tracking-wide">{selectedRegion.shearAngle}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5 uppercase">Field line angular deviation</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase block tracking-wider">COMPLEXITY</span>
                  <span className="text-slate-200 text-sm font-bold block mt-1 tracking-wide">{selectedRegion.complexity}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5 uppercase">Hale class configuration</span>
                </div>
              </div>
            </div>

            {/* Region description summary */}
            <div className="mt-8 border-t border-slate-900/60 pt-4">
              <h5 className="font-orbitron text-[9px] text-slate-400 uppercase tracking-widest mb-1">
                ANALYSIS LOGS
              </h5>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                {selectedRegion.description}
              </p>
            </div>

          </div>
        </div>
      </CyberCard>

      {/* Vector Magnetic Matrix Table */}
      <CyberCard borderColor="cyan" cornerDots={false} className="p-0">
        <div className="p-4 border-b border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h4 className="font-orbitron text-xs font-semibold text-white tracking-widest uppercase">
            ACTIVE REGION VECTOR MAGNETIC MATRIX
          </h4>

          {/* Search bar inside header */}
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="FILTER MATRIX..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-cyber-dark/80 border border-slate-900 rounded-sm py-1.5 pl-8 pr-3 font-share text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyber-cyan/50"
            />
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full font-share text-[11px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-900 text-slate-400 uppercase tracking-wider bg-cyber-dark/40 select-none">
                <th className="px-5 py-3 font-bold">REGION ID</th>
                <th className="px-5 py-3 font-bold">MAGNETIC FLUX (MX)</th>
                <th className="px-5 py-3 font-bold">FLUX GRADIENT (MX/KM)</th>
                <th className="px-5 py-3 font-bold">SHEAR ANGLE</th>
                <th className="px-5 py-3 font-bold">HALE COMPLEXITY CLASS</th>
                <th className="px-5 py-3 font-bold text-center">ALERT STATUS</th>
                <th className="px-5 py-3 font-bold hidden md:table-cell">DESCRIPTION</th>
              </tr>
            </thead>
            <tbody>
              {filteredRegions.length > 0 ? (
                filteredRegions.map((r) => {
                  const isSelected = selectedRegionId === r.id;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedRegionId(r.id)}
                      className={`border-b border-slate-900/60 cursor-pointer transition-colors duration-150 ${
                        isSelected
                          ? 'bg-cyber-cyan/5 text-white border-l-2 border-l-cyber-cyan'
                          : 'text-slate-400 hover:bg-slate-900/20 hover:text-slate-200'
                      }`}
                    >
                      <td className="px-5 py-3 font-bold">{r.id}</td>
                      <td className="px-5 py-3 font-mono text-cyber-cyan">{r.flux}</td>
                      <td className="px-5 py-3 font-mono text-cyber-purple">{r.gradient}</td>
                      <td className="px-5 py-3 font-mono text-cyber-orange">{r.shearAngle}</td>
                      <td className="px-5 py-3">{r.complexity}</td>
                      <td className="px-5 py-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-sm text-[8px] font-orbitron font-bold tracking-wider leading-none ${
                          r.status === 'CRITICAL' ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/35' :
                          r.status === 'ELEVATED' ? 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/35' :
                          'bg-cyber-green/20 text-cyber-green border border-cyber-green/35'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 hidden md:table-cell text-slate-500 text-[10px] leading-relaxed max-w-sm truncate">
                        {r.description}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-6 text-center text-slate-500 font-share text-xs">
                    NO RECORD MATCHES FILTER QUERY
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CyberCard>
    </div>
  );
};
