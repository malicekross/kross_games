import React, { useState } from 'react';
import { Anchor } from 'lucide-react';
import { LoadedIntroCopy } from '../data/storyLoader';

interface IntroOverlayProps {
  intro: LoadedIntroCopy;
  onWake: () => void;
}

export const IntroOverlay: React.FC<IntroOverlayProps> = ({
  intro,
  onWake,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#03131d]/92 p-4 backdrop-blur-md"
    >
      <div className="sea-glass my-auto w-full max-w-2xl overflow-hidden rounded-xl shadow-2xl">
        {/* Artwork Hero Frame */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-[#041b27] via-[#073142] to-[#03131d]">
          {!imgFailed ? (
            <img
              src={intro.imagePath}
              alt={intro.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
              <Anchor className="h-10 w-10 text-[#22d3ee]" aria-hidden="true" />
              <span className="font-display text-lg font-semibold text-cyan-100">
                {intro.title}
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#072433] via-[#072433]/25 to-transparent" />
          <div className="absolute bottom-3 left-5 right-5">
            <div className="text-xs font-medium text-[#eab308]">
              {intro.kicker}
            </div>
            <h1
              id="intro-title"
              className="font-display text-2xl font-bold tracking-tight text-cyan-50 sm:text-3xl"
            >
              {intro.title}
            </h1>
          </div>
        </div>

        {/* Opening Story Copy + Single Primary CTA */}
        <div className="space-y-3.5 px-5 py-5 sm:px-6 sm:py-6">
          <div className="space-y-2.5 text-sm leading-relaxed text-cyan-100/90 sm:text-[15px]">
            {intro.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#164e63]/80 pt-4">
            <span className="font-mono text-xs tabular-nums text-cyan-300/75">
              Life 1 · Age 16.0 · Bilge Deck
            </span>
            <button
              type="button"
              onClick={onWake}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#eab308] px-6 text-sm font-bold text-[#03131d] transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] sm:w-auto"
            >
              <Anchor className="h-4 w-4" aria-hidden="true" />
              <span>{intro.dismissLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
