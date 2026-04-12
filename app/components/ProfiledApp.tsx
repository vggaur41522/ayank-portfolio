'use client';

import { useProfile } from '../context/ProfileContext';
import Background from './Background';
import Navigation from './Navigation';
import HeroSection from './HeroSection';
import SpaceSection from './SpaceSection';
import NatureSection from './NatureSection';
import IceCreamSection from './IceCreamSection';
import MinecraftSection from './MinecraftSection';
import FriendsSection from './FriendsSection';
import GameSection from './GameSection';
import ProfileBanner from './ProfileBanner';
import ChatSection from './ChatSection';

function Footer() {
  return (
    <footer className="relative z-10 py-10 text-center border-t border-white/10">
      <div className="max-w-2xl mx-auto px-4 flex flex-col items-center gap-3">
        <div className="text-3xl">⛏️ 🚀 🌸 🦅</div>
        <p className="text-white/50 text-sm leading-relaxed">
          This website was lovingly created by{' '}
          <span className="text-cyan-400 font-bold">Ayank Gaur</span>{' '}
          for his amazing friends —{' '}
          <span className="text-violet-400 font-semibold">Eeshan</span>,{' '}
          <span className="text-emerald-400 font-semibold">Arya</span>, and{' '}
          <span className="text-sky-400 font-semibold">Ayaan</span>.
        </p>
        <p className="text-white/25 text-xs tracking-widest uppercase">
          Ayank&apos;s Multiverse Explorer · Built with ❤️
        </p>
      </div>
    </footer>
  );
}

export default function ProfiledApp() {
  const { isLoggedIn } = useProfile();

  if (!isLoggedIn) return null;

  return (
    <>
      <Background />
      <Navigation />
      <ProfileBanner />
      <div className="relative z-10">
        <HeroSection />
        <GameSection />
        <SpaceSection />
        <NatureSection />
        <IceCreamSection />
        <MinecraftSection />
        <FriendsSection />
        <ChatSection />
        <Footer />
      </div>
    </>
  );
}
