'use client';

import { motion, useAnimation } from 'motion/react';
import { Rocket, Star, Orbit } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

export default function SpaceSection() {
  const [isLaunched, setIsLaunched] = useState(false);
  const controls = useAnimation();

  const handleLaunch = async () => {
    if (isLaunched) return;
    setIsLaunched(true);
    await controls.start({
      y: -1000,
      x: 500,
      rotate: 45,
      transition: { duration: 2, ease: 'easeIn' }
    });
    // Reset after a delay
    setTimeout(() => {
      controls.set({ y: 0, x: 0, rotate: 0 });
      setIsLaunched(false);
    }, 3000);
  };

  return (
    <section id="space" className="relative min-h-screen py-24 px-4 overflow-hidden flex flex-col items-center">
      <div className="max-w-6xl mx-auto w-full z-10">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 relative"
        >
          <h2 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300 mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Mission Control
          </h2>
          <p className="text-xl md:text-2xl text-indigo-200 font-medium">Exploring the final frontier!</p>
          
          {/* Decorative orbit */}
          <Orbit className="absolute -top-10 -right-10 w-32 h-32 text-white/10 animate-spin-slow" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          
          {/* Left Column: Polaroid & Planets */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            {/* Floating Planets */}
            <motion.div
              animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-gradient-to-br from-orange-500 to-red-600 shadow-[0_0_30px_rgba(239,68,68,0.5)] z-0"
            />
            <motion.div
              animate={{ y: [0, 20, 0], rotate: [0, -10, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -bottom-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br from-yellow-400 to-orange-300 shadow-[0_0_40px_rgba(250,204,21,0.4)] z-0 border-4 border-orange-200/30"
            />

            {/* Polaroid Frame */}
            <div className="relative z-10 bg-white p-4 pb-16 rounded-sm shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-300 max-w-sm mx-auto">
              <div className="relative overflow-hidden bg-slate-200" style={{ aspectRatio: '900/556' }}>
                <Image
                  src="/nasa-space-centre.webp"
                  alt="NASA Space Center Houston"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <p className="absolute bottom-4 left-0 w-full text-center text-slate-800 font-bold text-xl" style={{ fontFamily: 'var(--font-display)' }}>
                NASA Space Center
              </p>
              {/* Sticker */}
              <div className="absolute -top-6 -right-6 bg-yellow-400 text-slate-900 font-black px-4 py-2 rounded-full transform rotate-12 shadow-lg border-2 border-white">
                TOP SECRET
              </div>
            </div>
          </motion.div>

          {/* Right Column: Content & Interaction */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-8"
          >
            <div className="bg-slate-900/60 backdrop-blur-md border border-indigo-500/30 p-8 rounded-3xl shadow-xl hover:shadow-indigo-500/20 transition-shadow">
              <h3 className="text-2xl font-bold text-orange-400 mb-3 flex items-center gap-2">
                <Star className="w-6 h-6 fill-orange-400" />
                NASA Overnight
              </h3>
              <p className="text-indigo-100 leading-relaxed">
                My mission to the NASA Space Center in Houston. I stayed overnight and saw where the real astronauts train!
              </p>
            </div>

            <div className="bg-slate-900/60 backdrop-blur-md border border-indigo-500/30 p-8 rounded-3xl shadow-xl hover:shadow-indigo-500/20 transition-shadow">
              <h3 className="text-2xl font-bold text-cyan-400 mb-3 flex items-center gap-2">
                <Star className="w-6 h-6 fill-cyan-400" />
                Space Facts
              </h3>
              <p className="text-indigo-100 leading-relaxed">
                I’ve studied the rings of Saturn and the red dust of Mars. Did you know a day on Venus is longer than a year on Venus?
              </p>
            </div>

            {/* Launch Interaction */}
            <div className="pt-8 flex flex-col items-center md:items-start relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLaunch}
                disabled={isLaunched}
                className="group relative px-8 py-4 bg-gradient-to-r from-red-600 to-orange-500 text-white font-black text-xl rounded-2xl overflow-hidden shadow-[0_0_20px_rgba(239,68,68,0.5)] disabled:opacity-50"
              >
                <span className="relative z-10 flex items-center gap-2">
                  INITIATE LAUNCH
                </span>
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform" />
              </motion.button>

              {/* The Rocket */}
              <motion.div
                animate={controls}
                initial={{ y: 0, x: 0, rotate: 0 }}
                className="absolute -bottom-16 right-0 md:right-1/4 pointer-events-none z-50"
              >
                <Rocket className="w-20 h-20 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
                {isLaunched && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute top-full left-1/2 -translate-x-1/2 w-8 h-24 bg-gradient-to-b from-orange-500 via-yellow-400 to-transparent blur-md"
                  />
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
