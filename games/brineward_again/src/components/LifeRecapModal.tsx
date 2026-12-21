import React from 'react';
import { Anchor } from 'lucide-react';
import {
  MEMORY_TAG_MAP,
  STORY_OPTION_MAP,
  getLaneDisplayName,
} from '../data/gameData';
import { LoadedStoryScript } from '../data/storyLoader';
import { LifeRecapSnapshot, formatGold } from '../game/engine';

interface LifeRecapModalProps {
  recap: LifeRecapSnapshot;
  story: LoadedStoryScript;
  autoRestoreFocusActive: boolean;
  onWakeNextLife: () => void;
}

export const LifeRecapModal: React.FC<LifeRecapModalProps> = ({
  recap,
  story,
  autoRestoreFocusActive,
  onWakeNextLife,
}) => {
  const nextLife = recap.life + 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="life-recap-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#03131d]/92 p-4 backdrop-blur-md"
    >
      <div className="sea-glass my-auto w-full max-w-xl rounded-xl border-[#eab308]/55 p-5 shadow-2xl sm:p-6">
        <div className="border-b border-[#164e63]/80 pb-3">
          <div className="text-xs font-semibold text-[#eab308]">
            The Hull Slips Below the Reef
          </div>
          <h2
            id="life-recap-title"
            className="mt-0.5 font-display text-xl font-bold text-cyan-50 sm:text-2xl"
          >
            The Brineward Goes Down — Life {recap.life} Summary
          </h2>
        </div>

        {/* Core Life Stats */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-[#164e63]/80 bg-[#03131d]/75 p-2.5">
            <div className="text-[11px] text-cyan-300/70">Final Age</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-cyan-50">
              {recap.finalAge.toFixed(1)}y
            </div>
          </div>
          <div className="rounded-lg border border-[#164e63]/80 bg-[#03131d]/75 p-2.5">
            <div className="text-[11px] text-cyan-300/70">Peak Gold Held</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#eab308]">
              {formatGold(recap.peakGoldHeld)}g
            </div>
          </div>
          <div className="rounded-lg border border-[#164e63]/80 bg-[#03131d]/75 p-2.5">
            <div className="text-[11px] text-cyan-300/70">Gold Earned</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#eab308]">
              {formatGold(recap.totalGoldEarned)}g
            </div>
          </div>
          <div className="rounded-lg border border-[#eab308]/60 bg-[#03131d]/75 p-2.5">
            <div className="text-[11px] text-cyan-300/70">Oath Echoes</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#eab308]">
              +{recap.echoesAwarded}
            </div>
          </div>
        </div>

        {/* Highest Levels & New Life Mastery Records */}
        <div className="mt-4">
          <h3 className="text-xs font-semibold text-cyan-200/85">
            Trained Stations &amp; Life Mastery
          </h3>
          {recap.trainedBars.length > 0 ? (
            <div className="mt-2 divide-y divide-[#164e63]/60 rounded-lg border border-[#164e63]/80 bg-[#03131d]/65 px-3">
              {recap.trainedBars.map((bar) => (
                <div
                  key={bar.actionId}
                  className="flex items-center justify-between gap-2 py-2 text-xs"
                >
                  <span className="font-medium text-cyan-100">{bar.name}</span>
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span
                      className={
                        bar.isNewRecord
                          ? 'font-semibold text-[#eab308]'
                          : 'text-[#22d3ee]'
                      }
                    >
                      Lv {bar.level}
                    </span>
                    {bar.isNewRecord ? (
                      <span className="font-semibold text-[#eab308]">
                        New Mastery Record! (was Lv {bar.previousPeak})
                      </span>
                    ) : (
                      <span className="text-cyan-300/55">
                        Best Lv {bar.previousPeak}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-cyan-300/65">
              No stations leveled up during this crossing.
            </p>
          )}
        </div>

        {/* Path Choices This Life (live text from XML) */}
        <div className="mt-4">
          <h3 className="text-xs font-semibold text-cyan-200/85">
            Path Choices This Life
          </h3>
          {recap.pathChoices.length > 0 ? (
            <div className="mt-2 divide-y divide-[#164e63]/60 rounded-lg border border-[#164e63]/80 bg-[#03131d]/65 px-3">
              {recap.pathChoices.map((choice) => {
                const encounterCopy = story.encounters[choice.beatId];
                const choiceCopy = encounterCopy?.choiceMap[choice.optionId];
                const laneName =
                  choiceCopy?.branch ??
                  (choice.lane ? getLaneDisplayName(choice.lane) : 'Unaligned');
                const laneClass =
                  choice.lane === 'brig_ghost'
                    ? 'text-[#2dd4bf]'
                    : choice.lane === 'deck_trusted'
                      ? 'text-[#eab308]'
                      : choice.lane === 'reef_listener'
                        ? 'text-[#22d3ee]'
                        : 'text-cyan-300/70';

                return (
                  <div key={choice.beatId} className="py-2 text-xs">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold text-cyan-50">
                        {encounterCopy?.title ?? choice.beatId}
                      </span>
                      <span
                        className={`font-mono text-[11px] font-semibold ${laneClass}`}
                      >
                        {laneName}
                      </span>
                    </div>
                    <p className="mt-0.5 text-cyan-200/75">
                      {choiceCopy?.label ?? choice.optionId}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-cyan-300/65">
              No chronicle encounters resolved during this crossing.
            </p>
          )}
        </div>

        {/* New Path Memories, Permanent Bonuses, Endings Unlocked */}
        {(recap.newMemoryTags.length > 0 ||
          recap.newClaimedChoiceIds.length > 0 ||
          recap.endingsUnlocked.length > 0) && (
          <div className="mt-4 space-y-2 rounded-lg border border-[#164e63]/80 bg-[#03131d]/65 p-3 text-xs">
            {recap.newMemoryTags.length > 0 && (
              <div>
                <span className="font-semibold text-[#22d3ee]">
                  New Path Memories:{' '}
                </span>
                <span className="text-cyan-100">
                  {recap.newMemoryTags
                    .map((id) => {
                      const tag = MEMORY_TAG_MAP[id];
                      return tag
                        ? `${tag.label} (${getLaneDisplayName(tag.lane)})`
                        : id;
                    })
                    .join(' · ')}
                </span>
              </div>
            )}
            {recap.newClaimedChoiceIds.length > 0 && (
              <div>
                <span className="font-semibold text-[#eab308]">
                  Permanent Bonuses Unlocked:{' '}
                </span>
                <span className="text-cyan-100">
                  {recap.newClaimedChoiceIds
                    .map((cid) => {
                      const entry = STORY_OPTION_MAP[cid];
                      const copy = entry
                        ? story.encounters[entry.beatId]?.choiceMap[cid]
                        : undefined;
                      return copy?.perkName ?? cid;
                    })
                    .join(' · ')}
                </span>
              </div>
            )}
            {recap.endingsUnlocked.length > 0 && (
              <div>
                <span className="font-semibold text-[#eab308]">
                  Endings Cleared:{' '}
                </span>
                <span className="text-cyan-100">
                  {recap.endingsUnlocked
                    .map((id) => story.endings[id]?.title ?? id)
                    .join(' · ')}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Primary Wake CTA */}
        <div className="mt-5 flex flex-col gap-2.5 border-t border-[#164e63]/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-cyan-300/70">
            {autoRestoreFocusActive
              ? 'Stowaway Auto-Restore is ON: saved Focus will reapply on wake.'
              : 'Focus starts at 0 so you can choose your next path.'}
          </span>
          <button
            type="button"
            onClick={onWakeNextLife}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#eab308] px-5 text-sm font-bold text-[#03131d] transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] whitespace-nowrap"
          >
            <Anchor className="h-4 w-4" aria-hidden="true" />
            <span>Wake in the Bilge (Life {nextLife})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
