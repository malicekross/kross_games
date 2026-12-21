import React from 'react';
import { Settings } from 'lucide-react';
import {
  DerivedGameStats,
  GameState,
  formatGold,
  formatSignedRate,
} from '../game/engine';

interface TopBarProps {
  state: GameState;
  derived: DerivedGameStats;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  state,
  derived,
  onOpenSettings,
}) => {
  const yearsLeft = Math.max(0, derived.maxAge - state.age);
  const nearWreck = !state.endlessMode && yearsLeft <= 6;

  return (
    <header className="sticky top-0 z-30 border-b border-[#164e63] bg-[#03131d]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1360px] flex-nowrap items-center gap-1.5 overflow-hidden px-2.5 sm:gap-2.5 sm:px-5 lg:px-6">
        {/* Age / Max Age pill */}
        <div
          aria-label={`Age ${state.age.toFixed(1)} of ${state.endlessMode ? 'Endless' : derived.maxAge.toFixed(0)} years`}
          className={`flex h-10 min-w-0 flex-1 items-center justify-center gap-1 overflow-hidden rounded-lg border bg-[#072433]/85 px-1.5 font-mono text-[11px] tabular-nums sm:justify-start sm:gap-1.5 sm:px-3 sm:text-sm ${
            state.paused && state.introSeen
              ? 'border-[#eab308]/80 text-[#eab308]'
              : nearWreck
                ? 'border-[#eab308]/80 text-[#eab308]'
                : 'border-[#164e63] text-cyan-50'
          }`}
        >
          <span className="hidden shrink-0 font-sans text-xs text-cyan-300/75 sm:inline">
            Age
          </span>
          <span className="truncate font-semibold">
            {state.age.toFixed(1)}
            <span className="font-normal text-cyan-300/65">
              /{state.endlessMode ? '∞' : derived.maxAge.toFixed(0)}y
            </span>
          </span>
          {state.paused && state.introSeen && !state.pendingRecap && (
            <span className="hidden shrink-0 font-sans text-[11px] font-semibold text-[#eab308] md:inline">
              · Paused
            </span>
          )}
        </div>

        {/* Gold pill */}
        <div
          aria-label={`Gold ${formatGold(state.gold)}, ${formatSignedRate(derived.netGoldPerSecond)}`}
          className="flex h-10 min-w-0 flex-1 items-center justify-center gap-1 overflow-hidden rounded-lg border border-[#164e63] bg-[#072433]/85 px-1.5 font-mono text-[11px] tabular-nums sm:justify-start sm:gap-1.5 sm:px-3 sm:text-sm"
        >
          <span className="hidden shrink-0 font-sans text-xs text-cyan-300/75 sm:inline">
            Gold
          </span>
          <span className="truncate font-semibold text-[#eab308]">
            {formatGold(state.gold)}g
          </span>
          <span
            className={`hidden shrink-0 text-xs sm:inline ${
              derived.netGoldPerSecond > 0
                ? 'text-[#2dd4bf]'
                : 'text-cyan-300/60'
            }`}
          >
            {formatSignedRate(derived.netGoldPerSecond)}
          </span>
        </div>

        {/* Focus pill */}
        <div
          aria-label={`Focus ${derived.focusUsed} of ${derived.focusCap}`}
          className={`flex h-10 min-w-0 flex-1 items-center justify-center gap-1 overflow-hidden rounded-lg border bg-[#072433]/85 px-1.5 font-mono text-[11px] tabular-nums sm:justify-start sm:gap-1.5 sm:px-3 sm:text-sm ${
            derived.waitingForFirstFocus
              ? 'border-[#22d3ee]/80 text-[#22d3ee]'
              : 'border-[#164e63] text-cyan-50'
          }`}
        >
          <span className="hidden shrink-0 font-sans text-xs text-cyan-300/75 sm:inline">
            Focus
          </span>
          <span className="truncate font-semibold">
            <span
              className={
                derived.focusFree > 0 ? 'text-[#22d3ee]' : 'text-cyan-50'
              }
            >
              {derived.focusUsed}
            </span>
            <span className="font-normal text-cyan-300/65">
              /{derived.focusCap}
            </span>
          </span>
        </div>

        {/* Single Settings gear icon pinned on far right — never clipped or overlapped */}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Settings"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#164e63] bg-[#072433]/85 text-cyan-100 transition-colors hover:border-[#22d3ee] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
