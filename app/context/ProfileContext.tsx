'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

export type ProfileId = 'eeshan' | 'arya' | 'ayaan' | 'ayank';

export interface Profile {
  id: ProfileId;
  name: string;
  emoji: string;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
    text: string;
    gradient: string;
    glow: string;
  };
  greeting: string;
  tagline: string;
}

export const PROFILES: Record<ProfileId, Profile> = {
  eeshan: {
    id: 'eeshan',
    name: 'Eeshan',
    emoji: '🚀',
    theme: {
      primary: 'from-violet-500 to-purple-700',
      secondary: 'bg-violet-900/40',
      accent: 'text-violet-300',
      bg: 'bg-violet-950',
      text: 'text-violet-100',
      gradient: 'from-violet-950 via-purple-900 to-indigo-950',
      glow: 'shadow-violet-500/40',
    },
    greeting: 'Welcome aboard, Space Commander Eeshan!',
    tagline: 'Blast off into the cosmos!',
  },
  arya: {
    id: 'arya',
    name: 'Arya',
    emoji: '🌸',
    theme: {
      primary: 'from-emerald-400 to-teal-600',
      secondary: 'bg-emerald-900/40',
      accent: 'text-emerald-300',
      bg: 'bg-emerald-950',
      text: 'text-emerald-100',
      gradient: 'from-emerald-950 via-teal-900 to-green-950',
      glow: 'shadow-emerald-500/40',
    },
    greeting: 'Hello, Nature Guardian Arya!',
    tagline: 'Explore the wonders of our world!',
  },
  ayaan: {
    id: 'ayaan',
    name: 'Ayaan',
    emoji: '🦅',
    theme: {
      primary: 'from-sky-400 to-blue-600',
      secondary: 'bg-sky-900/40',
      accent: 'text-sky-300',
      bg: 'bg-sky-950',
      text: 'text-sky-100',
      gradient: 'from-sky-950 via-blue-900 to-cyan-950',
      glow: 'shadow-sky-500/40',
    },
    greeting: 'Soar high, Sky Explorer Ayaan!',
    tagline: 'The sky is not the limit!',
  },
  ayank: {
    id: 'ayank',
    name: 'Ayank',
    emoji: '⛏️',
    theme: {
      primary: 'from-cyan-400 to-orange-500',
      secondary: 'bg-slate-800/40',
      accent: 'text-cyan-300',
      bg: 'bg-slate-950',
      text: 'text-slate-100',
      gradient: 'from-slate-950 via-cyan-950 to-slate-900',
      glow: 'shadow-cyan-500/40',
    },
    greeting: 'Welcome back, Master Builder Ayank!',
    tagline: 'Build worlds, explore universes!',
  },
};

interface ProfileContextType {
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;
  isLoggedIn: boolean;
}

const ProfileContext = createContext<ProfileContextType>({
  profile: null,
  setProfile: () => {},
  isLoggedIn: false,
});

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);

  return (
    <ProfileContext.Provider value={{ profile, setProfile, isLoggedIn: !!profile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  return useContext(ProfileContext);
}
