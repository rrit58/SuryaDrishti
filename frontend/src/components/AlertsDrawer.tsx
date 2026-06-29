import React from 'react';
import { X, Bell, Trash2 } from 'lucide-react';
import { CyberCard } from './CyberCard';

interface Alert {
  id: number;
  type: string;
  title: string;
  time: string;
  source: string;
  desc: string;
}

interface AlertsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: Alert[];
  onClearAlerts: () => void;
}

export const AlertsDrawer: React.FC<AlertsDrawerProps> = ({
  isOpen,
  onClose,
  alerts,
  onClearAlerts,
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="fixed top-0 right-0 h-full w-full max-w-md bg-cyber-dark border-l border-slate-900 shadow-[0_0_30px_rgba(0,0,0,0.8)] z-50 flex flex-col animate-slide-in select-none">
        
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-900 bg-cyber-panel/60">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Bell className="w-5 h-5 text-cyber-cyan" />
              {alerts.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-2 w-2 rounded-full bg-cyber-red animate-ping" />
              )}
            </div>
            <div>
              <h3 className="font-orbitron text-xs font-bold text-white tracking-widest uppercase">
                SYSTEM ALERTS DECK
              </h3>
              <p className="font-share text-[10px] text-slate-500 uppercase tracking-widest mt-0.5">
                Active Anomaly Indicators
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-sm border border-slate-800 bg-cyber-gray hover:bg-slate-900 text-slate-400 hover:text-cyber-cyan transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {alerts.length > 0 ? (
            alerts.map((al) => (
              <CyberCard 
                key={al.id} 
                borderColor={al.type === 'CRITICAL' ? 'red' : al.type === 'ELEVATED' ? 'orange' : 'green'}
                cornerDots={false}
                className="hover:scale-[1.01] transition-transform duration-200"
              >
                <div className="font-share text-xs space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-900/60 pb-1.5">
                    <span className={`px-2 py-0.5 rounded-sm font-orbitron font-bold text-[8px] tracking-wider ${
                      al.type === 'CRITICAL' ? 'bg-cyber-red/20 text-cyber-red border border-cyber-red/35' :
                      al.type === 'ELEVATED' ? 'bg-cyber-orange/20 text-cyber-orange border border-cyber-orange/35' :
                      'bg-cyber-green/20 text-cyber-green border border-cyber-green/35'
                    }`}>
                      {al.type}
                    </span>
                    <span className="text-slate-500 font-mono text-[10px]">{al.time}</span>
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-xs uppercase tracking-wide leading-snug">{al.title}</h4>
                    <p className="text-slate-400 text-[10px] leading-relaxed mt-1">{al.desc}</p>
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-slate-500 border-t border-slate-900/40 pt-1.5 mt-1.5">
                    <span>SOURCE:</span>
                    <span className="text-cyber-cyan font-bold uppercase">{al.source}</span>
                  </div>
                </div>
              </CyberCard>
            ))
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-center font-share text-slate-500 space-y-2 select-none border border-dashed border-slate-900 rounded-sm">
              <Bell className="w-8 h-8 text-slate-700" />
              <div>
                <p className="text-xs uppercase font-bold text-slate-600">No Active Anomalies</p>
                <p className="text-[10px] text-slate-700 mt-1 uppercase">Solar monitor links are clear</p>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {alerts.length > 0 && (
          <div className="p-4 border-t border-slate-900 bg-cyber-panel/40">
            <button
              onClick={onClearAlerts}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-cyber-red/10 border border-cyber-red/30 hover:bg-cyber-red/20 text-cyber-red font-orbitron font-bold text-[10px] tracking-widest uppercase rounded-sm transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              ACKNOWLEDGE & CLEAR ALL
            </button>
          </div>
        )}

      </div>
    </>
  );
};
