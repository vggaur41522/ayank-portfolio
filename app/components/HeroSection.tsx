'use client';

import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useProfile, ProfileId } from '../context/ProfileContext';
import { useEffect, useState } from 'react';
import { playClick } from '../lib/sounds';

const UnicornScene = dynamic(() => import('unicornstudio-react'), { ssr: false });

// ── Profile-specific config ───────────────────────────────────────────────────
const PROFILE_CONFIG: Record<ProfileId, {
  titleLine1: string;
  titleLine2: string;
  badge: string;
  gradientFrom: string;
  gradientTo: string;
  orbitColor: string;
  tagline: string;
  quote: string;
}> = {
  eeshan: {
    titleLine1: 'Hey Eeshan,',
    titleLine2: "You're in Ayank's Universe!",
    badge: '🚀 Space Commander',
    gradientFrom: '#7c3aed',
    gradientTo: '#3b82f6',
    orbitColor: 'rgba(124,58,237,0.5)',
    tagline: 'Space Commander, Star Gazer, and Cosmic Explorer.',
    quote: 'The stars are calling and I must go!',
  },
  arya: {
    titleLine1: 'Hey Arya,',
    titleLine2: "You're in Ayank's Universe!",
    badge: '🌸 Nature Guardian',
    gradientFrom: '#059669',
    gradientTo: '#0d9488',
    orbitColor: 'rgba(5,150,105,0.5)',
    tagline: 'Nature Guardian, Tree Climber, and Earth Protector.',
    quote: "Nature is the world's greatest adventure playground!",
  },
  ayaan: {
    titleLine1: 'Hey Ayaan,',
    titleLine2: "You're in Ayank's Universe!",
    badge: '🦅 Sky Explorer',
    gradientFrom: '#0284c7',
    gradientTo: '#0891b2',
    orbitColor: 'rgba(2,132,199,0.5)',
    tagline: 'Sky Explorer, Eagle Spotter, and High Flyer.',
    quote: 'The sky is not the limit — it is just the beginning!',
  },
  ayank: {
    titleLine1: "Hi, I'm",
    titleLine2: 'Ayank Gaur!',
    badge: '⛏️ Master Builder',
    gradientFrom: '#0891b2',
    gradientTo: '#ea580c',
    orbitColor: 'rgba(8,145,178,0.5)',
    tagline: 'Space Traveler, Nature Protector, and Master Minecraft Builder.',
    quote: 'I love discovering how the world works and finding the biggest trees in the forest.',
  },
};

// ── Letter-by-letter text reveal ─────────────────────────────────────────────
function RevealText({ text, style, delay = 0 }: { text: string; style?: React.CSSProperties; delay?: number }) {
  return (
    <span style={style} aria-label={text}>
      {text.split('').map((char, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.4, delay: delay + i * 0.04, ease: 'easeOut' }}
          style={{ display: 'inline-block', whiteSpace: char === ' ' ? 'pre' : 'normal' }}
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function HeroSection() {
  const { profile } = useProfile();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const cfg = profile ? PROFILE_CONFIG[profile.id] : null;

  const gradientStyle = cfg
    ? { background: `linear-gradient(135deg, ${cfg.gradientFrom}, ${cfg.gradientTo})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }
    : { background: 'linear-gradient(135deg, #f97316, #eab308)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' };

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-20 pt-28">

      {/* ── Full-page UnicornScene background ── */}
      {mounted && (
        <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden">
          <UnicornScene
            projectId="QCsgfCZBYpPSyy2sjkCI"
            width="100vw"
            height="100vh"
            scale={1}
            dpi={1.5}
            sdkUrl="https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@2.1.4/dist/unicornStudio.umd.js"
          />
        </div>
      )}

      {/* Subtle dark overlay */}
      <div className="absolute inset-0 bg-black/30 pointer-events-none" />

      {/* ── Main content ── */}
      <div className="relative z-10 max-w-4xl mx-auto text-center">

        {/* Profile welcome badge — hidden for Ayank since the title already identifies him */}
        {profile && cfg && profile.id !== 'ayank' && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', bounce: 0.5, duration: 0.8, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white font-semibold text-sm mb-6 shadow-xl"
          >
            <span className="text-lg">{profile.emoji}</span>
            <span className="font-bold" style={gradientStyle}>{cfg.badge}</span>
            <span className="text-white/50">·</span>
            <span className="text-white/70">Hey {profile.name}!</span>
          </motion.div>
        )}

        {/* Main title — dynamic per user */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="relative inline-block mb-4"
        >
          {/* Glow behind text */}
          <motion.div
            className="absolute -inset-8 rounded-full blur-3xl opacity-25 pointer-events-none"
            animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.35, 0.2] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: cfg ? `linear-gradient(135deg, ${cfg.gradientFrom}, ${cfg.gradientTo})` : 'linear-gradient(135deg, #6366f1, #f97316)' }}
          />
          <h1
            className="relative text-5xl md:text-8xl font-black tracking-tighter leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="block">
              <RevealText text={cfg?.titleLine1 ?? "Hi, I'm"} delay={0.3} style={{ color: '#fff' }} />
            </span>
            <span className="block">
              <RevealText text={cfg?.titleLine2 ?? 'Ayank Gaur!'} delay={0.65} style={{ color: '#b3d65bf8' }} />
            </span>
          </h1>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.4 }}
          className="text-xl md:text-2xl font-medium text-indigo-100 mb-8 max-w-2xl mx-auto leading-relaxed"
        >
          {cfg?.tagline ?? 'Space Traveler, Nature Protector, and Master Minecraft Builder.'}
        </motion.p>

        {/* Quote card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.8 }}
          whileHover={{ scale: 1.02, y: -4 }}
          className="relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 mb-10 max-w-lg mx-auto shadow-2xl"
        >
          {/* Pulsing border */}
          <motion.div
            className="absolute -inset-[2px] rounded-2xl pointer-events-none"
            animate={{ opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            style={{ border: `2px solid ${cfg?.orbitColor ?? 'rgba(99,102,241,0.5)'}` }}
          />
          <p className="text-lg text-white/90 italic leading-relaxed">
            &quot;{cfg?.quote ?? 'I love discovering how the world works and finding the biggest trees in the forest.'}&quot;
          </p>
          <div className="mt-3 text-sm font-bold text-white/40 tracking-widest uppercase">— Ayank Gaur</div>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 2.1 }}
          className="flex flex-wrap gap-4 justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playClick(); document.getElementById('game')?.scrollIntoView({ behavior: 'smooth' }); }}
            className="group inline-flex items-center gap-3 px-8 py-4 text-white font-bold text-lg rounded-full shadow-xl"
            style={{ background: cfg ? `linear-gradient(135deg, ${cfg.gradientFrom}, ${cfg.gradientTo})` : 'linear-gradient(135deg, #f97316, #ec4899)' }}
          >
            <span>{profile?.emoji ?? '🚀'}</span>
            <span>Start the Adventure</span>
            <motion.div animate={{ y: [0, 5, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
              <ArrowDown className="w-5 h-5" />
            </motion.div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.07, backgroundColor: 'rgba(255,255,255,0.15)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { playClick(); document.getElementById('chat')?.scrollIntoView({ behavior: 'smooth' }); }}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white font-bold text-lg transition-all"
          >
            💬 Chat with Friends
          </motion.button>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
      >
        <span className="text-white/30 text-xs tracking-widest uppercase">Scroll to explore</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-5 h-8 rounded-full border-2 border-white/20 flex items-start justify-center pt-1"
        >
          <div className="w-1 h-2 rounded-full bg-white/40" />
        </motion.div>
      </motion.div>
    </section>
  );
}
