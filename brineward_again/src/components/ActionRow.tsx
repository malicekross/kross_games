import React from 'react';
import { Lock, Minus, Plus } from 'lucide-react';
import {
  ActionDefinition,
  ActionId,
  GAME_CONSTANTS,
} from '../data/gameData';
import {
  ActionStatsSnapshot,
  formatNumber,
  formatSignedRate,
} from '../game/engine';

interface ActionRowProps {
  action: ActionDefinition;
  stats: ActionStatsSnapshot;
  flavorText: string;
  focusFree: number;
  focusCap: number;
  highlightFirstFocus?: boolean;
  onAdjustFocus: (id: ActionId, delta: number) => void;
  onMaxFocus: (id: ActionId) => void;
}

function formatMasteryPct(pct: number): string {
  const rounded = Math.round(pct * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(2)}%`;
}

export const ActionRow: React.FC<ActionRowProps> = ({
  action,
  stats,
  flavorText,
  focusFree,
  focusCap,
  highlightFirstFocus = false,
  onAdjustFocus,
  onMaxFocus,
}) => {
  if (!stats.unlocked) {
    return (
      <div className="sea-glass-dim rounded-lg px-3.5 py-3 text-cyan-200/65">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Lock
              className="h-4 w-4 shrink-0 text-cyan-400/50"
              aria-hidden="true"
            />
            <span className="truncate font-semibold text-cyan-100/80">
              {action.name}
            </span>
          </div>
          <span className="shrink-0 text-right text-xs text-cyan-300/70">
            {stats.unlockRequirementLabel} (this life)
          </span>
        </div>
        <p className="mt-1 text-xs text-cyan-300/55">{action.effectSummary}</p>
      </div>
    );
  }

  const isActive = stats.focus > 0;
  const canIncrease = focusFree > 0;
  const canDecrease = stats.focus > 0;
  const canMax = focusFree > 0 || stats.focus < focusCap;

  const activeEffectLine =
    action.id === 'seamanship'
      ? `Current bonus: +${Math.round(
          stats.level * GAME_CONSTANTS.SEAMANSHIP_WORK_XP_PER_LEVEL * 100,
        )}% Work XP`
      : action.id === 'chart_reading'
        ? `Current bonus: +${(
            stats.level * GAME_CONSTANTS.CHART_READING_MAX_AGE_PER_LEVEL
          ).toFixed(1)} Max Age`
        : action.id === 'tide_lore'
          ? `Current bonus: +${Math.round(
              stats.level * GAME_CONSTANTS.TIDE_LORE_ECHO_PER_LEVEL * 100,
            )}% Oath Echoes`
          : null;

  return (
    <div
      className={`sea-glass rounded-lg px-3.5 py-3 transition-colors ${
        isActive || highlightFirstFocus
          ? 'border-[#22d3ee]/70'
          : 'border-[#164e63]'
      }`}
    >
      {/* Top row: Title, Level (+ New Best indicator), inline XP/s & Gold/s */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <h3 className="text-base font-semibold text-cyan-50">{action.name}</h3>
          <span
            className={`font-mono text-sm font-semibold tabular-nums ${
              stats.isNewBest ? 'text-[#eab308]' : 'text-[#22d3ee]'
            }`}
          >
            Lv {stats.level}
          </span>
          {stats.isNewBest && (
            <span className="rounded border border-[#eab308]/55 bg-[#eab308]/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-[#eab308]">
              New Best
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-xs tabular-nums">
          <span className={isActive ? 'text-[#2dd4bf]' : 'text-cyan-300/65'}>
            {isActive
              ? `${formatNumber(stats.xpPerSecond)} XP/s`
              : `${formatNumber(stats.xpPerFocusSecond)} XP/s per Focus`}
          </span>

          {action.category === 'work' && (
            <span className={isActive ? 'text-[#eab308]' : 'text-cyan-300/65'}>
              {isActive
                ? `${formatSignedRate(stats.netGoldPerSecond)} Gold`
                : `+${action.goldPerFocus}g/Focus`}
            </span>
          )}
        </div>
      </div>

      {/* Mastery badge + exact source formula */}
      {stats.peakMasteryLevel > 0 && (
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 font-mono text-xs tabular-nums">
          <span className="font-semibold text-[#eab308]">
            Mastery ×{stats.masteryMultiplier.toFixed(2)}
          </span>
          <span className="text-[11px] text-cyan-300/65">
            Best Lv {stats.peakMasteryLevel} (+
            {formatMasteryPct(stats.masteryPerLevelPct)} XP per best level)
          </span>
        </div>
      )}

      {/* Flavor line from runtime XML script (updates at Lv 0 / Lv 3 / Lv 6) */}
      <p className="mt-1 text-xs leading-relaxed text-cyan-100/80">
        {flavorText}
      </p>

      {/* Progress bar + Focus allocation controls */}
      <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="h-3 w-full overflow-hidden rounded border border-[#164e63]/90 bg-[#03131d]">
            <div
              className={`h-full transition-transform duration-100 ${
                isActive ? 'aqua-progress-fill' : 'bg-[#164e63]'
              }`}
              style={{
                width: '100%',
                transform: `scaleX(${stats.progressRatio})`,
                transformOrigin: 'left center',
              }}
            />
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-cyan-300/75">
            <span className="font-mono tabular-nums">
              {Math.floor(stats.xp).toLocaleString('en-US')} /{' '}
              {stats.xpRequired.toLocaleString('en-US')} XP
            </span>
            <span
              className={
                highlightFirstFocus ? 'font-semibold text-[#22d3ee]' : ''
              }
            >
              {highlightFirstFocus
                ? 'Tap + to assign Focus'
                : activeEffectLine ??
                  (isActive
                    ? `Running at ${stats.focus * 100}% speed`
                    : 'Paused (0 Focus)')}
            </span>
          </div>
        </div>

        {/* Focus stepper: -, count, +, Max — 44px+ tap targets */}
        <div className="flex shrink-0 items-center justify-end gap-1.5">
          {highlightFirstFocus && (
            <span className="mr-1 text-xs font-semibold text-[#22d3ee] sm:hidden">
              Tap + to assign Focus
            </span>
          )}

          <button
            type="button"
            onClick={() => onAdjustFocus(action.id, -1)}
            disabled={!canDecrease}
            aria-label={`Remove 1 Focus from ${action.name}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#164e63] bg-[#03131d]/90 text-cyan-100 transition-colors hover:border-[#22d3ee] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            className="flex h-11 min-w-[40px] flex-col items-center justify-center rounded-md border border-[#164e63]/80 bg-[#03131d]/80 px-1.5 font-mono tabular-nums"
            aria-label={`${stats.focus} Focus assigned to ${action.name}`}
          >
            <span
              className={`text-sm font-semibold leading-none ${
                isActive ? 'text-[#22d3ee]' : 'text-cyan-300/55'
              }`}
            >
              {stats.focus}
            </span>
            <span className="mt-0.5 text-[9px] leading-none text-cyan-300/55">
              Focus
            </span>
          </div>

          <button
            type="button"
            onClick={() => onAdjustFocus(action.id, 1)}
            disabled={!canIncrease}
            aria-label={`Add 1 Focus to ${action.name}`}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#164e63] bg-[#03131d]/90 text-cyan-100 transition-colors hover:border-[#22d3ee] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] ${
              highlightFirstFocus ? 'focus-pulse-ring text-[#22d3ee]' : ''
            }`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onMaxFocus(action.id)}
            disabled={!canMax}
            aria-label={`Assign maximum Focus to ${action.name}`}
            className="inline-flex h-11 items-center justify-center rounded-md border border-[#164e63] bg-[#03131d]/90 px-3 text-xs font-semibold text-cyan-100 transition-colors hover:border-[#eab308] hover:text-[#eab308] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] whitespace-nowrap"
          >
            Max
          </button>
        </div>
      </div>
    </div>
  );
};
