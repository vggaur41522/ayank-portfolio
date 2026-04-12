'use client';

import { motion, AnimatePresence } from 'motion/react';
import { useState, useCallback } from 'react';
import { playScoop, playAchievement, playCombo, playError } from '../lib/sounds';

// ── Flavor catalogue ──────────────────────────────────────────────────────────
const FLAVORS = [
  { id: 'vanilla',    name: 'Vanilla',    emoji: '🍦', top: '#fffbeb', mid: '#fef3c7', bottom: '#fde68a', border: '#f59e0b', text: '#92400e', glow: 'rgba(253,230,138,0.9)', pts: 10 },
  { id: 'chocolate',  name: 'Choco',      emoji: '🍫', top: '#a16207', mid: '#78350f', bottom: '#451a03', border: '#92400e', text: '#fef3c7', glow: 'rgba(120,53,15,0.9)',   pts: 10 },
  { id: 'strawberry', name: 'Strawberry', emoji: '🍓', top: '#fecdd3', mid: '#fda4af', bottom: '#fb7185', border: '#f43f5e', text: '#881337', glow: 'rgba(253,164,175,0.9)', pts: 15 },
  { id: 'mint',       name: 'Mint Chip',  emoji: '🍃', top: '#d1fae5', mid: '#6ee7b7', bottom: '#34d399', border: '#10b981', text: '#064e3b', glow: 'rgba(110,231,183,0.9)', pts: 15 },
  { id: 'blueberry',  name: 'Blueberry',  emoji: '🫐', top: '#c7d2fe', mid: '#818cf8', bottom: '#6366f1', border: '#4f46e5', text: '#1e1b4b', glow: 'rgba(129,140,248,0.9)', pts: 20 },
  { id: 'lemon',      name: 'Lemon Pop',  emoji: '🍋', top: '#fefce8', mid: '#fef08a', bottom: '#facc15', border: '#eab308', text: '#713f12', glow: 'rgba(254,240,138,0.9)', pts: 20 },
];

// ── Challenges ────────────────────────────────────────────────────────────────
const CHALLENGES = [
  { id: 'first',   icon: '🎉', label: 'First Scoop!',        check: (s: Scoop[]) => s.length >= 1,  pts: 50  },
  { id: 'five',    icon: '🏗️', label: 'Tower of 5 scoops',   check: (s: Scoop[]) => s.length >= 5,  pts: 100 },
  { id: 'ten',     icon: '🏆', label: 'MEGA Tower (10)!',     check: (s: Scoop[]) => s.length >= 10, pts: 300 },
  { id: 'rainbow', icon: '🌈', label: 'Rainbow Cone (5 flavors)', check: (s: Scoop[]) => new Set(s.map(x => x.flavor)).size >= 5, pts: 200 },
  { id: 'all6',    icon: '🦄', label: 'All 6 Flavors!',       check: (s: Scoop[]) => new Set(s.map(x => x.flavor)).size >= 6, pts: 500 },
];

// ── Floating candy decoration ─────────────────────────────────────────────────
const CANDIES = ['🍭', '🍬', '🧁', '🍩', '🎀', '⭐', '✨', '🌈', '🎊', '🍰'];

interface Scoop { id: number; flavor: string; rot: number; }

interface Toast { id: number; msg: string; icon: string; color: string; }

// ── Sparkle burst on add ──────────────────────────────────────────────────────
function Sparkle({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <>
      {[...Array(8)].map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const dist = 40 + Math.random() * 30;
        return (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full pointer-events-none"
            style={{ left: x, top: y, background: color, zIndex: 100 }}
            initial={{ scale: 1, x: 0, y: 0, opacity: 1 }}
            animate={{ scale: 0, x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        );
      })}
    </>
  );
}

export default function IceCreamSection() {
  const [scoops, setScoops] = useState<Scoop[]>([]);
  const [nextId, setNextId] = useState(0);
  const [score, setScore] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [doneChallenge, setDoneChallenge] = useState<Set<string>>(new Set());
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; color: string }[]>([]);
  const [eating, setEating] = useState(false);
  const [combo, setCombo] = useState(0);
  const [lastFlavor, setLastFlavor] = useState('');

  const addToast = useCallback((msg: string, icon: string, color: string) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, icon, color }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2500);
  }, []);

  const addScoop = (flavor: string, e: React.MouseEvent) => {
    if (scoops.length >= 10) {
      addToast('Tower is FULL! Eat it first! 😄', '🛑', '#f43f5e');
      return;
    }
    const flavorData = FLAVORS.find(f => f.id === flavor)!;
    const newCombo = flavor === lastFlavor ? combo + 1 : 1;
    setCombo(newCombo);
    setLastFlavor(flavor);

    const pts = flavorData.pts * (newCombo >= 3 ? 2 : 1);
    newCombo >= 3 ? playCombo() : playScoop();
    const newScoops = [...scoops, { id: nextId, flavor, rot: Math.random() * 16 - 8 }];
    setScoops(newScoops);
    setNextId(n => n + 1);
    setScore(s => s + pts);

    // Sparkle
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const secRect = document.getElementById('ice-cream')!.getBoundingClientRect();
    setSparkles(sp => [...sp, { id: nextId, x: rect.left - secRect.left + rect.width / 2, y: rect.top - secRect.top + rect.height / 2, color: flavorData.mid }]);
    setTimeout(() => setSparkles(sp => sp.filter(s => s.id !== nextId)), 700);

    if (newCombo >= 2) addToast(`${newCombo}x COMBO! +${pts} pts`, '🔥', '#f97316');
    else addToast(`+${pts} pts`, flavorData.emoji, flavorData.mid);

    // Check challenges
    CHALLENGES.forEach(ch => {
      if (!doneChallenge.has(ch.id) && ch.check(newScoops)) {
        setDoneChallenge(prev => new Set([...prev, ch.id]));
        setScore(s => s + ch.pts);
        playAchievement();
        setTimeout(() => addToast(`${ch.label} +${ch.pts} pts!`, ch.icon, '#8b5cf6'), 300);
      }
    });
  };

  const eatIt = () => {
    if (scoops.length === 0) return;
    setEating(true);
    setTimeout(() => {
      setScoops([]);
      setScore(0);
      setDoneChallenge(new Set());
      setCombo(0);
      setLastFlavor('');
      setEating(false);
      addToast('Yummy! Cone eaten! 😋', '🍽️', '#10b981');
    }, 800);
  };

  const towerWobble = scoops.length >= 6;
  const uniqueFlavors = new Set(scoops.map(s => s.flavor)).size;

  return (
    <section
      id="ice-cream"
      className="relative min-h-screen py-16 px-4 overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #1a0533 0%, #2d0a4e 25%, #1e1040 50%, #0f1a3e 75%, #05122e 100%)' }}
    >
      {/* ── Candy bg decorations ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {CANDIES.map((candy, i) => (
          <motion.div
            key={i}
            className="absolute text-3xl select-none"
            style={{ left: `${(i * 10.3) % 92}%`, top: `${(i * 13.7) % 88}%`, opacity: 0.15 }}
            animate={{ y: [0, -20, 0], rotate: [0, 15, -10, 0], opacity: [0.1, 0.22, 0.1] }}
            transition={{ duration: 4 + i * 0.7, repeat: Infinity, delay: i * 0.4, ease: 'easeInOut' }}
          >
            {candy}
          </motion.div>
        ))}
        {/* Glow blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20" style={{ background: 'radial-gradient(#ec4899, transparent)' }} />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-15" style={{ background: 'radial-gradient(#8b5cf6, transparent)' }} />
        <div className="absolute top-2/3 left-1/2 w-64 h-64 rounded-full blur-3xl opacity-15" style={{ background: 'radial-gradient(#06b6d4, transparent)' }} />
      </div>

      {/* ── Sparkles layer ── */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 50 }}>
        {sparkles.map(s => <Sparkle key={s.id} x={s.x} y={s.y} color={s.color} />)}
      </div>

      {/* ── Toast notifications ── */}
      <div className="fixed top-20 right-4 flex flex-col gap-2 z-50 pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 60, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.8 }}
              transition={{ type: 'spring', bounce: 0.4 }}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl backdrop-blur-md border border-white/20 text-white font-bold text-sm shadow-xl"
              style={{ background: `${t.color}33` }}
            >
              <span className="text-xl">{t.icon}</span>
              {t.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">

        {/* ── Section header ── */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-10"
        >
          <motion.div
            animate={{ rotate: [-5, 5, -5] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="text-6xl mb-3 inline-block"
          >
            🍦
          </motion.div>
          <h2
            className="text-5xl md:text-7xl font-black mb-3"
            style={{
              fontFamily: 'var(--font-display)',
              background: 'linear-gradient(135deg, #f9a8d4, #c084fc, #93c5fd)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Ice Cream Lab
          </h2>
          <p className="text-pink-300/80 font-medium tracking-wide">Build the tallest, most magical cone ever! 🌈</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* ── LEFT: Controls ── */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="space-y-5"
          >
            {/* Score card */}
            <div className="rounded-3xl p-5 border border-pink-400/20 backdrop-blur-md" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-pink-300 font-bold tracking-widest uppercase text-xs">Your Score</span>
                <span className="text-xs text-white/40">{scoops.length}/10 scoops</span>
              </div>
              <motion.div
                key={score}
                initial={{ scale: 1.3 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', bounce: 0.5 }}
                className="text-5xl font-black text-white"
                style={{ fontFamily: 'var(--font-display)', textShadow: '0 0 20px #c084fc' }}
              >
                {score.toLocaleString()}
              </motion.div>
              <div className="mt-2 text-xs text-white/40">
                {uniqueFlavors} flavor{uniqueFlavors !== 1 ? 's' : ''} used · {combo > 1 ? `🔥 ${combo}x combo` : 'no combo'}
              </div>
              {/* Score bar */}
              <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #ec4899, #8b5cf6, #06b6d4)' }}
                  animate={{ width: `${Math.min((scoops.length / 10) * 100, 100)}%` }}
                  transition={{ type: 'spring', bounce: 0.2 }}
                />
              </div>
            </div>

            {/* No Nuts rule */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="rounded-3xl p-4 border border-yellow-400/30 backdrop-blur-md"
              style={{ background: 'rgba(234,179,8,0.07)' }}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">⚠️</span>
                <div>
                  <div className="text-yellow-300 font-black text-sm uppercase tracking-wider mb-1">The Golden Rule</div>
                  <p className="text-white/70 text-sm leading-relaxed">
                    <span className="text-red-400 font-black">NO NUTS!</span> Only pure creamy scoops for Ayank!
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Challenges */}
            <div className="rounded-3xl p-5 border border-purple-400/20 backdrop-blur-md" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <div className="text-purple-300 font-bold tracking-widest uppercase text-xs mb-3">Challenges</div>
              <div className="space-y-2">
                {CHALLENGES.map(ch => {
                  const done = doneChallenge.has(ch.id);
                  return (
                    <motion.div
                      key={ch.id}
                      animate={done ? { scale: [1, 1.04, 1] } : {}}
                      transition={{ duration: 0.4 }}
                      className="flex items-center gap-2 py-1.5"
                    >
                      <span className="text-lg">{done ? '✅' : ch.icon}</span>
                      <span className={`text-xs flex-1 ${done ? 'text-green-300 line-through' : 'text-white/60'}`}>
                        {ch.label}
                      </span>
                      <span className={`text-xs font-bold ${done ? 'text-green-400' : 'text-purple-400'}`}>
                        +{ch.pts}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* ── CENTER: Cone & scoops ── */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col items-center justify-end"
            style={{ minHeight: '560px' }}
          >
            {/* Wobbly tower */}
            <motion.div
              className="relative flex flex-col items-center justify-end"
              style={{ width: '160px', height: '500px' }}
              animate={towerWobble ? { rotate: [0, 3, -3, 2, -2, 0] } : {}}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Scoops */}
              <AnimatePresence>
                {scoops.map((scoop, idx) => {
                  const f = FLAVORS.find(x => x.id === scoop.flavor)!;
                  const isTop = idx === scoops.length - 1;
                  return (
                    <motion.div
                      key={scoop.id}
                      initial={{ y: -140, scale: 0.3, opacity: 0, rotate: scoop.rot * 3 }}
                      animate={eating ? { y: 60, scale: 0, opacity: 0 } : { y: 0, scale: 1, opacity: 1, rotate: scoop.rot }}
                      exit={{ scale: 0, opacity: 0, transition: { duration: 0.15 } }}
                      transition={{ type: 'spring', bounce: 0.55, duration: 0.7, delay: eating ? idx * 0.04 : 0 }}
                      className="absolute rounded-full border-b-4"
                      style={{
                        width: '120px',
                        height: '110px',
                        bottom: `${idx * 48 + 130}px`,
                        background: `radial-gradient(ellipse at 35% 30%, ${f.top}, ${f.mid} 50%, ${f.bottom})`,
                        borderColor: f.border,
                        boxShadow: `0 8px 20px ${f.glow}55, inset 0 -6px 12px rgba(0,0,0,0.2)`,
                        zIndex: idx + 1,
                      }}
                    >
                      {/* Highlight */}
                      <div className="absolute top-2 left-3 w-8 h-4 rounded-full rotate-[-20deg]" style={{ background: 'rgba(255,255,255,0.35)' }} />
                      <div className="absolute top-4 left-6 w-4 h-2 rounded-full rotate-[-20deg]" style={{ background: 'rgba(255,255,255,0.2)' }} />
                      {/* Cherry on top */}
                      {isTop && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', bounce: 0.7, delay: 0.3 }}
                          className="absolute -top-5 left-1/2 -translate-x-1/2 text-xl select-none"
                        >
                          🍒
                        </motion.div>
                      )}
                      {/* Drip for tall towers */}
                      {towerWobble && idx === scoops.length - 2 && (
                        <motion.div
                          className="absolute bottom-0 right-6 w-3 rounded-b-full"
                          style={{ background: f.mid, height: '24px' }}
                          animate={{ scaleY: [0, 1] }}
                          transition={{ duration: 0.8, delay: 0.5 }}
                        />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Empty state prompt */}
              {scoops.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute text-center"
                  style={{ bottom: '190px' }}
                >
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-3xl mb-2"
                  >
                    👆
                  </motion.div>
                  <p className="text-pink-300/60 text-xs font-medium">Pick a flavor!</p>
                </motion.div>
              )}

              {/* ── Waffle Cone SVG ── */}
              <svg
                viewBox="0 0 120 170"
                className="absolute"
                style={{ bottom: 0, width: '120px', height: '170px', zIndex: 30 }}
              >
                {/* Cone body gradient */}
                <defs>
                  <linearGradient id="coneGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="50%" stopColor="#d97706" />
                    <stop offset="100%" stopColor="#92400e" />
                  </linearGradient>
                  <pattern id="wafflePattern" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="14" stroke="#b45309" strokeWidth="1.5" opacity="0.6" />
                    <line x1="0" y1="0" x2="14" y2="0" stroke="#b45309" strokeWidth="1.5" opacity="0.6" />
                  </pattern>
                </defs>
                <polygon points="60,165 5,10 115,10" fill="url(#coneGrad)" />
                <polygon points="60,165 5,10 115,10" fill="url(#wafflePattern)" />
                {/* Rim */}
                <rect x="5" y="5" width="110" height="14" rx="7" fill="#f59e0b" />
                <rect x="5" y="5" width="110" height="14" rx="7" fill="url(#wafflePattern)" />
                {/* Shine */}
                <ellipse cx="38" cy="60" rx="6" ry="30" fill="rgba(255,255,255,0.1)" transform="rotate(-18 38 60)" />
              </svg>
            </motion.div>

            {/* Cone shadow */}
            <div className="w-20 h-4 rounded-full blur-md mt-1" style={{ background: 'rgba(0,0,0,0.35)' }} />

            {/* Eat it button */}
            {scoops.length > 0 && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={eatIt}
                className="mt-6 px-6 py-3 rounded-2xl font-black text-white text-sm tracking-wide border border-pink-400/30"
                style={{ background: 'linear-gradient(135deg, #be185d, #7c3aed)' }}
              >
                😋 Eat it! (Reset)
              </motion.button>
            )}
          </motion.div>

          {/* ── RIGHT: Flavor picker ── */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="space-y-4"
          >
            <div className="text-pink-300 font-bold tracking-widest uppercase text-xs mb-1">Pick a Flavor!</div>

            <div className="grid grid-cols-2 gap-3">
              {FLAVORS.map((f, i) => (
                <motion.button
                  key={f.id}
                  onClick={(e) => addScoop(f.id, e)}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.05 * i, type: 'spring', bounce: 0.5 }}
                  whileHover={{ scale: 1.08, y: -4, boxShadow: `0 12px 30px ${f.glow}` }}
                  whileTap={{ scale: 0.92 }}
                  className="relative flex flex-col items-center gap-1.5 py-4 px-2 rounded-2xl border-2 font-bold text-sm overflow-hidden"
                  style={{
                    background: `radial-gradient(ellipse at 40% 30%, ${f.top}, ${f.mid} 60%, ${f.bottom})`,
                    borderColor: f.border,
                    color: f.text,
                    boxShadow: `0 4px 15px ${f.glow}44`,
                  }}
                >
                  {/* Shimmer */}
                  <div className="absolute top-1 left-2 w-8 h-3 rounded-full opacity-40" style={{ background: 'rgba(255,255,255,0.6)' }} />
                  <span className="text-2xl">{f.emoji}</span>
                  <span className="text-xs font-black tracking-wide" style={{ color: f.text }}>{f.name}</span>
                  <span className="text-xs font-bold opacity-70" style={{ color: f.text }}>+{f.pts} pts</span>
                </motion.button>
              ))}
            </div>

            {/* Flavor progress */}
            <div className="rounded-3xl p-4 border border-white/10 backdrop-blur-md mt-2" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <div className="text-white/50 text-xs font-bold tracking-widest uppercase mb-3">Flavor Collector</div>
              <div className="flex flex-wrap gap-2">
                {FLAVORS.map(f => {
                  const used = scoops.some(s => s.flavor === f.id);
                  return (
                    <motion.div
                      key={f.id}
                      animate={used ? { scale: [1, 1.3, 1] } : {}}
                      transition={{ duration: 0.3 }}
                      className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold border"
                      style={{
                        background: used ? f.mid + '44' : 'rgba(255,255,255,0.05)',
                        borderColor: used ? f.border : 'rgba(255,255,255,0.1)',
                        color: used ? '#fff' : 'rgba(255,255,255,0.3)',
                      }}
                    >
                      <span>{f.emoji}</span>
                      {used && <span>✓</span>}
                    </motion.div>
                  );
                })}
              </div>
              <div className="mt-3 text-center text-white/40 text-xs">
                {uniqueFlavors} / 6 flavors collected
                {uniqueFlavors >= 6 && <span className="ml-2 text-yellow-400 font-black">🦄 ALL!</span>}
              </div>
            </div>

            {/* Tower status */}
            {scoops.length >= 6 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl p-3 text-center border border-orange-400/30"
                style={{ background: 'rgba(251,146,60,0.1)' }}
              >
                <motion.p
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="text-orange-300 font-black text-sm"
                >
                  🌊 Tower is wobbling! {scoops.length >= 10 ? '🏆 MAX REACHED!' : `${10 - scoops.length} more to max!`}
                </motion.p>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
