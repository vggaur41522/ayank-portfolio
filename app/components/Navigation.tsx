'use client';

import { motion } from 'motion/react';
import { Rocket, Trees, IceCream, Pickaxe, Gamepad2 } from 'lucide-react';
import { useState, useEffect } from 'react';

const navItems = [
  { id: 'game', label: 'Game', icon: Gamepad2, color: 'text-purple-400', bg: 'bg-purple-400/20' },
  { id: 'space', label: 'Space', icon: Rocket, color: 'text-orange-400', bg: 'bg-orange-400/20' },
  { id: 'nature', label: 'Nature', icon: Trees, color: 'text-emerald-400', bg: 'bg-emerald-400/20' },
  { id: 'ice-cream', label: 'Ice Cream', icon: IceCream, color: 'text-pink-400', bg: 'bg-pink-400/20' },
  { id: 'minecraft', label: 'Minecraft', icon: Pickaxe, color: 'text-cyan-400', bg: 'bg-cyan-400/20' },
];

export default function Navigation() {
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      const sections = navItems.map(item => document.getElementById(item.id));
      const scrollPosition = window.scrollY + window.innerHeight / 2;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(navItems[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.8, type: 'spring' }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/80 backdrop-blur-xl border border-white/10 p-2 rounded-full shadow-2xl flex items-center gap-2"
    >
      {navItems.map((item) => {
        const isActive = activeSection === item.id;
        const Icon = item.icon;
        return (
          <motion.button
            key={item.id}
            onClick={() => scrollToSection(item.id)}
            whileHover={{ scale: 1.1, y: -5 }}
            whileTap={{ scale: 0.95 }}
            className={`relative p-3 rounded-full transition-colors duration-300 ${
              isActive ? item.bg : 'hover:bg-white/10'
            }`}
            aria-label={`Scroll to ${item.label}`}
          >
            {isActive && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute inset-0 rounded-full border-2 border-white/20"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              />
            )}
            <Icon className={`w-6 h-6 ${isActive ? item.color : 'text-slate-400'}`} />
            
            {/* Tooltip */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {item.label}
            </div>
          </motion.button>
        );
      })}
    </motion.nav>
  );
}
