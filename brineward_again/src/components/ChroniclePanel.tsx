import React, { useState } from 'react';
import { Anchor, ChevronDown, ChevronUp, Flame, Tag } from 'lucide-react';
import {
  EndingId,
  LANE_METADATA,
  MEMORY_TAG_MAP,
  MemoryLaneId,
  STORY_BEATS,
  STORY_BEAT_MAP,
  StoryBeatId,
  getLaneDisplayName,
} from '../data/gameData';
import { LoadedStoryScript } from '../data/storyLoader';
import {
  DerivedGameStats,
  GameState,
  QoLSettings,
  getDiscoveredMemoryTagsByLane,
  getStoryBeatLiveProgress,
} from '../game/engine';
import { EncounterCard } from './EncounterCard';

interface ChroniclePanelProps {
  state: GameState;
  derived: DerivedGameStats;
  story: LoadedStoryScript;
  onChooseBeatOption: (beatId: StoryBeatId, optionId: string) => void;
  onToggleQoL: (key: keyof QoLSettings) => void;
  onTriggerEnding: (endingId: EndingId) => void;
}

const LANE_ORDER: readonly MemoryLaneId[] = [
  'brig_ghost',
  'deck_trusted',
  'reef_listener',
];

export const ChroniclePanel: React.FC<ChroniclePanelProps> = ({
  state,
  derived,
  story,
  onChooseBeatOption,
  onToggleQoL,
  onTriggerEnding,
}) => {
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const completedCount = derived.chronicle.oathCount;
  const claimedBonusCount = derived.chronicle.claimedBonusCount;
  const tagsByLane = getDiscoveredMemoryTagsByLane(state);

  // (a) Active encounters ready for a choice right now (live-evaluated)
  const activeBeatIds = derived.activeBeatIds;

  // (b) Already-completed encounters with claimed bonuses (ordered by XML order)
  const completedBeatIds = story.encounterOrder.filter((beatId) =>
    STORY_BEAT_MAP[beatId].options.some((opt) =>
      state.claimedChoiceIds.includes(opt.id),
    ),
  );

  // (c) Single closest locked upcoming milestone (all further locked beats stay hidden)
  const nextUpcomingBeatId = derived.closestUpcomingBeatId;

  return (
    <div className="space-y-3.5">
      {/* (a) All Currently Triggered / Ready Encounter Cards */}
      {activeBeatIds.length > 0 && (
        <div className="space-y-3">
          {activeBeatIds.map((beatId) => (
            <EncounterCard
              key={beatId}
              state={state}
              story={story}
              beatId={beatId}
              onChooseOption={onChooseBeatOption}
            />
          ))}
        </div>
      )}

      {/* Mirrored Ready Endings Brass Actions */}
      {derived.readyEndingIds.length > 0 && (
        <section className="sea-glass space-y-2.5 rounded-lg border-[#eab308]/75 p-4">
          <div>
            <div className="text-xs font-semibold text-[#eab308]">
              Endings Ready to Claim
            </div>
            <p className="mt-0.5 text-xs text-cyan-200/80">
              You have fulfilled the conditions for an ending on this voyage.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {derived.readyEndingIds.map((endingId) => {
              const def = story.endings[endingId];
              return (
                <button
                  key={endingId}
                  type="button"
                  onClick={() => onTriggerEnding(endingId)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#eab308] px-4 text-xs font-bold text-[#03131d] transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
                >
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  <span>{def.buttonLabel}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Discovered Path Memories & Permanent Path Perks */}
      <section className="sea-glass rounded-lg p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-[#22d3ee]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-cyan-50">
              Path Memories &amp; Perks
            </h2>
          </div>
          <span className="font-mono text-xs tabular-nums text-cyan-300/75">
            Stowaway {derived.chronicle.brigTags} · Quarterdeck{' '}
            {derived.chronicle.deckTags} · Reef {derived.chronicle.reefTags}
          </span>
        </div>

        {/* Compact Discovered Tag Badges */}
        {state.memoryTags.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {LANE_ORDER.flatMap((lane) =>
              tagsByLane[lane].map((tagId) => {
                const tagDef = MEMORY_TAG_MAP[tagId];
                const badgeStyle =
                  lane === 'brig_ghost'
                    ? 'border-[#2dd4bf]/50 bg-[#03131d]/85 text-[#2dd4bf]'
                    : lane === 'deck_trusted'
                      ? 'border-[#eab308]/55 bg-[#03131d]/85 text-[#eab308]'
                      : 'border-[#22d3ee]/55 bg-[#03131d]/85 text-[#22d3ee]';
                return (
                  <span
                    key={tagId}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-medium ${badgeStyle}`}
                  >
                    <span>{tagDef.label}</span>
                    <span className="opacity-70">
                      · {getLaneDisplayName(lane)}
                    </span>
                  </span>
                );
              }),
            )}
          </div>
        ) : (
          <p className="mt-1.5 text-xs text-cyan-300/65">
            No path memories discovered yet. Pick Stowaway Path, Quarterdeck Path,
            or Reef Path encounter choices to collect memories across Rewinds.
          </p>
        )}

        {/* Path QoL Toggles & Passives */}
        <div className="mt-3.5 space-y-2 border-t border-[#164e63]/75 pt-3">
          {/* Stowaway Path QoL Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <div className="font-semibold text-cyan-100">
                {LANE_METADATA.brig_ghost.name}
              </div>
              <div className="text-cyan-300/70">
                Auto-Restore Last Focus Setup on Rewind
              </div>
            </div>
            {derived.chronicle.hasBrigLane ? (
              <button
                type="button"
                role="switch"
                aria-checked={state.qol.autoRestoreFocus}
                onClick={() => onToggleQoL('autoRestoreFocus')}
                className={`inline-flex min-h-[40px] min-w-[76px] items-center justify-center rounded-md border px-3 font-mono text-xs font-semibold transition-colors ${
                  state.qol.autoRestoreFocus
                    ? 'border-[#2dd4bf] bg-[#2dd4bf]/20 text-[#2dd4bf]'
                    : 'border-[#164e63] bg-[#03131d]/80 text-cyan-300/70'
                }`}
              >
                {state.qol.autoRestoreFocus ? 'ON' : 'OFF'}
              </button>
            ) : (
              <span className="font-mono text-[11px] text-cyan-300/50">
                Needs 1 Stowaway Path memory
              </span>
            )}
          </div>

          {/* Quarterdeck Path QoL Toggle + +1 Focus Cap */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <div className="font-semibold text-cyan-100">
                {LANE_METADATA.deck_trusted.name}
                {derived.chronicle.hasDeckLane && (
                  <span className="ml-2 font-mono text-[#eab308]">
                    +1 Focus Cap Active
                  </span>
                )}
              </div>
              <div className="text-cyan-300/70">
                Auto-Pick Previously Chosen Encounter Option
              </div>
            </div>
            {derived.chronicle.hasDeckLane ? (
              <button
                type="button"
                role="switch"
                aria-checked={state.qol.autoPickEncounter}
                onClick={() => onToggleQoL('autoPickEncounter')}
                className={`inline-flex min-h-[40px] min-w-[76px] items-center justify-center rounded-md border px-3 font-mono text-xs font-semibold transition-colors ${
                  state.qol.autoPickEncounter
                    ? 'border-[#eab308] bg-[#eab308]/20 text-[#eab308]'
                    : 'border-[#164e63] bg-[#03131d]/80 text-cyan-300/70'
                }`}
              >
                {state.qol.autoPickEncounter ? 'ON' : 'OFF'}
              </button>
            ) : (
              <span className="font-mono text-[11px] text-cyan-300/50">
                Needs 1 Quarterdeck Path memory
              </span>
            )}
          </div>

          {/* Reef Path Permanent Bonus */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <div className="font-semibold text-cyan-100">
                {LANE_METADATA.reef_listener.name}
              </div>
              <div className="text-cyan-300/70">
                +25% Oath Echo gain · +15% Life Mastery speed across Rewinds
              </div>
            </div>
            <span
              className={`font-mono text-[11px] font-semibold ${
                derived.chronicle.hasReefLane
                  ? 'text-[#22d3ee]'
                  : 'text-cyan-300/50'
              }`}
            >
              {derived.chronicle.hasReefLane
                ? 'ACTIVE'
                : 'Needs 1 Reef Path memory'}
            </span>
          </div>
        </div>
      </section>

      {/* Re-readable Intro Story + Artwork (live from XML) */}
      <section className="sea-glass overflow-hidden rounded-lg">
        <button
          type="button"
          onClick={() => setStoryExpanded((prev) => !prev)}
          aria-expanded={storyExpanded}
          className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
        >
          <div>
            <div className="text-xs text-[#eab308]">{story.intro.kicker}</div>
            <h2 className="font-display text-base font-bold text-cyan-50">
              {story.intro.title} — Opening Chronicle
            </h2>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-cyan-200">
            <span>{storyExpanded ? 'Hide' : 'Read'}</span>
            {storyExpanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
        </button>

        {storyExpanded && (
          <div className="space-y-3 border-t border-[#164e63]/80 p-4">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md border border-[#164e63] bg-[#03131d]">
              {!imgFailed ? (
                <img
                  src={story.intro.imagePath}
                  alt={story.intro.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center gap-2 text-cyan-300/70">
                  <Anchor className="h-6 w-6" aria-hidden="true" />
                  <span className="text-xs">{story.intro.title}</span>
                </div>
              )}
            </div>
            <div className="space-y-2 text-sm leading-relaxed text-cyan-100/85">
              {story.intro.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Active Chronicle Perks Summary */}
      <section className="sea-glass rounded-lg p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-base font-bold text-cyan-50">
            Chronicle Oaths
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#eab308]">
            {completedCount} / {STORY_BEATS.length} Encounters ·{' '}
            {claimedBonusCount} Permanent{' '}
            {claimedBonusCount === 1 ? 'Bonus' : 'Bonuses'}
          </span>
        </div>

        <p className="mt-1 text-xs text-cyan-200/70">
          Every claimed branch bonus stays active permanently across all Rewinds.
          Explore alternate paths on future lives without losing earlier rewards.
        </p>

        {claimedBonusCount > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[#164e63]/70 pt-2.5 font-mono text-xs tabular-nums text-cyan-100">
            {derived.chronicle.focusCapBonus > 0 && (
              <span className="text-[#22d3ee]">
                +{derived.chronicle.focusCapBonus} Focus Cap
              </span>
            )}
            {derived.chronicle.goldMultiplier > 1 && (
              <span className="text-[#eab308]">
                +{Math.round((derived.chronicle.goldMultiplier - 1) * 100)}% Gold
              </span>
            )}
            {derived.chronicle.workXpMultiplier > 1 && (
              <span className="text-[#2dd4bf]">
                +{Math.round((derived.chronicle.workXpMultiplier - 1) * 100)}% Work XP
              </span>
            )}
            {derived.chronicle.allSpeedMultiplier > 1 && (
              <span className="text-[#2dd4bf]">
                +{Math.round((derived.chronicle.allSpeedMultiplier - 1) * 100)}% All Speed
              </span>
            )}
            {derived.chronicle.maxAgeBonus > 0 && (
              <span className="text-cyan-100">
                +{derived.chronicle.maxAgeBonus.toFixed(1)} Max Age
              </span>
            )}
            {derived.chronicle.echoMultiplier > 1 && (
              <span className="text-[#eab308]">
                +{Math.round((derived.chronicle.echoMultiplier - 1) * 100)}% Oath Echoes
              </span>
            )}
          </div>
        )}
      </section>

      {/* (b) Completed Encounters / Claimed Bonuses */}
      {completedBeatIds.length > 0 && (
        <div className="space-y-2.5">
          {completedBeatIds.map((beatId) => {
            const beatCopy = story.encounters[beatId];
            const claimedChoices = beatCopy.choices.filter((c) =>
              state.claimedChoiceIds.includes(c.id),
            );

            return (
              <article
                key={beatId}
                className="sea-glass rounded-lg border-[#eab308]/55 px-4 py-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-sm font-semibold text-cyan-50">
                      {beatCopy.title}
                    </h3>
                    <span className="font-mono text-[11px] text-cyan-300/65">
                      Tier {beatCopy.tier}
                    </span>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#eab308]">
                    {claimedChoices.length} / {beatCopy.choices.length} Bonuses
                    Claimed
                  </span>
                </div>

                <p className="mt-1 text-xs leading-relaxed text-cyan-100/80">
                  {beatCopy.prompt}
                </p>

                <div className="mt-2 space-y-1">
                  {claimedChoices.map((choiceCopy) => (
                    <div
                      key={choiceCopy.id}
                      className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs"
                    >
                      <span className="font-semibold text-[#eab308]">
                        {choiceCopy.perkName}
                      </span>
                      {choiceCopy.branch !== 'Unaligned' && (
                        <span className="font-mono text-[11px] text-cyan-300/70">
                          ({choiceCopy.branch})
                        </span>
                      )}
                      <span className="text-cyan-500/70" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-[#2dd4bf]">
                        {choiceCopy.reward}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* (c) Single Closest Locked Upcoming Milestone Only */}
      {nextUpcomingBeatId && (
        <article className="sea-glass-dim rounded-lg px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[11px] font-semibold text-[#22d3ee]">
                Next Milestone
              </span>
              <h3 className="text-sm font-semibold text-cyan-50">
                {story.encounters[nextUpcomingBeatId].title}
              </h3>
            </div>
            <span className="font-mono text-xs tabular-nums text-cyan-300/75">
              {getStoryBeatLiveProgress(state, nextUpcomingBeatId)}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-cyan-200/70">
            Reach {story.encounters[nextUpcomingBeatId].trigger} to trigger this
            encounter and unlock a permanent Chronicle bonus.
          </p>
        </article>
      )}
    </div>
  );
};
