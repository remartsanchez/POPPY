export enum ScreenState {
  HOME = 'HOME',
  PLAY = 'PLAY',
  GUIDE = 'GUIDE',
  SETTINGS = 'SETTINGS',
  CREDITS = 'CREDITS'
}

export interface BubbleData {
  id: number;
  type: 'normal' | 'point' | 'decoy' | 'freeze' | 'bomb';
  x: number;
  size: number;
  duration: number;
  delay: number;
}

export interface GameStats {
  highScore: number;
  lastPlayed: string;
  gamesPlayed: number;
}

export interface ActiveBubble {
  id: number;
  type: 'normal' | 'point' | 'decoy' | 'freeze' | 'bomb';
  x: number;
  y: number;
  scale: number;
  createdAt: number; // Game time when created
  lifeTime: number; // Duration in game time
  color: string;
}