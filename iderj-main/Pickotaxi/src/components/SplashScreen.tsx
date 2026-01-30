import { useState, useEffect } from 'react';
import pickotaxiLogo from '@/assets/pickotaxi-logo.jpg';

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(onComplete, 500);
    }, 1500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-primary transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Logo */}
      <div className="animate-scale-in">
        <div className="w-32 h-32 rounded-3xl overflow-hidden shadow-2xl mb-6 animate-pulse">
          <img src={pickotaxiLogo} alt="Pickotaxi" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* App Name */}
      <h1 className="text-3xl font-bold text-primary-foreground mb-2 animate-fade-in">
        Pickotaxi
      </h1>
      <p className="text-primary-foreground/70 text-sm animate-fade-in" style={{ animationDelay: '0.2s' }}>
        Your rides, your way
      </p>

      {/* Loading indicator */}
      <div className="mt-8 flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 bg-primary-foreground/80 rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
