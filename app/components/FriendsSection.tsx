'use client';

import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'motion/react';
import { Users, Zap, Star, Sparkles, Smile } from 'lucide-react';
import { useState, useRef, useCallback, useEffect } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
type EffectParticle = { id: number; x: number; y: number; angle: number; emoji: string; color: string; scale: number; rotationDir: number };
type ScreenTile = { id: number; x: number; y: number; rotate: number; label: string };
type ActiveEffect = 'eeshan' | 'ayaan' | 'ivan' | 'arya' | null;

// ─── Particle generator helpers ───────────────────────────────────────────────
const makeConfetti = (): EffectParticle[] =>
  Array.from({ length: 28 }, (_, i) => ({
    id: i,
    x: Math.random() * 200 - 100,
    y: -(Math.random() * 260 + 80),
    angle: Math.random() * 360,
    emoji: ['🎉', '🎊', '🥳', '✨', '🌟', '🎈', '🎀', '🎆'][i % 8],
    color: ['#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#10b981', '#f472b6'][i % 6],
    scale: Math.random() * 0.8 + 0.6,
    rotationDir: Math.random() > 0.5 ? 1 : -1,
  }));

const makeDiamondsHearts = (): EffectParticle[] =>
  Array.from({ length: 22 }, (_, i) => ({
    id: i,
    x: Math.random() * 180 - 90,
    y: -(Math.random() * 220 + 60),
    angle: Math.random() * 30 - 15,
    emoji: ['💎', '❤️', '💕', '💖', '💗', '💝', '💜', '🩷'][i % 8],
    color: ['#f472b6', '#e879f9', '#a78bfa', '#38bdf8'][i % 4],
    scale: Math.random() * 0.7 + 0.5,
    rotationDir: Math.random() > 0.5 ? 1 : -1,
  }));

const makeScreenTiles = (): ScreenTile[] => [
  { id: 0, x: -55, y: -70, rotate: -8, label: '💻 Minecraft' },
  { id: 1, x: 60, y: -60, rotate: 6, label: '🚀 Space' },
  { id: 2, x: -65, y: 20, rotate: 5, label: '🎮 Gaming' },
  { id: 3, x: 55, y: 30, rotate: -5, label: '🌍 Travel' },
  { id: 4, x: 0, y: -85, rotate: 0, label: '👾 Code' },
];

// ─── 3-D tilt card wrapper ────────────────────────────────────────────────────
function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [14, -14]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-14, 14]), { stiffness: 300, damping: 30 });

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  }, [rawX, rawY]);

  const onLeave = useCallback(() => { rawX.set(0); rawY.set(0); }, [rawX, rawY]);

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d', perspective: 800 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Friend config ─────────────────────────────────────────────────────────────
const friendsConfig = [
  {
    name: 'Eeshan',
    effect: 'eeshan' as const,
    icon: Zap,
    color: 'text-yellow-400',
    bg: 'from-yellow-500/20 to-amber-600/10',
    border: 'border-yellow-400/60',
    glow: 'rgba(234,179,8,0.4)',
    shine: 'from-yellow-400 to-amber-300',
    label: '⚡ Energy',
    tagline: 'Explosive energy!',
  },
  {
    name: 'Ayaan',
    effect: 'ayaan' as const,
    icon: Star,
    color: 'text-cyan-400',
    bg: 'from-cyan-500/20 to-sky-600/10',
    border: 'border-cyan-400/60',
    glow: 'rgba(6,182,212,0.4)',
    shine: 'from-cyan-400 to-sky-300',
    label: '🌐 Explorer',
    tagline: 'Screen-sharing mode!',
  },
  {
    name: 'Arya',
    effect: 'arya' as const,
    icon: Sparkles,
    color: 'text-pink-400',
    bg: 'from-pink-500/20 to-fuchsia-600/10',
    border: 'border-pink-400/60',
    glow: 'rgba(244,114,182,0.4)',
    shine: 'from-pink-400 to-fuchsia-300',
    label: '💎 Sparkles',
    tagline: 'Diamonds & hearts!',
  },
  {
    name: 'Ivan',
    effect: 'ivan' as const,
    icon: Smile,
    color: 'text-emerald-400',
    bg: 'from-emerald-500/20 to-teal-600/10',
    border: 'border-emerald-400/60',
    glow: 'rgba(52,211,153,0.4)',
    shine: 'from-emerald-400 to-teal-300',
    label: '💥 Chaos',
    tagline: 'SCREEN SHATTERED!',
  },
];

// ─── Individual effect overlays ────────────────────────────────────────────────
function EeshanEffect() {
  const [particles] = useState(makeConfetti);
  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible z-30" style={{ transformStyle: 'preserve-3d' }}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute text-2xl select-none"
          style={{ left: '50%', top: '50%', translateZ: 40 }}
          initial={{ x: 0, y: 0, opacity: 1, scale: p.scale, rotate: 0 }}
          animate={{
            x: p.x * 2.5,
            y: p.y,
            opacity: [1, 1, 0],
            scale: [p.scale, p.scale * 1.3, 0],
            rotate: p.rotationDir * (p.scale * 540 + 180),
          }}
          transition={{ duration: 1.6, delay: p.id * 0.04, ease: [0.23, 1, 0.32, 1] }}
        >
          {p.emoji}
        </motion.div>
      ))}
      {/* Flash */}
      <motion.div
        className="absolute inset-0 rounded-3xl bg-yellow-300"
        initial={{ opacity: 0.7 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      />
      {/* Banner */}
      <motion.div
        className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-yellow-400 text-slate-900 font-black px-4 py-1 rounded-full text-sm shadow-lg border-2 border-white"
        initial={{ y: 20, opacity: 0, scale: 0.5 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.6, delay: 0.1 }}
      >
        🎉 PARTY TIME! 🎉
      </motion.div>
    </div>
  );
}

function AyaanEffect() {
  const [tiles] = useState(makeScreenTiles);
  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible z-30">
      {/* Ripple */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute inset-0 rounded-3xl border-2 border-cyan-400"
          initial={{ scale: 1, opacity: 0.8 }}
          animate={{ scale: 2.2 + i * 0.4, opacity: 0 }}
          transition={{ duration: 1.2, delay: i * 0.18 }}
        />
      ))}
      {/* Mini screen tiles */}
      {tiles.map((t) => (
        <motion.div
          key={t.id}
          className="absolute left-1/2 top-1/2 bg-slate-900 border border-cyan-400/70 rounded-lg px-2 py-1 text-xs font-bold text-cyan-300 shadow-lg whitespace-nowrap"
          style={{ marginLeft: -40, marginTop: -14 }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.3, rotate: 0 }}
          animate={{ x: t.x * 2, y: t.y, opacity: [0, 1, 1, 0], scale: [0.3, 1, 1, 0], rotate: t.rotate }}
          transition={{ duration: 1.8, delay: t.id * 0.1, ease: 'backOut' }}
        >
          {t.label}
        </motion.div>
      ))}
      {/* Banner */}
      <motion.div
        className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-cyan-400 text-slate-900 font-black px-4 py-1 rounded-full text-sm shadow-lg border-2 border-white"
        initial={{ y: 20, opacity: 0, scale: 0.5 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.6, delay: 0.05 }}
      >
        🌍 EXPLORATION BEGINS
      </motion.div>
    </div>
  );
}

function AryadEffect() {
  const [particles] = useState(makeDiamondsHearts);
  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible z-30">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute text-xl select-none"
          style={{ left: '50%', top: '60%' }}
          initial={{ x: 0, y: 0, opacity: 1, scale: p.scale, rotate: p.angle }}
          animate={{
            x: p.x * 2.2,
            y: p.y,
            opacity: [1, 1, 0],
            scale: [p.scale, p.scale * 1.4, 0],
            rotate: p.angle + p.rotationDir * 360,
          }}
          transition={{ duration: 1.8, delay: p.id * 0.045, ease: [0.23, 1, 0.32, 1] }}
        >
          {p.emoji}
        </motion.div>
      ))}
      {/* Pink flash */}
      <motion.div
        className="absolute inset-0 rounded-3xl bg-pink-300"
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
      />
      <motion.div
        className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-pink-400 text-white font-black px-4 py-1 rounded-full text-sm shadow-lg border-2 border-white"
        initial={{ y: 20, opacity: 0, scale: 0.5 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.6, delay: 0.1 }}
      >
        💎 DIAMONDS & HEARTS 💕
      </motion.div>
    </div>
  );
}

const ivanParticles: EffectParticle[] = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: ((i % 7) - 3) * 55 + (i * 7) % 30 - 15,
  y: -(((i % 5) + 1) * 52 + (i * 11) % 40),
  angle: (i * 47) % 360,
  emoji: ['😄', '🌿', '🎮', '✨', '🌊', '⚡', '🎯', '🏆'][i % 8],
  color: ['#34d399', '#2dd4bf', '#4ade80', '#06b6d4', '#a3e635'][i % 5],
  scale: 0.6 + (i % 5) * 0.16,
  rotationDir: i % 2 === 0 ? 1 : -1,
}));

function IvanEffect() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible z-30" style={{ transformStyle: 'preserve-3d' }}>
      {ivanParticles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute text-2xl select-none"
          style={{ left: '50%', top: '50%', translateZ: 40 }}
          initial={{ x: 0, y: 0, opacity: 1, scale: p.scale, rotate: 0 }}
          animate={{
            x: p.x * 2.5,
            y: p.y,
            opacity: [1, 1, 0],
            scale: [p.scale, p.scale * 1.3, 0],
            rotate: p.rotationDir * (p.scale * 540 + 180),
          }}
          transition={{ duration: 1.6, delay: p.id * 0.04, ease: [0.23, 1, 0.32, 1] }}
        >
          {p.emoji}
        </motion.div>
      ))}
      {/* Flash */}
      <motion.div
        className="absolute inset-0 rounded-3xl bg-emerald-400"
        initial={{ opacity: 0.7 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      />
      {/* Banner */}
      <motion.div
        className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-emerald-400 text-slate-900 font-black px-4 py-1 rounded-full text-sm shadow-lg border-2 border-white"
        initial={{ y: 20, opacity: 0, scale: 0.5 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.6, delay: 0.1 }}
      >
        😄 IVAN IS AWESOME! 🌿
      </motion.div>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function FriendsSection() {
  const [activeEffect, setActiveEffect] = useState<ActiveEffect>(null);
    // Rotations must be set client-side only to avoid SSR/hydration mismatch
  const [initialRotations, setInitialRotations] = useState(() =>
    friendsConfig.map(() => ({ init: 0, rest: 0 }))
  );
  useEffect(() => {
    setInitialRotations(friendsConfig.map(() => ({
      init: Math.random() * 20 - 10,
      rest: Math.random() * 8 - 4,
    })));
  }, []);

  const triggerEffect = (effect: ActiveEffect) => {
    setActiveEffect(null); // reset first to re-trigger same card
    requestAnimationFrame(() => setActiveEffect(effect));
  };

  // Auto-dismiss effects
  useEffect(() => {
    if (!activeEffect) return;
    const t = setTimeout(() => setActiveEffect(null), activeEffect === 'ivan' ? 2200 : 2600);
    return () => clearTimeout(t);
  }, [activeEffect]);

  return (
    <section
      id="friends"
      className="relative min-h-screen py-24 px-4 overflow-hidden flex flex-col items-center justify-center bg-slate-950"
    >
      {/* Ambient background orbs */}
      <div className="absolute inset-0 pointer-events-none">
        {[
          'top-1/4 left-1/4 bg-purple-600/15',
          'top-1/3 right-1/4 bg-pink-600/10',
          'bottom-1/4 left-1/3 bg-orange-600/10',
          'bottom-1/3 right-1/3 bg-cyan-600/10',
        ].map((cls, i) => (
          <motion.div
            key={i}
            className={`absolute w-72 h-72 rounded-full blur-3xl ${cls}`}
            animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 1.2 }}
          />
        ))}
      </div>

      <div className="max-w-5xl mx-auto w-full z-10 text-center">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8 }}
          className="mb-5 relative inline-block"
        >
          <h2
            className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            The Fellowship
          </h2>
          <p className="text-indigo-300 font-medium text-lg">Click a card to unlock their power ⬇️</p>
        </motion.div>

        {/* Friend Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-20 mt-10" style={{ perspective: 1200 }}>
          {friendsConfig.map((friend, i) => {
            const Icon = friend.icon;
            const isActive = activeEffect === friend.effect;
            const rot = initialRotations[i];

            return (
              <motion.div
                key={friend.name}
                initial={{ opacity: 0, scale: 0.5, rotate: rot.init }}
                whileInView={{ opacity: 1, scale: 1, rotate: rot.rest }}
                viewport={{ once: true }}
                transition={{ type: 'spring', bounce: 0.5, duration: 0.9, delay: i * 0.15 }}
                className="relative"
              >
                <TiltCard className="w-full h-full">
                  <motion.div
                    onClick={() => triggerEffect(friend.effect)}
                    animate={isActive ? { scale: [1, 1.08, 1.04], rotate: [0, -3, 2, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className={`relative cursor-pointer rounded-3xl bg-gradient-to-br ${friend.bg} border-2 ${friend.border} backdrop-blur-sm flex flex-col items-center justify-center gap-4 p-8 shadow-2xl select-none`}
                    style={{
                      boxShadow: isActive ? `0 0 40px ${friend.glow}, 0 0 80px ${friend.glow}` : `0 0 20px ${friend.glow}40`,
                      transformStyle: 'preserve-3d',
                    }}
                    whileHover={{
                      boxShadow: `0 0 35px ${friend.glow}, 0 8px 32px rgba(0,0,0,0.5)`,
                    }}
                  >
                    {/* Shine layer */}
                    <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${friend.shine} opacity-0 hover:opacity-10 transition-opacity duration-300`} />

                    {/* Floating icon */}
                    <motion.div
                      animate={{ y: [0, -10, 0], rotateY: [0, 15, 0] }}
                      transition={{ duration: 2.5 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }}
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      <Icon className={`w-16 h-16 ${friend.color} drop-shadow-lg`} />
                    </motion.div>

                    {/* Name */}
                    <h3
                      className="text-2xl font-black text-white tracking-wider"
                      style={{ fontFamily: 'var(--font-display)', textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}
                    >
                      {friend.name}
                    </h3>

                    {/* Tag badge */}
                    <span className={`text-xs font-bold px-3 py-1 rounded-full bg-white/10 border border-white/20 ${friend.color}`}>
                      {friend.label}
                    </span>

                    {/* Pulse ring on active */}
                    {isActive && (
                      <>
                        {[0, 1].map((r) => (
                          <motion.div
                            key={r}
                            className={`absolute inset-0 rounded-3xl border-2 ${friend.border}`}
                            initial={{ scale: 1, opacity: 0.8 }}
                            animate={{ scale: 1.5 + r * 0.3, opacity: 0 }}
                            transition={{ duration: 0.7, delay: r * 0.15 }}
                          />
                        ))}
                      </>
                    )}

                    {/* Effect overlays */}
                    <AnimatePresence>
                      {isActive && friend.effect === 'eeshan' && <EeshanEffect key="eeshan-fx" />}
                      {isActive && friend.effect === 'ayaan'  && <AyaanEffect  key="ayaan-fx"  />}
                      {isActive && friend.effect === 'arya'   && <AryadEffect  key="arya-fx"   />}
                      {isActive && friend.effect === 'ivan'   && <IvanEffect   key="ivan-fx"   />}
                    </AnimatePresence>
                  </motion.div>
                </TiltCard>

                {/* Tagline pop on active */}
                <AnimatePresence>
                  {isActive && (
                    <motion.p
                      className={`absolute -bottom-8 left-0 right-0 text-center text-xs font-black ${friend.color}`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      {friend.tagline}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Quote Card */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-8 md:p-12 rounded-3xl shadow-2xl max-w-3xl mx-auto relative overflow-hidden mt-10"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500" />
          <Users className="w-12 h-12 text-pink-400 mx-auto mb-6 opacity-80" />
          <p
            className="text-2xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            &quot;Adventures are better when we explore together!&quot;
          </p>
        </motion.div>
      </div>
    </section>
  );
}
