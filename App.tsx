import React, { useState, useEffect } from 'react';
import { Play, BookOpen, Settings as SettingsIcon, Trophy } from 'lucide-react';
import { ScreenState } from './types';
import BackgroundBubbles from './components/BackgroundBubbles';
import GameGuide from './components/GameGuide';
import Settings from './components/Settings';
import UnityPlaceholder from './components/UnityPlaceholder';
import { audioManager } from './utils/SoundSystem';

const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenState>(ScreenState.HOME);
  
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('HighScore');
    return saved ? parseInt(saved, 10) : 0;
  });

  useEffect(() => {
      const startAudio = () => {
        audioManager.resume();
        if (audioManager.getMusicEnabled()) {
           audioManager.startMusic();
        }
      };

      window.addEventListener('click', startAudio, { once: true });
      window.addEventListener('touchstart', startAudio, { once: true });
      
      return () => {
          window.removeEventListener('click', startAudio);
          window.removeEventListener('touchstart', startAudio);
      };
  }, []);

  const handleGameEnd = (score: number) => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('HighScore', score.toString());
    }
    setScreen(ScreenState.HOME);
  };

  const changeScreen = (newScreen: ScreenState) => {
      audioManager.playUiClick();
      setScreen(newScreen);
  };

  const renderContent = () => {
    switch (screen) {
      case ScreenState.GUIDE:
        return <GameGuide onBack={() => changeScreen(ScreenState.HOME)} />;
      case ScreenState.SETTINGS:
        return <Settings onBack={() => changeScreen(ScreenState.HOME)} />;
      case ScreenState.PLAY:
        return <UnityPlaceholder onExit={() => changeScreen(ScreenState.HOME)} onGameEnd={handleGameEnd} />;
      default:
        return <HomeMenu />;
    }
  };

  const HomeMenu = () => (
    <div className="flex flex-col items-center justify-center h-full z-10 relative px-4 animate-[fadeIn_0.8s_ease-out]">
      
      {/* Modern Hero Section */}
      <div className="relative mb-14 text-center">
        {/* Glow behind text */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px] animate-pulse"></div>
        
        <h1 className="relative text-8xl md:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-cyan-100 to-blue-200 drop-shadow-[0_0_30px_rgba(255,255,255,0.3)] select-none">
          POPZY
        </h1>
        <p className="text-blue-200/70 text-lg font-semibold tracking-widest uppercase mt-2">Pop. Score. Survive.</p>
      </div>

      {/* Stats Pill */}
      <div className="mb-12 animate-[bounce_3s_infinite]">
        <div className="flex items-center gap-3 bg-black/40 backdrop-blur-xl border border-white/10 px-8 py-4 rounded-full shadow-[0_0_20px_rgba(0,0,0,0.2)]">
           <div className="p-2 bg-yellow-500/20 rounded-full text-yellow-400">
              <Trophy size={20} />
           </div>
           <div className="flex flex-col items-start">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">High Score</span>
              <span className="text-white font-mono text-2xl leading-none">{highScore.toLocaleString()}</span>
           </div>
        </div>
      </div>

      {/* Actions Layout */}
      <div className="flex flex-col gap-6 w-full max-w-xs md:max-w-sm">
        <button 
            onClick={() => changeScreen(ScreenState.PLAY)}
            className="group relative w-full overflow-hidden rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_50px_rgba(6,182,212,0.4)]"
        >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
            <div className="absolute inset-0 bg-white/0 group-hover:bg-white/20 transition-colors"></div>
            <div className="relative px-8 py-6 flex items-center justify-center gap-4">
                <Play className="fill-white text-white" size={32} />
                <span className="text-3xl font-bold text-white tracking-tight">PLAY</span>
            </div>
        </button>

        <div className="grid grid-cols-2 gap-4">
            <button 
                onClick={() => changeScreen(ScreenState.GUIDE)}
                className="group relative bg-neutral-900/60 hover:bg-neutral-800/80 backdrop-blur-md border border-white/5 hover:border-purple-500/50 p-5 rounded-2xl flex flex-col items-center gap-3 transition-all active:scale-95"
            >
                <div className="p-3 rounded-full bg-purple-500/10 text-purple-400 group-hover:text-purple-300 transition-colors">
                  <BookOpen size={24} />
                </div>
                <span className="font-bold text-slate-200">Guide</span>
            </button>

            <button 
                onClick={() => changeScreen(ScreenState.SETTINGS)}
                className="group relative bg-neutral-900/60 hover:bg-neutral-800/80 backdrop-blur-md border border-white/5 hover:border-pink-500/50 p-5 rounded-2xl flex flex-col items-center gap-3 transition-all active:scale-95"
            >
                <div className="p-3 rounded-full bg-pink-500/10 text-pink-400 group-hover:text-pink-300 transition-colors">
                  <SettingsIcon size={24} />
                </div>
                <span className="font-bold text-slate-200">Settings</span>
            </button>
        </div>
      </div>
      
      {/* Footer / Copyright */}
      <div className="absolute bottom-6 text-slate-500 text-xs font-mono">
        v1.5 • 2025
      </div>
    </div>
  );

  return (
    <div className="relative w-full h-screen bg-neutral-950 text-slate-200 overflow-hidden selection:bg-cyan-500/30 font-sans">
      
      {/* --- NEBULA BACKGROUND --- */}
      <div className="fixed inset-0 z-0">
          {/* Purple Blob */}
          <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-600/30 rounded-full blur-[120px] mix-blend-screen animate-blob"></div>
          
          {/* Cyan Blob */}
          <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-cyan-600/20 rounded-full blur-[100px] mix-blend-screen animate-blob animation-delay-2000"></div>
          
          {/* Pink Blob */}
          <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-fuchsia-600/20 rounded-full blur-[120px] mix-blend-screen animate-blob animation-delay-4000"></div>
          
          {/* Noise Texture Overlay (optional for texture) */}
          <div className="absolute inset-0 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      </div>

      <BackgroundBubbles />

      {/* Content Layer */}
      <div className="relative z-10 w-full h-full">
        {renderContent()}
      </div>
    </div>
  );
};

export default App;