'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useProfile } from '../context/ProfileContext';
import { ProfileId } from '../context/ProfileContext';

interface ProfilePictureModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileId: ProfileId;
}

export default function ProfilePictureModal({ isOpen, onClose, profileId }: ProfilePictureModalProps) {
  const { setProfilePicture, getProfilePicture } = useProfile();
  const [preview, setPreview] = useState<string | null>(getProfilePicture(profileId));
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setPreview(base64);
      setProfilePicture(profileId, base64);
      setLoading(false);
      setTimeout(onClose, 500);
    };
    reader.readAsDataURL(file);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-white/20 rounded-3xl p-8 max-w-sm w-full shadow-2xl"
          >
            <h3 className="text-white font-bold text-xl mb-4">Update Profile Picture</h3>
            
            <div className="flex flex-col items-center gap-4">
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-24 h-24 rounded-full object-cover border-2 border-white/20"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center text-white/40">
                  📷
                </div>
              )}

              <button
                onClick={() => inputRef.current?.click()}
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/40 border border-cyan-500/50 text-cyan-300 font-semibold transition-all disabled:opacity-50"
              >
                {loading ? 'Uploading...' : 'Choose Photo'}
              </button>

              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              <p className="text-white/40 text-xs text-center">
                JPG, PNG up to 5MB
              </p>

              <button
                onClick={onClose}
                className="w-full mt-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium transition-all"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
