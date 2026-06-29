import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';

interface HeaderProps {
  alertCount: number;
  onNavigate: (route: string) => void;
  onToggleAlerts: () => void;
}

export const Header: React.FC<HeaderProps> = ({ alertCount, onNavigate, onToggleAlerts }) => {
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      };

      const formatter = new Intl.DateTimeFormat('en-US', options);
      const parts = formatter.formatToParts(now);
      const partObj = parts.reduce((acc, part) => {
        acc[part.type] = part.value;
        return acc;
      }, {} as Record<string, string>);

      setTimeStr(`${partObj.day}-${partObj.month}-${partObj.year} ${partObj.hour}:${partObj.minute}:${partObj.second} IST`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="flex justify-between items-center bg-cyber-panel/80 border-b border-slate-900 px-6 py-3 select-none backdrop-blur-md">
      {/* Left: Logo & Platform Name */}
      <div
        className="flex items-center gap-3 cursor-pointer"
        onClick={() => onNavigate('dashboard')}
      >
        <div className="relative flex justify-center items-center w-10 h-10">
          {/* Glowing outer geometric sun */}
          <div className="absolute inset-0 border border-cyber-orange/40 rounded-lg rotate-45 animate-[spin_20s_linear_infinite]" />
          <div className="absolute inset-1.5 border border-cyber-cyan/30 rounded-sm -rotate-12 animate-[spin_10s_linear_infinite_reverse]" />
          {/* Center core */}
          <div className="w-5 h-5 rounded-full bg-cyber-orange shadow-[0_0_12px_#ff7b00] flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-300 animate-ping" />
          </div>
        </div>
        <div>
          <h1 className="font-orbitron text-lg font-extrabold text-white leading-none tracking-wider">
            SURYADRISHTI
          </h1>
        </div>
      </div>

      {/* Middle: Satellite Metadata Readout */}
      <div className="hidden md:flex items-center gap-12 font-share text-xs text-slate-400">
        <div>
          <span className="text-slate-400 uppercase mr-2">SATELLITE:</span>
          <span className="text-cyber-cyan font-semibold tracking-wider">ISRO_ADITYA_L1</span>
        </div>
        <div>
          <span className="text-slate-400 uppercase mr-2">TIMESTAMP:</span>
          <span className="text-slate-300 font-mono tracking-widest">{timeStr}</span>
        </div>
      </div>

      {/* Right: Telemetry Health, Notifications, Operator Profile */}
      <div className="flex items-center gap-5">
        {/* System Health Badge */}
        <div className="flex items-center gap-2 border border-cyber-green/35 bg-cyber-green/5 px-3 py-1 rounded-sm text-[10px] font-orbitron font-medium text-cyber-green tracking-wider uppercase shadow-[0_0_8px_rgba(0,255,102,0.05)]">
          <span className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse" />
          SYSTEM ONLINE
        </div>

        {/* Alert Icon Button */}
        <button
          onClick={onToggleAlerts}
          className="relative p-2 rounded-sm border border-slate-800 bg-cyber-gray hover:bg-slate-900 text-slate-400 hover:text-cyber-cyan transition-all group"
        >
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyber-red text-[8px] font-bold text-white ring-2 ring-cyber-dark animate-[pulse_2s_infinite]">
              {alertCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
