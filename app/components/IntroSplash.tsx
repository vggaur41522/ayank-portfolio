'use client';

import { motion, AnimatePresence } from 'motion/react';
import { Rocket } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function IntroSplash() {
  const [isVisible, setIsVisible] = useState(true);
  const [stars, setStars] = useState<{top: string, left: string, duration: number, delay: number}[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 2500); // 1.5s animation + 1s hold
    
    // eslint-disable-next-line
    setStars([...Array(20)].map(() => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      duration: Math.random() * 2 + 1,
      delay: Math.random() * 2,
    })));

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -100 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-indigo-950 text-white overflow-hidden"
        >
          <motion.div
            initial={{ y: 200, scale: 0.5, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.5, duration: 1 }}
            className="flex flex-col items-center"
          >
            <motion.div
              animate={{ y: [-10, 10, -10] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            >
              <Rocket className="w-32 h-32 text-orange-500 mb-8" />
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="text-5xl md:text-7xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-orange-400"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Ayank Gaur
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.5 }}
              className="mt-4 text-xl md:text-2xl text-indigo-200 font-medium tracking-wide"
            >
              Multiverse Explorer
            </motion.p>
          </motion.div>

          {/* Stars background effect */}
          <div className="absolute inset-0 pointer-events-none">
            {stars.map((star, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-white rounded-full"
                style={{
                  top: star.top,
                  left: star.left,
                }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: star.duration,
                  repeat: Infinity,
                  delay: star.delay,
                }}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
