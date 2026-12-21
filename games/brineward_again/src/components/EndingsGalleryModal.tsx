import React, { useEffect } from 'react';
import { Award, Check, Lock, X } from 'lucide-react';
import { EndingId } from '../data/gameData';
import { LoadedStoryScript } from '../data/storyLoader';
import {
  DerivedGameStats,
  GameState,
  getUnlockedEndingCount,
} from '../game/engine';

interface EndingsGalleryModalProps {
  state: GameState;
  derived: DerivedGameStats;
  story: LoadedStoryScript;
  onClose: () => void;
  onReplayEnding: (endingId: EndingId) => void;
}

function formatClearedDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export const EndingsGalleryModal: React.FC<EndingsGalleryModalProps> = ({
  state,
  derived,
  story,
  onClose,
  onReplayEnding,
}) => {
  const unlockedCount = getUnlockedEndingCount(state);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="endings-gallery-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03131d]/88 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="sea-glass flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#164e63]/80 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[#eab308]" aria-hidden="true" />
            <div>
              <h2
                id="endings-gallery-title"
                className="font-display text-lg font-bold text-cyan-50"
              >
                Unlocked Endings ({unlockedCount} / {story.endingOrder.length})
              </h2>
              <p className="text-xs text-cyan-300/70">
                Meet an ending’s conditions in any life to trigger it from Work or Chronicle.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Unlocked Endings"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#164e63] bg-[#03131d]/80 text-cyan-200 transition-colors hover:border-[#22d3ee] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable 10 Endings List (ordered & titled from runtime XML) */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {story.endingOrder.map((endingId) => {
            const ending = story.endings[endingId];
            const record = state.unlockedEndings[ending.id];
            const evaluation = derived.endingEvaluations[ending.id];
            const isUnlocked = Boolean(record);

            return (
              <article
                key={ending.id}
                className={`rounded-lg p-4 ${
                  isUnlocked
                    ? 'sea-glass border-[#eab308]/60'
                    : evaluation.met
                      ? 'sea-glass border-[#22d3ee]/70'
                      : 'sea-glass-dim'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {isUnlocked ? (
                      <Check
                        className="h-4 w-4 shrink-0 text-[#eab308]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="h-4 w-4 shrink-0 text-cyan-400/55"
                        aria-hidden="true"
                      />
                    )}
                    <h3 className="font-display text-base font-bold text-cyan-50">
                      {ending.order}. {ending.title}
                    </h3>
                    <span className="font-mono text-xs text-[#22d3ee]">
                      · {ending.route}
                    </span>
                  </div>

                  {record ? (
                    <span className="font-mono text-xs tabular-nums text-[#eab308]">
                      Life {record.clearedOnLife} ·{' '}
                      {formatClearedDate(record.clearedAtIso)}
                    </span>
                  ) : evaluation.met ? (
                    <button
                      type="button"
                      onClick={() => onReplayEnding(ending.id)}
                      className="min-h-[36px] rounded-md bg-[#eab308] px-3 text-xs font-bold text-[#03131d] hover:bg-amber-400"
                    >
                      Claim Now
                    </button>
                  ) : (
                    <span className="font-mono text-xs text-cyan-300/60">
                      Locked
                    </span>
                  )}
                </div>

                {isUnlocked ? (
                  <div className="mt-2 space-y-2">
                    <div className="space-y-1.5 text-xs leading-relaxed text-cyan-100/85">
                      {ending.epilogue.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => onReplayEnding(ending.id)}
                        className="min-h-[36px] text-xs font-semibold text-[#eab308] underline decoration-[#eab308]/50 underline-offset-4 hover:text-amber-300"
                      >
                        View Finale Screen
                      </button>
                    </div>
                  </div>
                ) : (
                  <ul className="mt-2.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {evaluation.requirements.map((req, idx) => (
                      <li
                        key={idx}
                        className={`font-mono text-xs tabular-nums ${
                          req.met ? 'text-[#2dd4bf]' : 'text-cyan-200/70'
                        }`}
                      >
                        {req.met ? '✓ ' : '· '}
                        {req.label}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
