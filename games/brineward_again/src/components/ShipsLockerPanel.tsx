import React from 'react';
import { Package } from 'lucide-react';
import {
  GAME_CONSTANTS,
  LOCKER_UPGRADES,
  LockerUpgradeId,
} from '../data/gameData';
import {
  GameState,
  computeLockerMaxBuy,
  formatGold,
  getLockerUpgradeCost,
} from '../game/engine';

interface ShipsLockerPanelProps {
  state: GameState;
  onBuyLocker: (id: LockerUpgradeId) => void;
  onBuyMaxLocker: (id: LockerUpgradeId) => void;
}

export const ShipsLockerPanel: React.FC<ShipsLockerPanelProps> = ({
  state,
  onBuyLocker,
  onBuyMaxLocker,
}) => {
  return (
    <section
      aria-label="Ship's Locker Gold Upgrades"
      className="sea-glass space-y-2.5 rounded-lg p-3.5 sm:p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#164e63]/75 pb-2">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-[#eab308]" aria-hidden="true" />
          <h3 className="font-display text-sm font-bold text-cyan-50 sm:text-base">
            Ship’s Locker
          </h3>
        </div>
        <span className="text-[11px] text-cyan-300/70">
          Tactical in-life gear — resets on Rewind
        </span>
      </div>

      <div className="divide-y divide-[#164e63]/60">
        {LOCKER_UPGRADES.map((item) => {
          const count = state.lockerUpgrades[item.id] ?? 0;
          const isMaxed =
            item.maxRank !== undefined && count >= item.maxRank;
          const nextCost = getLockerUpgradeCost(item.id, count);
          const canBuyOne = !isMaxed && state.gold >= nextCost;
          const maxInfo = computeLockerMaxBuy(item.id, count, state.gold);

          const totalBonusLabel =
            item.id === 'spare_watch_bell'
              ? `+${count} Focus cap`
              : item.id === 'waxed_oilskins'
                ? `+${Math.round(count * GAME_CONSTANTS.OILSKINS_WORK_SPEED_PER_RANK * 100)}% Work tick speed`
                : `-${count} unlock Lv (min Lv 1)`;

          return (
            <div
              key={item.id}
              className="flex flex-col gap-2 py-2.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-sm font-semibold text-cyan-50">
                    {item.name}
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#22d3ee]">
                    {item.maxRank !== undefined
                      ? `${count} / ${item.maxRank}`
                      : `×${count}`}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#2dd4bf]">
                    {totalBonusLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-cyan-200/75">
                  {item.description}
                </p>
                <p className="mt-0.5 text-[11px] text-cyan-300/70">
                  {item.effectPerRank}
                  {!isMaxed && (
                    <>
                      {' '}
                      · Next:{' '}
                      <span className="font-mono font-semibold tabular-nums text-[#eab308]">
                        {formatGold(nextCost)}g
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-end gap-1.5">
                {isMaxed ? (
                  <span className="inline-flex min-h-[44px] items-center rounded-md border border-[#2dd4bf]/45 bg-[#2dd4bf]/10 px-3.5 font-mono text-xs font-semibold text-[#2dd4bf]">
                    Maxed ({count}/{item.maxRank})
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onBuyLocker(item.id)}
                      disabled={!canBuyOne}
                      className="inline-flex min-h-[44px] min-w-[86px] items-center justify-center rounded-md border border-[#eab308]/75 bg-[#03131d]/90 px-3 font-mono text-xs font-semibold tabular-nums text-[#eab308] transition-colors hover:bg-[#eab308] hover:text-[#03131d] disabled:cursor-not-allowed disabled:border-[#164e63] disabled:text-cyan-300/40 disabled:hover:bg-[#03131d]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eab308] whitespace-nowrap"
                    >
                      Buy · {formatGold(nextCost)}g
                    </button>

                    <button
                      type="button"
                      onClick={() => onBuyMaxLocker(item.id)}
                      disabled={maxInfo.affordable <= 0}
                      aria-label={`Buy maximum ${item.name}`}
                      className="inline-flex min-h-[44px] min-w-[64px] items-center justify-center rounded-md border border-[#164e63] bg-[#03131d]/90 px-2.5 font-mono text-xs font-semibold tabular-nums text-cyan-100 transition-colors hover:border-[#22d3ee] hover:text-[#22d3ee] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] whitespace-nowrap"
                    >
                      {maxInfo.affordable > 1
                        ? `Max (+${maxInfo.affordable})`
                        : 'Max'}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
