'use client';

import { Volume2 } from 'lucide-react';

interface SoundwaveAnimationProps {
  isPlaying: boolean;
  className?: string;
}

export function SoundwaveAnimation({ isPlaying, className = '' }: SoundwaveAnimationProps) {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <Volume2 className={`h-5 w-5 ${isPlaying ? 'text-teal-500' : 'text-gray-400'}`} />

      {isPlaying && (
        <div className="absolute -right-6 flex items-center gap-0.5">
          <div className="soundwave-bar h-3 w-0.5 bg-teal-500" style={{ animationDelay: '0ms' }} />
          <div
            className="soundwave-bar h-4 w-0.5 bg-teal-500"
            style={{ animationDelay: '150ms' }}
          />
          <div
            className="soundwave-bar h-5 w-0.5 bg-teal-500"
            style={{ animationDelay: '300ms' }}
          />
          <div
            className="soundwave-bar h-4 w-0.5 bg-teal-500"
            style={{ animationDelay: '450ms' }}
          />
        </div>
      )}

      <style jsx>{`
        .soundwave-bar {
          animation: soundwave 0.6s ease-in-out infinite;
          transform-origin: center;
        }

        @keyframes soundwave {
          0%,
          100% {
            transform: scaleY(0.3);
            opacity: 0.6;
          }
          50% {
            transform: scaleY(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

export default SoundwaveAnimation;
