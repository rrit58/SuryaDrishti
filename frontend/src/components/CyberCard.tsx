import React from 'react';

interface CyberCardProps {
  children: React.ReactNode;
  className?: string;
  borderColor?: 'cyan' | 'purple' | 'orange' | 'green' | 'red' | 'default';
  glow?: boolean;
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  cornerDots?: boolean;
}

export const CyberCard: React.FC<CyberCardProps> = ({
  children,
  className = '',
  borderColor = 'default',
  glow = false,
  title,
  subtitle,
  headerAction,
  cornerDots = true,
}) => {
  const getBorderColorClass = () => {
    switch (borderColor) {
      case 'cyan':
        return 'border-cyber-cyan/35 hover:border-cyber-cyan/50';
      case 'purple':
        return 'border-cyber-purple/40 hover:border-cyber-purple/65';
      case 'orange':
        return 'border-cyber-orange/35 hover:border-cyber-orange/50';
      case 'green':
        return 'border-cyber-green/35 hover:border-cyber-green/50';
      case 'red':
        return 'border-cyber-red/40 hover:border-cyber-red/60';
      default:
        return 'border-slate-800/60 hover:border-slate-700/50';
    }
  };

  const getGlowClass = () => {
    if (!glow) return '';
    switch (borderColor) {
      case 'cyan':
        return 'glow-border-cyan shadow-[0_0_15px_rgba(0,243,255,0.15)]';
      case 'purple':
        return 'glow-border-purple shadow-[0_0_20px_rgba(188,59,251,0.25)]';
      case 'orange':
        return 'glow-border-orange shadow-[0_0_15px_rgba(255,123,0,0.15)]';
      case 'green':
        return 'glow-border-green shadow-[0_0_15px_rgba(0,255,102,0.15)]';
      case 'red':
        return 'glow-border-red shadow-[0_0_15px_rgba(255,51,51,0.2)]';
      default:
        return '';
    }
  };

  const getCornerColor = () => {
    switch (borderColor) {
      case 'cyan': return 'text-cyber-cyan';
      case 'purple': return 'text-cyber-purple';
      case 'orange': return 'text-cyber-orange';
      case 'green': return 'text-cyber-green';
      case 'red': return 'text-cyber-red';
      default: return 'text-slate-600';
    }
  };

  return (
    <div className={`relative bg-cyber-panel/40 border ${getBorderColorClass()} ${getGlowClass()} transition-all duration-300 ${className}`}>
      {/* High-tech Corner Brackets (Only for active themed cards) */}
      {borderColor !== 'default' && (
        <>
          <span className={`absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 ${getCornerColor()}`} />
          <span className={`absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 ${getCornerColor()}`} />
          <span className={`absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 ${getCornerColor()}`} />
          <span className={`absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 ${getCornerColor()}`} />
        </>
      )}

      {/* Cyberpunk corner indicator dots/lines (Only for active themed cards) */}
      {cornerDots && borderColor !== 'default' && (
        <>
          <div className="absolute top-0 left-6 w-12 h-[1px] bg-gradient-to-r from-current to-transparent opacity-20 text-slate-500" />
          <div className="absolute bottom-0 right-6 w-12 h-[1px] bg-gradient-to-l from-current to-transparent opacity-20 text-slate-500" />
          {borderColor === 'orange' && (
            <div className="absolute top-[-3px] left-3 w-[6px] h-[6px] rounded-full bg-cyber-orange animate-pulse" />
          )}
          {borderColor === 'cyan' && (
            <div className="absolute top-[-3px] left-3 w-[6px] h-[6px] rounded-full bg-cyber-cyan" />
          )}
          {borderColor === 'purple' && (
            <div className="absolute top-[-3px] left-3 w-[6px] h-[6px] rounded-full bg-cyber-purple animate-pulse" />
          )}
        </>
      )}

      {/* Card Header (Optional) */}
      {(title || subtitle || headerAction) && (
        <div className="flex justify-between items-start border-b border-slate-900/60 p-4 pb-3">
          <div>
            {title && (
              <h3 className="font-orbitron text-xs font-semibold uppercase tracking-wider text-slate-300">
                <span className={`inline-block w-1.5 h-1.5 mr-2 rounded-full ${
                  borderColor === 'cyan' ? 'bg-cyber-cyan' :
                  borderColor === 'purple' ? 'bg-cyber-purple' :
                  borderColor === 'orange' ? 'bg-cyber-orange' :
                  borderColor === 'green' ? 'bg-cyber-green' :
                  'bg-slate-500'
                }`} />
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="font-share text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && <div className="text-xs">{headerAction}</div>}
        </div>
      )}

      {/* Card Body */}
      <div className={title ? 'p-4' : 'p-3'}>{children}</div>
    </div>
  );
};
