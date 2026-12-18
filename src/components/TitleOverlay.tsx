import { ArrowRight } from 'lucide-react';
import { PROFILE } from '../data/profile';

interface TitleOverlayProps {
  onStart: () => void;
}

export function TitleOverlay({ onStart }: TitleOverlayProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10">
      {/* Warm soft gradient scrim on left side so typography stays legible without obscuring 3D room center */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            'linear-gradient(105deg, rgba(16,14,12,0.82) 0%, rgba(16,14,12,0.44) 38%, rgba(16,14,12,0.06) 72%)',
        }}
      />

      {/* Top minimal crest lockup */}
      <div className="flex items-center gap-3">
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="1.5"
            y="1.5"
            width="33"
            height="33"
            rx="6"
            fill="rgba(22,19,17,0.9)"
            stroke="#d9822b"
            strokeWidth="1.75"
          />
          <path
            d="M9 24V12L14.5 19.5L20 12V24M23.5 12H27C28.4 12 29.5 13 29.5 14.3C29.5 15.6 28.5 16.5 27.1 16.7C28.8 16.9 30 18 30 19.6C30 21.4 28.6 22.8 26.8 22.8H23.5V12Z"
            stroke="#f4efe8"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-sm font-medium tracking-wide text-[#d4cabf]">
          {PROFILE.location}
        </span>
      </div>

      {/* Main title block anchored to left calm third */}
      <div className="max-w-lg">
        <h1
          className="font-display text-5xl font-bold tracking-tight text-[#f4efe8] md:text-6xl"
          style={{ textWrap: 'balance', textShadow: '0 4px 24px rgba(0,0,0,0.45)' }}
        >
          {PROFILE.displayName}
        </h1>
        <p className="mt-3 text-lg font-medium text-[#e5a055]">
          {PROFILE.role} · {PROFILE.specialty}
        </p>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#cfc6ba]">
          Step inside an interactive 3D studio room. Click the monitors, bookshelf, CV stand, framed portrait, phone, switches, or rocket to explore everything up close.
        </p>

        <div className="pointer-events-auto mt-8 flex items-center gap-4">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-lg bg-[#d9822b] px-7 py-3 text-[15px] font-semibold text-[#15120f] transition-colors hover:bg-[#e89440]"
          >
            <span>Explore Room</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Quiet single-line control hint */}
      <div className="text-xs font-medium tracking-wide text-[#bdb2a5]">
        Drag to orbit · Scroll to zoom · Click any object · Press Enter to start
      </div>
    </div>
  );
}
