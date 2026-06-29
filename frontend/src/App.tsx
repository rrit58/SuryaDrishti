import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AlertsDrawer } from './components/AlertsDrawer';
import { DashboardView } from './pages/DashboardView';
import { XRayView } from './pages/XRayView';
import { MagneticView } from './pages/MagneticView';
import { ImpactView } from './pages/ImpactView';
import { 
  ForecastView, 
  CatalogueView, 
  ExplainableAIView, 
  SettingsView 
} from './pages/CommonViews';

export interface EventMarker {
  time: string;
  label: string;
  color: string;
}

interface ChartPoint {
  time: string;
  value: number;
}

interface Alert {
  id: number;
  type: string;
  title: string;
  time: string;
  source: string;
  desc: string;
}

// Generate smooth telemetry curves for start baseline
const generateInitialData = (length: number, min: number, max: number, offset = 0): ChartPoint[] => {
  const data: ChartPoint[] = [];
  const baseTime = Date.now() - length * 1000;
  for (let i = 0; i < length; i++) {
    const time = new Date(baseTime + i * 1000).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    // Generate smooth waves
    const wave = Math.sin((i + offset) / 5) * 0.05 + Math.cos((i + offset) / 10) * 0.02;
    const value = min + wave + (Math.random() - 0.5) * 0.01;
    data.push({ time, value: Math.max(min, Math.min(max, value)) });
  }
  return data;
};

const App: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const getRouteFromPathname = (pathname: string): string => {
    const cleanPath = pathname.replace(/^\//, '');
    if (cleanPath === '' || cleanPath === 'dashboard') return 'dashboard';
    return cleanPath;
  };

  const activeRoute = getRouteFromPathname(location.pathname);
  
  // Slide-out Alerts Drawer States
  const [isAlertsOpen, setIsAlertsOpen] = useState<boolean>(false);
  const [alerts, setAlerts] = useState<Alert[]>([
    { id: 1, type: 'CRITICAL', title: 'X-CLASS SOLAR FLARE DETECTED', time: '01:14:22', source: 'SOLEXS Payloads', desc: 'Solar flux peaked at Class X2.1. Major ionization event in D-Region.' },
    { id: 2, type: 'ELEVATED', title: 'MAGNETIC SHEAR EXCEEDS THRESHOLD', time: '01:05:10', source: 'VELC Imager', desc: 'Shear angle at AR13282 reached 42.5 degrees. High instability.' },
    { id: 3, type: 'ELEVATED', title: 'PROTON FLUX FLUID ELEVATED', time: '00:50:33', source: 'L1 Telemetry Deck', desc: 'Solar energetic particles entering L1 sensor streams. Noise values up 12%.' },
    { id: 4, type: 'QUIET', title: 'AUTONOMIC SHUTTER SHIFT', time: '00:30:15', source: 'HEL10S Sensor System', desc: 'Autonomic shield active to prevent CZT crystal saturation.' },
    { id: 5, type: 'QUIET', title: 'SYSTEM COOLDOWN CYCLE', time: '00:15:00', source: 'Payload Control', desc: 'Active cooling loop active. Internal temperatures stabilized at -15.4°C.' }
  ]);

  const alertCount = alerts.length;

  const handleNavigate = (route: string) => {
    const nextPath = route === 'dashboard' ? '/' : `/${route}`;
    navigate(nextPath);
  };

  const handleClearAlerts = () => {
    setAlerts([]);
  };

  // Time Range selections
  const [solexsRange, setSolexsRange] = useState<'30m' | '1h' | '3h' | '6h'>('1h');
  const [hel10sRange, setHel10sRange] = useState<'30m' | '1h' | '3h' | '6h'>('1h');

  // Telemetry stream data
  const [solexsData, setSolexsData] = useState<ChartPoint[]>([]);
  const [hel10sData, setHel10sData] = useState<ChartPoint[]>([]);
  const [magData, setMagData] = useState<ChartPoint[]>([]);

  // Algorithmic Nowcast & Forecast states
  const cycleSecsRef = useRef<number>(0);
  const [eventMarkers, setEventMarkers] = useState<EventMarker[]>([]);
  const [isForecastActive, setIsForecastActive] = useState<boolean>(false);
  const [isNowcastActive, setIsNowcastActive] = useState<boolean>(false);
  const [forecastLeadTime, setForecastLeadTime] = useState<number>(0);

  // Initialize data
  useEffect(() => {
    setSolexsData(generateInitialData(365, 1.0, 2.5, 0));
    setHel10sData(generateInitialData(365, 0.20, 0.40, 15));
    setMagData(generateInitialData(365, 7.0, 12.0, 30));
  }, []);

  // Live telemetry updates with simulated solar flare cycles (60s loop)
  useEffect(() => {
    const interval = setInterval(() => {
      const time = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });

      // Increment cycle seconds (0 - 59)
      cycleSecsRef.current = (cycleSecsRef.current + 1) % 60;
      const nextCycleSecs = cycleSecsRef.current;

      // Clear old event markers when a new cycle starts
      if (nextCycleSecs === 0) {
        setEventMarkers([]);
        setIsForecastActive(false);
        setIsNowcastActive(false);
      }

      // Calculate simulated flux values based on solar flare cycle phases
      let nextSolexsVal = 1.0;
      let nextHel10sVal = 0.20;

      if (nextCycleSecs < 20) {
        // Phase 1: Quiet baseline
        nextSolexsVal = 1.0 + (Math.random() - 0.5) * 0.05;
        nextHel10sVal = 0.20 + (Math.random() - 0.5) * 0.01;
      } else if (nextCycleSecs >= 20 && nextCycleSecs < 35) {
        // Phase 2: Precursor warming. Forecast alert is active!
        setIsForecastActive(true);
        setIsNowcastActive(false);
        setForecastLeadTime(35 - nextCycleSecs); // Countdown to nowcast eruption trigger

        const timeDiff = nextCycleSecs - 20;
        nextSolexsVal = 1.0 + timeDiff * 0.025 + (Math.random() - 0.5) * 0.04;
        nextHel10sVal = 0.20 + timeDiff * 0.002 + (Math.random() - 0.5) * 0.008;

        // Add FORECAST marker at the trigger moment (T=20)
        if (nextCycleSecs === 20) {
          setEventMarkers((prev) => [...prev, { time, label: 'FORECAST', color: '#ff7b00' }]);
        }
      } else if (nextCycleSecs >= 35 && nextCycleSecs < 45) {
        // Phase 3: Major Eruption. Nowcast alert is active!
        setIsForecastActive(false);
        setIsNowcastActive(true);

        const timeDiff = nextCycleSecs - 35;
        nextSolexsVal = 1.375 + timeDiff * 0.105 + (Math.random() - 0.5) * 0.06;
        nextHel10sVal = 0.23 + timeDiff * 0.015 + (Math.random() - 0.5) * 0.012;

        // Add NOWCAST marker at the trigger moment (T=35)
        if (nextCycleSecs === 35) {
          setEventMarkers((prev) => [...prev, { time, label: 'NOWCAST', color: '#ff3333' }]);
        }
      } else if (nextCycleSecs >= 45 && nextCycleSecs < 55) {
        // Phase 4: Peak fading
        setIsForecastActive(false);
        setIsNowcastActive(false);

        const timeDiff = nextCycleSecs - 45;
        nextSolexsVal = 2.425 - timeDiff * 0.135 + (Math.random() - 0.5) * 0.05;
        nextHel10sVal = 0.38 - timeDiff * 0.017 + (Math.random() - 0.5) * 0.01;

        // Add PEAK marker at peak flux moment (T=45)
        if (nextCycleSecs === 45) {
          setEventMarkers((prev) => [...prev, { time, label: 'PEAK FLUX', color: '#00f3ff' }]);
        }
      } else {
        // Phase 5: Normalizing cooldown baseline
        setIsForecastActive(false);
        setIsNowcastActive(false);

        nextSolexsVal = 1.075 + (Math.random() - 0.5) * 0.05;
        nextHel10sVal = 0.21 + (Math.random() - 0.5) * 0.015;
      }

      // Magnetic field (IMF |B|) simulation — rises with flare, compresses during eruption
      let nextMagVal = 8.5;
      if (nextCycleSecs < 20) {
        nextMagVal = 8.0 + (Math.random() - 0.5) * 0.8;
      } else if (nextCycleSecs >= 20 && nextCycleSecs < 35) {
        nextMagVal = 8.0 + (nextCycleSecs - 20) * 0.3 + (Math.random() - 0.5) * 0.6;
      } else if (nextCycleSecs >= 35 && nextCycleSecs < 45) {
        nextMagVal = 12.5 + (nextCycleSecs - 35) * 0.35 + (Math.random() - 0.5) * 0.5;
      } else if (nextCycleSecs >= 45 && nextCycleSecs < 55) {
        nextMagVal = 16.0 - (nextCycleSecs - 45) * 0.5 + (Math.random() - 0.5) * 0.4;
      } else {
        nextMagVal = 9.0 + (Math.random() - 0.5) * 0.7;
      }

      // Scroll and append — keep rolling 360-point buffer (= 6h window at 1pt/s)
      setSolexsData((prev) => {
        if (prev.length === 0) return prev;
        const next = [...prev, { time, value: Math.max(0.5, Math.min(2.5, nextSolexsVal)) }];
        return next.length > 360 ? next.slice(-360) : next;
      });

      setHel10sData((prev) => {
        if (prev.length === 0) return prev;
        const next = [...prev, { time, value: Math.max(0.15, Math.min(0.45, nextHel10sVal)) }];
        return next.length > 360 ? next.slice(-360) : next;
      });

      setMagData((prev) => {
        if (prev.length === 0) return prev;
        const next = [...prev, { time, value: Math.max(4.0, Math.min(18.0, nextMagVal)) }];
        return next.length > 360 ? next.slice(-360) : next;
      });

    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen h-screen flex flex-col bg-cyber-dark text-slate-200 overflow-hidden font-rajdhani relative">
      {/* Top Header Controls Panel */}
      <Header 
        alertCount={alertCount} 
        onNavigate={handleNavigate} 
        onToggleAlerts={() => setIsAlertsOpen(!isAlertsOpen)} 
      />

      {/* Main Side Deck Content container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Side Navigation Menu */}
        <Sidebar 
          activeRoute={activeRoute} 
          onNavigate={handleNavigate} 
        />

        {/* Dynamic Router Switcher Container */}
        <main className="flex-1 flex flex-col overflow-hidden bg-cyber-gray/30">
          <Routes>
            <Route 
              path="/" 
              element={
                <DashboardView
                  solexsData={solexsData}
                  hel10sData={hel10sData}
                  magData={magData}
                  solexsRange={solexsRange}
                  hel10sRange={hel10sRange}
                  setSolexsRange={setSolexsRange}
                  setHel10sRange={setHel10sRange}
                  onNavigate={handleNavigate}
                />
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <DashboardView
                  solexsData={solexsData}
                  hel10sData={hel10sData}
                  magData={magData}
                  solexsRange={solexsRange}
                  hel10sRange={hel10sRange}
                  setSolexsRange={setSolexsRange}
                  setHel10sRange={setHel10sRange}
                  onNavigate={handleNavigate}
                />
              } 
            />
            <Route 
              path="/xray" 
              element={
                <XRayView
                  solexsData={solexsData}
                  hel10sData={hel10sData}
                  solexsRange={solexsRange}
                  hel10sRange={hel10sRange}
                  setSolexsRange={setSolexsRange}
                  setHel10sRange={setHel10sRange}
                  eventMarkers={eventMarkers}
                  isForecastActive={isForecastActive}
                  isNowcastActive={isNowcastActive}
                  forecastLeadTime={forecastLeadTime}
                  forecastClass="M2.5"
                  nowcastClass="X1.4"
                />
              } 
            />
            <Route path="/magnetic" element={<MagneticView />} />
            <Route path="/impact" element={<ImpactView />} />
            <Route path="/catalogue" element={<CatalogueView />} />
            <Route path="/xai" element={<ExplainableAIView />} />
            <Route path="/forecast" element={<ForecastView />} />
            <Route path="/settings" element={<SettingsView />} />
            {/* Fallback Redirect or View */}
            <Route 
              path="*" 
              element={
                <DashboardView
                  solexsData={solexsData}
                  hel10sData={hel10sData}
                  magData={magData}
                  solexsRange={solexsRange}
                  hel10sRange={hel10sRange}
                  setSolexsRange={setSolexsRange}
                  setHel10sRange={setHel10sRange}
                  onNavigate={handleNavigate}
                />
              } 
            />
          </Routes>
        </main>
      </div>

      {/* Floating System Alerts Right Drawer */}
      <AlertsDrawer 
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
        alerts={alerts}
        onClearAlerts={handleClearAlerts}
      />
    </div>
  );
};

export default App;