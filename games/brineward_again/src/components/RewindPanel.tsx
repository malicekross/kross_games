import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import {
  ALL_ACTIONS,
  GAME_CONSTANTS,
  REWIND_UPGRADES,
  RewindUpgradeId,
} from '../data/gameData';
import {
  DerivedGameStats,
  GameState,
  exportGameStateJson,
  getMasteryMultiplier,
  getUpgradeCost,
  importGameStateJson,
  isActionRevealed,
} from '../game/engine';

interface RewindPanelProps {
  state: GameState;
  derived: DerivedGameStats;
  onManualRewind: () => void;
  onBuyUpgrade: (id: RewindUpgradeId) => void;
  onImportState: (imported: GameState) => void;
}

export const RewindPanel: React.FC<RewindPanelProps> = ({
  state,
  derived,
  onManualRewind,
  onBuyUpgrade,
  onImportState,
}) => {
  const [transferMode, setTransferMode] = useState<'none' | 'export' | 'import'>(
    'none',
  );
  const [jsonBuffer, setJsonBuffer] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const yearsUntilManual = Math.max(0, GAME_CONSTANTS.REWIND_MIN_AGE - state.age);

  const visibleMasteryActions = ALL_ACTIONS.filter((action) =>
    isActionRevealed(state, action.id),
  );

  const handleOpenExport = () => {
    const serialized = exportGameStateJson(state);
    setJsonBuffer(serialized);
    setTransferMode('export');

    try {
      const blob = new Blob([serialized], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `brineward-again-life-${state.life}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusMessage({
        kind: 'ok',
        text: 'Save exported as JSON file. You can also copy the text below.',
      });
    } catch {
      setStatusMessage({
        kind: 'ok',
        text: 'Copy the JSON save text below to back up your voyage.',
      });
    }
  };

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(jsonBuffer);
      setStatusMessage({ kind: 'ok', text: 'Save JSON copied to clipboard.' });
    } catch {
      setStatusMessage({
        kind: 'error',
        text: 'Clipboard blocked by browser—select and copy the text box directly.',
      });
    }
  };

  const handleOpenImport = () => {
    setJsonBuffer('');
    setStatusMessage(null);
    setTransferMode('import');
  };

  const handleApplyImport = (rawText: string) => {
    const result = importGameStateJson(rawText);
    if (!result.ok) {
      setStatusMessage({ kind: 'error', text: result.error });
      return;
    }
    onImportState(result.state);
    setTransferMode('none');
    setJsonBuffer('');
    setStatusMessage({
      kind: 'ok',
      text: `Loaded Life ${result.state.life} (${result.state.oathEchoes} Oath Echoes).`,
    });
  };

  const handleFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleApplyImport(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      {/* Relive the Wreck / Rewind Summary */}
      <section className="sea-glass rounded-lg p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-cyan-50">
              The Tide Turns
            </h2>
            <p className="mt-0.5 text-xs text-cyan-200/75">
              Rewinding resets Age to 16.0, Gold to 0, and current levels to 0—while locking peak levels into permanent Life Mastery and awarding Oath Echoes.
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-[11px] text-cyan-300/75">Oath Echoes</div>
            <div className="text-lg font-bold text-[#eab308]">
              {state.oathEchoes.toLocaleString('en-US')}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3 border-t border-[#164e63]/80 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5 text-xs text-cyan-100/85">
            <div>
              Rewind reward right now:{' '}
              <span className="font-mono font-semibold tabular-nums text-[#eab308]">
                +{derived.projectedEchoes} Oath{' '}
                {derived.projectedEchoes === 1 ? 'Echo' : 'Echoes'}
              </span>
            </div>
            <div className="text-cyan-300/70">
              {derived.canManualRewind
                ? 'Ready to relive the wreck early, or sail until Max Age.'
                : `Unlocks at Age 30.0 (${yearsUntilManual.toFixed(1)} yr remaining).`}
            </div>
          </div>

          <button
            type="button"
            onClick={onManualRewind}
            disabled={!derived.canManualRewind}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md border border-[#eab308] bg-[#eab308] px-4 text-sm font-bold text-[#03131d] transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:border-[#164e63] disabled:bg-[#03131d]/70 disabled:text-cyan-300/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eab308] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Relive the Wreck</span>
          </button>
        </div>
      </section>

      {/* Permanent Oath Echo Upgrades */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-base font-bold text-cyan-50">
            Oath Echo Upgrades
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#eab308]">
            Available: {state.oathEchoes} Echoes
          </span>
        </div>

        {REWIND_UPGRADES.map((upgrade) => {
          const rank = state.rewindUpgrades[upgrade.id] ?? 0;
          const cost = getUpgradeCost(upgrade.id, rank);
          const canAfford = state.oathEchoes >= cost;

          const currentEffect =
            upgrade.id === 'extra_focus'
              ? `Current: +${rank} Focus cap`
              : upgrade.id === 'salt_lungs'
                ? `Current: +${(
                    rank * GAME_CONSTANTS.SALT_LUNGS_MAX_AGE_PER_RANK
                  ).toFixed(1)} Max Age`
                : `Current: +${Math.round(
                    rank * GAME_CONSTANTS.MUSCLE_MEMORY_SPEED_PER_RANK * 100,
                  )}% all bar speed`;

          return (
            <div
              key={upgrade.id}
              className="sea-glass flex flex-col gap-3 rounded-lg px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <h3 className="text-sm font-semibold text-cyan-50">
                    {upgrade.name}
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-[#22d3ee]">
                    Rank {rank}
                  </span>
                  <span className="text-cyan-500/60" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-xs tabular-nums text-cyan-100/85">
                    {currentEffect}
                  </span>
                </div>
                <p className="mt-1 text-xs text-cyan-200/70">
                  {upgrade.description} ({upgrade.effectPerRank})
                </p>
              </div>

              <button
                type="button"
                onClick={() => onBuyUpgrade(upgrade.id)}
                disabled={!canAfford}
                className="inline-flex min-h-[44px] min-w-[126px] shrink-0 items-center justify-center rounded-md border border-[#eab308]/75 bg-[#03131d]/90 px-3.5 font-mono text-xs font-semibold tabular-nums text-[#eab308] transition-colors hover:bg-[#eab308] hover:text-[#03131d] disabled:cursor-not-allowed disabled:border-[#164e63] disabled:text-cyan-300/40 disabled:hover:bg-[#03131d]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eab308] whitespace-nowrap"
              >
                Buy · {cost} Echoes
              </button>
            </div>
          );
        })}
      </section>

      {/* Life Mastery Ledger */}
      <section className="sea-glass rounded-lg p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-base font-bold text-cyan-50">
            Life Mastery Peaks
          </h2>
          <span className="text-xs text-cyan-300/75">
            {derived.chronicle.hasReefLane
              ? 'XP Mult = 1 + Best Lv × 0.4025 (Reef Path +15%)'
              : 'XP Mult = 1 + Best Lv × 0.35'}
          </span>
        </div>

        <div className="mt-3 divide-y divide-[#164e63]/60">
          {visibleMasteryActions.map((action) => {
            const snap = derived.actionStats[action.id];
            const beatsPeak = snap.level > snap.peakMasteryLevel;
            const nextMult = getMasteryMultiplier(
              snap.level,
              derived.chronicle.hasReefLane,
            );

            return (
              <div
                key={action.id}
                className="flex items-center justify-between gap-3 py-2 text-xs"
              >
                <span className="font-medium text-cyan-100">{action.name}</span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span className="text-cyan-300/75">
                    Peak Lv {snap.peakMasteryLevel} (×
                    {snap.masteryMultiplier.toFixed(2)})
                  </span>
                  {beatsPeak && (
                    <span className="text-[#eab308]">
                      → Lv {snap.level} (×{nextMult.toFixed(2)})
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Save Backup: Export / Import JSON */}
      <section className="sea-glass rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-bold text-cyan-50">
              Save Data
            </h2>
            <p className="mt-0.5 text-xs text-cyan-200/70">
              Auto-saves every 5s, on Rewind, and on exit. Export or restore a JSON backup anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenExport}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#164e63] bg-[#03131d]/90 px-3.5 text-xs font-semibold text-cyan-100 transition-colors hover:border-[#22d3ee] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
            >
              <Download className="h-4 w-4 text-[#22d3ee]" aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={handleOpenImport}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#164e63] bg-[#03131d]/90 px-3.5 text-xs font-semibold text-cyan-100 transition-colors hover:border-[#eab308] hover:text-[#eab308] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
            >
              <Upload className="h-4 w-4 text-[#eab308]" aria-hidden="true" />
              <span>Import JSON</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        {statusMessage && (
          <p
            role="status"
            className={`mt-2.5 text-xs ${
              statusMessage.kind === 'error' ? 'text-rose-400' : 'text-[#2dd4bf]'
            }`}
          >
            {statusMessage.text}
          </p>
        )}

        {transferMode !== 'none' && (
          <div className="mt-3 space-y-2.5 border-t border-[#164e63]/70 pt-3">
            <textarea
              value={jsonBuffer}
              onChange={(e) => setJsonBuffer(e.target.value)}
              readOnly={transferMode === 'export'}
              rows={5}
              placeholder="Paste your Brineward: Again JSON save here..."
              aria-label={
                transferMode === 'export'
                  ? 'Exported save JSON'
                  : 'Import save JSON'
              }
              className="w-full rounded-md border border-[#164e63] bg-[#03131d] p-2.5 font-mono text-xs text-cyan-100 focus:border-[#22d3ee] focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-2">
              {transferMode === 'export' ? (
                <button
                  type="button"
                  onClick={handleCopyExport}
                  className="inline-flex min-h-[44px] items-center rounded-md bg-[#22d3ee] px-4 text-xs font-bold text-[#03131d] hover:bg-cyan-300"
                >
                  Copy JSON
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleApplyImport(jsonBuffer)}
                    className="inline-flex min-h-[44px] items-center rounded-md bg-[#eab308] px-4 text-xs font-bold text-[#03131d] hover:bg-amber-400"
                  >
                    Load Pasted JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center rounded-md border border-[#164e63] bg-[#03131d] px-3.5 text-xs font-semibold text-cyan-100 hover:border-[#22d3ee]"
                  >
                    Choose .json File
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setTransferMode('none')}
                className="inline-flex min-h-[44px] items-center rounded-md px-3 text-xs font-medium text-cyan-300/75 hover:text-cyan-100"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
