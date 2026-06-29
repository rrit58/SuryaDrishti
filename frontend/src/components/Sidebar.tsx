import React from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  Orbit, 
  Clock, 
  Database, 
  Cpu, 
  Globe, 
  Settings 
} from 'lucide-react';

interface SidebarProps {
  activeRoute: string;
  onNavigate: (route: string) => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeRoute, onNavigate }) => {
  const menuItems: MenuItem[] = [
    { id: 'dashboard', label: 'DASHBOARD', icon: LayoutDashboard },
    { id: 'xray', label: 'X-RAY FLUX', icon: Activity },
    { id: 'magnetic', label: 'MAGNETIC FIELD', icon: Orbit },
    { id: 'forecast', label: 'FORECAST', icon: Clock },
    { id: 'impact', label: 'DAY-SIDE IMPACT', icon: Globe },
    { id: 'catalogue', label: 'FLARE CATALOGUE', icon: Database },
    { id: 'xai', label: 'EXPLAINABLE AI', icon: Cpu },
    { id: 'settings', label: 'SETTINGS', icon: Settings },
  ];

  return (
    <aside className="w-64 border-r border-slate-900 bg-cyber-panel/40 select-none flex flex-col justify-between py-6">
      <div className="flex flex-col gap-1.5 px-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-sm border transition-all duration-200 group text-left ${
                isActive
                  ? 'border-cyber-cyan/30 bg-cyber-cyan/5 text-cyber-cyan glow-text-cyan'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 hover:border-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 transition-transform group-hover:scale-105 ${
                  isActive ? 'text-cyber-cyan' : 'text-slate-400 group-hover:text-slate-200'
                }`} />
                <span className="font-orbitron text-[11px] font-semibold tracking-widest uppercase">
                  {item.label}
                </span>
              </div>
              
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-share font-bold leading-none ${
                  isActive 
                    ? 'bg-cyber-cyan text-black' 
                    : 'bg-cyber-red/80 text-white animate-pulse'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sidebar bottom decoration */}
      <div className="px-6 py-2">
        <div className="border-t border-slate-900/60 pt-4 flex flex-col gap-1.5 font-share text-[10px] text-slate-400">
          <div className="flex justify-between">
            <span>RECEIVER LINK:</span>
            <span className="text-cyber-green font-semibold">STABLE</span>
          </div>
          <div className="flex justify-between">
            <span>DEEP REACH v4.3:</span>
            <span className="text-slate-400 font-mono">OK</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
