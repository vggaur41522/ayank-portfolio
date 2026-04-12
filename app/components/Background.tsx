'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { useEffect, useState } from 'react';

export default function Background() {
  const { scrollYProgress } = useScroll();
  const [mounted, setMounted] = useState(false);
  const [stars, setStars] = useState<{top: string, left: string, duration: number, delay: number}[]>([]);
  const [fireflies, setFireflies] = useState<{top: string, left: string, x: number, duration: number, delay: number}[]>([]);

  useEffect(() => {
    // eslint-disable-next-line
    setMounted(true);
    
    const newStars = [...Array(50)].map(() => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2,
    }));
    // eslint-disable-next-line
    setStars(newStars);

    const newFireflies = [...Array(30)].map(() => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      x: Math.random() * 20 - 10,
      duration: Math.random() * 4 + 3,
      delay: Math.random() * 3,
    }));
    // eslint-disable-next-line
    setFireflies(newFireflies);
  }, []);

  // Space to Nature transition
  const spaceOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const natureOpacity = useTransform(scrollYProgress, [0.2, 0.5], [0, 1]);
  const iceCreamOpacity = useTransform(scrollYProgress, [0.4, 0.7], [0, 1]);
  const minecraftOpacity = useTransform(scrollYProgress, [0.6, 0.9], [0, 1]);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-slate-950">
      {/* Space Layer */}
      <motion.div
        style={{ opacity: spaceOpacity }}
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900 via-slate-900 to-black"
      >
        <div className="absolute inset-0 opacity-30 bg-[url('https://picsum.photos/seed/nebula/1920/1080')] bg-cover bg-center mix-blend-screen" />
        {/* Twinkling stars */}
        {stars.map((star, i) => (
          <motion.div
            key={`star-${i}`}
            className="absolute w-1 h-1 bg-white rounded-full"
            style={{
              top: star.top,
              left: star.left,
            }}
            animate={{
              opacity: [0.2, 1, 0.2],
              scale: [0.5, 1.5, 0.5],
            }}
            transition={{
              duration: star.duration,
              repeat: Infinity,
              delay: star.delay,
            }}
          />
        ))}
      </motion.div>

      {/* Nature Layer */}
      <motion.div
        style={{ opacity: natureOpacity }}
        className="absolute inset-0 bg-gradient-to-b from-emerald-900 to-teal-950"
      >
        <div className="absolute inset-0 opacity-20 bg-[url('https://picsum.photos/seed/forest/1920/1080')] bg-cover bg-center mix-blend-overlay" />
        {/* Fireflies */}
        {fireflies.map((firefly, i) => (
          <motion.div
            key={`firefly-${i}`}
            className="absolute w-2 h-2 bg-yellow-300 rounded-full blur-[2px]"
            style={{
              top: firefly.top,
              left: firefly.left,
            }}
            animate={{
              y: [0, -20, 0],
              x: [0, firefly.x, 0],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: firefly.duration,
              repeat: Infinity,
              delay: firefly.delay,
            }}
          />
        ))}
      </motion.div>

      {/* Ice Cream Layer */}
      <motion.div
        style={{ opacity: iceCreamOpacity }}
        className="absolute inset-0 bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-400"
      >
        <div className="absolute inset-0 opacity-30 bg-[url('https://picsum.photos/seed/sprinkles/1920/1080')] bg-cover bg-center mix-blend-overlay" />
      </motion.div>

      {/* Minecraft Layer */}
      <motion.div
        style={{ opacity: minecraftOpacity }}
        className="absolute inset-0 bg-gradient-to-b from-sky-400 to-green-600"
      >
        {/* Pixelated overlay effect */}
        <div className="absolute inset-0 opacity-20 bg-[url('https://picsum.photos/seed/blocks/1920/1080')] bg-cover bg-center mix-blend-multiply" style={{ imageRendering: 'pixelated' }} />
      </motion.div>
    </div>
  );
}
