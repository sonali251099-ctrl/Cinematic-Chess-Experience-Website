import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Zap, Crown, Star, Target, Shield } from 'lucide-react';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  xp: number;
}

const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_move', title: 'Opening Gambit', description: 'Make your first move', icon: <Target size={20} />, xp: 50 },
  { id: 'first_capture', title: 'First Blood', description: 'Capture your first piece', icon: <Zap size={20} />, xp: 100 },
  { id: 'first_check', title: 'Check!', description: 'Put the opponent in check', icon: <Shield size={20} />, xp: 150 },
  { id: 'castle', title: 'Fortified King', description: 'Successfully castle', icon: <Crown size={20} />, xp: 200 },
  { id: 'first_win', title: 'First Victory', description: 'Win your first game', icon: <Trophy size={20} />, xp: 500 },
  { id: 'tactical_genius', title: 'Tactical Genius', description: 'Win by checkmate in under 20 moves', icon: <Star size={20} />, xp: 750 },
  { id: 'magnus_approved', title: 'Magnus Approved', description: 'Reach 10 XP', icon: <Crown size={20} />, xp: 300 },
  { id: 'endgame_survivor', title: 'Endgame Survivor', description: 'Make 40+ moves in a game', icon: <Shield size={20} />, xp: 250 },
];

interface AchievementContextType {
  xp: number;
  unlockedAchievements: string[];
  unlockAchievement: (id: string) => void;
  addXP: (amount: number) => void;
  level: number;
}

const AchievementContext = createContext<AchievementContextType | null>(null);

export function useAchievements() {
  const ctx = useContext(AchievementContext);
  if (!ctx) throw new Error('useAchievements must be used within AchievementProvider');
  return ctx;
}

interface Toast {
  id: string;
  achievement: Achievement;
}

export function AchievementProvider({ children }: { children: React.ReactNode }) {
  const [xp, setXp] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef = useRef(0);

  const level = Math.floor(xp / 500) + 1;

  const addXP = useCallback((amount: number) => {
    setXp(prev => prev + amount);
  }, []);

  const unlockAchievement = useCallback((id: string) => {
    setUnlockedAchievements(prev => {
      if (prev.includes(id)) return prev;
      const achievement = ACHIEVEMENTS.find(a => a.id === id);
      if (!achievement) return prev;

      const toastId = `toast-${toastIdRef.current++}`;
      setToasts(t => [...t, { id: toastId, achievement }]);
      setXp(x => x + achievement.xp);
      setTimeout(() => {
        setToasts(t => t.filter(toast => toast.id !== toastId));
      }, 4000);

      return [...prev, id];
    });
  }, []);

  return (
    <AchievementContext.Provider value={{ xp, unlockedAchievements, unlockAchievement, addXP, level }}>
      {children}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 80, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              style={{
                background: 'linear-gradient(135deg, #0d0d0d 0%, #1a1206 100%)',
                border: '1px solid #C8A96B',
                borderRadius: '8px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                boxShadow: '0 0 30px rgba(200,169,107,0.2), 0 8px 32px rgba(0,0,0,0.5)',
                minWidth: '280px',
                pointerEvents: 'none',
              }}
            >
              <div style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #C8A96B, #E9C98A)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#050505',
                flexShrink: 0,
              }}>
                {toast.achievement.icon}
              </div>
              <div>
                <div style={{ color: '#C8A96B', fontFamily: 'Cinzel, serif', fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase' }}>
                  Achievement Unlocked
                </div>
                <div style={{ color: '#F5F1E8', fontFamily: 'Playfair Display, serif', fontSize: '15px', fontWeight: 600, marginTop: 2 }}>
                  {toast.achievement.title}
                </div>
                <div style={{ color: '#7A7060', fontFamily: 'Source Sans 3, sans-serif', fontSize: '12px', marginTop: 1 }}>
                  {toast.achievement.description} · +{toast.achievement.xp} XP
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AchievementContext.Provider>
  );
}

export { ACHIEVEMENTS };
