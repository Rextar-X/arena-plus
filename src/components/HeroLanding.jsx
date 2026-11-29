// src/components/HeroLanding.jsx
// Premium, minimalist cinematic hero reveal for ARENA+
import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

const LETTERS = ['A', 'R', 'E', 'N', 'A', '+'];

export default function HeroLanding({ onComplete, autoTransition = true }) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [isGlow, setIsGlow] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Sequence timing:
    // Start pure black, then reveal letters one by one
    const startDelay = 400; // ms before 'A' appears
    const letterDelay = 220; // ms between each letter

    const letterTimers = LETTERS.map((_, index) => {
      return setTimeout(() => {
        setRevealedCount(index + 1);
      }, startDelay + index * letterDelay);
    });

    // After all 6 characters appear: add subtle glow/brightness
    const totalRevealTime = startDelay + LETTERS.length * letterDelay;
    const glowTimer = setTimeout(() => {
      setIsGlow(true);
    }, totalRevealTime + 200);

    // Auto transition smoothly into main app after a cinematic pause
    let exitTimer = null;
    let finishTimer = null;

    if (autoTransition) {
      exitTimer = setTimeout(() => {
        setIsExiting(true);
      }, totalRevealTime + 1800);

      finishTimer = setTimeout(() => {
        onComplete();
      }, totalRevealTime + 2600);
    }

    return () => {
      letterTimers.forEach(clearTimeout);
      clearTimeout(glowTimer);
      if (exitTimer) clearTimeout(exitTimer);
      if (finishTimer) clearTimeout(finishTimer);
    };
  }, [autoTransition, onComplete]);

  const handleManualEnter = () => {
    setIsExiting(true);
    setTimeout(() => {
      onComplete();
    }, 600);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#000000] flex flex-col items-center justify-center select-none transition-opacity duration-800 ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Skip / Enter button in top corner for instant access */}
      <button
        onClick={handleManualEnter}
        className="absolute top-6 right-8 text-xs font-semibold text-[#a3e635] hover:text-[#bef264] transition-colors duration-200 tracking-wider flex items-center gap-1.5"
      >
        <span>Enter</span>
        <ArrowRight size={13} />
      </button>

      {/* Main Centered Hero Wordmark */}
      <div className="flex items-center justify-center">
        <h1
          className={`flex items-baseline text-6xl sm:text-8xl md:text-9xl font-bold tracking-[0.14em] sm:tracking-[0.18em] transition-all duration-1000 ${
            isGlow
              ? 'text-[#a3e635] drop-shadow-[0_0_45px_rgba(163,230,53,0.65)]'
              : 'text-[#a3e635]'
          }`}
          style={{
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
          }}
        >
          {LETTERS.map((char, index) => {
            const isRevealed = index < revealedCount;
            const isPlus = char === '+';

            return (
              <span
                key={index}
                className={`inline-block transition-all duration-700 ${
                  isRevealed
                    ? 'opacity-100 translate-y-0 filter-none'
                    : 'opacity-0 translate-y-5 blur-[1px]'
                } ${isPlus ? 'text-[#bef264] font-light text-[0.85em] ml-1 sm:ml-2' : ''}`}
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {char}
              </span>
            );
          })}
        </h1>
      </div>

      {/* Subtle Tagline Fade-in after wordmark is complete */}
      <div
        className={`absolute bottom-16 sm:bottom-20 text-center transition-all duration-1000 ${
          revealedCount >= LETTERS.length
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-3'
        }`}
        style={{
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <p className="text-xs sm:text-sm tracking-[0.25em] text-[#bef264] font-medium uppercase drop-shadow-[0_0_15px_rgba(163,230,53,0.3)]">
          Collect · Connect · Discover
        </p>
      </div>
    </div>
  );
}
