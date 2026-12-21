import React from 'react';
import { GAME_CONSTANTS } from '../data/gameData';
import { DerivedGameStats, GameState, LogEntry } from '../game/engine';

interface ShipsLogPanelProps {
  state: GameState;
  derived: DerivedGameStats;
}

function toneClass(tone: LogEntry['tone']): string {
  switch (tone) {
    case 'oath':
    case 'rewind':
      return 'text-[#eab308]';
    case 'milestone':
      return 'text-[#22d3ee]';
    default:
      return 'text-cyan-50';
  }
}

export const ShipsLogPanel: React.FC<ShipsLogPanelProps> = ({
  state,
  derived,
}) => {
  const totalWorkBonus = Math.round(
    ((1 +
      state.actions.seamanship.level *
        GAME_CONSTANTS.SEAMANSHIP_WORK_XP_PER_LEVEL) *
      derived.chronicle.workXpMultiplier *
      derived.lockerWorkSpeedMultiplier -
      1) *
      100,
  );
  const muscleBonus = Math.round(
    state.rewindUpgrades.muscle_memory *
      GAME_CONSTANTS.MUSCLE_MEMORY_SPEED_PER_RANK *
      100,
  );

  return (
    <aside
      aria-label="Ship's Log"
      className="sea-glass flex h-full flex-col rounded-lg"
    >
      {/* Compact Voyage Modifiers Header */}
      <div className="border-b border-[#164e63]/80 px-4 py-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-base font-bold text-cyan-50">
            Ship’s Log
          </h2>
          <span className="font-mono text-xs tabular-nums text-cyan-300/75">
            Life {state.life}
            {state.oathEchoes > 0 ? ` · ${state.oathEchoes} Echoes` : ''}
          </span>
        </div>

        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums text-cyan-300/75">
          <span>Work XP +{totalWorkBonus}%</span>
          <span aria-hidden="true">·</span>
          <span>Speed +{muscleBonus}%</span>
          <span aria-hidden="true">·</span>
          <span>Oaths {derived.chronicle.oathCount}/6</span>
        </div>
      </div>

      {/* Live 2-line Ship's Log feed */}
      <div className="flex-1 divide-y divide-[#164e63]/50 overflow-y-auto px-4 py-1">
        {state.log.map((entry) => (
          <div key={entry.id} className="py-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span
                className={`truncate text-xs font-semibold ${toneClass(
                  entry.tone,
                )}`}
              >
                {entry.title}
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-cyan-400/55">
                L{entry.life} · {entry.age.toFixed(1)}y
              </span>
            </div>
            <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-cyan-100/80">
              {entry.detail}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
};
