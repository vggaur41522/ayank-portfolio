import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ayank-Craft 3D — Play Now',
  description: 'Real-time 3D Minecraft built with Three.js & WebGL',
};

export default function MinecraftGamePage() {
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000', display: 'flex', flexDirection: 'column' }}>
      <iframe
        src="/games/ayank-craft3d_Game.html"
        title="Ayank-Craft 3D"
        style={{ flex: 1, width: '100%', border: 'none', display: 'block' }}
        allow="pointer-lock; fullscreen"
      />
    </div>
  );
}
