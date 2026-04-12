'use client';

import { motion } from 'motion/react';
import { useProfile } from '../context/ProfileContext';
import { Gamepad2 } from 'lucide-react';

const profileGameTheme = {
  eeshan: {
    sectionBg: 'from-violet-950 via-purple-900/30 to-slate-950',
    badge: 'bg-violet-500/20 border-violet-500/30 text-violet-300',
    btnGradient: 'from-violet-600 to-purple-700',
    glow: 'shadow-violet-500/30',
    title: "Eeshan's Star Mission",
    desc: "Commander Eeshan, your fleet awaits! Blast through 9 stages of cosmic enemies and claim the galaxy!",
    icon: '🚀',
  },
  arya: {
    sectionBg: 'from-emerald-950 via-teal-900/30 to-slate-950',
    badge: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300',
    btnGradient: 'from-emerald-600 to-teal-700',
    glow: 'shadow-emerald-500/30',
    title: "Arya's Space Adventure",
    desc: "Nature Guardian Arya, protect the cosmos! Pilot your ship through alien worlds and save the universe!",
    icon: '🌸',
  },
  ayaan: {
    sectionBg: 'from-sky-950 via-blue-900/30 to-slate-950',
    badge: 'bg-sky-500/20 border-sky-500/30 text-sky-300',
    btnGradient: 'from-sky-600 to-blue-700',
    glow: 'shadow-sky-500/30',
    title: "Ayaan's Sky Conquest",
    desc: "Sky Explorer Ayaan, soar to the stars! Your falcon-sharp reflexes will defeat every enemy in your path!",
    icon: '🦅',
  },
  ayank: {
    sectionBg: 'from-slate-950 via-cyan-950/30 to-slate-950',
    badge: 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300',
    btnGradient: 'from-cyan-600 to-blue-700',
    glow: 'shadow-cyan-500/30',
    title: "Ayank's Multiverse Mission",
    desc: "Master Builder Ayank, craft your victory! Build the highest score across 9 epic stages of space warfare!",
    icon: '⛏️',
  },
};

export default function GameSection() {
  const { profile } = useProfile();

  const theme = profile ? profileGameTheme[profile.id] : {
    sectionBg: 'from-slate-950 to-indigo-950',
    badge: 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300',
    btnGradient: 'from-indigo-600 to-purple-700',
    glow: 'shadow-indigo-500/30',
    title: 'Star Blaster',
    desc: 'An epic space shooter! Blast through 9 stages of cosmic enemies.',
    icon: '🚀',
  };

  const gameUrl = profile
    ? `/games/space-adventure-game.html?player=${encodeURIComponent(profile.name)}`
    : '/games/space-adventure-game.html';

  return (
    <section
      id="game"
      className={`relative min-h-screen bg-gradient-to-b ${theme.sectionBg} py-20 px-4`}
    >
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-purple-900/10 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-10"
        >
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold mb-4 ${theme.badge}`}>
            <Gamepad2 className="w-4 h-4" />
            Space Arcade
          </div>

          <h2
            className="text-4xl md:text-6xl font-black text-white mb-4"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="mr-3">{theme.icon}</span>
            {theme.title}
          </h2>

          <p className="text-lg text-white/60 max-w-xl mx-auto leading-relaxed">
            {theme.desc}
          </p>
        </motion.div>

        {/* Game iframe container */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className={`relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl ${theme.glow}`}
          style={{ background: '#000' }}
        >
          {/* Decorative top bar */}
          <div className="flex items-center gap-2 px-5 py-3 bg-white/5 border-b border-white/10">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
            <div className="flex-1 text-center">
              <span className="text-white/30 text-xs font-mono tracking-widest">
                ★ STAR BLASTER — ARCADE MODE ★
              </span>
            </div>
          </div>

          <iframe
            src={gameUrl}
            title="Star Blaster Game"
            className="w-full"
            style={{ height: '640px', border: 'none', display: 'block' }}
            allow="autoplay"
          />
        </motion.div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-6 flex flex-wrap gap-3 justify-center text-sm text-white/40"
        >
          {['← → to move', 'SPACE to fire', 'Q 💥 Sonic Blast', 'W 🛡️ Shield', 'E ❄️ Freeze', 'R ⚡ Lightning'].map(tip => (
            <span key={tip} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 font-mono">
              {tip}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
