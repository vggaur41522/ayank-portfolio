import KidSecretLogin from './components/KidSecretLogin';
import ProfiledApp from './components/ProfiledApp';

export default function Home() {
  return (
    <main className="relative min-h-screen selection:bg-pink-500/30">
      <KidSecretLogin />
      <ProfiledApp />
    </main>
  );
}
