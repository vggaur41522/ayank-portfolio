'use client';

import { motion, AnimatePresence } from 'motion/react';
import { useState, useCallback } from 'react';
import { Hammer, Heart, User, Cuboid, Sword, PawPrint, Trophy, Zap } from 'lucide-react';
import { playMine, playDiamond, playLevelUp, playAchievement, playClick } from '../lib/sounds';

// ── Block types ────────────────────────────────────────────────────────────────
const BLOCKS = [
  { id: 'dirt',      emoji: '🟫', name: 'Dirt',      xp: 1,  color: '#8B4513', bg: '#A0522D', border: '#6B3410', rarity: 40 },
  { id: 'stone',     emoji: '🩶', name: 'Stone',     xp: 2,  color: '#696969', bg: '#808080', border: '#505050', rarity: 30 },
  { id: 'coal',      emoji: '⬛', name: 'Coal',      xp: 5,  color: '#1a1a1a', bg: '#2d2d2d', border: '#000',    rarity: 15 },
  { id: 'iron',      emoji: '🔶', name: 'Iron',      xp: 10, color: '#cd7f32', bg: '#d4956a', border: '#b06820', rarity: 8  },
  { id: 'gold',      emoji: '🟡', name: 'Gold',      xp: 20, color: '#FFD700', bg: '#FFE44D', border: '#CCA800', rarity: 4  },
  { id: 'diamond',   emoji: '💎', name: 'Diamond',   xp: 50, color: '#00BFFF', bg: '#4dd9ff', border: '#0090CC', rarity: 2  },
  { id: 'emerald',   emoji: '💚', name: 'Emerald',   xp: 35, color: '#00FF7F', bg: '#40ff9f', border: '#00CC60', rarity: 1  },
];

const XP_PER_LEVEL = [0, 50, 130, 250, 420, 650, 950, 1320, 1770, 2310, 3000];
const LEVEL_NAMES  = ['Noob', 'Apprentice', 'Miner', 'Digger', 'Explorer', 'Spelunker', 'Cave Master', 'Diamond Hunter', 'Legendary', 'MASTER BUILDER', '⭐ LEGENDARY ⭐'];

// ── 3D Sketchfab models ────────────────────────────────────────────────────────
const MODELS = [
  { id: 'chest',  title: 'Treasure Chest', badge: '⚔️ Builder Loot',   desc: 'My enchanted chest — holds rarest diamonds & emeralds.',  modelId: '747a3cef9445434c8d6a082f06a7ea95', borderColor: '#f59e0b', glowColor: 'rgba(245,158,11,0.4)', icon: Cuboid,   tag: 'ITEM'    },
  { id: 'piglin', title: 'Piglin Zombie',  badge: '💀 Nether Mob',     desc: 'The scariest mob in the Nether. Defeated one on my last run!', modelId: '15de2ebc885c40b88748de7070083c7c', borderColor: '#ef4444', glowColor: 'rgba(239,68,68,0.4)',   icon: Sword,    tag: 'HOSTILE' },
  { id: 'husky',  title: 'Husky Dog',     badge: '🐾 Best Companion',  desc: 'My favorite tamed animal. Loyal and always by my side.',    modelId: 'ac90ed4c5a1846a18b3dea950e296175', borderColor: '#60a5fa', glowColor: 'rgba(96,165,250,0.4)',  icon: PawPrint, tag: 'FRIENDLY'},
];

function randomBlock() {
  const roll = Math.random() * 100;
  let cum = 0;
  for (const b of BLOCKS) { cum += b.rarity; if (roll < cum) return b; }
  return BLOCKS[0];
}

function makeGrid(size = 24) {
  return Array.from({ length: size }, (_, i) => ({ id: i, block: randomBlock(), cracked: 0, mined: false }));
}

interface Cell { id: number; block: typeof BLOCKS[0]; cracked: number; mined: boolean; }
interface Drop  { id: number; x: number; y: number; emoji: string; text: string; color: string; }

export default function MinecraftSection() {
  const [grid, setGrid]       = useState<Cell[]>(() => makeGrid());
  const [xp, setXp]           = useState(0);
  const [level, setLevel]     = useState(0);
  const [inventory, setInv]   = useState<Record<string, number>>({});
  const [drops, setDrops]     = useState<Drop[]>([]);
  const [nextDropId, setNDI]  = useState(0);
  const [achievements, setAch]= useState<Set<string>>(new Set());
  const [toasts, setToasts]   = useState<{ id: number; msg: string; icon: string }[]>([]);
  const [swinging, setSwing]  = useState(false);
  const [gameOpen, setGameOpen] = useState(false);

  const addToast = useCallback((msg: string, icon: string) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, icon }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2800);
  }, []);

  const mineBlock = (cellId: number, e: React.MouseEvent) => {
    const cell = grid.find(c => c.id === cellId);
    if (!cell || cell.mined) return;

    // Pickaxe swing
    setSwing(true); setTimeout(() => setSwing(false), 180);

    const hardness = BLOCKS.indexOf(cell.block) + 1;
    const hitsNeeded = Math.max(1, hardness - 1);
    const newCracked = cell.cracked + 1;

    if (newCracked < hitsNeeded) {
      playMine();
      setGrid(g => g.map(c => c.id === cellId ? { ...c, cracked: newCracked } : c));
      return;
    }

    // Block mined!
    const isDiamond = cell.block.id === 'diamond' || cell.block.id === 'emerald';
    isDiamond ? playDiamond() : playMine();

    const earnedXp = cell.block.xp;
    const newXp = xp + earnedXp;
    let newLevel = level;
    while (newLevel < XP_PER_LEVEL.length - 1 && newXp >= XP_PER_LEVEL[newLevel + 1]) {
      newLevel++;
      playLevelUp();
      addToast(`LEVEL UP! You're now ${LEVEL_NAMES[newLevel]}!`, '⬆️');
    }
    if (newLevel !== level) setLevel(newLevel);
    setXp(newXp);

    setInv(inv => ({ ...inv, [cell.block.id]: (inv[cell.block.id] ?? 0) + 1 }));
    setGrid(g => g.map(c => c.id === cellId ? { ...c, mined: true, cracked: 0 } : c));

    // Floating drop
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const sRect = document.getElementById('minecraft')!.getBoundingClientRect();
    const dropId = nextDropId;
    setNDI(n => n + 1);
    setDrops(d => [...d, {
      id: dropId,
      x: rect.left - sRect.left + rect.width / 2,
      y: rect.top  - sRect.top,
      emoji: cell.block.emoji,
      text: `+${earnedXp} XP`,
      color: cell.block.color,
    }]);
    setTimeout(() => setDrops(d => d.filter(x => x.id !== dropId)), 1000);

    // Achievements
    const totalMined = Object.values({ ...inventory, [cell.block.id]: (inventory[cell.block.id] ?? 0) + 1 }).reduce((a, b) => a + b, 0);
    const checks: [string, boolean, string, string][] = [
      ['first_mine',    totalMined >= 1,                              'First Block Mined!',      '⛏️'],
      ['ten_blocks',    totalMined >= 10,                             '10 Blocks Mined!',        '🏅'],
      ['first_diamond', (inventory['diamond'] ?? 0) + (cell.block.id === 'diamond' ? 1 : 0) >= 1, 'First Diamond!', '💎'],
      ['all_types',     new Set([...Object.keys(inventory), cell.block.id]).size >= BLOCKS.length, 'Mined All Types!', '🦄'],
    ];
    checks.forEach(([id, cond, msg, icon]) => {
      if (!achievements.has(id) && cond) {
        setAch(a => new Set([...a, id]));
        playAchievement();
        setTimeout(() => addToast(msg, icon), 300);
      }
    });

    // Respawn block after delay
    setTimeout(() => {
      setGrid(g => g.map(c => c.id === cellId ? { id: cellId, block: randomBlock(), cracked: 0, mined: false } : c));
    }, 1800);
  };

  const currentXp   = xp - (XP_PER_LEVEL[level] ?? 0);
  const nextLevelXp = level < XP_PER_LEVEL.length - 1 ? XP_PER_LEVEL[level + 1] - (XP_PER_LEVEL[level] ?? 0) : 1;
  const xpPct       = Math.min(100, (currentXp / nextLevelXp) * 100);

  return (
    <section
      id="minecraft"
      className="relative min-h-screen py-16 px-4 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #0d1117 0%, #0a1a0a 40%, #111a0a 70%, #0d1117 100%)' }}
    >
      {/* Minecraft-style star bg */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(40)].map((_, i) => (
          <motion.div key={i} className="absolute w-0.5 h-0.5 bg-white rounded-full"
            style={{ left: `${(i * 7.3) % 100}%`, top: `${(i * 11.7) % 100}%`, opacity: 0.3 }}
            animate={{ opacity: [0.1, 0.5, 0.1] }}
            transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.15 }} />
        ))}
      </div>

      {/* Floating drop labels */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 40 }}>
        {drops.map(d => (
          <motion.div key={d.id} className="absolute flex flex-col items-center gap-0.5 font-black text-sm"
            style={{ left: d.x, top: d.y, color: d.color, fontFamily: 'var(--font-mono)', textShadow: '1px 1px 0 #000' }}
            initial={{ y: 0, opacity: 1 }} animate={{ y: -60, opacity: 0 }} transition={{ duration: 0.9, ease: 'easeOut' }}>
            <span className="text-xl">{d.emoji}</span>
            <span>{d.text}</span>
          </motion.div>
        ))}
      </div>

      {/* Toast */}
      <div className="fixed top-20 left-4 flex flex-col gap-2 z-50 pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id}
              initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }}
              transition={{ type: 'spring', bounce: 0.4 }}
              className="flex items-center gap-2 px-4 py-2 rounded-none border-2 border-green-500 bg-black/90 text-white font-black text-sm shadow-xl"
              style={{ fontFamily: 'var(--font-mono)', imageRendering: 'pixelated' }}>
              <span className="text-xl">{t.icon}</span>{t.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.7 }} className="text-center mb-8">
          <h2 className="text-5xl md:text-7xl font-black text-white mb-3 drop-shadow-[4px_4px_0_rgba(0,0,0,1)]"
            style={{ fontFamily: 'var(--font-mono)', textShadow: '4px 4px 0 #000, -1px -1px 0 #000' }}>
            ⛏️ Creative Mode
          </h2>
          <p className="text-lg text-green-300 font-bold bg-black/60 inline-block px-4 py-1 border-2 border-green-600"
            style={{ fontFamily: 'var(--font-mono)' }}>
            AYANK&apos;S 3D MINECRAFT WORLD
          </p>
        </motion.div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-10">

          {/* ── LEFT: Miner Stats ── */}
          <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.7 }} className="space-y-4">

            {/* Level card */}
            <div className="bg-black/70 border-2 border-green-600 p-5 shadow-[4px_4px_0_rgba(0,0,0,0.8)]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-green-400 font-black text-xs tracking-widest uppercase" style={{ fontFamily: 'var(--font-mono)' }}>MINER LEVEL</span>
                <span className="text-yellow-400 font-black text-xs" style={{ fontFamily: 'var(--font-mono)' }}>{LEVEL_NAMES[level]}</span>
              </div>
              <motion.div key={level} initial={{ scale: 1.3 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }}
                className="text-5xl font-black text-white mb-2" style={{ fontFamily: 'var(--font-mono)', textShadow: '3px 3px 0 #000' }}>
                LV.{level}
              </motion.div>
              {/* XP Bar */}
              <div className="text-xs text-white/50 mb-1 font-mono">{currentXp} / {nextLevelXp} XP</div>
              <div className="h-4 bg-black/60 border border-green-900 relative overflow-hidden">
                <motion.div className="h-full" style={{ background: 'linear-gradient(90deg, #16a34a, #4ade80)' }}
                  animate={{ width: `${xpPct}%` }} transition={{ type: 'spring', bounce: 0.2 }} />
                <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(90deg,transparent,transparent_8px,rgba(0,0,0,0.4)_8px,rgba(0,0,0,0.4)_9px)]" />
              </div>
              <div className="mt-2 text-xs text-white/40 font-mono">Total XP: {xp}</div>
            </div>

            {/* Inventory */}
            <div className="bg-black/70 border-2 border-gray-600 p-4 shadow-[4px_4px_0_rgba(0,0,0,0.8)]">
              <div className="text-gray-400 font-black text-xs tracking-widest uppercase mb-3" style={{ fontFamily: 'var(--font-mono)' }}>INVENTORY</div>
              <div className="grid grid-cols-4 gap-2">
                {BLOCKS.map(b => {
                  const count = inventory[b.id] ?? 0;
                  return (
                    <motion.div key={b.id} animate={count > 0 ? { scale: [1, 1.1, 1] } : {}} transition={{ duration: 0.2 }}
                      className="relative flex flex-col items-center justify-center aspect-square border-2 bg-black/50"
                      style={{ borderColor: count > 0 ? b.border : '#333', boxShadow: count > 0 ? `0 0 8px ${b.color}55` : 'none' }}>
                      <span className="text-xl">{b.emoji}</span>
                      <span className="absolute bottom-0.5 right-1 text-[10px] font-black text-white" style={{ fontFamily: 'var(--font-mono)', textShadow: '1px 1px 0 #000' }}>
                        {count > 0 ? count : ''}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Achievements */}
            <div className="bg-black/70 border-2 border-yellow-700 p-4 shadow-[4px_4px_0_rgba(0,0,0,0.8)]">
              <div className="text-yellow-400 font-black text-xs tracking-widest uppercase mb-3 flex items-center gap-2"
                style={{ fontFamily: 'var(--font-mono)' }}><Trophy className="w-4 h-4" /> ACHIEVEMENTS</div>
              {[
                { id: 'first_mine',    label: 'First Blood',     icon: '⛏️' },
                { id: 'ten_blocks',    label: '10 Blocks',       icon: '🏅' },
                { id: 'first_diamond', label: 'Diamond Found',   icon: '💎' },
                { id: 'all_types',     label: 'Complete Set',    icon: '🦄' },
              ].map(a => (
                <div key={a.id} className="flex items-center gap-2 py-1 border-b border-white/5 last:border-0">
                  <span className="text-lg">{achievements.has(a.id) ? a.icon : '🔒'}</span>
                  <span className={`text-xs font-black ${achievements.has(a.id) ? 'text-yellow-300' : 'text-white/30'}`}
                    style={{ fontFamily: 'var(--font-mono)' }}>{a.label}</span>
                  {achievements.has(a.id) && <span className="ml-auto text-green-400 text-xs">✓</span>}
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── CENTER: Mining Grid ── */}
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }} className="flex flex-col items-center gap-4">

            <div className="text-center">
              <motion.button
                onClick={() => setGameOpen(true)}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="w-full mb-2 flex items-center justify-center gap-3 px-6 py-3 font-black text-black text-sm border-b-4 border-r-4 border-green-900 cursor-pointer"
                style={{ fontFamily: 'var(--font-mono)', background: 'linear-gradient(135deg, #22c55e, #16a34a)', boxShadow: '4px 4px 0 rgba(0,0,0,0.6)' }}
              >
                <span className="text-xl">⛏</span>
                PLAY FULL 3D GAME
                <span className="text-xl">🎮</span>
              </motion.button>
          <p className="text-green-300 text-sm font-black mb-1" style={{ fontFamily: 'var(--font-mono)' }}>⛏️ CLICK BLOCKS TO MINE!</p>
              <p className="text-white/40 text-xs font-mono">Harder blocks need multiple hits</p>
            </div>

            {/* Pickaxe swing indicator */}
            <motion.div animate={swinging ? { rotate: [-20, 30], scale: [1, 1.15] } : { rotate: 0, scale: 1 }}
              transition={{ duration: 0.15 }} className="text-4xl select-none">
              ⛏️
            </motion.div>

            {/* Mining grid 6×4 */}
            <div className="grid grid-cols-6 gap-1 p-3 bg-black/60 border-4 border-gray-700 shadow-[8px_8px_0_rgba(0,0,0,0.8)]">
              {grid.map(cell => (
                <motion.button key={cell.id} onClick={(e) => mineBlock(cell.id, e)}
                  whileTap={{ scale: 0.85 }}
                  disabled={cell.mined}
                  className="relative w-12 h-12 border-2 overflow-hidden flex items-center justify-center text-xl cursor-pointer transition-all"
                  style={{
                    background: cell.mined ? '#111' : cell.block.bg,
                    borderTopColor: cell.mined ? '#222' : `${cell.block.border}cc`,
                    borderLeftColor: cell.mined ? '#222' : `${cell.block.border}cc`,
                    borderBottomColor: cell.mined ? '#111' : '#00000066',
                    borderRightColor:  cell.mined ? '#111' : '#00000066',
                    boxShadow: cell.mined ? 'none' : `inset 0 0 6px ${cell.block.color}33`,
                    imageRendering: 'pixelated',
                  }}>
                  {cell.mined ? (
                    <motion.div initial={{ scale: 0, rotate: 90 }} animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', bounce: 0.4 }} className="text-gray-700 text-xl">✕</motion.div>
                  ) : (
                    <>
                      <span className="select-none">{cell.block.emoji}</span>
                      {/* Crack overlay */}
                      {cell.cracked > 0 && (
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-xs font-black text-white/80"
                          style={{ textShadow: '1px 1px 0 #000' }}>
                          {'💥'.slice(0, cell.cracked)}
                        </div>
                      )}
                    </>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Block legend */}
            <div className="grid grid-cols-4 gap-2 w-full">
              {BLOCKS.map(b => (
                <div key={b.id} className="flex items-center gap-1 text-xs text-white/50 font-mono">
                  <span>{b.emoji}</span>
                  <span className="truncate">{b.name}</span>
                  <span className="ml-auto text-yellow-500">+{b.xp}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── RIGHT: Stats + Info ── */}
          <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }} className="space-y-4">

            {/* Quick stats */}
            {[
              { icon: Hammer, label: 'Builder Mode', value: 'MASTER',    color: '#facc15' },
              { icon: Heart,  label: 'Fav Mob',      value: 'AXOLOTL',   color: '#f472b6' },
              { icon: User,   label: 'Character',    value: 'STEVE',     color: '#60a5fa' },
              { icon: Zap,    label: 'Blocks Mined', value: String(Object.values(inventory).reduce((a,b)=>a+b,0)), color: '#4ade80' },
            ].map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="flex items-center gap-3 bg-black/60 border-2 border-gray-700 px-4 py-3 shadow-[4px_4px_0_rgba(0,0,0,0.6)]">
                  <Icon className="w-5 h-5 flex-shrink-0" style={{ color: s.color }} />
                  <span className="text-gray-400 font-mono text-xs uppercase tracking-widest flex-1">{s.label}:</span>
                  <motion.span key={s.value} initial={{ scale: 1.2 }} animate={{ scale: 1 }}
                    className="font-black font-mono text-sm" style={{ color: s.color }}>{s.value}</motion.span>
                </div>
              );
            })}

            {/* Info cards */}
            {[
              { icon: Hammer, title: 'Builder Mode', color: '#facc15', borderColor: '#ca8a04',
                text: "Give me stone bricks and oak wood and I'll build a castle. Designing structures from scratch is my superpower." },
              { icon: Heart,  title: 'Favorite Mob', color: '#f472b6', borderColor: '#db2777',
                text: 'The Pink Axolotl is the best! Cute AND helps fight the Drowned underwater.' },
              { icon: User,   title: 'The Hero',     color: '#60a5fa', borderColor: '#0284c7',
                text: 'Playing as Steve — exploring caves, mining diamonds, surviving creeper nights.' },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div key={card.title} initial={{ opacity: 0, scale: 0.92 }} whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }} whileHover={{ y: -4 }}
                  onClick={() => playClick()}
                  className="bg-[#c6c6c6] border-t-4 border-l-4 border-t-white border-l-white border-b-4 border-r-4 border-b-[#555] border-r-[#555] p-4 shadow-[6px_6px_0_rgba(0,0,0,0.5)] cursor-pointer">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-5 h-5" style={{ color: card.borderColor }} />
                    <h3 className="text-base font-black text-slate-900 font-mono uppercase tracking-wider">{card.title}</h3>
                  </div>
                  <p className="text-slate-800 font-bold text-xs leading-relaxed">{card.text}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* ── 3D Models ── */}
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.7 }} className="mb-6">
          <h3 className="text-2xl font-black text-green-400 text-center mb-6 font-mono tracking-wider"
            style={{ textShadow: '2px 2px 0 #000' }}>
            ▶ 3D COLLECTION
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MODELS.map((model, index) => {
              const Icon = model.icon;
              return (
                <motion.div key={model.id} initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.7, delay: index * 0.15 }}
                  whileHover={{ y: -8 }} onClick={() => playClick()}
                  className="flex flex-col cursor-pointer"
                  style={{ filter: `drop-shadow(0 8px 24px ${model.glowColor})` }}>
                  <div className="bg-[#1a1a2e] border-t-4 border-l-4 border-b-4 border-r-4 shadow-[8px_8px_0_rgba(0,0,0,0.7)]"
                    style={{ borderTopColor: model.borderColor, borderLeftColor: model.borderColor, borderBottomColor: '#111', borderRightColor: '#111' }}>
                    <div className="relative w-full overflow-hidden" style={{ aspectRatio: '4/3' }}>
                      <iframe title={model.title}
                        src={`https://sketchfab.com/models/${model.modelId}/embed?ui_theme=dark&autostart=1&preload=1&ui_infos=0&ui_watermark_link=0`}
                        frameBorder="0" allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen
                        className="absolute inset-0 w-full h-full" />
                    </div>
                    <div className="p-4 border-t-2 border-black/40">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-xs font-black px-2 py-0.5 border border-current" style={{ color: model.borderColor }}>[{model.tag}]</span>
                        <span className="text-xs text-gray-400 font-mono">{model.badge}</span>
                      </div>
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className="w-4 h-4" style={{ color: model.borderColor }} />
                        <h3 className="font-black font-mono text-base uppercase tracking-wider text-white drop-shadow-[2px_2px_0_rgba(0,0,0,1)]">{model.title}</h3>
                      </div>
                      <p className="text-gray-300 text-xs font-bold leading-relaxed">{model.desc}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

      </div>

      {/* ── Game Overlay Modal ── */}
      <AnimatePresence>
        {gameOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="game-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[9998]"
              style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(4px)' }}
              onClick={() => setGameOpen(false)}
            />

            {/* Modal window */}
            <motion.div
              key="game-modal"
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed z-[9999] flex flex-col"
              style={{
                top: '3%', left: '3%', right: '3%', bottom: '3%',
                border: '3px solid #22c55e',
                boxShadow: '0 0 60px rgba(34,197,94,0.3), 8px 8px 0 rgba(0,0,0,0.8)',
              }}
            >
              {/* Title bar */}
              <div
                className="flex items-center justify-between px-4 py-2 flex-shrink-0 select-none"
                style={{ background: '#0a0f0a', borderBottom: '2px solid #22c55e', fontFamily: 'var(--font-mono)' }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">⛏</span>
                  <span className="text-green-400 font-black text-sm tracking-widest">AYANK-CRAFT 3D</span>
                  <span className="text-green-800 text-xs hidden sm:block">— Real-time WebGL Minecraft</span>
                </div>
                <motion.button
                  onClick={() => setGameOpen(false)}
                  whileHover={{ scale: 1.1, background: 'rgba(239,68,68,0.25)' }}
                  whileTap={{ scale: 0.9 }}
                  className="flex items-center gap-2 px-4 py-1.5 font-black text-xs border-2 border-red-600 text-red-400 cursor-pointer"
                  style={{ fontFamily: 'var(--font-mono)', background: 'rgba(239,68,68,0.1)' }}
                >
                  ✕ CLOSE
                </motion.button>
              </div>

              {/* Game */}
              <iframe
                src="/games/ayank-craft3d_Game.html"
                title="Ayank-Craft 3D"
                className="flex-1 w-full border-0"
                allow="pointer-lock; fullscreen"
                style={{ display: 'block', background: '#000' }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
