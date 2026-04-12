'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useProfile, PROFILES, ProfileId } from '../context/ProfileContext';
import { validateLogin } from '../config/users';
import { playAccessGranted, playError, playClick } from '../lib/sounds';

type Phase = 'login' | 'granted' | 'done';

export default function KidSecretLogin() {
  const { setProfile, isLoggedIn } = useProfile();
  const [phase, setPhase] = useState<Phase>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [grantedProfile, setGrantedProfile] = useState<ProfileId | null>(null);
  const [stars, setStars] = useState<{ top: string; left: string; size: number; dur: number; delay: number }[]>([]);
  const usernameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isLoggedIn && phase === 'done') {
      setPhase('login');
      setUsername('');
      setPassword('');
      setError('');
      setGrantedProfile(null);
    }
  }, [isLoggedIn, phase]);

  useEffect(() => {
    setStars(
      Array.from({ length: 60 }, () => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        size: Math.random() * 3 + 1,
        dur: Math.random() * 3 + 2,
        delay: Math.random() * 4,
      }))
    );
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const profileId = validateLogin(username, password);

    if (profileId) {
      playAccessGranted();
      setGrantedProfile(profileId);
      setPhase('granted');
      setTimeout(() => {
        setProfile(PROFILES[profileId]);
        setPhase('done');
      }, 3200);
    } else {
      playError();
      setShake(true);
      setError('❌ Wrong username or password! Try again...');
      setTimeout(() => setShake(false), 600);
      setPassword('');
      usernameRef.current?.focus();
    }
  };

  const profile = grantedProfile ? PROFILES[grantedProfile] : null;

  const profileColors: Record<ProfileId, { ring: string; glow: string; badge: string }> = {
    eeshan: { ring: 'border-violet-400', glow: '#a855f7', badge: 'bg-violet-600' },
    arya:   { ring: 'border-emerald-400', glow: '#10b981', badge: 'bg-emerald-600' },
    ayaan:  { ring: 'border-sky-400', glow: '#0ea5e9', badge: 'bg-sky-600' },
    ayank:  { ring: 'border-cyan-400', glow: '#06b6d4', badge: 'bg-cyan-600' },
  };

  if (phase === 'done') return null;

  return (
    <AnimatePresence>
      <motion.div
        key="login-overlay"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.1 }}
        transition={{ duration: 0.7 }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
        style={{ background: 'radial-gradient(ellipse at 50% 40%, #0d0a2e 0%, #020008 100%)' }}
      >
        {/* Starfield */}
        <div className="absolute inset-0 pointer-events-none">
          {stars.map((s, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white"
              style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
              animate={{ opacity: [0.1, 0.9, 0.1], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: s.dur, repeat: Infinity, delay: s.delay }}
            />
          ))}
        </div>

        {/* Nebula blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-purple-900/20 blur-3xl" />
          <div className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full bg-blue-900/20 blur-3xl" />
          <div className="absolute top-2/3 left-1/2 w-72 h-72 rounded-full bg-indigo-900/20 blur-3xl" />
        </div>

        <AnimatePresence mode="wait">
          {phase === 'login' && (
            <motion.div
              key="login-form"
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -40, scale: 0.9 }}
              transition={{ type: 'spring', bounce: 0.3, duration: 0.8 }}
              className="relative z-10 flex flex-col items-center max-w-md w-full px-6"
            >
              {/* Logo / Title */}
              <motion.div
                animate={{ y: [-8, 8, -8] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="text-7xl mb-4"
              >
                🔐
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-4xl md:text-5xl font-black text-center mb-1"
                style={{
                  fontFamily: 'var(--font-display)',
                  background: 'linear-gradient(135deg, #c084fc, #60a5fa, #34d399)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Ayank&apos;s Multiverse
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-indigo-300 text-sm font-medium tracking-widest uppercase mb-8 text-center"
              >
                A special place for Ayank&apos;s friends 🌟
              </motion.p>

              {/* Login card */}
              <motion.div
                animate={shake ? { x: [-10, 10, -8, 8, -4, 4, 0] } : {}}
                transition={{ duration: 0.5 }}
                className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl"
              >
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  {/* Username */}
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl pointer-events-none">👤</div>
                    <input
                      ref={usernameRef}
                      type="text"
                      value={username}
                      onChange={e => { setUsername(e.target.value); setError(''); }}
                      placeholder="Your name (ayank, eeshan...)"
                      autoFocus
                      autoComplete="username"
                      suppressHydrationWarning
                      className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-lg font-mono focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30 transition-all"
                    />
                  </div>

                  {/* Password */}
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl pointer-events-none">✨</div>
                    <input
                      type="password"
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(''); }}
                      placeholder="Secret password..."
                      autoComplete="current-password"
                      suppressHydrationWarning
                      className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-lg font-mono tracking-widest focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30 transition-all"
                    />
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-red-400 text-sm text-center font-medium"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="submit"
                    onClick={() => playClick()}
                    whileHover={{ scale: 1.03, boxShadow: '0 0 30px rgba(168, 85, 247, 0.5)' }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full py-4 rounded-2xl font-bold text-lg text-white tracking-wide transition-all"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}
                  >
                    🚀 Enter My World
                  </motion.button>
                </form>
              </motion.div>

              {/* Hint */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                transition={{ delay: 1.2 }}
                className="mt-6 text-xs text-indigo-400 text-center"
              >
                Only Ayank&apos;s special friends can enter 🌟
              </motion.p>
            </motion.div>
          )}

          {phase === 'granted' && profile && (
            <motion.div
              key="access-granted"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.3 }}
              transition={{ type: 'spring', bounce: 0.4, duration: 0.8 }}
              className="relative z-10 flex flex-col items-center gap-6 px-6 text-center"
            >
              {/* Explosion rings */}
              <motion.div
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 8, opacity: 0 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className="absolute w-32 h-32 rounded-full border-2"
                style={{ borderColor: profileColors[profile.id].glow }}
              />
              <motion.div
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 12, opacity: 0 }}
                transition={{ duration: 2, ease: 'easeOut', delay: 0.2 }}
                className="absolute w-20 h-20 rounded-full border"
                style={{ borderColor: profileColors[profile.id].glow }}
              />

              {/* Emoji avatar */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', bounce: 0.6, duration: 1, delay: 0.2 }}
                className="text-8xl"
              >
                {profile.emoji}
              </motion.div>

              {/* ACCESS GRANTED text */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div
                  className="text-2xl font-black tracking-widest uppercase mb-1"
                  style={{
                    color: profileColors[profile.id].glow,
                    textShadow: `0 0 20px ${profileColors[profile.id].glow}, 0 0 40px ${profileColors[profile.id].glow}`,
                  }}
                >
                  ✅ Access Granted
                </div>
                <div className="text-white/60 text-sm tracking-wider uppercase">
                  Identity Confirmed
                </div>
              </motion.div>

              {/* Welcome message */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8, type: 'spring' }}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-8 py-5"
              >
                <p className="text-3xl font-black text-white mb-1">
                  {profile.greeting}
                </p>
                <p className="text-lg text-white/70 italic">{profile.tagline}</p>
              </motion.div>

              {/* Loading bar */}
              <motion.div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden mt-2">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2.5, ease: 'linear', delay: 0.3 }}
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${profileColors[profile.id].glow}, #fff)` }}
                />
              </motion.div>
              <p className="text-white/40 text-xs tracking-widest uppercase">Loading your universe...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}
