'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { useProfile } from '../context/ProfileContext';
import { LogOut, Settings } from 'lucide-react';
import ProfilePictureModal from './ProfilePictureModal';

const profileAccents = {
  eeshan: 'from-violet-600/80 to-purple-800/80 border-violet-500/30',
  arya:   'from-emerald-600/80 to-teal-800/80 border-emerald-500/30',
  ayaan:  'from-sky-600/80 to-blue-800/80 border-sky-500/30',
  ayank:  'from-cyan-600/80 to-slate-800/80 border-cyan-500/30',
};

export default function ProfileBanner() {
  const { profile, setProfile, getProfilePicture, isAdmin } = useProfile();
  const [showPictureModal, setShowPictureModal] = useState(false);

  if (!profile) return null;

  const accent = profileAccents[profile.id];
  const profilePicture = getProfilePicture(profile.id);

  return (
    <>
      <ProfilePictureModal
        isOpen={showPictureModal}
        onClose={() => setShowPictureModal(false)}
        profileId={profile.id}
      />

      <motion.div
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.3, duration: 0.8, delay: 0.3 }}
        className={`fixed top-0 left-0 right-0 z-40 bg-gradient-to-r ${accent} backdrop-blur-xl border-b`}
      >
        <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Profile picture or emoji */}
            <div className="relative group cursor-pointer" onClick={() => setShowPictureModal(true)}>
              {profilePicture ? (
                <img
                  src={profilePicture}
                  alt={profile.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-white/40"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-lg">
                  {profile.emoji}
                </div>
              )}
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Settings className="w-4 h-4 text-white" />
              </div>
            </div>
            
            <div>
              <div className="flex items-center gap-2">
                <span className="text-white font-bold text-sm">{profile.name}&apos;s Universe</span>
                {isAdmin && (
                  <span className="px-2 py-0.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-semibold">
                    👑 Admin
                  </span>
                )}
              </div>
              <span className="text-white/50 text-xs ml-0">— Multiverse Explorer</span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setProfile(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white/70 hover:text-white text-xs font-medium transition-colors"
          >
            <LogOut className="w-3 h-3" />
            Switch Explorer
          </motion.button>
        </div>
      </motion.div>
    </>
  );
}
