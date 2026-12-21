import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Pause,
  Play,
  Trash2,
  X,
} from 'lucide-react';
import { ENDING_IDS, SAVE_STORAGE_KEY } from '../data/gameData';
import { GameState, getUnlockedEndingCount } from '../game/engine';

interface SettingsModalProps {
  state: GameState;
  onClose: () => void;
  onTogglePause: () => void;
  onOpenEndings: () => void;
  onExitToLauncher: () => void;
  onHardReset: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  state,
  onClose,
  onTogglePause,
  onOpenEndings,
  onExitToLauncher,
  onHardReset,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const unlockedEndingCount = getUnlockedEndingCount(state);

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
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03131d]/85 p-4 backdrop-blur-sm"
    >
      <div className="sea-glass w-full max-w-md rounded-xl p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[#164e63]/80 pb-3">
          <div>
            <h2
              id="settings-modal-title"
              className="font-display text-lg font-bold text-cyan-50"
            >
              Voyage Settings
            </h2>
            <p className="font-mono text-xs tabular-nums text-cyan-300/70">
              Brineward: Again · Life {state.life}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#164e63] bg-[#03131d]/80 text-cyan-200 transition-colors hover:border-[#22d3ee] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {/* Pause / Resume Simulation */}
          <button
            type="button"
            onClick={onTogglePause}
            className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] ${
              state.paused
                ? 'border-[#eab308] bg-[#eab308] text-[#03131d] hover:bg-amber-400'
                : 'border-[#164e63] bg-[#03131d]/85 text-cyan-100 hover:border-[#22d3ee] hover:text-white'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              {state.paused ? (
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Pause className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {state.paused ? 'Resume Simulation' : 'Pause Simulation'}
              </span>
            </span>
            <span className="font-mono text-xs opacity-75">Space</span>
          </button>

          {/* Unlocked Endings Gallery */}
          <button
            type="button"
            onClick={onOpenEndings}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border border-[#eab308]/55 bg-[#03131d]/85 px-4 text-sm font-semibold text-cyan-50 transition-colors hover:border-[#eab308] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eab308]"
          >
            <span className="inline-flex items-center gap-2.5">
              <Award className="h-4 w-4 text-[#eab308]" aria-hidden="true" />
              <span>
                Unlocked Endings ({unlockedEndingCount} / {ENDING_IDS.length})
              </span>
            </span>
            <span className="text-xs font-medium text-[#eab308]">View</span>
          </button>

          {/* Back to Kross Games */}
          <a
            href="../index.html"
            onClick={onExitToLauncher}
            className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border border-[#164e63] bg-[#03131d]/85 px-4 text-sm font-semibold text-cyan-100 transition-colors hover:border-[#22d3ee] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
          >
            <span className="inline-flex items-center gap-2.5">
              <ArrowLeft className="h-4 w-4 text-[#22d3ee]" aria-hidden="true" />
              <span>Back to Kross Games</span>
            </span>
            <span className="text-xs text-cyan-300/70">Saves progress</span>
          </a>

          {/* Reset Game Data (two-step inline confirmation) */}
          <div className="border-t border-[#164e63]/80 pt-3">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-rose-500/45 bg-rose-950/35 px-4 text-sm font-semibold text-rose-200 transition-colors hover:border-rose-400 hover:bg-rose-950/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Reset Game Data</span>
              </button>
            ) : (
              <div className="space-y-2.5 rounded-lg border border-rose-500/60 bg-rose-950/45 p-3.5">
                <p className="text-xs leading-relaxed text-rose-100">
                  This permanently wipes{' '}
                  <span className="font-mono text-rose-200">
                    {SAVE_STORAGE_KEY}
                  </span>{' '}
                  (all Mastery, Memory Tags, Oaths, and Endings) and restarts at
                  the opening intro screen on Life 1.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onHardReset();
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-rose-600 px-3 text-xs font-bold text-white transition-colors hover:bg-rose-500"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#164e63] bg-[#03131d]/80 px-3 text-xs font-semibold text-cyan-100 transition-colors hover:border-[#22d3ee]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
