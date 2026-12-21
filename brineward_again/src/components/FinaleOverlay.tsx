import React, { useState } from 'react';
import { Compass, RotateCcw } from 'lucide-react';
import { EndingId, STORY_BEATS } from '../data/gameData';
import { LoadedStoryScript } from '../data/storyLoader';
import {
  DerivedGameStats,
  GameState,
  formatGold,
  getTotalPeakLevels,
} from '../game/engine';

interface FinaleOverlayProps {
  endingId: EndingId;
  state: GameState;
  derived: DerivedGameStats;
  story: LoadedStoryScript;
  onSailOn: () => void;
  onNewVoyage: () => void;
}

export const FinaleOverlay: React.FC<FinaleOverlayProps> = ({
  endingId,
  state,
  derived,
  story,
  onSailOn,
  onNewVoyage,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const ending = story.endings[endingId];
  const peakLevels = getTotalPeakLevels(state);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="finale-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#03131d]/94 p-4 backdrop-blur-md"
    >
      <div className="sea-glass my-auto w-full max-w-2xl overflow-hidden rounded-xl border-[#eab308]/60 shadow-2xl">
        {/* Ending Artwork */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-[#041b27] via-[#093647] to-[#03131d]">
          {!imgFailed ? (
            <img
              src={ending.imagePath}
              alt={ending.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
              <Compass className="h-10 w-10 text-[#eab308]" aria-hidden="true" />
              <span className="font-display text-lg font-semibold text-amber-100">
                {ending.title}
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#072433] via-[#072433]/25 to-transparent" />
          <div className="absolute bottom-3 left-5 right-5">
            <div className="text-xs font-semibold text-[#eab308]">
              {ending.kicker} · {ending.route}
            </div>
            <h1
              id="finale-title"
              className="font-display text-2xl font-bold tracking-tight text-cyan-50 sm:text-3xl"
            >
              {ending.title}
            </h1>
          </div>
        </div>

        <div className="space-y-4 px-5 py-5 sm:px-6 sm:py-6">
          {/* Custom Ending Epilogue from XML */}
          <div className="space-y-2 text-sm leading-relaxed text-cyan-100/90 sm:text-[15px]">
            {ending.epilogue.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {/* Run Stats */}
          <div className="grid grid-cols-2 gap-2.5 border-y border-[#164e63]/80 py-3.5 sm:grid-cols-4">
            <div>
              <div className="text-[11px] text-cyan-300/75">Lives Lived</div>
              <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-cyan-50">
                {state.life}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-cyan-300/75">Peak Levels</div>
              <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#22d3ee]">
                {peakLevels}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-cyan-300/75">Oaths Claimed</div>
              <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#eab308]">
                {derived.chronicle.oathCount} / {STORY_BEATS.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-cyan-300/75">Total Gold</div>
              <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#eab308]">
                {formatGold(state.totalGoldAllLives)}
              </div>
            </div>
          </div>

          {/* Finale Actions */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={onSailOn}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#eab308] px-4 text-sm font-bold text-[#03131d] transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Sail On (Endless)</span>
            </button>

            <button
              type="button"
              onClick={onNewVoyage}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#22d3ee]/60 bg-[#03131d]/80 px-4 text-sm font-semibold text-cyan-100 transition-colors hover:border-[#22d3ee] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
            >
              <RotateCcw className="h-4 w-4 text-[#22d3ee]" aria-hidden="true" />
              <span>Begin a New Voyage</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
