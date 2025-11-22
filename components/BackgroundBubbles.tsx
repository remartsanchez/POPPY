import React, { useEffect, useState } from 'react';
import { BubbleData } from '../types';

const BackgroundBubbles: React.FC = () => {
  const [bubbles, setBubbles] = useState<BubbleData[]>([]);

  useEffect(() => {
    const newBubbles: BubbleData[] = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      type: Math.random() > 0.7 ? 'point' : Math.random() > 0.5 ? 'freeze' : 'normal',
      x: Math.random() * 100,
      size: Math.random() * 60 + 20,
      duration: Math.random() * 15 + 15,
      delay: Math.random() * 10,
    }));
    setBubbles(newBubbles);
  }, []);

  const getColorStyles = (type: string) => {
    switch (type) {
      case 'point': 
        // Gold/Orange glow
        return 'bg-gradient-to-tr from-yellow-400 to-orange-500 shadow-[0_0_30px_rgba(250,204,21,0.3)]';
      case 'freeze': 
        // Cyan glow
        return 'bg-gradient-to-tr from-cyan-300 to-blue-500 shadow-[0_0_30px_rgba(34,211,238,0.3)]';
      default: 
        // Purple/Pink glow
        return 'bg-gradient-to-tr from-purple-400 to-pink-600 shadow-[0_0_30px_rgba(192,38,211,0.3)]';
    }
  };

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {bubbles.map((b) => (
        <div
          key={b.id}
          className={`absolute rounded-full backdrop-blur-sm bubble-anim mix-blend-screen ${getColorStyles(b.type)}`}
          style={{
            left: `${b.x}%`,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDuration: `${b.duration}s`,
            animationDelay: `-${b.delay}s`,
            bottom: '-120px',
            opacity: 0.3,
          }}
        />
      ))}
    </div>
  );
};

export default BackgroundBubbles;