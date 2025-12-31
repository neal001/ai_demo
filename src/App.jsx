import { useState } from 'react';
import { LotteryProvider } from './context/LotteryContext';
import ConfigPanel from './components/ConfigPanel';
import LotteryStage from './components/LotteryStage';
import BackdoorPanel from './components/BackdoorPanel';

function AppContent() {
  const [viewMode, setViewMode] = useState('config'); // 'config' | 'stage'
  const [showBackdoor, setShowBackdoor] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  // Secret Trigger: Click logo area 5 times
  const handleLogoClick = () => {
    setClickCount(prev => {
      const newCount = prev + 1;
      if (newCount >= 5) {
        setShowBackdoor(true);
        return 0;
      }
      return newCount;
    });
    // Reset count if idle for 2 seconds
    setTimeout(() => setClickCount(0), 2000);
  };

  return (
    <div className="w-screen h-screen bg-slate-900 text-white overflow-hidden font-sans selection:bg-pink-500 selection:text-white">
      {viewMode === 'config' ? (
        <div className="w-full h-full flex flex-col items-center justify-center relative bg-[url('https://images.unsplash.com/photo-1518609878373-06d740f60d8b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" />

          {/* Header with Secret Trigger */}
          <div className="absolute top-8 left-8 z-10 cursor-pointer select-none flex items-center gap-3" onClick={handleLogoClick}>
            <img src="/sr_logo.png" alt="Logo" className="w-12 h-12 object-contain" />
            <h1 className="text-2xl font-black text-white tracking-tighter">
              抽奖<span className="text-pink-500">系统</span>
            </h1>
          </div>

          <div className="z-10 w-full flex justify-center">
            <ConfigPanel onStart={() => setViewMode('stage')} />
          </div>
        </div>
      ) : (
        <LotteryStage onBack={() => setViewMode('config')} />
      )}

      {showBackdoor && <BackdoorPanel onClose={() => setShowBackdoor(false)} />}
    </div>
  );
}

function App() {
  return (
    <LotteryProvider>
      <AppContent />
    </LotteryProvider>
  );
}

export default App;
