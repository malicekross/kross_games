export const SAVE_STORAGE_KEY = 'kross_brineward_again_v1';
export const STORY_SCRIPT_FETCH_PATH = './story/brineward-script.xml';
export const STORY_SCRIPT_DISPLAY_PATH =
  'games/brineward_again/story/brineward-script.xml';

export const GAME_CONSTANTS = {
  START_AGE: 16.0,
  BASE_MAX_AGE: 60.0,
  AGE_PER_SECOND: 0.25,
  BASE_FOCUS_CAP: 3,
  REWIND_MIN_AGE: 30.0,
  MASTERY_PER_PEAK_LEVEL: 0.35,
  REEF_MASTERY_SPEED_BONUS: 0.15,
  REEF_ECHO_BONUS: 0.25,
  SEAMANSHIP_WORK_XP_PER_LEVEL: 0.12,
  CHART_READING_MAX_AGE_PER_LEVEL: 1.5,
  TIDE_LORE_ECHO_PER_LEVEL: 0.15,
  MUSCLE_MEMORY_SPEED_PER_RANK: 0.2,
  SALT_LUNGS_MAX_AGE_PER_RANK: 5.0,
  LOCKER_UNLOCK_GOLD: 25,
  OILSKINS_WORK_SPEED_PER_RANK: 0.15,
  BRIBED_QM_MAX_RANK: 2,
  MAX_TICK_DELTA_SEC: 0.25,
  FIXED_STEP_SEC: 0.05,
  AUTOSAVE_INTERVAL_MS: 5000,
  MAX_LOG_ENTRIES: 50,
} as const;

export type WorkActionId =
  | 'bilge_hand'
  | 'rigging_hand'
  | 'bell_diver'
  | 'ships_master';

export type StudyActionId =
  | 'seamanship'
  | 'chart_reading'
  | 'tide_lore';

export type ActionId = WorkActionId | StudyActionId;

export type RewindUpgradeId =
  | 'extra_focus'
  | 'salt_lungs'
  | 'muscle_memory';

export type LockerUpgradeId =
  | 'spare_watch_bell'
  | 'waxed_oilskins'
  | 'bribed_quartermaster';

export type StoryBeatId =
  | 'bilge_ledger'
  | 'salt_compass'
  | 'shroud_whispers'
  | 'purser_strongbox'
  | 'chained_keel'
  | 'reef_lantern';

export type MemoryLaneId = 'brig_ghost' | 'deck_trusted' | 'reef_listener';

export type MemoryTagId =
  | 'brig_bilge_phantom'
  | 'brig_hidden_cache'
  | 'brig_ghost_of_bilge'
  | 'brig_keel_phantom'
  | 'deck_trusted_hand'
  | 'deck_quarterdeck_credit'
  | 'deck_voice_of_watch'
  | 'deck_eight_bells'
  | 'reef_listener_echo'
  | 'reef_shoal_reader'
  | 'reef_chain_speaker'
  | 'reef_abyssal_witness';

export type EndingId =
  | 'break_the_curse'
  | 'ghost_in_the_brig'
  | 'mutiny_at_eight_bells'
  | 'cartographer_drowned_shoals'
  | 'brass_bell_covenant'
  | 'unbroken_stowaway'
  | 'harbor_barons_ransom'
  | 'the_quiet_manifest'
  | 'salt_turned_oracle'
  | 'sovereign_of_every_wreck';

export type UnlockFeatureId =
  | 'pause_and_log'
  | 'rigging_hand'
  | 'ships_locker'
  | 'study_tab'
  | 'chart_reading'
  | 'tide_lore'
  | 'chronicle_tab'
  | 'bell_diver'
  | 'ships_master'
  | 'rewind_tab';

export interface ActionDefinition {
  id: ActionId;
  category: 'work' | 'study';
  name: string;
  goldPerFocus: number;
  baseXpPerFocus: number;
  baseXpRequired: number;
  xpGrowth: number;
  effectSummary: string;
  baseUnlockLevel?: { actionId: ActionId; level: number };
  baseUnlockGold?: number;
  requiresOath?: boolean;
}

export interface ChroniclePerkEffect {
  id: string;
  focusCapBonus?: number;
  goldPctBonus?: number;
  workXpPctBonus?: number;
  allSpeedPctBonus?: number;
  maxAgeBonus?: number;
  echoPctBonus?: number;
}

export interface MemoryTagDefinition {
  id: MemoryTagId;
  lane: MemoryLaneId;
  label: string;
}

export interface LaneMetadata {
  id: MemoryLaneId;
  name: string;
  shortName: string;
  perkSummary: string;
}

export interface LockerUpgradeDefinition {
  id: LockerUpgradeId;
  name: string;
  description: string;
  effectPerRank: string;
  baseCost: number;
  costScale: number;
  maxRank?: number;
}

export interface StoryBeatOptionRequirement {
  laneTag?: { lane: MemoryLaneId; count: number };
  actionLevel?: { actionId: ActionId; level: number };
}

export interface StoryBeatOptionSpec {
  id: string;
  lane?: MemoryLaneId;
  grantsTag?: MemoryTagId;
  requirement?: StoryBeatOptionRequirement;
  perk: ChroniclePerkEffect;
}

export interface StoryBeatSpec {
  id: StoryBeatId;
  tier: 1 | 2 | 3;
  options: readonly StoryBeatOptionSpec[];
}

export interface RewindUpgradeDefinition {
  id: RewindUpgradeId;
  name: string;
  description: string;
  effectPerRank: string;
  baseCost: number;
  costScale: number;
}

export const LANE_METADATA: Record<MemoryLaneId, LaneMetadata> = {
  brig_ghost: {
    id: 'brig_ghost',
    name: 'Stowaway Path',
    shortName: 'Stowaway',
    perkSummary: 'Unlocks toggle: Auto-Restore Last Focus Setup on Rewind',
  },
  deck_trusted: {
    id: 'deck_trusted',
    name: 'Quarterdeck Path',
    shortName: 'Quarterdeck',
    perkSummary:
      'Unlocks toggle: Auto-Pick Previously Chosen Encounter Option +1 Focus cap',
  },
  reef_listener: {
    id: 'reef_listener',
    name: 'Reef Path',
    shortName: 'Reef',
    perkSummary:
      '+25% Oath Echoes on Rewind and +15% Life Mastery speed retention',
  },
};

export function getLaneDisplayName(lane: MemoryLaneId): string {
  return LANE_METADATA[lane].name;
}

export function branchNameToLaneId(branchName: string): MemoryLaneId | null {
  const normalized = branchName.trim().toLowerCase();
  if (normalized === 'stowaway path') return 'brig_ghost';
  if (normalized === 'quarterdeck path') return 'deck_trusted';
  if (normalized === 'reef path') return 'reef_listener';
  return null;
}

export const MEMORY_TAGS: readonly MemoryTagDefinition[] = [
  { id: 'brig_bilge_phantom', lane: 'brig_ghost', label: 'Bilge Phantom' },
  { id: 'brig_hidden_cache', lane: 'brig_ghost', label: 'Hidden Cache' },
  { id: 'brig_ghost_of_bilge', lane: 'brig_ghost', label: 'Ghost of the Bilge' },
  { id: 'brig_keel_phantom', lane: 'brig_ghost', label: 'Keel Phantom' },
  { id: 'deck_trusted_hand', lane: 'deck_trusted', label: 'Deck-Trusted Hand' },
  {
    id: 'deck_quarterdeck_credit',
    lane: 'deck_trusted',
    label: 'Quarterdeck Credit',
  },
  { id: 'deck_voice_of_watch', lane: 'deck_trusted', label: 'Voice of the Watch' },
  { id: 'deck_eight_bells', lane: 'deck_trusted', label: 'Eight-Bells Commander' },
  { id: 'reef_listener_echo', lane: 'reef_listener', label: 'Reef Listener' },
  { id: 'reef_shoal_reader', lane: 'reef_listener', label: 'Shoal Reader' },
  { id: 'reef_chain_speaker', lane: 'reef_listener', label: 'Chain-Speaker' },
  { id: 'reef_abyssal_witness', lane: 'reef_listener', label: 'Abyssal Witness' },
];

export const MEMORY_TAG_MAP: Record<MemoryTagId, MemoryTagDefinition> =
  MEMORY_TAGS.reduce(
    (acc, tag) => {
      acc[tag.id] = tag;
      return acc;
    },
    {} as Record<MemoryTagId, MemoryTagDefinition>,
  );

export const WORK_ACTIONS: readonly ActionDefinition[] = [
  {
    id: 'bilge_hand',
    category: 'work',
    name: 'Bilge Hand',
    goldPerFocus: 2,
    baseXpPerFocus: 10,
    baseXpRequired: 45,
    xpGrowth: 1.38,
    effectSummary: '+2 Gold/s per Focus',
  },
  {
    id: 'rigging_hand',
    category: 'work',
    name: 'Rigging Hand',
    goldPerFocus: 6,
    baseXpPerFocus: 10,
    baseXpRequired: 85,
    xpGrowth: 1.42,
    effectSummary: '+6 Gold/s per Focus',
    baseUnlockLevel: { actionId: 'bilge_hand', level: 2 },
  },
  {
    id: 'bell_diver',
    category: 'work',
    name: 'Bell Diver',
    goldPerFocus: 18,
    baseXpPerFocus: 10,
    baseXpRequired: 170,
    xpGrowth: 1.45,
    effectSummary: '+18 Gold/s per Focus',
    baseUnlockLevel: { actionId: 'seamanship', level: 4 },
  },
  {
    id: 'ships_master',
    category: 'work',
    name: "Ship's Master",
    goldPerFocus: 55,
    baseXpPerFocus: 10,
    baseXpRequired: 380,
    xpGrowth: 1.48,
    effectSummary: '+55 Gold/s per Focus',
    baseUnlockLevel: { actionId: 'bell_diver', level: 5 },
    requiresOath: true,
  },
];

export const STUDY_ACTIONS: readonly ActionDefinition[] = [
  {
    id: 'seamanship',
    category: 'study',
    name: 'Seamanship',
    goldPerFocus: 0,
    baseXpPerFocus: 10,
    baseXpRequired: 60,
    xpGrowth: 1.4,
    effectSummary: '+12% Work XP per level',
    baseUnlockLevel: { actionId: 'rigging_hand', level: 1 },
  },
  {
    id: 'chart_reading',
    category: 'study',
    name: 'Chart Reading',
    goldPerFocus: 0,
    baseXpPerFocus: 10,
    baseXpRequired: 75,
    xpGrowth: 1.42,
    effectSummary: '+1.5 Max Age per level',
    baseUnlockGold: 40,
  },
  {
    id: 'tide_lore',
    category: 'study',
    name: 'Tide Lore',
    goldPerFocus: 0,
    baseXpPerFocus: 10,
    baseXpRequired: 120,
    xpGrowth: 1.45,
    effectSummary: '+15% Oath Echoes on Rewind per level',
    baseUnlockLevel: { actionId: 'seamanship', level: 3 },
  },
];

export const ALL_ACTIONS: readonly ActionDefinition[] = [
  ...WORK_ACTIONS,
  ...STUDY_ACTIONS,
];

export const ACTION_MAP: Record<ActionId, ActionDefinition> = ALL_ACTIONS.reduce(
  (acc, action) => {
    acc[action.id] = action;
    return acc;
  },
  {} as Record<ActionId, ActionDefinition>,
);

/**
 * Mechanical specs for the 6 Chronicle encounters.
 * All player-facing titles, prompts, choice labels, reward copy, and outcome text
 * live exclusively in games/brineward_again/story/brineward-script.xml.
 */
export const STORY_BEATS: readonly StoryBeatSpec[] = [
  {
    id: 'bilge_ledger',
    tier: 1,
    options: [
      {
        id: 'bilge_ledger_starter',
        perk: { id: 'quiet_berth', workXpPctBonus: 0.12 },
      },
      {
        id: 'bilge_ledger_brig',
        lane: 'brig_ghost',
        grantsTag: 'brig_bilge_phantom',
        requirement: { actionLevel: { actionId: 'bilge_hand', level: 2 } },
        perk: { id: 'stowaways_instinct', workXpPctBonus: 0.15 },
      },
      {
        id: 'bilge_ledger_deck',
        lane: 'deck_trusted',
        grantsTag: 'deck_trusted_hand',
        requirement: { actionLevel: { actionId: 'seamanship', level: 2 } },
        perk: { id: 'bosuns_favor', workXpPctBonus: 0.12 },
      },
    ],
  },
  {
    id: 'salt_compass',
    tier: 1,
    options: [
      {
        id: 'salt_compass_starter',
        perk: { id: 'steady_bearings', goldPctBonus: 0.15 },
      },
      {
        id: 'salt_compass_brig',
        lane: 'brig_ghost',
        grantsTag: 'brig_hidden_cache',
        requirement: { actionLevel: { actionId: 'bilge_hand', level: 2 } },
        perk: { id: 'smugglers_cut', goldPctBonus: 0.22 },
      },
      {
        id: 'salt_compass_deck',
        lane: 'deck_trusted',
        grantsTag: 'deck_quarterdeck_credit',
        requirement: { actionLevel: { actionId: 'seamanship', level: 2 } },
        perk: { id: 'officers_ledger', goldPctBonus: 0.22 },
      },
    ],
  },
  {
    id: 'shroud_whispers',
    tier: 2,
    options: [
      {
        id: 'shroud_whispers_starter',
        perk: { id: 'storm_grip', allSpeedPctBonus: 0.12 },
      },
      {
        id: 'shroud_whispers_deck',
        lane: 'deck_trusted',
        grantsTag: 'deck_voice_of_watch',
        requirement: {
          laneTag: { lane: 'deck_trusted', count: 1 },
          actionLevel: { actionId: 'rigging_hand', level: 3 },
        },
        perk: { id: 'eye_of_squall', allSpeedPctBonus: 0.18 },
      },
      {
        id: 'shroud_whispers_reef',
        lane: 'reef_listener',
        grantsTag: 'reef_listener_echo',
        requirement: { actionLevel: { actionId: 'chart_reading', level: 3 } },
        perk: { id: 'tide_bound_recall', allSpeedPctBonus: 0.15 },
      },
    ],
  },
  {
    id: 'purser_strongbox',
    tier: 2,
    options: [
      {
        id: 'purser_strongbox_starter',
        perk: { id: 'quartermasters_cut', goldPctBonus: 0.18 },
      },
      {
        id: 'purser_strongbox_brig',
        lane: 'brig_ghost',
        grantsTag: 'brig_ghost_of_bilge',
        requirement: {
          laneTag: { lane: 'brig_ghost', count: 1 },
          actionLevel: { actionId: 'bilge_hand', level: 4 },
        },
        perk: { id: 'unseen_hand', goldPctBonus: 0.25, workXpPctBonus: 0.1 },
      },
      {
        id: 'purser_strongbox_reef',
        lane: 'reef_listener',
        grantsTag: 'reef_shoal_reader',
        requirement: {
          laneTag: { lane: 'reef_listener', count: 1 },
          actionLevel: { actionId: 'chart_reading', level: 3 },
        },
        perk: { id: 'sunken_charting', maxAgeBonus: 2.5, goldPctBonus: 0.2 },
      },
    ],
  },
  {
    id: 'chained_keel',
    tier: 3,
    options: [
      {
        id: 'chained_keel_starter',
        perk: { id: 'keel_iron_oath', maxAgeBonus: 3.0, goldPctBonus: 0.15 },
      },
      {
        id: 'chained_keel_brig',
        lane: 'brig_ghost',
        grantsTag: 'brig_keel_phantom',
        requirement: {
          laneTag: { lane: 'brig_ghost', count: 2 },
          actionLevel: { actionId: 'bell_diver', level: 3 },
        },
        perk: { id: 'hollow_hull_oath', maxAgeBonus: 4.0, workXpPctBonus: 0.15 },
      },
      {
        id: 'chained_keel_reef',
        lane: 'reef_listener',
        grantsTag: 'reef_chain_speaker',
        requirement: {
          laneTag: { lane: 'reef_listener', count: 2 },
          actionLevel: { actionId: 'bell_diver', level: 3 },
        },
        perk: { id: 'shackle_breaker', maxAgeBonus: 5.0, goldPctBonus: 0.2 },
      },
    ],
  },
  {
    id: 'reef_lantern',
    tier: 3,
    options: [
      {
        id: 'reef_lantern_starter',
        perk: { id: 'watchkeepers_vow', echoPctBonus: 0.2 },
      },
      {
        id: 'reef_lantern_deck',
        lane: 'deck_trusted',
        grantsTag: 'deck_eight_bells',
        requirement: {
          laneTag: { lane: 'deck_trusted', count: 2 },
          actionLevel: { actionId: 'tide_lore', level: 3 },
        },
        perk: {
          id: 'helmsmans_mandate',
          focusCapBonus: 1,
          workXpPctBonus: 0.2,
        },
      },
      {
        id: 'reef_lantern_reef',
        lane: 'reef_listener',
        grantsTag: 'reef_abyssal_witness',
        requirement: {
          laneTag: { lane: 'reef_listener', count: 2 },
          actionLevel: { actionId: 'tide_lore', level: 3 },
        },
        perk: { id: 'tide_callers_vow', echoPctBonus: 0.35, maxAgeBonus: 3.0 },
      },
    ],
  },
];

export const STORY_BEAT_MAP: Record<StoryBeatId, StoryBeatSpec> =
  STORY_BEATS.reduce(
    (acc, beat) => {
      acc[beat.id] = beat;
      return acc;
    },
    {} as Record<StoryBeatId, StoryBeatSpec>,
  );

export const STORY_OPTION_MAP: Record<
  string,
  { beatId: StoryBeatId; option: StoryBeatOptionSpec }
> = STORY_BEATS.reduce(
  (acc, beat) => {
    for (const option of beat.options) {
      acc[option.id] = { beatId: beat.id, option };
    }
    return acc;
  },
  {} as Record<string, { beatId: StoryBeatId; option: StoryBeatOptionSpec }>,
);

export const LOCKER_UPGRADES: readonly LockerUpgradeDefinition[] = [
  {
    id: 'spare_watch_bell',
    name: 'Spare Watch Bell',
    description: 'Ring an extra watch station simultaneously for this crossing.',
    effectPerRank: '+1 temporary Focus cap this life',
    baseCost: 45,
    costScale: 1.75,
  },
  {
    id: 'waxed_oilskins',
    name: 'Waxed Oilskins',
    description: 'Shed freezing spray so every active deck duty ticks faster.',
    effectPerRank: '+15% active Work bar tick speed this life',
    baseCost: 75,
    costScale: 1.7,
  },
  {
    id: 'bribed_quartermaster',
    name: 'Bribed Quartermaster',
    description:
      'Grease the manifest to open higher deck & study stations 1 level earlier.',
    effectPerRank: '-1 action unlock level req (min Lv 1) this life',
    baseCost: 140,
    costScale: 1.85,
    maxRank: GAME_CONSTANTS.BRIBED_QM_MAX_RANK,
  },
];

export const LOCKER_UPGRADE_MAP: Record<LockerUpgradeId, LockerUpgradeDefinition> =
  LOCKER_UPGRADES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<LockerUpgradeId, LockerUpgradeDefinition>,
  );

export const REWIND_UPGRADES: readonly RewindUpgradeDefinition[] = [
  {
    id: 'extra_focus',
    name: 'Extra Focus',
    description: 'Divide your attention across another station simultaneously.',
    effectPerRank: '+1 Focus cap per rank',
    baseCost: 3,
    costScale: 2.0,
  },
  {
    id: 'salt_lungs',
    name: 'Salt-Hardened Lungs',
    description:
      'Endure longer voyages before the sea god pulls the Brineward under.',
    effectPerRank: '+5.0 Max Age per rank',
    baseCost: 2,
    costScale: 1.75,
  },
  {
    id: 'muscle_memory',
    name: 'Muscle Memory',
    description:
      'Every knot, sounding, and watch command flows faster from Age 16.0.',
    effectPerRank: '+20% speed on all bars per rank',
    baseCost: 2,
    costScale: 1.65,
  },
];

export const ENDING_IDS: readonly EndingId[] = [
  'break_the_curse',
  'ghost_in_the_brig',
  'mutiny_at_eight_bells',
  'cartographer_drowned_shoals',
  'brass_bell_covenant',
  'unbroken_stowaway',
  'harbor_barons_ransom',
  'the_quiet_manifest',
  'salt_turned_oracle',
  'sovereign_of_every_wreck',
];
