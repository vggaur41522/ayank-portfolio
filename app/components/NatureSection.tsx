'use client';

import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Mountain, Compass, X, Play } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

const territories = [
  {
    id: 'yellowstone',
    title: 'Yellowstone',
    desc: 'Watching the geysers and colorful pools.',
    image: 'https://picsum.photos/seed/yellowstone/800/600',
    color: 'from-yellow-400 to-orange-500',
    icon: Compass
  },
  {
    id: 'colorado',
    title: 'Colorado & Estes Park',
    desc: 'Climbing high into the Rocky Mountains.',
    image: 'https://picsum.photos/seed/rockies/800/600',
    color: 'from-emerald-400 to-teal-500',
    icon: Mountain
  },
  {
    id: 'arizona',
    title: 'Arizona',
    desc: 'Seeing the giant layers of the Grand Canyon.',
    image: 'https://picsum.photos/seed/canyon/800/600',
    color: 'from-red-500 to-orange-600',
    icon: MapPin
  },
  {
    id: 'texas',
    title: 'Texas Caverns',
    desc: 'Going deep underground to see the stalactites and stalagmites.',
    image: 'https://picsum.photos/seed/cave/800/600',
    color: 'from-slate-600 to-slate-800',
    icon: Mountain
  }
];

export default function NatureSection() {
  const [showMap, setShowMap] = useState(false);

  return (
    <section id="nature" className="relative min-h-screen py-24 px-4 overflow-hidden flex flex-col items-center">
      <div className="max-w-7xl mx-auto w-full z-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 relative"
        >
          <h2 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-lime-300 mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            The Great Outdoors
          </h2>
          <p className="text-xl md:text-2xl text-emerald-100 font-medium max-w-2xl mx-auto">
            My travel log of the most amazing places on Earth.
          </p>

          {/* Decorative leaves */}
          <motion.div
            animate={{ rotate: [0, 10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-10 -left-10 w-24 h-24 bg-emerald-500/20 rounded-full blur-2xl"
          />
        </motion.div>

        {/* Travel Log Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {territories.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group relative bg-slate-900/40 backdrop-blur-md rounded-3xl overflow-hidden border border-emerald-500/20 shadow-xl hover:shadow-emerald-500/30 transition-all"
              >
                {/* Image Container */}
                <div className="relative h-48 w-full overflow-hidden">
                  <div className="absolute inset-0 bg-slate-800 animate-pulse" />
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  {/* Gradient Overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-t ${item.color} opacity-40 mix-blend-multiply`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />

                  {/* Icon Badge */}
                  <div className="absolute top-4 right-4 bg-white/10 backdrop-blur-md p-2 rounded-full border border-white/20">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 relative">
                  {/* Sticker-style title */}
                  <div className="inline-block bg-emerald-500 text-slate-900 font-black px-3 py-1 rounded-md text-sm uppercase tracking-wider mb-3 transform -rotate-2 shadow-sm border border-emerald-400">
                    {item.title}
                  </div>
                  <p className="text-emerald-50 leading-relaxed font-medium">
                    {item.desc}
                  </p>

                  {/* Decorative stamp */}
                  <div className="absolute bottom-4 right-4 opacity-10 group-hover:opacity-20 transition-opacity transform rotate-12">
                    <MapPin className="w-16 h-16 text-emerald-400" />
                  </div>
                </div>

                {/* Hover Glow */}
                <div className={`absolute inset-0 border-2 border-transparent group-hover:border-emerald-400/50 rounded-3xl transition-colors pointer-events-none`} />
              </motion.div>
            );
          })}
        </div>

        {/* Interactive Map Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-16 text-center"
        >
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(52, 211, 153, 0.3)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowMap(true)}
            className="group relative inline-flex items-center gap-3 px-8 py-4 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 font-bold text-lg rounded-full overflow-hidden transition-all border border-emerald-500/30 backdrop-blur-md"
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            >
              <Compass className="w-6 h-6" />
            </motion.span>
            <span>Open Full Travel Map</span>
            <Play className="w-4 h-4 opacity-60 group-hover:opacity-100 transition-opacity" />
          </motion.button>
        </motion.div>
      </div>

      {/* Travel Map Video Modal */}
      <AnimatePresence>
        {showMap && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
            onClick={() => setShowMap(false)}
          >
            <motion.div
              initial={{ scale: 0.75, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.75, opacity: 0, y: 40 }}
              transition={{ type: 'spring', damping: 22, stiffness: 280 }}
              className="relative w-full max-w-4xl bg-slate-950 rounded-3xl overflow-hidden border border-emerald-500/30 shadow-2xl shadow-emerald-900/50"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-500/20 bg-slate-900/80">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-emerald-300 font-bold tracking-wide">Full Travel Map</span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setShowMap(false)}
                  className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-emerald-300 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Video */}
              <div className="relative bg-black">
                <video
                  src="/travel-map.mp4"
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[70vh] object-contain"
                >
                  Your browser does not support the video tag.
                </video>
                {/* Emerald glow corners */}
                <div className="absolute top-0 left-0 w-16 h-16 bg-emerald-500/10 blur-2xl pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-16 h-16 bg-teal-500/10 blur-2xl pointer-events-none" />
              </div>

              {/* Modal footer */}
              <div className="px-6 py-3 bg-slate-900/60 border-t border-emerald-500/10 text-center">
                <p className="text-emerald-500/60 text-sm font-medium">Click outside or press ✕ to close</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
