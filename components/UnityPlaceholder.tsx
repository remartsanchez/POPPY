
import React, { useState, useEffect, useRef } from 'react';
import { X, Pause, Play, RotateCcw, Snowflake, Flame } from 'lucide-react';
import { ActiveBubble } from '../types';
import { audioManager } from '../utils/SoundSystem';

interface UnityPlaceholderProps {
  onExit: () => void;
  onGameEnd: (score: number) => void;
}

// --- C# LOGIC CONSTANTS & HELPERS ---
const MAX_MISSED = 5;

const getRandomColor = (type: 'normal' | 'point' | 'decoy' | 'freeze' | 'bomb') => {
  if (type === 'normal') {
    // Neon Blue-ish
    const r = 50 + Math.random() * 50;
    const g = 100 + Math.random() * 100;
    return `rgba(${r}, ${g}, 255, 0.9)`;
  } else if (type === 'decoy') {
    // Neon Red
    return `rgba(255, 40, 80, 0.9)`;
  } else if (type === 'point') {
    // Neon Gold
    return `rgba(255, 215, 0, 0.95)`;
  } else if (type === 'freeze') {
    // Neon Cyan
    return `rgba(0, 255, 255, 0.95)`;
  } else if (type === 'bomb') {
    // Dark Grey/Black with Red glow
    return `rgba(20, 20, 20, 1)`;
  }
  return 'white';
};

const UnityPlaceholder: React.FC<UnityPlaceholderProps> = ({ onExit, onGameEnd }) => {
  // --- GAME STATE ---
  const [score, setScore] = useState(0);
  const [missedBubbles, setMissedBubbles] = useState(0);
  const [level, setLevel] = useState(1);
  const [bubbles, setBubbles] = useState<ActiveBubble[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);
  
  // Freeze State
  const [isFrozen, setIsFrozen] = useState(false);
  const freezeEndTimeRef = useRef<number>(0);

  // Difficulty Params
  const [spawnRate, setSpawnRate] = useState(1.5);
  const [decoyChance, setDecoyChance] = useState(0.3);
  const [pointChance, setPointChance] = useState(0.1);
  
  // New Bubble Chances
  const freezeChance = 0.03; // 3% chance
  const bombChance = 0.05;   // 5% chance

  // Game Loop Refs
  const requestRef = useRef<number>(0);
  const lastRealTimeRef = useRef<number>(0);
  
  // Game Time System
  const gameTimeRef = useRef<number>(0);
  const nextSpawnGameTimeRef = useRef<number>(0);
  const prevMilestoneRef = useRef<number>(0);

  // --- INITIALIZATION ---
  useEffect(() => {
    audioManager.resume(); 
    lastRealTimeRef.current = performance.now();
    nextSpawnGameTimeRef.current = 1.5; 
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // --- LEVEL UP LOGIC ---
  useEffect(() => {
    const milestone = Math.floor(score / 100);
    if (milestone > prevMilestoneRef.current) {
      const newLevel = milestone + 1;
      setLevel(newLevel);
      prevMilestoneRef.current = milestone;
      audioManager.playLevelUp();
      
      setSpawnRate(prev => Math.max(0.4, prev - 0.08));
      setDecoyChance(prev => Math.min(0.6, prev + 0.03));
      setPointChance(prev => Math.min(0.2, prev + 0.005));
    }
  }, [score]);

  // --- GAME LOOP ---
  const gameLoop = (realTime: number) => {
    if (paused || gameOver) {
        lastRealTimeRef.current = realTime;
        requestRef.current = requestAnimationFrame(gameLoop);
        return;
    }

    const dt = (realTime - lastRealTimeRef.current) / 1000;
    lastRealTimeRef.current = realTime;

    // --- TIME SCALE LOGIC ---
    let timeScale = 1.0;
    
    if (realTime < freezeEndTimeRef.current) {
        timeScale = 0;
        setIsFrozen(true);
    } else {
        setIsFrozen(false);
    }

    gameTimeRef.current += dt * timeScale;
    const currentGameTime = gameTimeRef.current;

    if (currentGameTime >= nextSpawnGameTimeRef.current) {
      spawnBubble(currentGameTime);
      nextSpawnGameTimeRef.current = currentGameTime + spawnRate;
    }

    setBubbles(prevBubbles => {
      const remainingBubbles: ActiveBubble[] = [];
      let bubblesMissedThisFrame = 0;
      
      prevBubbles.forEach(b => {
        const age = currentGameTime - b.createdAt;
        if (age < b.lifeTime) {
          remainingBubbles.push(b);
        } else {
          if (b.type !== 'decoy' && b.type !== 'bomb') {
             bubblesMissedThisFrame++;
          }
        }
      });
      
      if (bubblesMissedThisFrame > 0) {
          setMissedBubbles(prev => {
              const newVal = prev + bubblesMissedThisFrame;
              if (newVal >= MAX_MISSED && !gameOver) {
                  setGameOver(true);
                  audioManager.playGameOver();
              }
              return newVal;
          });
      }

      return remainingBubbles;
    });

    requestRef.current = requestAnimationFrame(gameLoop);
  };

  const spawnBubble = (gameTime: number) => {
    const roll = Math.random();
    let type: 'normal' | 'point' | 'decoy' | 'freeze' | 'bomb' = 'normal';

    if (Math.random() < bombChance) type = 'bomb';
    else if (Math.random() < freezeChance) type = 'freeze';
    else if (roll < pointChance) type = 'point';
    else if (roll < pointChance + decoyChance) type = 'decoy';

    const levelAdjust = Math.max(0, (level - 1) * 0.15);
    let minLife = 3, maxLife = 5;

    if (type === 'point') { minLife = 2; maxLife = 4; }
    if (type === 'freeze') { minLife = 2.5; maxLife = 4.5; }
    if (type === 'bomb') { minLife = 4; maxLife = 6; }
    
    const min = Math.max(1, minLife - levelAdjust);
    const max = Math.max(min + 0.5, maxLife - levelAdjust);
    const lifeTime = min + Math.random() * (max - min);

    let scale = 1;
    if (type === 'point') scale = 0.8 + Math.random() * 0.7;
    if (type === 'bomb') scale = 1.2;

    const newBubble: ActiveBubble = {
      id: Math.random(),
      type,
      x: 10 + Math.random() * 80, 
      y: 10 + Math.random() * 70,
      scale,
      createdAt: gameTime,
      lifeTime,
      color: getRandomColor(type)
    };

    setBubbles(prev => [...prev, newBubble]);
  };

  const handlePop = (e: React.MouseEvent, bubble: ActiveBubble) => {
    e.stopPropagation();
    if (paused || gameOver) return;

    let points = 0;

    switch (bubble.type) {
        case 'normal':
            points = 2;
            audioManager.playPop('normal');
            break;
        case 'point':
            points = 10;
            audioManager.playPop('point');
            break;
        case 'decoy':
            points = -5;
            audioManager.playPop('decoy');
            break;
        case 'freeze':
            freezeEndTimeRef.current = performance.now() + 3000;
            setIsFrozen(true);
            audioManager.playFreeze();
            break;
        case 'bomb':
            setMissedBubbles(prev => {
                const newVal = prev + 1;
                if (newVal >= MAX_MISSED && !gameOver) {
                    setGameOver(true);
                    audioManager.playGameOver();
                }
                return newVal;
            });
            audioManager.playBomb();
            break;
    }

    setScore(prev => prev + points);
    setBubbles(prev => prev.filter(b => b.id !== bubble.id));
  };

  const restartGame = () => {
    audioManager.playUiClick();
    setScore(0);
    setMissedBubbles(0);
    setLevel(1);
    setBubbles([]);
    setGameOver(false);
    setPaused(false);
    setIsFrozen(false);
    setSpawnRate(1.5);
    setDecoyChance(0.3);
    setPointChance(0.1);
    gameTimeRef.current = 0;
    nextSpawnGameTimeRef.current = 1.5;
    prevMilestoneRef.current = 0;
    freezeEndTimeRef.current = 0;
  };

  const handleExit = () => {
      audioManager.playUiClick();
      onExit();
  };

  return (
    <div className={`fixed inset-0 z-50 bg-[#050505] flex flex-col ${isFrozen ? 'ring-4 ring-inset ring-cyan-400/50' : ''}`}>
      
      {/* Header UI */}
      <div className="bg-neutral-900/90 backdrop-blur-md border-b border-white/10 p-4 flex justify-between items-center shadow-xl z-10 relative">
        <div className="flex gap-4 md:gap-8">
          <div className="text-white font-mono font-bold text-lg md:text-xl">SCORE <span className="text-blue-400 ml-2">{score}</span></div>
          <div className="text-white font-mono font-bold text-lg md:text-xl">MISSED <span className={`${missedBubbles >= MAX_MISSED - 1 ? 'text-red-500 animate-pulse' : 'text-red-300'} ml-2`}>{missedBubbles}/{MAX_MISSED}</span></div>
          <div className="text-white font-mono font-bold text-lg md:text-xl">LEVEL <span className="text-yellow-400 ml-2">{level}</span></div>
        </div>
        
        {isFrozen && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 flex items-center bg-cyan-900/80 text-cyan-200 px-4 py-2 rounded-full font-bold animate-pulse border border-cyan-500/50">
                <Snowflake className="mr-2" size={16} /> FROZEN
            </div>
        )}

        <div className="flex gap-3">
          <button onClick={() => { setPaused(!paused); audioManager.playUiClick(); }} className="p-2 rounded-full hover:bg-white/10 text-white transition-colors">
            {paused ? <Play size={24} /> : <Pause size={24} />}
          </button>
          <button onClick={handleExit} className="p-2 rounded-full hover:bg-red-500/20 text-red-400 transition-colors">
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Game Area */}
      <div className="relative flex-1 overflow-hidden cursor-crosshair">
        {/* Game Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f0f1a] to-[#050505]"></div>

        {bubbles.map(bubble => (
          <div
            key={bubble.id}
            onMouseDown={(e) => handlePop(e, bubble)}
            className={`
                absolute rounded-full shadow-xl cursor-pointer transform transition-transform active:scale-90 flex items-center justify-center backdrop-blur-sm
                ${bubble.type === 'bomb' ? 'border-4 border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.6)]' : 'border border-white/30'}
                ${bubble.type === 'freeze' ? 'shadow-[0_0_20px_rgba(34,211,238,0.6)]' : ''}
                ${bubble.type === 'point' ? 'shadow-[0_0_20px_rgba(250,204,21,0.5)]' : ''}
                ${bubble.type === 'normal' ? 'shadow-[0_0_15px_rgba(59,130,246,0.4)]' : ''}
                ${bubble.type === 'decoy' ? 'shadow-[0_0_15px_rgba(244,63,94,0.4)]' : ''}
            `}
            style={{
              left: `${bubble.x}%`,
              top: `${bubble.y}%`,
              width: '80px',
              height: '80px',
              backgroundColor: bubble.color,
              transform: `scale(${bubble.scale})`,
              animation: `float ${bubble.lifeTime}s linear infinite`,
              animationPlayState: (paused || isFrozen) ? 'paused' : 'running'
            }}
          >
            {bubble.type === 'freeze' && <Snowflake className="text-white w-10 h-10 drop-shadow-md" />}
            {bubble.type === 'bomb' && <Flame className="text-red-500 w-10 h-10 drop-shadow-md" />}
            
            {(bubble.type !== 'freeze' && bubble.type !== 'bomb') && (
                <div className="absolute top-3 left-3 w-5 h-3 bg-white/40 rounded-full -rotate-45 filter blur-[1px]" />
            )}
          </div>
        ))}

        {/* Pause Overlay */}
        {paused && !gameOver && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20">
            <h2 className="text-5xl font-black text-white tracking-[0.5em] drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">PAUSED</h2>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center animate-[fadeIn_0.3s_ease-out] z-30">
            <h2 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-red-400 to-red-700 mb-6 drop-shadow-[0_0_30px_rgba(239,68,68,0.6)]">GAME OVER</h2>
            <div className="bg-neutral-900 border border-white/10 p-8 rounded-3xl text-center min-w-[320px] shadow-2xl">
              <p className="text-slate-400 mb-2 font-bold uppercase tracking-widest text-xs">Final Score</p>
              <p className="text-6xl font-mono font-bold text-white mb-8">{score}</p>
              <div className="space-y-3">
                <button 
                  onClick={restartGame}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-cyan-500/20"
                >
                  <RotateCcw size={20} /> Try Again
                </button>
                <button 
                  onClick={() => {
                      audioManager.playUiClick();
                      onGameEnd(score);
                  }}
                  className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/5"
                >
                  Main Menu
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnityPlaceholder;
