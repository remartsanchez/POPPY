import React from 'react';
import { ArrowLeft, CheckCircle, AlertTriangle, Snowflake, Flame } from 'lucide-react';

interface GameGuideProps {
  onBack: () => void;
}

const GameGuide: React.FC<GameGuideProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto p-6 animate-[fadeIn_0.3s_ease-out]">
      <div className="flex items-center mb-8">
        <button 
          onClick={onBack}
          className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white mr-4 backdrop-blur-sm"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-4xl font-bold text-white tracking-wide drop-shadow-lg">How to Play</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 overflow-y-auto pb-20 custom-scrollbar">
        
        {/* Normal Bubble */}
        <div className="bg-black/40 backdrop-blur-xl border border-blue-500/20 p-6 rounded-3xl flex flex-col items-center text-center hover:border-blue-500/50 transition-all duration-300 shadow-lg">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-700 shadow-[0_0_25px_rgba(59,130,246,0.4)] mb-4 animate-pulse" />
          <h3 className="text-xl font-bold text-blue-200 mb-2">Normal Bubble</h3>
          <p className="text-slate-300 mb-4 text-sm">The bread and butter of your score.</p>
          <div className="mt-auto w-full space-y-2">
            <div className="flex items-center justify-center space-x-2 text-green-300 bg-green-500/10 py-2 rounded-lg border border-green-500/20">
              <CheckCircle size={16} />
              <span className="font-bold">+2 Points</span>
            </div>
          </div>
        </div>

        {/* Point Bubble */}
        <div className="bg-black/40 backdrop-blur-xl border border-yellow-500/20 p-6 rounded-3xl flex flex-col items-center text-center hover:border-yellow-500/50 transition-all duration-300 shadow-lg">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-300 to-orange-500 shadow-[0_0_25px_rgba(234,179,8,0.5)] mb-4 animate-bounce" />
          <h3 className="text-xl font-bold text-yellow-200 mb-2">Gold Bubble</h3>
          <p className="text-slate-300 mb-4 text-sm">Rare and valuable. Catch them quick!</p>
          <div className="mt-auto w-full space-y-2">
            <div className="flex items-center justify-center space-x-2 text-yellow-300 bg-yellow-500/10 py-2 rounded-lg border border-yellow-500/20">
              <CheckCircle size={16} />
              <span className="font-bold">+10 Points</span>
            </div>
          </div>
        </div>

        {/* Decoy Bubble */}
        <div className="bg-black/40 backdrop-blur-xl border border-red-500/20 p-6 rounded-3xl flex flex-col items-center text-center hover:border-red-500/50 transition-all duration-300 shadow-lg">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-400 to-red-700 shadow-[0_0_25px_rgba(239,68,68,0.4)] mb-4" />
          <h3 className="text-xl font-bold text-red-200 mb-2">Decoy Bubble</h3>
          <p className="text-slate-300 mb-4 text-sm">A trap! Avoid clicking these.</p>
          <div className="mt-auto w-full space-y-2">
            <div className="flex items-center justify-center space-x-2 text-red-300 bg-red-500/10 py-2 rounded-lg border border-red-500/20">
              <AlertTriangle size={16} />
              <span className="font-bold">-5 Points</span>
            </div>
          </div>
        </div>

        {/* Freeze Bubble */}
        <div className="bg-black/40 backdrop-blur-xl border border-cyan-400/20 p-6 rounded-3xl flex flex-col items-center text-center hover:border-cyan-400/50 transition-all duration-300 shadow-lg">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-300 to-blue-500 shadow-[0_0_25px_rgba(34,211,238,0.5)] mb-4 flex items-center justify-center">
            <Snowflake className="text-white w-10 h-10 drop-shadow-md" />
          </div>
          <h3 className="text-xl font-bold text-cyan-200 mb-2">Freeze Bubble</h3>
          <p className="text-slate-300 mb-4 text-sm">Freezes time for 3 seconds.</p>
          <div className="mt-auto w-full space-y-2">
            <div className="flex items-center justify-center space-x-2 text-cyan-300 bg-cyan-500/10 py-2 rounded-lg border border-cyan-500/20">
              <Snowflake size={16} />
              <span className="font-bold">Freeze Time</span>
            </div>
          </div>
        </div>

        {/* Bomb Bubble */}
        <div className="bg-black/40 backdrop-blur-xl border border-gray-500/20 p-6 rounded-3xl flex flex-col items-center text-center hover:border-gray-500/50 transition-all duration-300 shadow-lg">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-800 to-black border-2 border-red-500 shadow-[0_0_25px_rgba(239,68,68,0.3)] mb-4 flex items-center justify-center">
            <Flame className="text-red-500 w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-gray-200 mb-2">Bomb Bubble</h3>
          <p className="text-slate-300 mb-4 text-sm">Dangerous! Deducts a life.</p>
          <div className="mt-auto w-full space-y-2">
            <div className="flex items-center justify-center space-x-2 text-red-500 bg-red-500/10 py-2 rounded-lg border border-red-500/20">
              <AlertTriangle size={16} />
              <span className="font-bold">+1 Miss</span>
            </div>
          </div>
        </div>

      </div>
      
      <div className="mt-8 bg-black/40 backdrop-blur-xl p-6 rounded-2xl border border-white/10 text-center shadow-xl">
        <h4 className="text-xl text-white font-bold mb-2">Survival Rules</h4>
        <p className="text-slate-300">
          You can only miss <span className="text-red-400 font-bold">5</span> bubbles before Game Over. <br/>
          Bomb bubbles add a miss instantly! <br/>
          Level up every <span className="text-yellow-400 font-bold">100 points</span> to increase speed!
        </p>
      </div>
    </div>
  );
};

export default GameGuide;