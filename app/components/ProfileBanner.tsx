'use client';

import { motion } from 'motion/react';
import { useProfile } from '../context/ProfileContext';
import { LogOut } from 'lucide-react';

const profileAccents = {
  eeshan: 'from-violet-600/80 to-purple-800/80 border-violet-500/30',
  arya:   'from-emerald-600/80 to-teal-800/80 border-emerald-500/30',
  ayaan:  'from-sky-600/80 to-blue-800/80 border-sky-500/30',
  ayank:  'from-cyan-600/80 to-slate-800/80 border-cyan-500/30',
};

export default function ProfileBanner() {
  const { profile, setProfile } = useProfile();

  if (!profile) return null;

  const accent = profileAccents[profile.id];

  return (
    <motion.div
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', bounce: 0.3, duration: 0.8, delay: 0.3 }}
      className={`fixed top-0 left-0 right-0 z-40 bg-gradient-to-r ${accent} backdrop-blur-xl border-b`}
    >
      <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{profile.emoji}</span>
          <div>
            <span className="text-white font-bold text-sm">{profile.name}&apos;s Universe</span>
            <span className="text-white/50 text-xs ml-2">— Multiverse Explorer</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setProfile(null)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white/70 hover:text-white text-xs font-medium transition-colors"
        >
          <LogOut className="w-3 h-3" />
          Switch Explorer
        </motion.button>
      </div>
    </motion.div>
  );
}
