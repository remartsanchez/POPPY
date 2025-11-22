
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Volume2, VolumeX, Monitor, Smartphone, Music, Music2 } from 'lucide-react';
import { audioManager } from '../utils/SoundSystem';

interface SettingsProps {
  onBack: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onBack }) => {
  const [volume, setVolume] = useState(audioManager.getVolume() * 100);
  const [muted, setMuted] = useState(audioManager.getMute());
  const [musicEnabled, setMusicEnabled] = useState(audioManager.getMusicEnabled());
  const [quality, setQuality] = useState<'high' | 'low'>('high');

  useEffect(() => {
    audioManager.setVolume(volume / 100);
  }, [volume]);

  useEffect(() => {
    audioManager.setMute(muted);
  }, [muted]);

  useEffect(() => {
    audioManager.setMusicEnabled(musicEnabled);
  }, [musicEnabled]);

  const handleBack = () => {
    audioManager.playUiClick();
    onBack();
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto p-6 animate-[fadeIn_0.3s_ease-out] text-white">
      <div className="flex items-center mb-10">
        <button 
          onClick={handleBack}
          className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors mr-4 backdrop-blur-sm"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-4xl font-bold tracking-wide drop-shadow-lg">Settings</h2>
      </div>

      <div className="space-y-6">
        
        {/* Audio Section */}
        <div className="bg-black/40 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold flex items-center gap-2 text-blue-200">
              {muted ? <VolumeX className="text-slate-400" /> : <Volume2 className="text-cyan-400" />}
              Audio
            </h3>
            <span className="text-slate-400 font-mono">{muted ? 'MUTED' : `${Math.round(volume)}%`}</span>
          </div>
          
          {/* Master Volume Slider */}
          <div className="mb-8">
            <input 
                type="range" 
                min="0" 
                max="100" 
                value={volume}
                disabled={muted}
                onChange={(e) => {
                    setVolume(parseInt(e.target.value));
                }}
                onMouseUp={() => !muted && audioManager.playUiClick()}
                onTouchEnd={() => !muted && audioManager.playUiClick()}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          {/* Toggles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {/* Mute All Toggle */}
             <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors border border-white/5">
               <div className="flex items-center gap-3">
                 <div className={`p-2 rounded-xl ${muted ? 'bg-slate-700' : 'bg-cyan-500/20 text-cyan-400'}`}>
                    {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                 </div>
                 <div className="font-medium text-slate-200">Master Sound</div>
               </div>
               <div className="relative">
                 <input 
                    type="checkbox" 
                    className="sr-only" 
                    checked={!muted} 
                    onChange={() => {
                        setMuted(!muted);
                        audioManager.playUiClick();
                    }} 
                 />
                 <div className={`block w-12 h-7 rounded-full transition-colors ${!muted ? 'bg-cyan-600' : 'bg-slate-700'}`}></div>
                 <div className={`dot absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform shadow-sm ${!muted ? 'translate-x-5' : 'translate-x-0'}`}></div>
               </div>
             </label>

             {/* Music Toggle */}
             <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors border border-white/5">
               <div className="flex items-center gap-3">
                 <div className={`p-2 rounded-xl ${musicEnabled ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-700'}`}>
                    {musicEnabled ? <Music size={20} /> : <Music2 size={20} />}
                 </div>
                 <div className="font-medium text-slate-200">Music</div>
               </div>
               <div className="relative">
                 <input 
                    type="checkbox" 
                    className="sr-only" 
                    checked={musicEnabled} 
                    onChange={() => {
                        setMusicEnabled(!musicEnabled);
                        audioManager.playUiClick();
                    }} 
                 />
                 <div className={`block w-12 h-7 rounded-full transition-colors ${musicEnabled ? 'bg-purple-600' : 'bg-slate-700'}`}></div>
                 <div className={`dot absolute left-1 top-1 bg-white w-5 h-5 rounded-full transition-transform shadow-sm ${musicEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
               </div>
             </label>
          </div>
        </div>

        {/* Graphics Section */}
        <div className="bg-black/40 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-green-200">
            <Monitor className="text-green-400" />
            Graphics
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => { setQuality('low'); audioManager.playUiClick(); }}
              className={`p-4 rounded-2xl border transition-all flex flex-col items-center text-center ${quality === 'low' ? 'border-cyan-500 bg-cyan-500/10' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}
            >
              <Smartphone className={`mb-2 ${quality === 'low' ? 'text-cyan-400' : 'text-slate-400'}`} />
              <div className="font-bold text-sm">Performance</div>
            </button>
            <button 
               onClick={() => { setQuality('high'); audioManager.playUiClick(); }}
               className={`p-4 rounded-2xl border transition-all flex flex-col items-center text-center ${quality === 'high' ? 'border-cyan-500 bg-cyan-500/10' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}
            >
              <Monitor className={`mb-2 ${quality === 'high' ? 'text-cyan-400' : 'text-slate-400'}`} />
              <div className="font-bold text-sm">High Quality</div>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
