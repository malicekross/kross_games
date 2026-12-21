import React from 'react';
import { Check, Lock } from 'lucide-react';
import {
  MEMORY_TAG_MAP,
  STORY_BEAT_MAP,
  StoryBeatId,
} from '../data/gameData';
import { LoadedStoryScript } from '../data/storyLoader';
import { GameState, evaluateOptionRequirement } from '../game/engine';

interface EncounterCardProps {
  state: GameState;
  story: LoadedStoryScript;
  beatId: StoryBeatId;
  onChooseOption: (beatId: StoryBeatId, optionId: string) => void;
}

export const EncounterCard: React.FC<EncounterCardProps> = ({
  state,
  story,
  beatId,
  onChooseOption,
}) => {
  const beatSpec = STORY_BEAT_MAP[beatId];
  const beatCopy = story.encounters[beatId];

  return (
    <section
      aria-label={`Encounter: ${beatCopy.title}`}
      className="sea-glass rounded-lg border-[#eab308]/65 p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="font-display text-base font-bold text-[#eab308]">
            {beatCopy.title}
          </h2>
          <span className="font-mono text-xs text-[#22d3ee]">
            Tier {beatCopy.tier}
          </span>
        </div>
        <span className="text-xs text-cyan-300/75">
          {beatCopy.trigger} · Deterministic choice
        </span>
      </div>

      <p className="mt-1.5 text-sm leading-relaxed text-cyan-50/90">
        {beatCopy.prompt}
      </p>

      <div className="mt-3 space-y-2">
        {beatCopy.choices.map((choiceCopy) => {
          const optSpec = beatSpec.options.find((o) => o.id === choiceCopy.id);
          if (!optSpec) return null;

          const check = evaluateOptionRequirement(state, optSpec);
          const tagDef = optSpec.grantsTag
            ? MEMORY_TAG_MAP[optSpec.grantsTag]
            : null;
          const alreadyHasTag = Boolean(
            optSpec.grantsTag && state.memoryTags.includes(optSpec.grantsTag),
          );
          const alreadyClaimed = state.claimedChoiceIds.includes(optSpec.id);

          return (
            <button
              key={choiceCopy.id}
              type="button"
              disabled={!check.met}
              onClick={() => onChooseOption(beatId, choiceCopy.id)}
              className={`flex min-h-[54px] w-full flex-col items-start justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] ${
                check.met
                  ? optSpec.lane
                    ? 'border-[#eab308]/60 bg-[#03131d]/90 hover:border-[#eab308]'
                    : 'border-[#164e63] bg-[#03131d]/90 hover:border-[#22d3ee]'
                  : 'cursor-not-allowed border-[#164e63]/55 bg-[#03131d]/45 opacity-65'
              }`}
            >
              <div className="flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-50">
                  {!check.met && (
                    <Lock
                      className="h-3.5 w-3.5 shrink-0 text-cyan-300/60"
                      aria-hidden="true"
                    />
                  )}
                  <span>{choiceCopy.label}</span>
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  {alreadyClaimed && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#2dd4bf]/45 bg-[#2dd4bf]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#2dd4bf]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Bonus Claimed</span>
                    </span>
                  )}

                  {tagDef && (
                    <span
                      className={`font-mono text-[11px] ${
                        alreadyHasTag ? 'text-[#2dd4bf]' : 'text-[#eab308]'
                      }`}
                    >
                      {alreadyHasTag
                        ? `${tagDef.label} · ${choiceCopy.branch}`
                        : `+${tagDef.label} · ${choiceCopy.branch}`}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-1 flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 font-mono text-xs tabular-nums">
                <span
                  className={
                    alreadyClaimed ? 'text-cyan-300/65' : 'text-[#22d3ee]'
                  }
                >
                  {choiceCopy.reward}
                </span>
                {check.details.length > 0 && (
                  <span
                    className={
                      check.met ? 'text-[#2dd4bf]' : 'text-rose-300/90'
                    }
                  >
                    {check.met
                      ? `Met: ${check.details.join(' · ')}`
                      : `Requires: ${check.details.join(' · ')}`}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
