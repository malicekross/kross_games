import {
  ACTION_MAP,
  ALL_ACTIONS,
  ActionId,
  ENDING_IDS,
  EndingId,
  GAME_CONSTANTS,
  LOCKER_UPGRADES,
  LOCKER_UPGRADE_MAP,
  LockerUpgradeId,
  MEMORY_TAGS,
  MEMORY_TAG_MAP,
  MemoryLaneId,
  MemoryTagId,
  REWIND_UPGRADES,
  RewindUpgradeId,
  SAVE_STORAGE_KEY,
  STORY_BEATS,
  STORY_BEAT_MAP,
  STORY_OPTION_MAP,
  StoryBeatId,
  StoryBeatOptionSpec,
  UnlockFeatureId,
  getLaneDisplayName,
} from '../data/gameData';
import {
  LoadedStoryScript,
  getFlavorForLevelFromScript,
} from '../data/storyLoader';

export interface ActionRuntimeState {
  level: number;
  xp: number;
  focus: number;
}

export interface CompletedStoryBeat {
  beatId: StoryBeatId;
  optionId: string;
  completedOnLife: number;
}

export interface UnlockedEndingRecord {
  endingId: EndingId;
  clearedOnLife: number;
  clearedAtIso: string;
}

export interface QoLSettings {
  autoRestoreFocus: boolean;
  autoPickEncounter: boolean;
}

export interface LogEntry {
  id: string;
  life: number;
  age: number;
  title: string;
  detail: string;
  tone: 'neutral' | 'milestone' | 'oath' | 'rewind';
}

export interface UnlockToastEvent {
  id: string;
  message: string;
  tone: 'aqua' | 'brass';
  createdAt: number;
}

export interface TrainedBarRecap {
  actionId: ActionId;
  name: string;
  level: number;
  previousPeak: number;
  isNewRecord: boolean;
}

export interface ResolvedLifeChoice {
  beatId: StoryBeatId;
  optionId: string;
  lane: MemoryLaneId | null;
}

export interface LifeRecapSnapshot {
  life: number;
  finalAge: number;
  peakGoldHeld: number;
  totalGoldEarned: number;
  trainedBars: TrainedBarRecap[];
  pathChoices: ResolvedLifeChoice[];
  newMemoryTags: MemoryTagId[];
  newClaimedChoiceIds: string[];
  endingsUnlocked: EndingId[];
  echoesAwarded: number;
}

export interface GameState {
  version: number;
  life: number;
  age: number;
  gold: number;
  peakGoldHeldThisLife: number;
  goldEarnedThisLife: number;
  totalGoldAllLives: number;
  oathEchoes: number;
  totalOathEchoesEarned: number;
  paused: boolean;
  introSeen: boolean;
  curseBroken: boolean;
  endlessMode: boolean;
  activeFinaleEndingId: EndingId | null;
  pendingRecap: LifeRecapSnapshot | null;
  shipsMasterUnlockedThisLife: boolean;
  unlockedFeatures: UnlockFeatureId[];
  memoryTags: MemoryTagId[];
  claimedChoiceIds: string[];
  currentLifeChoices: ResolvedLifeChoice[];
  unlockedEndings: Partial<Record<EndingId, UnlockedEndingRecord>>;
  qol: QoLSettings;
  lastFocusSetup: Record<ActionId, number>;
  lastBeatChoices: Partial<Record<StoryBeatId, string>>;
  tagsEarnedThisLife: MemoryTagId[];
  claimedChoicesThisLife: string[];
  endingsUnlockedThisLife: EndingId[];
  actions: Record<ActionId, ActionRuntimeState>;
  lifeMastery: Record<ActionId, number>;
  lockerUpgrades: Record<LockerUpgradeId, number>;
  rewindUpgrades: Record<RewindUpgradeId, number>;
  completedBeats: Partial<Record<StoryBeatId, CompletedStoryBeat>>;
  attemptedBeatsThisLife: StoryBeatId[];
  announcedBeatsThisLife: StoryBeatId[];
  log: LogEntry[];
  pendingToasts: UnlockToastEvent[];
  lastSavedAt: number;
}

export interface ChronicleBonuses {
  focusCapBonus: number;
  goldMultiplier: number;
  workXpMultiplier: number;
  allSpeedMultiplier: number;
  maxAgeBonus: number;
  echoMultiplier: number;
  oathCount: number;
  claimedBonusCount: number;
  brigTags: number;
  deckTags: number;
  reefTags: number;
  hasBrigLane: boolean;
  hasDeckLane: boolean;
  hasReefLane: boolean;
}

export interface ActionStatsSnapshot {
  id: ActionId;
  unlocked: boolean;
  unlockRequirementLabel: string;
  level: number;
  xp: number;
  xpRequired: number;
  progressRatio: number;
  focus: number;
  peakMasteryLevel: number;
  masteryMultiplier: number;
  masteryPerLevelPct: number;
  isNewBest: boolean;
  xpPerSecond: number;
  xpPerFocusSecond: number;
  netGoldPerSecond: number;
  grossGoldPerSecond: number;
}

export interface EndingRequirementItem {
  label: string;
  met: boolean;
}

export interface EndingEvaluation {
  endingId: EndingId;
  met: boolean;
  unlocked: boolean;
  requirements: EndingRequirementItem[];
}

export interface DerivedGameStats {
  maxAge: number;
  focusCap: number;
  focusUsed: number;
  focusFree: number;
  grossGoldPerSecond: number;
  netGoldPerSecond: number;
  canManualRewind: boolean;
  waitingForFirstFocus: boolean;
  projectedEchoes: number;
  lockerFocusBonus: number;
  lockerWorkSpeedMultiplier: number;
  lockerLevelReduction: number;
  canAffordLocker: boolean;
  activeBeatIds: StoryBeatId[];
  closestUpcomingBeatId: StoryBeatId | null;
  chronicle: ChronicleBonuses;
  actionStats: Record<ActionId, ActionStatsSnapshot>;
  endingEvaluations: Record<EndingId, EndingEvaluation>;
  readyEndingIds: EndingId[];
}

const ALL_ACTION_IDS: ActionId[] = ALL_ACTIONS.map((a) => a.id);
const ALL_UPGRADE_IDS: RewindUpgradeId[] = REWIND_UPGRADES.map((u) => u.id);
const ALL_LOCKER_IDS: LockerUpgradeId[] = LOCKER_UPGRADES.map((u) => u.id);
const VALID_FEATURES: readonly UnlockFeatureId[] = [
  'pause_and_log',
  'rigging_hand',
  'ships_locker',
  'study_tab',
  'chart_reading',
  'tide_lore',
  'chronicle_tab',
  'bell_diver',
  'ships_master',
  'rewind_tab',
];

let uidCounter = 0;

function makeUid(): string {
  uidCounter += 1;
  return `${Date.now().toString(36)}_${uidCounter.toString(36)}`;
}

function createZeroFocusRecord(): Record<ActionId, number> {
  return {
    bilge_hand: 0,
    rigging_hand: 0,
    bell_diver: 0,
    ships_master: 0,
    seamanship: 0,
    chart_reading: 0,
    tide_lore: 0,
  };
}

function createFreshLockerUpgrades(): Record<LockerUpgradeId, number> {
  return {
    spare_watch_bell: 0,
    waxed_oilskins: 0,
    bribed_quartermaster: 0,
  };
}

function createFreshLifeActions(): Record<ActionId, ActionRuntimeState> {
  return {
    bilge_hand: { level: 0, xp: 0, focus: 0 },
    rigging_hand: { level: 0, xp: 0, focus: 0 },
    bell_diver: { level: 0, xp: 0, focus: 0 },
    ships_master: { level: 0, xp: 0, focus: 0 },
    seamanship: { level: 0, xp: 0, focus: 0 },
    chart_reading: { level: 0, xp: 0, focus: 0 },
    tide_lore: { level: 0, xp: 0, focus: 0 },
  };
}

export function hasFeature(state: GameState, feature: UnlockFeatureId): boolean {
  return state.unlockedFeatures.includes(feature);
}

export function isActionRevealed(state: GameState, actionId: ActionId): boolean {
  switch (actionId) {
    case 'bilge_hand':
      return true;
    case 'seamanship':
      return hasFeature(state, 'study_tab');
    case 'rigging_hand':
    case 'bell_diver':
    case 'ships_master':
    case 'chart_reading':
    case 'tide_lore':
      return hasFeature(state, actionId);
  }
}

export function countLaneTags(state: GameState, lane: MemoryLaneId): number {
  let count = 0;
  for (const tagId of state.memoryTags) {
    if (MEMORY_TAG_MAP[tagId]?.lane === lane) {
      count += 1;
    }
  }
  return count;
}

export function getEffectiveActionUnlockLevel(
  actionId: ActionId,
  bribedRank: number,
): { actionId: ActionId; level: number } | null {
  const def = ACTION_MAP[actionId];
  if (!def.baseUnlockLevel) return null;
  const reduced = Math.max(1, def.baseUnlockLevel.level - bribedRank);
  return {
    actionId: def.baseUnlockLevel.actionId,
    level: reduced,
  };
}

export function getActionUnlockLabel(
  actionId: ActionId,
  bribedRank: number,
): string {
  const def = ACTION_MAP[actionId];
  if (def.baseUnlockGold) {
    return `Requires ${def.baseUnlockGold} Gold earned this life`;
  }
  const eff = getEffectiveActionUnlockLevel(actionId, bribedRank);
  if (!eff) return 'Unlocked from start';
  const reqName = ACTION_MAP[eff.actionId].name;
  if (def.requiresOath) {
    return `Requires ${reqName} Lv ${eff.level} · 1 Chronicle Oath`;
  }
  return `Requires ${reqName} Lv ${eff.level}`;
}

export function createInitialState(): GameState {
  return {
    version: 5,
    life: 1,
    age: GAME_CONSTANTS.START_AGE,
    gold: 0,
    peakGoldHeldThisLife: 0,
    goldEarnedThisLife: 0,
    totalGoldAllLives: 0,
    oathEchoes: 0,
    totalOathEchoesEarned: 0,
    paused: true,
    introSeen: false,
    curseBroken: false,
    endlessMode: false,
    activeFinaleEndingId: null,
    pendingRecap: null,
    shipsMasterUnlockedThisLife: false,
    unlockedFeatures: [],
    memoryTags: [],
    claimedChoiceIds: [],
    currentLifeChoices: [],
    unlockedEndings: {},
    qol: {
      autoRestoreFocus: false,
      autoPickEncounter: false,
    },
    lastFocusSetup: createZeroFocusRecord(),
    lastBeatChoices: {},
    tagsEarnedThisLife: [],
    claimedChoicesThisLife: [],
    endingsUnlockedThisLife: [],
    actions: createFreshLifeActions(),
    lifeMastery: createZeroFocusRecord(),
    lockerUpgrades: createFreshLockerUpgrades(),
    rewindUpgrades: {
      extra_focus: 0,
      salt_lungs: 0,
      muscle_memory: 0,
    },
    completedBeats: {},
    attemptedBeatsThisLife: [],
    announcedBeatsThisLife: [],
    log: [
      {
        id: makeUid(),
        life: 1,
        age: GAME_CONSTANTS.START_AGE,
        title: 'Woke in the Bilge',
        detail:
          'Salt water sloshes under the deck boards. Tap + on Bilge Hand to assign your first Focus.',
        tone: 'neutral',
      },
    ],
    pendingToasts: [],
    lastSavedAt: Date.now(),
  };
}

export function appendLog(
  log: LogEntry[],
  entry: Omit<LogEntry, 'id'>,
): LogEntry[] {
  const next: LogEntry = { ...entry, id: makeUid() };
  return [next, ...log].slice(0, GAME_CONSTANTS.MAX_LOG_ENTRIES);
}

function pushToast(
  toasts: UnlockToastEvent[],
  message: string,
  tone: 'aqua' | 'brass',
): UnlockToastEvent[] {
  const next: UnlockToastEvent = {
    id: makeUid(),
    message,
    tone,
    createdAt: Date.now(),
  };
  return [...toasts, next].slice(-4);
}

export function dismissToast(state: GameState, toastId: string): GameState {
  const filtered = state.pendingToasts.filter((t) => t.id !== toastId);
  if (filtered.length === state.pendingToasts.length) return state;
  return { ...state, pendingToasts: filtered };
}

export function getXpRequired(actionId: ActionId, level: number): number {
  const def = ACTION_MAP[actionId];
  return Math.floor(def.baseXpRequired * Math.pow(def.xpGrowth, level));
}

export function getUpgradeCost(upgradeId: RewindUpgradeId, rank: number): number {
  const def = REWIND_UPGRADES.find((u) => u.id === upgradeId);
  if (!def) return 9999;
  return Math.ceil(def.baseCost * Math.pow(def.costScale, rank));
}

export function getLockerUpgradeCost(
  upgradeId: LockerUpgradeId,
  count: number,
): number {
  const def = LOCKER_UPGRADE_MAP[upgradeId];
  return Math.round(def.baseCost * Math.pow(def.costScale, count));
}

export function computeLockerMaxBuy(
  upgradeId: LockerUpgradeId,
  currentCount: number,
  availableGold: number,
): { affordable: number; totalCost: number; isMaxed: boolean } {
  const def = LOCKER_UPGRADE_MAP[upgradeId];
  const maxRank = def.maxRank ?? 50;
  if (currentCount >= maxRank) {
    return { affordable: 0, totalCost: 0, isMaxed: true };
  }

  let affordable = 0;
  let totalCost = 0;
  let nextCost = getLockerUpgradeCost(upgradeId, currentCount);

  while (
    currentCount + affordable < maxRank &&
    totalCost + nextCost <= availableGold
  ) {
    totalCost += nextCost;
    affordable += 1;
    nextCost = getLockerUpgradeCost(upgradeId, currentCount + affordable);
  }

  return { affordable, totalCost, isMaxed: false };
}

export function computeChronicleBonuses(state: GameState): ChronicleBonuses {
  let focusCapBonus = 0;
  let goldPct = 0;
  let workXpPct = 0;
  let allSpeedPct = 0;
  let maxAgeBonus = 0;
  let echoPct = 0;

  const uniqueClaimed = new Set<string>(state.claimedChoiceIds);
  const beatsWithClaim = new Set<StoryBeatId>();

  for (const choiceId of uniqueClaimed) {
    const entry = STORY_OPTION_MAP[choiceId];
    if (!entry) continue;
    beatsWithClaim.add(entry.beatId);
    const p = entry.option.perk;
    focusCapBonus += p.focusCapBonus ?? 0;
    goldPct += p.goldPctBonus ?? 0;
    workXpPct += p.workXpPctBonus ?? 0;
    allSpeedPct += p.allSpeedPctBonus ?? 0;
    maxAgeBonus += p.maxAgeBonus ?? 0;
    echoPct += p.echoPctBonus ?? 0;
  }

  for (const beat of STORY_BEATS) {
    if (state.completedBeats[beat.id]) {
      beatsWithClaim.add(beat.id);
    }
  }

  const brigTags = countLaneTags(state, 'brig_ghost');
  const deckTags = countLaneTags(state, 'deck_trusted');
  const reefTags = countLaneTags(state, 'reef_listener');
  const hasBrigLane = brigTags >= 1;
  const hasDeckLane = deckTags >= 1;
  const hasReefLane = reefTags >= 1;

  // Quarterdeck Path passive: +1 Focus cap
  if (hasDeckLane) {
    focusCapBonus += 1;
  }

  // Reef Path passive: +25% Oath Echo gain
  if (hasReefLane) {
    echoPct += GAME_CONSTANTS.REEF_ECHO_BONUS;
  }

  return {
    focusCapBonus,
    goldMultiplier: 1 + goldPct,
    workXpMultiplier: 1 + workXpPct,
    allSpeedMultiplier: 1 + allSpeedPct,
    maxAgeBonus,
    echoMultiplier: 1 + echoPct,
    oathCount: beatsWithClaim.size,
    claimedBonusCount: uniqueClaimed.size,
    brigTags,
    deckTags,
    reefTags,
    hasBrigLane,
    hasDeckLane,
    hasReefLane,
  };
}

export function isActionUnlocked(
  state: GameState,
  actionId: ActionId,
  chronicle?: ChronicleBonuses,
): boolean {
  const c = chronicle ?? computeChronicleBonuses(state);
  const bribedRank = state.lockerUpgrades.bribed_quartermaster ?? 0;

  if (actionId === 'bilge_hand') return true;
  if (actionId === 'seamanship') {
    const req = getEffectiveActionUnlockLevel('seamanship', bribedRank);
    return (
      hasFeature(state, 'study_tab') ||
      (req !== null && state.actions[req.actionId].level >= req.level)
    );
  }

  const def = ACTION_MAP[actionId];
  if (def.baseUnlockGold !== undefined) {
    return state.goldEarnedThisLife >= def.baseUnlockGold;
  }

  const req = getEffectiveActionUnlockLevel(actionId, bribedRank);
  if (!req) return true;
  const levelMet = state.actions[req.actionId].level >= req.level;
  if (def.requiresOath) {
    return levelMet && c.oathCount >= 1;
  }
  return levelMet;
}

export function isStoryBeatTriggered(
  state: GameState,
  beatId: StoryBeatId,
): boolean {
  switch (beatId) {
    case 'bilge_ledger':
      return state.actions.bilge_hand.level >= 2;
    case 'salt_compass':
      return state.age >= 25;
    case 'shroud_whispers':
      return state.actions.seamanship.level >= 4;
    case 'purser_strongbox':
      return state.goldEarnedThisLife >= 250 || state.gold >= 250;
    case 'chained_keel':
      return state.actions.bell_diver.level >= 1;
    case 'reef_lantern':
      return state.age >= 45;
  }
}

/**
 * Returns a normalized remaining gap (smaller = closer to triggering)
 * for selecting the single closest locked upcoming milestone in Chronicle.
 */
export function getStoryBeatRemainingGap(
  state: GameState,
  beatId: StoryBeatId,
  chronicle?: ChronicleBonuses,
): number {
  if (isStoryBeatTriggered(state, beatId)) return 0;

  switch (beatId) {
    case 'bilge_ledger':
      return Math.max(0, (2 - state.actions.bilge_hand.level) / 2);
    case 'salt_compass':
      return Math.max(
        0,
        (25 - state.age) / (25 - GAME_CONSTANTS.START_AGE),
      );
    case 'shroud_whispers': {
      const unlocked = isActionUnlocked(state, 'seamanship', chronicle);
      const base = Math.max(0, (4 - state.actions.seamanship.level) / 4);
      return unlocked ? base : base + 0.5;
    }
    case 'purser_strongbox': {
      const goldProgress = Math.max(state.goldEarnedThisLife, state.gold);
      return Math.max(0, (250 - goldProgress) / 250);
    }
    case 'chained_keel': {
      const unlocked = isActionUnlocked(state, 'bell_diver', chronicle);
      const base = Math.max(0, 1 - state.actions.bell_diver.level);
      return unlocked ? base : base + 0.75;
    }
    case 'reef_lantern':
      return Math.max(
        0,
        (45 - state.age) / (45 - GAME_CONSTANTS.START_AGE),
      );
  }
}

export function getStoryBeatLiveProgress(
  state: GameState,
  beatId: StoryBeatId,
): string {
  switch (beatId) {
    case 'bilge_ledger':
      return `Bilge Hand Lv ${state.actions.bilge_hand.level} / 2`;
    case 'salt_compass':
      return `Age ${state.age.toFixed(1)} / 25.0`;
    case 'shroud_whispers':
      return `Seamanship Lv ${state.actions.seamanship.level} / 4`;
    case 'purser_strongbox':
      return `Gold earned ${formatGold(Math.max(state.goldEarnedThisLife, state.gold))} / 250`;
    case 'chained_keel':
      return `Bell Diver Lv ${state.actions.bell_diver.level} / 1`;
    case 'reef_lantern':
      return `Age ${state.age.toFixed(1)} / 45.0`;
  }
}

export function evaluateOptionRequirement(
  state: GameState,
  option: StoryBeatOptionSpec,
): { met: boolean; details: string[] } {
  const req = option.requirement;
  if (!req) return { met: true, details: [] };

  let met = true;
  const details: string[] = [];

  if (req.laneTag) {
    const have = countLaneTags(state, req.laneTag.lane);
    const ok = have >= req.laneTag.count;
    if (!ok) met = false;
    details.push(
      `${getLaneDisplayName(req.laneTag.lane)} memories ${have}/${req.laneTag.count}`,
    );
  }

  if (req.actionLevel) {
    const have = state.actions[req.actionLevel.actionId].level;
    const ok = have >= req.actionLevel.level;
    if (!ok) met = false;
    details.push(
      `${ACTION_MAP[req.actionLevel.actionId].name} Lv ${have}/${req.actionLevel.level}`,
    );
  }

  return { met, details };
}

export function evaluateEnding(
  state: GameState,
  endingId: EndingId,
  chronicle?: ChronicleBonuses,
): EndingEvaluation {
  const c = chronicle ?? computeChronicleBonuses(state);
  const unlocked = Boolean(state.unlockedEndings[endingId]);
  const totalLockerBought =
    (state.lockerUpgrades.spare_watch_bell ?? 0) +
    (state.lockerUpgrades.waxed_oilskins ?? 0) +
    (state.lockerUpgrades.bribed_quartermaster ?? 0);

  const otherUnlockedCount = ENDING_IDS.filter(
    (id) => id !== endingId && Boolean(state.unlockedEndings[id]),
  ).length;

  let requirements: EndingRequirementItem[] = [];

  switch (endingId) {
    case 'break_the_curse':
      requirements = [
        {
          label: `Ship's Master Lv ${state.actions.ships_master.level} / 8`,
          met: state.actions.ships_master.level >= 8,
        },
        {
          label: `Tide Lore Lv ${state.actions.tide_lore.level} / 5`,
          met: state.actions.tide_lore.level >= 5,
        },
        {
          label: `Chronicle Oaths ${c.oathCount} / 3`,
          met: c.oathCount >= 3,
        },
        {
          label: `Reef Path memories ${c.reefTags} / 2`,
          met: c.reefTags >= 2,
        },
      ];
      break;

    case 'ghost_in_the_brig':
      requirements = [
        {
          label: `Age ${state.age.toFixed(1)} / 48.0`,
          met: state.age >= 48.0,
        },
        {
          label: `Bilge Hand Lv ${state.actions.bilge_hand.level} / 6`,
          met: state.actions.bilge_hand.level >= 6,
        },
        {
          label: `Stowaway Path memories ${c.brigTags} / 3`,
          met: c.brigTags >= 3,
        },
        {
          label: state.shipsMasterUnlockedThisLife
            ? "Ship's Master worked this life (failed)"
            : "Ship's Master never worked this life",
          met: !state.shipsMasterUnlockedThisLife,
        },
      ];
      break;

    case 'mutiny_at_eight_bells':
      requirements = [
        {
          label: `Ship's Master Lv ${state.actions.ships_master.level} / 5`,
          met: state.actions.ships_master.level >= 5,
        },
        {
          label: `Rigging Hand Lv ${state.actions.rigging_hand.level} / 6`,
          met: state.actions.rigging_hand.level >= 6,
        },
        {
          label: `Quarterdeck Path memories ${c.deckTags} / 3`,
          met: c.deckTags >= 3,
        },
        {
          label: `Gold held ${formatGold(state.gold)} / 600`,
          met: state.gold >= 600,
        },
      ];
      break;

    case 'cartographer_drowned_shoals':
      requirements = [
        {
          label: `Chart Reading Lv ${state.actions.chart_reading.level} / 8`,
          met: state.actions.chart_reading.level >= 8,
        },
        {
          label: `Tide Lore Lv ${state.actions.tide_lore.level} / 4`,
          met: state.actions.tide_lore.level >= 4,
        },
        {
          label: `Reef Path memories ${c.reefTags} / 2`,
          met: c.reefTags >= 2,
        },
      ];
      break;

    case 'brass_bell_covenant':
      requirements = [
        {
          label: `Bell Diver Lv ${state.actions.bell_diver.level} / 7`,
          met: state.actions.bell_diver.level >= 7,
        },
        {
          label: `Tide Lore Lv ${state.actions.tide_lore.level} / 5`,
          met: state.actions.tide_lore.level >= 5,
        },
        {
          label: `Gold held ${formatGold(state.gold)} / 1,200`,
          met: state.gold >= 1200,
        },
      ];
      break;

    case 'unbroken_stowaway':
      requirements = [
        {
          label: `Age ${state.age.toFixed(1)} / 58.0`,
          met: state.age >= 58.0,
        },
        {
          label: `Ship's Locker gear bought this life: ${totalLockerBought} (must be 0)`,
          met: totalLockerBought === 0,
        },
        {
          label: `Stowaway Path memories ${c.brigTags} / 2`,
          met: c.brigTags >= 2,
        },
      ];
      break;

    case 'harbor_barons_ransom':
      requirements = [
        {
          label: `Gold held ${formatGold(state.gold)} / 2,500`,
          met: state.gold >= 2500,
        },
        {
          label: `Rigging Hand Lv ${state.actions.rigging_hand.level} / 5`,
          met: state.actions.rigging_hand.level >= 5,
        },
        {
          label: `Quarterdeck Path memories ${c.deckTags} / 2`,
          met: c.deckTags >= 2,
        },
      ];
      break;

    case 'the_quiet_manifest':
      requirements = [
        {
          label: `Stowaway Path memories ${c.brigTags} / 1`,
          met: c.brigTags >= 1,
        },
        {
          label: `Quarterdeck Path memories ${c.deckTags} / 1`,
          met: c.deckTags >= 1,
        },
        {
          label: `Reef Path memories ${c.reefTags} / 1`,
          met: c.reefTags >= 1,
        },
        {
          label: `Seamanship Lv ${state.actions.seamanship.level} / 6`,
          met: state.actions.seamanship.level >= 6,
        },
      ];
      break;

    case 'salt_turned_oracle':
      requirements = [
        {
          label: `Age ${state.age.toFixed(1)} / 75.0`,
          met: state.age >= 75.0,
        },
        {
          label: `Chart Reading Lv ${state.actions.chart_reading.level} / 4`,
          met: state.actions.chart_reading.level >= 4,
        },
        {
          label: `Salt-Hardened Lungs Rank ${state.rewindUpgrades.salt_lungs} / 1`,
          met: state.rewindUpgrades.salt_lungs >= 1,
        },
        {
          label: `Tide Lore Lv ${state.actions.tide_lore.level} / 6`,
          met: state.actions.tide_lore.level >= 6,
        },
      ];
      break;

    case 'sovereign_of_every_wreck':
      requirements = [
        {
          label: `Other endings unlocked ${otherUnlockedCount} / 6`,
          met: otherUnlockedCount >= 6,
        },
        {
          label: `Chronicle Oaths ${c.oathCount} / 4`,
          met: c.oathCount >= 4,
        },
        {
          label: `Ship's Master Lv ${state.actions.ships_master.level} / 10`,
          met: state.actions.ships_master.level >= 10,
        },
      ];
      break;
  }

  return {
    endingId,
    met: requirements.every((r) => r.met),
    unlocked,
    requirements,
  };
}

export function computeProjectedEchoes(
  state: GameState,
  chronicle?: ChronicleBonuses,
): number {
  const c = chronicle ?? computeChronicleBonuses(state);
  let weightedLevels = 0;
  for (const id of ALL_ACTION_IDS) {
    const level = state.actions[id].level;
    const weight =
      id === 'ships_master'
        ? 1.8
        : id === 'bell_diver' || id === 'tide_lore'
          ? 1.25
          : 0.75;
    weightedLevels += level * weight;
  }

  const goldContribution = Math.sqrt(Math.max(0, state.goldEarnedThisLife) / 40);
  const tideLoreMult =
    1 + state.actions.tide_lore.level * GAME_CONSTANTS.TIDE_LORE_ECHO_PER_LEVEL;

  const raw = (weightedLevels + goldContribution) * tideLoreMult * c.echoMultiplier;
  if (state.age < GAME_CONSTANTS.REWIND_MIN_AGE && raw < 1) {
    return 0;
  }
  return Math.max(1, Math.floor(raw));
}

export function getMasteryPerLevelRate(hasReefLane: boolean): number {
  return hasReefLane
    ? GAME_CONSTANTS.MASTERY_PER_PEAK_LEVEL * (1 + GAME_CONSTANTS.REEF_MASTERY_SPEED_BONUS)
    : GAME_CONSTANTS.MASTERY_PER_PEAK_LEVEL;
}

export function getMasteryMultiplier(
  peakLevel: number,
  hasReefLane: boolean,
): number {
  return 1 + peakLevel * getMasteryPerLevelRate(hasReefLane);
}

export function computeDerivedStats(state: GameState): DerivedGameStats {
  const chronicle = computeChronicleBonuses(state);

  const lockerFocusBonus = state.lockerUpgrades.spare_watch_bell ?? 0;
  const lockerWorkSpeedMultiplier =
    1 +
    (state.lockerUpgrades.waxed_oilskins ?? 0) *
      GAME_CONSTANTS.OILSKINS_WORK_SPEED_PER_RANK;
  const lockerLevelReduction = state.lockerUpgrades.bribed_quartermaster ?? 0;

  const maxAge =
    GAME_CONSTANTS.BASE_MAX_AGE +
    state.rewindUpgrades.salt_lungs * GAME_CONSTANTS.SALT_LUNGS_MAX_AGE_PER_RANK +
    state.actions.chart_reading.level * GAME_CONSTANTS.CHART_READING_MAX_AGE_PER_LEVEL +
    chronicle.maxAgeBonus;

  const focusCap =
    GAME_CONSTANTS.BASE_FOCUS_CAP +
    state.rewindUpgrades.extra_focus +
    chronicle.focusCapBonus +
    lockerFocusBonus;

  let focusUsed = 0;
  for (const id of ALL_ACTION_IDS) {
    focusUsed += state.actions[id].focus;
  }
  const focusFree = Math.max(0, focusCap - focusUsed);

  const waitingForFirstFocus =
    state.life === 1 && focusUsed === 0 && state.actions.bilge_hand.level === 0;

  const muscleMemoryMult =
    1 + state.rewindUpgrades.muscle_memory * GAME_CONSTANTS.MUSCLE_MEMORY_SPEED_PER_RANK;
  const globalSpeedMult = muscleMemoryMult * chronicle.allSpeedMultiplier;
  const seamanshipMult =
    1 + state.actions.seamanship.level * GAME_CONSTANTS.SEAMANSHIP_WORK_XP_PER_LEVEL;

  const masteryPerLevelPct = getMasteryPerLevelRate(chronicle.hasReefLane) * 100;

  let grossGoldPerSecond = 0;
  const actionStats = {} as Record<ActionId, ActionStatsSnapshot>;

  for (const def of ALL_ACTIONS) {
    const runtime = state.actions[def.id];
    const unlocked = isActionUnlocked(state, def.id, chronicle);
    const unlockRequirementLabel = getActionUnlockLabel(
      def.id,
      lockerLevelReduction,
    );
    const xpRequired = getXpRequired(def.id, runtime.level);
    const peakMasteryLevel = state.lifeMastery[def.id] ?? 0;
    const masteryMultiplier = getMasteryMultiplier(
      peakMasteryLevel,
      chronicle.hasReefLane,
    );

    const categoryMult =
      def.category === 'work'
        ? seamanshipMult * chronicle.workXpMultiplier * lockerWorkSpeedMultiplier
        : 1;

    const xpPerFocusSecond =
      def.baseXpPerFocus * masteryMultiplier * categoryMult * globalSpeedMult;
    const xpPerSecond = runtime.focus > 0 ? xpPerFocusSecond * runtime.focus : 0;

    const gross =
      def.goldPerFocus > 0 && runtime.focus > 0
        ? def.goldPerFocus * runtime.focus * chronicle.goldMultiplier
        : 0;

    grossGoldPerSecond += gross;

    actionStats[def.id] = {
      id: def.id,
      unlocked,
      unlockRequirementLabel,
      level: runtime.level,
      xp: runtime.xp,
      xpRequired,
      progressRatio: xpRequired > 0 ? Math.min(1, runtime.xp / xpRequired) : 0,
      focus: runtime.focus,
      peakMasteryLevel,
      masteryMultiplier,
      masteryPerLevelPct,
      isNewBest: runtime.level > peakMasteryLevel,
      xpPerSecond,
      xpPerFocusSecond,
      netGoldPerSecond: gross,
      grossGoldPerSecond: gross,
    };
  }

  // Live active encounters + single closest locked upcoming milestone
  const activeBeatIds: StoryBeatId[] = [];
  let closestUpcomingBeatId: StoryBeatId | null = null;
  let smallestGap = Number.POSITIVE_INFINITY;

  for (const beat of STORY_BEATS) {
    const attempted = state.attemptedBeatsThisLife.includes(beat.id);
    if (!attempted && isStoryBeatTriggered(state, beat.id)) {
      activeBeatIds.push(beat.id);
      continue;
    }

    const hasClaimedAny = beat.options.some((opt) =>
      state.claimedChoiceIds.includes(opt.id),
    );
    if (!attempted && !hasClaimedAny) {
      const gap = getStoryBeatRemainingGap(state, beat.id, chronicle);
      if (gap < smallestGap) {
        smallestGap = gap;
        closestUpcomingBeatId = beat.id;
      }
    }
  }

  // Check if any non-maxed Ship's Locker gear is currently affordable
  let canAffordLocker = false;
  for (const locker of LOCKER_UPGRADES) {
    const count = state.lockerUpgrades[locker.id] ?? 0;
    const maxRank = locker.maxRank ?? 50;
    if (count < maxRank && state.gold >= getLockerUpgradeCost(locker.id, count)) {
      canAffordLocker = true;
      break;
    }
  }

  const endingEvaluations = {} as Record<EndingId, EndingEvaluation>;
  const readyEndingIds: EndingId[] = [];
  for (const id of ENDING_IDS) {
    const ev = evaluateEnding(state, id, chronicle);
    endingEvaluations[id] = ev;
    if (ev.met) {
      readyEndingIds.push(id);
    }
  }

  return {
    maxAge,
    focusCap,
    focusUsed,
    focusFree,
    grossGoldPerSecond,
    netGoldPerSecond: grossGoldPerSecond,
    canManualRewind: state.age >= GAME_CONSTANTS.REWIND_MIN_AGE,
    waitingForFirstFocus,
    projectedEchoes: computeProjectedEchoes(state, chronicle),
    lockerFocusBonus,
    lockerWorkSpeedMultiplier,
    lockerLevelReduction,
    canAffordLocker,
    activeBeatIds,
    closestUpcomingBeatId,
    chronicle,
    actionStats,
    endingEvaluations,
    readyEndingIds,
  };
}

function grantFeature(
  state: GameState,
  feature: UnlockFeatureId,
  toastMessage: string,
  tone: 'aqua' | 'brass' = 'aqua',
): GameState {
  if (state.unlockedFeatures.includes(feature)) return state;
  return {
    ...state,
    unlockedFeatures: [...state.unlockedFeatures, feature],
    pendingToasts: pushToast(state.pendingToasts, toastMessage, tone),
    log: appendLog(state.log, {
      life: state.life,
      age: state.age,
      title: toastMessage.split(' — ')[0] ?? toastMessage,
      detail: toastMessage,
      tone: tone === 'brass' ? 'oath' : 'milestone',
    }),
  };
}

function evaluateFeatureReveals(
  state: GameState,
  chronicle: ChronicleBonuses,
): GameState {
  let next = state;
  const bribedRank = next.lockerUpgrades.bribed_quartermaster ?? 0;

  if (next.actions.bilge_hand.level >= 1) {
    next = grantFeature(
      next,
      'pause_and_log',
      "Unlocked Ship's Log — reached Bilge Hand Lv 1",
    );
  }

  const rigReq = getEffectiveActionUnlockLevel('rigging_hand', bribedRank);
  if (rigReq && next.actions[rigReq.actionId].level >= rigReq.level) {
    next = grantFeature(
      next,
      'rigging_hand',
      `Unlocked Rigging Hand — reached Bilge Hand Lv ${rigReq.level}`,
    );
  }

  const seaReq = getEffectiveActionUnlockLevel('seamanship', bribedRank);
  if (seaReq && next.actions[seaReq.actionId].level >= seaReq.level) {
    next = grantFeature(
      next,
      'study_tab',
      `Unlocked Study & Seamanship — reached Rigging Hand Lv ${seaReq.level}`,
    );
  }

  if (next.goldEarnedThisLife >= GAME_CONSTANTS.LOCKER_UNLOCK_GOLD) {
    next = grantFeature(
      next,
      'ships_locker',
      "Unlocked Ship's Locker — earned 25 Gold",
      'brass',
    );
  }

  if (next.goldEarnedThisLife >= 40) {
    next = grantFeature(
      next,
      'chart_reading',
      'Unlocked Chart Reading — earned 40 Gold',
    );
  }

  const tideReq = getEffectiveActionUnlockLevel('tide_lore', bribedRank);
  if (tideReq && next.actions[tideReq.actionId].level >= tideReq.level) {
    next = grantFeature(
      next,
      'tide_lore',
      `Unlocked Tide Lore — reached Seamanship Lv ${tideReq.level}`,
    );
  }

  const bellReq = getEffectiveActionUnlockLevel('bell_diver', bribedRank);
  if (bellReq && next.actions[bellReq.actionId].level >= bellReq.level) {
    next = grantFeature(
      next,
      'bell_diver',
      `Unlocked Bell Diver — reached Seamanship Lv ${bellReq.level}`,
    );
  }

  const masterReq = getEffectiveActionUnlockLevel('ships_master', bribedRank);
  if (
    masterReq &&
    next.actions[masterReq.actionId].level >= masterReq.level &&
    chronicle.oathCount >= 1
  ) {
    next = grantFeature(
      next,
      'ships_master',
      `Unlocked Ship's Master — Bell Diver Lv ${masterReq.level} & 1 Chronicle Oath`,
      'brass',
    );
  }

  if (next.age >= GAME_CONSTANTS.REWIND_MIN_AGE) {
    next = grantFeature(
      next,
      'rewind_tab',
      'Unlocked Rewind — reached Age 30.0',
      'brass',
    );
  }

  return next;
}

export function getNextUnlockHint(
  state: GameState,
  derived: DerivedGameStats,
  tab: 'work' | 'study',
): string | null {
  const bilgeLv = state.actions.bilge_hand.level;
  const rigLv = state.actions.rigging_hand.level;
  const seaLv = state.actions.seamanship.level;
  const bellLv = state.actions.bell_diver.level;
  const masterLv = state.actions.ships_master.level;
  const tideLv = state.actions.tide_lore.level;
  const oaths = derived.chronicle.oathCount;
  const bribed = derived.lockerLevelReduction;

  const rigTarget = getEffectiveActionUnlockLevel('rigging_hand', bribed)?.level ?? 2;
  const seaTarget = getEffectiveActionUnlockLevel('seamanship', bribed)?.level ?? 1;
  const tideTarget = getEffectiveActionUnlockLevel('tide_lore', bribed)?.level ?? 3;
  const bellTarget = getEffectiveActionUnlockLevel('bell_diver', bribed)?.level ?? 4;
  const masterTarget = getEffectiveActionUnlockLevel('ships_master', bribed)?.level ?? 5;

  if (tab === 'work') {
    if (!hasFeature(state, 'pause_and_log')) {
      return `Next: Ship's Log — Bilge Hand Lv ${bilgeLv} / 1`;
    }
    if (!hasFeature(state, 'rigging_hand')) {
      return `Next: Rigging Hand — Bilge Hand Lv ${bilgeLv} / ${rigTarget}`;
    }
    if (!hasFeature(state, 'study_tab')) {
      return `Next: Study tab — Rigging Hand Lv ${rigLv} / ${seaTarget}`;
    }
    if (!hasFeature(state, 'bell_diver')) {
      return `Next: Bell Diver — Seamanship Lv ${seaLv} / ${bellTarget}`;
    }
    if (!hasFeature(state, 'ships_master')) {
      return `Next: Ship's Master — Bell Diver Lv ${bellLv} / ${masterTarget} · Chronicle Oaths ${oaths} / 1`;
    }
    if (derived.readyEndingIds.length === 0) {
      return `Next: Break the Curse — Ship's Master Lv ${masterLv} / 8 · Tide Lore Lv ${tideLv} / 5 · Oaths ${oaths} / 3 · Reef Path ${derived.chronicle.reefTags} / 2`;
    }
    return null;
  }

  if (!hasFeature(state, 'chart_reading')) {
    return `Next: Chart Reading — Gold earned ${Math.floor(state.goldEarnedThisLife)} / 40`;
  }
  if (!hasFeature(state, 'tide_lore')) {
    return `Next: Tide Lore — Seamanship Lv ${seaLv} / ${tideTarget}`;
  }
  if (!hasFeature(state, 'bell_diver')) {
    return `Next: Bell Diver (Work) — Seamanship Lv ${seaLv} / ${bellTarget}`;
  }
  if (derived.readyEndingIds.length === 0) {
    return `Next: Break the Curse — Tide Lore Lv ${tideLv} / 5 · Ship's Master Lv ${masterLv} / 8 · Reef Path ${derived.chronicle.reefTags} / 2`;
  }
  return null;
}

export function completeIntro(state: GameState): GameState {
  if (state.introSeen) return state;
  return {
    ...state,
    introSeen: true,
    paused: false,
  };
}

export function triggerEndingFinale(
  state: GameState,
  endingId: EndingId,
  story: LoadedStoryScript,
): GameState {
  const derived = computeDerivedStats(state);
  const evalResult = derived.endingEvaluations[endingId];
  const alreadyUnlocked = Boolean(state.unlockedEndings[endingId]);
  if (!evalResult.met && !alreadyUnlocked) return state;

  const def = story.endings[endingId];
  let nextUnlockedEndings = state.unlockedEndings;
  let nextEndingsThisLife = state.endingsUnlockedThisLife;
  let nextToasts = state.pendingToasts;
  let nextLog = state.log;

  if (!alreadyUnlocked) {
    nextUnlockedEndings = {
      ...state.unlockedEndings,
      [endingId]: {
        endingId,
        clearedOnLife: state.life,
        clearedAtIso: new Date().toISOString(),
      },
    };
    nextEndingsThisLife = [...state.endingsUnlockedThisLife, endingId];
    const toastMsg = `Unlocked Ending: ${def.title} (${def.route})`;
    nextToasts = pushToast(nextToasts, toastMsg, 'brass');
    nextLog = appendLog(nextLog, {
      life: state.life,
      age: state.age,
      title: `Ending Unlocked: ${def.title}`,
      detail: `${def.route} route completed on Life ${state.life}.`,
      tone: 'oath',
    });
  }

  return {
    ...state,
    paused: true,
    curseBroken: state.curseBroken || endingId === 'break_the_curse',
    activeFinaleEndingId: endingId,
    unlockedEndings: nextUnlockedEndings,
    endingsUnlockedThisLife: nextEndingsThisLife,
    pendingToasts: nextToasts,
    log: nextLog,
  };
}

export function chooseSailOnEndless(state: GameState): GameState {
  return {
    ...state,
    endlessMode: true,
    activeFinaleEndingId: null,
    paused: false,
  };
}

export function chooseNewVoyageFromFinale(state: GameState): GameState {
  const closed: GameState = {
    ...state,
    activeFinaleEndingId: null,
  };
  return performRewind(closed, 'manual');
}

function captureCurrentFocus(state: GameState): Record<ActionId, number> {
  const snap = createZeroFocusRecord();
  for (const id of ALL_ACTION_IDS) {
    snap[id] = state.actions[id].focus;
  }
  return snap;
}

export function triggerEndOfLifeRecap(state: GameState): GameState {
  const chronicle = computeChronicleBonuses(state);
  const echoesAwarded = computeProjectedEchoes(state, chronicle);
  const focusSnap = captureCurrentFocus(state);
  const hadAnyFocus = ALL_ACTION_IDS.some((id) => focusSnap[id] > 0);

  const trainedBars: TrainedBarRecap[] = [];
  for (const def of ALL_ACTIONS) {
    const level = state.actions[def.id].level;
    const prevPeak = state.lifeMastery[def.id] ?? 0;
    if (level > 0 || state.actions[def.id].xp > 0) {
      trainedBars.push({
        actionId: def.id,
        name: def.name,
        level,
        previousPeak: prevPeak,
        isNewRecord: level > prevPeak,
      });
    }
  }

  const zeroedActions = { ...state.actions };
  for (const id of ALL_ACTION_IDS) {
    zeroedActions[id] = { ...zeroedActions[id], focus: 0 };
  }

  const recap: LifeRecapSnapshot = {
    life: state.life,
    finalAge: state.age,
    peakGoldHeld: state.peakGoldHeldThisLife,
    totalGoldEarned: state.goldEarnedThisLife,
    trainedBars,
    pathChoices: [...state.currentLifeChoices],
    newMemoryTags: [...state.tagsEarnedThisLife],
    newClaimedChoiceIds: [...state.claimedChoicesThisLife],
    endingsUnlocked: [...state.endingsUnlockedThisLife],
    echoesAwarded,
  };

  return {
    ...state,
    paused: true,
    actions: zeroedActions,
    lastFocusSetup: hadAnyFocus ? focusSnap : state.lastFocusSetup,
    pendingRecap: recap,
  };
}

export function performRewind(
  state: GameState,
  reason: 'wreck' | 'manual',
): GameState {
  const chronicle = computeChronicleBonuses(state);
  const echoesEarned =
    state.pendingRecap?.echoesAwarded ?? computeProjectedEchoes(state, chronicle);

  const currentFocusSnap = captureCurrentFocus(state);
  const hasCurrentFocus = ALL_ACTION_IDS.some((id) => currentFocusSnap[id] > 0);
  const savedFocusSetup = hasCurrentFocus
    ? currentFocusSnap
    : state.lastFocusSetup;

  const nextMastery: Record<ActionId, number> = { ...state.lifeMastery };
  let newPeaks = 0;

  for (const id of ALL_ACTION_IDS) {
    const achieved = state.actions[id].level;
    if (achieved > nextMastery[id]) {
      nextMastery[id] = achieved;
      newPeaks += 1;
    }
  }

  const nextLife = state.life + 1;
  const freshActions = createFreshLifeActions();

  let nextFeatures = state.unlockedFeatures;
  let nextToasts = state.pendingToasts;
  if (!nextFeatures.includes('rewind_tab')) {
    nextFeatures = [...nextFeatures, 'rewind_tab'];
    nextToasts = pushToast(
      nextToasts,
      'Unlocked Rewind — survived your first sinking',
      'brass',
    );
  }

  // Only reapply saved Focus setup if Stowaway QoL toggle is unlocked AND enabled
  const canAutoRestore = chronicle.hasBrigLane && state.qol.autoRestoreFocus;
  if (canAutoRestore) {
    const nextFocusCap =
      GAME_CONSTANTS.BASE_FOCUS_CAP +
      state.rewindUpgrades.extra_focus +
      chronicle.focusCapBonus;
    let remaining = nextFocusCap;
    const studyRevealed = nextFeatures.includes('study_tab');

    const starterIds: ActionId[] = studyRevealed
      ? ['bilge_hand', 'seamanship']
      : ['bilge_hand'];

    let restoredAny = false;
    for (const id of starterIds) {
      const wanted = Math.min(savedFocusSetup[id] ?? 0, remaining);
      if (wanted > 0) {
        freshActions[id].focus = wanted;
        remaining -= wanted;
        restoredAny = true;
      }
    }

    if (!restoredAny && remaining > 0) {
      const bilgeAlloc = Math.min(studyRevealed ? 2 : remaining, remaining);
      freshActions.bilge_hand.focus = bilgeAlloc;
      remaining -= bilgeAlloc;
      if (studyRevealed && remaining > 0) {
        freshActions.seamanship.focus = Math.min(1, remaining);
      }
    }
  }

  const title =
    reason === 'wreck'
      ? `Life ${state.life} Lost to the Reef`
      : `Relived the Wreck (Life ${state.life})`;
  const detail = `Woke in the bilge at Age 16.0 (Life ${nextLife}). Claimed +${echoesEarned} Oath ${
    echoesEarned === 1 ? 'Echo' : 'Echoes'
  }${newPeaks > 0 ? ` and ${newPeaks} new Life Mastery ${newPeaks === 1 ? 'peak' : 'peaks'}.` : '.'}`;

  return {
    ...state,
    life: nextLife,
    age: GAME_CONSTANTS.START_AGE,
    gold: 0,
    peakGoldHeldThisLife: 0,
    goldEarnedThisLife: 0,
    oathEchoes: state.oathEchoes + echoesEarned,
    totalOathEchoesEarned: state.totalOathEchoesEarned + echoesEarned,
    paused: false,
    endlessMode: false,
    activeFinaleEndingId: null,
    pendingRecap: null,
    shipsMasterUnlockedThisLife: false,
    unlockedFeatures: nextFeatures,
    currentLifeChoices: [],
    lastFocusSetup: savedFocusSetup,
    tagsEarnedThisLife: [],
    claimedChoicesThisLife: [],
    endingsUnlockedThisLife: [],
    actions: freshActions,
    lifeMastery: nextMastery,
    lockerUpgrades: createFreshLockerUpgrades(),
    attemptedBeatsThisLife: [],
    announcedBeatsThisLife: [],
    pendingToasts: nextToasts,
    log: appendLog(state.log, {
      life: nextLife,
      age: GAME_CONSTANTS.START_AGE,
      title,
      detail,
      tone: 'rewind',
    }),
  };
}

export function resolveStoryBeatOption(
  state: GameState,
  beatId: StoryBeatId,
  optionId: string,
  story: LoadedStoryScript,
  isAutoPick = false,
): GameState {
  const beatSpec = STORY_BEAT_MAP[beatId];
  const optionSpec = beatSpec.options.find((o) => o.id === optionId);
  if (!optionSpec) return state;

  const reqCheck = evaluateOptionRequirement(state, optionSpec);
  if (!reqCheck.met) return state;

  const choiceCopy = story.encounters[beatId]?.choiceMap[optionId];
  const perkName = choiceCopy?.perkName ?? optionSpec.perk.id;
  const rewardSummary = choiceCopy?.reward ?? '';
  const outcomeText = choiceCopy?.outcome ?? '';

  const attempted = state.attemptedBeatsThisLife.includes(beatId)
    ? state.attemptedBeatsThisLife
    : [...state.attemptedBeatsThisLife, beatId];
  const announced = state.announcedBeatsThisLife.includes(beatId)
    ? state.announcedBeatsThisLife
    : [...state.announcedBeatsThisLife, beatId];

  const alreadyClaimedChoice = state.claimedChoiceIds.includes(optionSpec.id);
  const nextClaimedChoiceIds = alreadyClaimedChoice
    ? state.claimedChoiceIds
    : [...state.claimedChoiceIds, optionSpec.id];

  const resolvedRecord: ResolvedLifeChoice = {
    beatId,
    optionId: optionSpec.id,
    lane: optionSpec.lane ?? null,
  };
  const nextCurrentLifeChoices = [
    ...state.currentLifeChoices.filter((c) => c.beatId !== beatId),
    resolvedRecord,
  ];

  const completed: CompletedStoryBeat = {
    beatId,
    optionId: optionSpec.id,
    completedOnLife: state.completedBeats[beatId]?.completedOnLife ?? state.life,
  };

  let nextTags = state.memoryTags;
  let nextTagsThisLife = state.tagsEarnedThisLife;
  let nextToasts = state.pendingToasts;
  let nextClaimedThisLife = state.claimedChoicesThisLife;

  if (optionSpec.grantsTag && !nextTags.includes(optionSpec.grantsTag)) {
    nextTags = [...nextTags, optionSpec.grantsTag];
    nextTagsThisLife = [...nextTagsThisLife, optionSpec.grantsTag];
    const tagDef = MEMORY_TAG_MAP[optionSpec.grantsTag];
    nextToasts = pushToast(
      nextToasts,
      `Memory Unlocked: ${tagDef.label} (${getLaneDisplayName(tagDef.lane)})`,
      'brass',
    );
  }

  if (!alreadyClaimedChoice) {
    nextClaimedThisLife = [...nextClaimedThisLife, optionSpec.id];
    nextToasts = pushToast(
      nextToasts,
      `Permanent Bonus Unlocked: ${perkName} — ${rewardSummary}`,
      'brass',
    );
  }

  let nextState: GameState = {
    ...state,
    memoryTags: nextTags,
    claimedChoiceIds: nextClaimedChoiceIds,
    currentLifeChoices: nextCurrentLifeChoices,
    tagsEarnedThisLife: nextTagsThisLife,
    claimedChoicesThisLife: nextClaimedThisLife,
    completedBeats: { ...state.completedBeats, [beatId]: completed },
    lastBeatChoices: { ...state.lastBeatChoices, [beatId]: optionSpec.id },
    attemptedBeatsThisLife: attempted,
    announcedBeatsThisLife: announced,
    pendingToasts: nextToasts,
    log: appendLog(state.log, {
      life: state.life,
      age: state.age,
      title: isAutoPick
        ? `Auto-Picked: ${perkName}`
        : alreadyClaimedChoice
          ? `Revisited: ${perkName}`
          : `Chronicle: ${perkName}`,
      detail: alreadyClaimedChoice
        ? `${outcomeText} (Bonus already claimed permanently)`
        : `${outcomeText} (${rewardSummary})`,
      tone: 'oath',
    }),
  };

  const updatedChronicle = computeChronicleBonuses(nextState);
  nextState = evaluateFeatureReveals(nextState, updatedChronicle);
  return syncTriggeredEncounters(nextState, story);
}

/**
 * Evaluates all 6 encounter triggers against live Age / Levels / Gold.
 * Newly satisfied triggers reveal Chronicle, log once, or auto-pick if Quarterdeck QoL is active.
 */
export function syncTriggeredEncounters(
  state: GameState,
  story: LoadedStoryScript,
): GameState {
  let nextState = state;
  const chronicle = computeChronicleBonuses(nextState);

  for (const beatSpec of STORY_BEATS) {
    if (nextState.attemptedBeatsThisLife.includes(beatSpec.id)) continue;
    if (!isStoryBeatTriggered(nextState, beatSpec.id)) continue;

    // Quarterdeck Path QoL: Auto-Pick Previously Chosen Encounter Option if enabled & met
    const prevChoiceId = nextState.lastBeatChoices[beatSpec.id];
    const prevOption = prevChoiceId
      ? beatSpec.options.find((o) => o.id === prevChoiceId)
      : undefined;

    if (
      chronicle.hasDeckLane &&
      nextState.qol.autoPickEncounter &&
      prevOption &&
      evaluateOptionRequirement(nextState, prevOption).met
    ) {
      nextState = resolveStoryBeatOption(
        nextState,
        beatSpec.id,
        prevOption.id,
        story,
        true,
      );
      continue;
    }

    if (!nextState.announcedBeatsThisLife.includes(beatSpec.id)) {
      const beatCopy = story.encounters[beatSpec.id];
      const hadChronicle = hasFeature(nextState, 'chronicle_tab');
      nextState = {
        ...nextState,
        announcedBeatsThisLife: [
          ...nextState.announcedBeatsThisLife,
          beatSpec.id,
        ],
        log: appendLog(nextState.log, {
          life: nextState.life,
          age: nextState.age,
          title: `Encounter: ${beatCopy.title}`,
          detail: `${beatCopy.trigger} reached — open Chronicle to choose.`,
          tone: 'oath',
        }),
      };
      if (!hadChronicle) {
        nextState = grantFeature(
          nextState,
          'chronicle_tab',
          `Unlocked Chronicle — encounter triggered: ${beatCopy.title}`,
          'brass',
        );
      }
    }
  }

  return nextState;
}

export function stepSimulation(
  state: GameState,
  rawDtSec: number,
  story: LoadedStoryScript,
): GameState {
  if (
    !state.introSeen ||
    state.paused ||
    state.activeFinaleEndingId !== null ||
    state.pendingRecap !== null
  ) {
    return state;
  }

  const dt = Math.min(Math.max(rawDtSec, 0), GAME_CONSTANTS.MAX_TICK_DELTA_SEC);
  if (dt <= 0) return state;

  const derived = computeDerivedStats(state);

  // Hold Age at 16.0 on Life 1 while 0 Focus is assigned and Bilge Hand is Lv 0
  if (derived.waitingForFirstFocus) {
    return state;
  }

  const nextAge = state.age + dt * GAME_CONSTANTS.AGE_PER_SECOND;

  const nextActions: Record<ActionId, ActionRuntimeState> = {
    bilge_hand: { ...state.actions.bilge_hand },
    rigging_hand: { ...state.actions.rigging_hand },
    bell_diver: { ...state.actions.bell_diver },
    ships_master: { ...state.actions.ships_master },
    seamanship: { ...state.actions.seamanship },
    chart_reading: { ...state.actions.chart_reading },
    tide_lore: { ...state.actions.tide_lore },
  };

  let nextLog = state.log;

  for (const def of ALL_ACTIONS) {
    const snap = derived.actionStats[def.id];
    if (!snap.unlocked || snap.focus <= 0) continue;

    const act = nextActions[def.id];
    let xp = act.xp + snap.xpPerSecond * dt;
    let level = act.level;
    let required = getXpRequired(def.id, level);

    while (xp >= required) {
      xp -= required;
      level += 1;
      required = getXpRequired(def.id, level);

      if (level === 3 || level === 6) {
        const flavor = getFlavorForLevelFromScript(story, def.id, level);
        nextLog = appendLog(nextLog, {
          life: state.life,
          age: nextAge,
          title: `${def.name} Lv ${level}`,
          detail: flavor.text,
          tone: 'milestone',
        });
      }
    }

    act.xp = xp;
    act.level = level;
  }

  const grossGain = Math.max(0, derived.grossGoldPerSecond * dt);
  const nextGold = Math.max(0, state.gold + grossGain);
  const nextPeakGold = Math.max(state.peakGoldHeldThisLife, nextGold);
  const nextGoldEarned = state.goldEarnedThisLife + grossGain;
  const nextTotalGold = state.totalGoldAllLives + grossGain;

  let nextState: GameState = {
    ...state,
    age: nextAge,
    gold: nextGold,
    peakGoldHeldThisLife: nextPeakGold,
    goldEarnedThisLife: nextGoldEarned,
    totalGoldAllLives: nextTotalGold,
    shipsMasterUnlockedThisLife:
      state.shipsMasterUnlockedThisLife ||
      nextActions.ships_master.level > 0 ||
      nextActions.ships_master.focus > 0,
    actions: nextActions,
    log: nextLog,
  };

  // Progressive feature reveals & toasts
  nextState = evaluateFeatureReveals(nextState, derived.chronicle);

  // Live encounter trigger sync every tick
  nextState = syncTriggeredEncounters(nextState, story);

  const updatedChronicle = computeChronicleBonuses(nextState);
  const updatedMaxAge =
    GAME_CONSTANTS.BASE_MAX_AGE +
    nextState.rewindUpgrades.salt_lungs * GAME_CONSTANTS.SALT_LUNGS_MAX_AGE_PER_RANK +
    nextState.actions.chart_reading.level * GAME_CONSTANTS.CHART_READING_MAX_AGE_PER_LEVEL +
    updatedChronicle.maxAgeBonus;

  if (!nextState.endlessMode && nextState.age >= updatedMaxAge) {
    return triggerEndOfLifeRecap({ ...nextState, age: updatedMaxAge });
  }

  return nextState;
}

export function adjustActionFocus(
  state: GameState,
  actionId: ActionId,
  delta: number,
): GameState {
  const derived = computeDerivedStats(state);
  if (!derived.actionStats[actionId].unlocked) return state;

  const current = state.actions[actionId].focus;
  if (delta < 0) {
    const nextFocus = Math.max(0, current + delta);
    if (nextFocus === current) return state;
    return {
      ...state,
      actions: {
        ...state.actions,
        [actionId]: { ...state.actions[actionId], focus: nextFocus },
      },
    };
  }

  if (delta > 0) {
    const addable = Math.min(delta, derived.focusFree);
    if (addable <= 0) return state;
    return {
      ...state,
      shipsMasterUnlockedThisLife:
        state.shipsMasterUnlockedThisLife || actionId === 'ships_master',
      actions: {
        ...state.actions,
        [actionId]: { ...state.actions[actionId], focus: current + addable },
      },
    };
  }

  return state;
}

export function setMaxActionFocus(
  state: GameState,
  actionId: ActionId,
): GameState {
  const derived = computeDerivedStats(state);
  if (!derived.actionStats[actionId].unlocked) return state;

  const current = state.actions[actionId].focus;

  if (derived.focusFree > 0) {
    return {
      ...state,
      shipsMasterUnlockedThisLife:
        state.shipsMasterUnlockedThisLife || actionId === 'ships_master',
      actions: {
        ...state.actions,
        [actionId]: {
          ...state.actions[actionId],
          focus: current + derived.focusFree,
        },
      },
    };
  }

  if (current < derived.focusCap) {
    const nextActions = { ...state.actions };
    for (const id of ALL_ACTION_IDS) {
      nextActions[id] = {
        ...nextActions[id],
        focus: id === actionId ? derived.focusCap : 0,
      };
    }
    return {
      ...state,
      shipsMasterUnlockedThisLife:
        state.shipsMasterUnlockedThisLife ||
        (actionId === 'ships_master' && derived.focusCap > 0),
      actions: nextActions,
    };
  }

  return state;
}

export function clearAllFocus(state: GameState): GameState {
  const nextActions = { ...state.actions };
  for (const id of ALL_ACTION_IDS) {
    nextActions[id] = { ...nextActions[id], focus: 0 };
  }
  return { ...state, actions: nextActions };
}

export function toggleQoLSetting(
  state: GameState,
  key: keyof QoLSettings,
): GameState {
  return {
    ...state,
    qol: {
      ...state.qol,
      [key]: !state.qol[key],
    },
  };
}

export function buyLockerUpgrade(
  state: GameState,
  upgradeId: LockerUpgradeId,
): GameState {
  const def = LOCKER_UPGRADE_MAP[upgradeId];
  const currentCount = state.lockerUpgrades[upgradeId] ?? 0;
  if (def.maxRank !== undefined && currentCount >= def.maxRank) return state;

  const cost = getLockerUpgradeCost(upgradeId, currentCount);
  if (state.gold < cost) return state;

  const nextCount = currentCount + 1;

  let nextState: GameState = {
    ...state,
    gold: Math.max(0, state.gold - cost),
    lockerUpgrades: {
      ...state.lockerUpgrades,
      [upgradeId]: nextCount,
    },
    log: appendLog(state.log, {
      life: state.life,
      age: state.age,
      title: `${def.name} ×${nextCount}`,
      detail: `Spent ${formatGold(cost)}g from Ship's Locker (${def.effectPerRank}).`,
      tone: 'milestone',
    }),
  };

  if (upgradeId === 'bribed_quartermaster') {
    const chronicle = computeChronicleBonuses(nextState);
    nextState = evaluateFeatureReveals(nextState, chronicle);
  }

  return nextState;
}

export function buyMaxLockerUpgrade(
  state: GameState,
  upgradeId: LockerUpgradeId,
): GameState {
  const currentCount = state.lockerUpgrades[upgradeId] ?? 0;
  const { affordable, totalCost } = computeLockerMaxBuy(
    upgradeId,
    currentCount,
    state.gold,
  );
  if (affordable <= 0) return state;

  const def = LOCKER_UPGRADE_MAP[upgradeId];
  const nextCount = currentCount + affordable;

  let nextState: GameState = {
    ...state,
    gold: Math.max(0, state.gold - totalCost),
    lockerUpgrades: {
      ...state.lockerUpgrades,
      [upgradeId]: nextCount,
    },
    log: appendLog(state.log, {
      life: state.life,
      age: state.age,
      title: `${def.name} ×${nextCount}`,
      detail: `Bought +${affordable} for ${formatGold(totalCost)}g (${def.effectPerRank}).`,
      tone: 'milestone',
    }),
  };

  if (upgradeId === 'bribed_quartermaster') {
    const chronicle = computeChronicleBonuses(nextState);
    nextState = evaluateFeatureReveals(nextState, chronicle);
  }

  return nextState;
}

export function buyRewindUpgrade(
  state: GameState,
  upgradeId: RewindUpgradeId,
): GameState {
  const currentRank = state.rewindUpgrades[upgradeId] ?? 0;
  const cost = getUpgradeCost(upgradeId, currentRank);
  if (state.oathEchoes < cost) return state;

  const def = REWIND_UPGRADES.find((u) => u.id === upgradeId);
  const nextRank = currentRank + 1;

  return {
    ...state,
    oathEchoes: state.oathEchoes - cost,
    rewindUpgrades: {
      ...state.rewindUpgrades,
      [upgradeId]: nextRank,
    },
    log: appendLog(state.log, {
      life: state.life,
      age: state.age,
      title: `${def?.name ?? upgradeId} Rank ${nextRank}`,
      detail: `Spent ${cost} Oath Echoes (${def?.effectPerRank ?? ''}).`,
      tone: 'oath',
    }),
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clampNonNegative(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function inferUnlockedFeatures(state: GameState): UnlockFeatureId[] {
  const set = new Set<UnlockFeatureId>(state.unlockedFeatures);
  const chronicle = computeChronicleBonuses(state);
  const bribedRank = state.lockerUpgrades.bribed_quartermaster ?? 0;

  const peakOrCur = (id: ActionId) =>
    Math.max(state.actions[id].level, state.lifeMastery[id]);

  if (peakOrCur('bilge_hand') >= 1 || state.life > 1) set.add('pause_and_log');
  if (
    peakOrCur('bilge_hand') >=
      (getEffectiveActionUnlockLevel('rigging_hand', bribedRank)?.level ?? 2) ||
    peakOrCur('rigging_hand') >= 1
  ) {
    set.add('rigging_hand');
  }
  if (peakOrCur('rigging_hand') >= 1 || peakOrCur('seamanship') >= 1) {
    set.add('study_tab');
  }
  if (
    state.goldEarnedThisLife >= GAME_CONSTANTS.LOCKER_UNLOCK_GOLD ||
    state.lockerUpgrades.spare_watch_bell > 0 ||
    state.lockerUpgrades.waxed_oilskins > 0 ||
    state.lockerUpgrades.bribed_quartermaster > 0
  ) {
    set.add('ships_locker');
  }
  if (state.goldEarnedThisLife >= 40 || peakOrCur('chart_reading') >= 1) {
    set.add('chart_reading');
  }
  if (
    peakOrCur('seamanship') >=
      (getEffectiveActionUnlockLevel('tide_lore', bribedRank)?.level ?? 3) ||
    peakOrCur('tide_lore') >= 1
  ) {
    set.add('tide_lore');
  }
  if (
    peakOrCur('seamanship') >=
      (getEffectiveActionUnlockLevel('bell_diver', bribedRank)?.level ?? 4) ||
    peakOrCur('bell_diver') >= 1
  ) {
    set.add('bell_diver');
  }
  if (
    (peakOrCur('bell_diver') >=
      (getEffectiveActionUnlockLevel('ships_master', bribedRank)?.level ?? 5) &&
      chronicle.oathCount >= 1) ||
    peakOrCur('ships_master') >= 1
  ) {
    set.add('ships_master');
  }
  if (
    chronicle.oathCount >= 1 ||
    state.memoryTags.length > 0 ||
    state.claimedChoiceIds.length > 0 ||
    STORY_BEATS.some((b) => isStoryBeatTriggered(state, b.id))
  ) {
    set.add('chronicle_tab');
  }
  if (state.age >= GAME_CONSTANTS.REWIND_MIN_AGE || state.life > 1) {
    set.add('rewind_tab');
  }

  return Array.from(set);
}

export function sanitizeLoadedState(raw: unknown): GameState | null {
  if (!isPlainObject(raw)) return null;
  if (
    raw.version !== 1 &&
    raw.version !== 2 &&
    raw.version !== 3 &&
    raw.version !== 4 &&
    raw.version !== 5
  ) {
    return null;
  }

  const base = createInitialState();

  const life = Math.max(1, Math.floor(clampNonNegative(raw.life, 1)));
  const age = Math.max(
    GAME_CONSTANTS.START_AGE,
    clampNonNegative(raw.age, GAME_CONSTANTS.START_AGE),
  );
  const gold = clampNonNegative(raw.gold, 0);
  const peakGoldHeldThisLife = Math.max(
    gold,
    clampNonNegative(raw.peakGoldHeldThisLife, gold),
  );
  const goldEarnedThisLife = Math.max(
    gold,
    clampNonNegative(raw.goldEarnedThisLife, gold),
  );
  const totalGoldAllLives = Math.max(
    goldEarnedThisLife,
    clampNonNegative(raw.totalGoldAllLives, goldEarnedThisLife),
  );
  const oathEchoes = Math.floor(clampNonNegative(raw.oathEchoes, 0));
  const totalOathEchoesEarned = Math.max(
    oathEchoes,
    Math.floor(clampNonNegative(raw.totalOathEchoesEarned, oathEchoes)),
  );

  const introSeen =
    typeof raw.introSeen === 'boolean'
      ? raw.introSeen
      : typeof raw.introDismissed === 'boolean'
        ? raw.introDismissed
        : false;
  const paused = introSeen
    ? typeof raw.paused === 'boolean'
      ? raw.paused
      : false
    : true;
  const curseBroken =
    typeof raw.curseBroken === 'boolean' ? raw.curseBroken : false;
  const endlessMode =
    typeof raw.endlessMode === 'boolean' ? raw.endlessMode : false;

  const unlockedFeatures: UnlockFeatureId[] = [];
  if (Array.isArray(raw.unlockedFeatures)) {
    for (const item of raw.unlockedFeatures) {
      if (
        typeof item === 'string' &&
        (VALID_FEATURES as readonly string[]).includes(item) &&
        !unlockedFeatures.includes(item as UnlockFeatureId)
      ) {
        unlockedFeatures.push(item as UnlockFeatureId);
      }
    }
  }

  const memoryTags: MemoryTagId[] = [];
  if (Array.isArray(raw.memoryTags)) {
    for (const tag of raw.memoryTags) {
      if (
        typeof tag === 'string' &&
        tag in MEMORY_TAG_MAP &&
        !memoryTags.includes(tag as MemoryTagId)
      ) {
        memoryTags.push(tag as MemoryTagId);
      }
    }
  }

  const unlockedEndings: Partial<Record<EndingId, UnlockedEndingRecord>> = {};
  if (isPlainObject(raw.unlockedEndings)) {
    for (const id of ENDING_IDS) {
      const rec = raw.unlockedEndings[id];
      if (isPlainObject(rec)) {
        unlockedEndings[id] = {
          endingId: id,
          clearedOnLife: Math.max(
            1,
            Math.floor(clampNonNegative(rec.clearedOnLife, 1)),
          ),
          clearedAtIso:
            typeof rec.clearedAtIso === 'string'
              ? rec.clearedAtIso
              : new Date().toISOString(),
        };
      }
    }
  } else if (curseBroken) {
    unlockedEndings.break_the_curse = {
      endingId: 'break_the_curse',
      clearedOnLife: life,
      clearedAtIso: new Date().toISOString(),
    };
  }

  const qol: QoLSettings = {
    autoRestoreFocus:
      isPlainObject(raw.qol) && typeof raw.qol.autoRestoreFocus === 'boolean'
        ? raw.qol.autoRestoreFocus
        : false,
    autoPickEncounter:
      isPlainObject(raw.qol) && typeof raw.qol.autoPickEncounter === 'boolean'
        ? raw.qol.autoPickEncounter
        : false,
  };

  const lastFocusSetup = createZeroFocusRecord();
  if (isPlainObject(raw.lastFocusSetup)) {
    for (const id of ALL_ACTION_IDS) {
      lastFocusSetup[id] = Math.floor(clampNonNegative(raw.lastFocusSetup[id], 0));
    }
  }

  const lastBeatChoices: Partial<Record<StoryBeatId, string>> = {};
  if (isPlainObject(raw.lastBeatChoices)) {
    for (const beat of STORY_BEATS) {
      const choiceId = raw.lastBeatChoices[beat.id];
      if (
        typeof choiceId === 'string' &&
        beat.options.some((o) => o.id === choiceId)
      ) {
        lastBeatChoices[beat.id] = choiceId;
      }
    }
  }

  const actions = createFreshLifeActions();
  if (isPlainObject(raw.actions)) {
    for (const id of ALL_ACTION_IDS) {
      const a = raw.actions[id];
      if (isPlainObject(a)) {
        actions[id] = {
          level: Math.floor(clampNonNegative(a.level, 0)),
          xp: clampNonNegative(a.xp, 0),
          focus: Math.floor(clampNonNegative(a.focus, 0)),
        };
      }
    }
  }

  const lifeMastery = createZeroFocusRecord();
  if (isPlainObject(raw.lifeMastery)) {
    for (const id of ALL_ACTION_IDS) {
      lifeMastery[id] = Math.floor(clampNonNegative(raw.lifeMastery[id], 0));
    }
  }

  const lockerUpgrades = createFreshLockerUpgrades();
  if (isPlainObject(raw.lockerUpgrades)) {
    for (const id of ALL_LOCKER_IDS) {
      const def = LOCKER_UPGRADE_MAP[id];
      const val = Math.floor(clampNonNegative(raw.lockerUpgrades[id], 0));
      lockerUpgrades[id] =
        def.maxRank !== undefined ? Math.min(val, def.maxRank) : val;
    }
  }

  const rewindUpgrades = {
    extra_focus: 0,
    salt_lungs: 0,
    muscle_memory: 0,
  };
  if (isPlainObject(raw.rewindUpgrades)) {
    for (const id of ALL_UPGRADE_IDS) {
      rewindUpgrades[id] = Math.floor(clampNonNegative(raw.rewindUpgrades[id], 0));
    }
  }

  const completedBeats: Partial<Record<StoryBeatId, CompletedStoryBeat>> = {};
  if (isPlainObject(raw.completedBeats)) {
    for (const beat of STORY_BEATS) {
      const item = raw.completedBeats[beat.id];
      if (isPlainObject(item)) {
        const matchedOption =
          typeof item.optionId === 'string'
            ? beat.options.find((o) => o.id === item.optionId)
            : beat.options[0];
        const fallbackOpt = matchedOption ?? beat.options[0];
        completedBeats[beat.id] = {
          beatId: beat.id,
          optionId: fallbackOpt.id,
          completedOnLife: Math.max(
            1,
            Math.floor(clampNonNegative(item.completedOnLife, 1)),
          ),
        };
      }
    }
  }

  const claimedChoiceIds: string[] = [];
  if (Array.isArray(raw.claimedChoiceIds)) {
    for (const choiceId of raw.claimedChoiceIds) {
      if (
        typeof choiceId === 'string' &&
        choiceId in STORY_OPTION_MAP &&
        !claimedChoiceIds.includes(choiceId)
      ) {
        claimedChoiceIds.push(choiceId);
      }
    }
  }
  for (const beat of STORY_BEATS) {
    const done = completedBeats[beat.id];
    if (done && !claimedChoiceIds.includes(done.optionId)) {
      claimedChoiceIds.push(done.optionId);
    }
  }

  const currentLifeChoices: ResolvedLifeChoice[] = [];
  if (Array.isArray(raw.currentLifeChoices)) {
    for (const item of raw.currentLifeChoices) {
      if (
        isPlainObject(item) &&
        typeof item.optionId === 'string' &&
        item.optionId in STORY_OPTION_MAP
      ) {
        const entry = STORY_OPTION_MAP[item.optionId];
        if (!currentLifeChoices.some((c) => c.beatId === entry.beatId)) {
          currentLifeChoices.push({
            beatId: entry.beatId,
            optionId: entry.option.id,
            lane: entry.option.lane ?? null,
          });
        }
      }
    }
  }

  const attemptedBeatsThisLife: StoryBeatId[] = [];
  if (Array.isArray(raw.attemptedBeatsThisLife)) {
    for (const entry of raw.attemptedBeatsThisLife) {
      if (
        typeof entry === 'string' &&
        entry in STORY_BEAT_MAP &&
        !attemptedBeatsThisLife.includes(entry as StoryBeatId)
      ) {
        attemptedBeatsThisLife.push(entry as StoryBeatId);
      }
    }
  }

  const announcedBeatsThisLife: StoryBeatId[] = [];
  if (Array.isArray(raw.announcedBeatsThisLife)) {
    for (const entry of raw.announcedBeatsThisLife) {
      if (
        typeof entry === 'string' &&
        entry in STORY_BEAT_MAP &&
        !announcedBeatsThisLife.includes(entry as StoryBeatId)
      ) {
        announcedBeatsThisLife.push(entry as StoryBeatId);
      }
    }
  }

  const shipsMasterUnlockedThisLife =
    actions.ships_master.level > 0 ||
    actions.ships_master.xp > 0 ||
    actions.ships_master.focus > 0;

  const log: LogEntry[] = [];
  if (Array.isArray(raw.log)) {
    for (const entry of raw.log.slice(0, GAME_CONSTANTS.MAX_LOG_ENTRIES)) {
      if (
        isPlainObject(entry) &&
        typeof entry.title === 'string' &&
        typeof entry.detail === 'string'
      ) {
        log.push({
          id: typeof entry.id === 'string' ? entry.id : makeUid(),
          life: Math.max(1, Math.floor(clampNonNegative(entry.life, life))),
          age: clampNonNegative(entry.age, age),
          title: entry.title,
          detail: entry.detail,
          tone:
            entry.tone === 'milestone' ||
            entry.tone === 'oath' ||
            entry.tone === 'rewind'
              ? entry.tone
              : 'neutral',
        });
      }
    }
  }

  const tagsEarnedThisLife: MemoryTagId[] = [];
  if (Array.isArray(raw.tagsEarnedThisLife)) {
    for (const tag of raw.tagsEarnedThisLife) {
      if (
        typeof tag === 'string' &&
        tag in MEMORY_TAG_MAP &&
        !tagsEarnedThisLife.includes(tag as MemoryTagId)
      ) {
        tagsEarnedThisLife.push(tag as MemoryTagId);
      }
    }
  }

  const claimedChoicesThisLife: string[] = [];
  if (Array.isArray(raw.claimedChoicesThisLife)) {
    for (const cid of raw.claimedChoicesThisLife) {
      if (
        typeof cid === 'string' &&
        cid in STORY_OPTION_MAP &&
        !claimedChoicesThisLife.includes(cid)
      ) {
        claimedChoicesThisLife.push(cid);
      }
    }
  }

  const endingsUnlockedThisLife: EndingId[] = [];
  if (Array.isArray(raw.endingsUnlockedThisLife)) {
    for (const id of raw.endingsUnlockedThisLife) {
      if (
        typeof id === 'string' &&
        ENDING_IDS.includes(id as EndingId) &&
        !endingsUnlockedThisLife.includes(id as EndingId)
      ) {
        endingsUnlockedThisLife.push(id as EndingId);
      }
    }
  }

  const candidate: GameState = {
    ...base,
    version: 5,
    life,
    age,
    gold,
    peakGoldHeldThisLife,
    goldEarnedThisLife,
    totalGoldAllLives,
    oathEchoes,
    totalOathEchoesEarned,
    paused,
    introSeen,
    curseBroken,
    endlessMode,
    activeFinaleEndingId: null,
    pendingRecap: null,
    shipsMasterUnlockedThisLife,
    unlockedFeatures,
    memoryTags,
    claimedChoiceIds,
    currentLifeChoices,
    unlockedEndings,
    qol,
    lastFocusSetup,
    lastBeatChoices,
    tagsEarnedThisLife,
    claimedChoicesThisLife,
    endingsUnlockedThisLife,
    actions,
    lifeMastery,
    lockerUpgrades,
    rewindUpgrades,
    completedBeats,
    attemptedBeatsThisLife,
    announcedBeatsThisLife,
    log: log.length > 0 ? log : base.log,
    pendingToasts: [],
    lastSavedAt: Date.now(),
  };

  candidate.unlockedFeatures = inferUnlockedFeatures(candidate);

  const derived = computeDerivedStats(candidate);
  let remainingCap = derived.focusCap;
  for (const id of ALL_ACTION_IDS) {
    if (!derived.actionStats[id].unlocked) {
      candidate.actions[id].focus = 0;
    } else {
      const allowed = Math.min(candidate.actions[id].focus, remainingCap);
      candidate.actions[id].focus = allowed;
      remainingCap -= allowed;
    }
  }

  if (candidate.introSeen && !candidate.endlessMode && candidate.age >= derived.maxAge) {
    return triggerEndOfLifeRecap({ ...candidate, age: derived.maxAge });
  }

  return candidate;
}

export function saveGameState(state: GameState): void {
  try {
    const payload: GameState = {
      ...state,
      pendingToasts: [],
      activeFinaleEndingId: null,
      lastSavedAt: Date.now(),
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-browsing exceptions cleanly
  }
}

export function loadGameState(): GameState {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed: unknown = JSON.parse(raw);
    return sanitizeLoadedState(parsed) ?? createInitialState();
  } catch {
    return createInitialState();
  }
}

export function clearSavedGameAndReset(): GameState {
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
  return createInitialState();
}

export function exportGameStateJson(state: GameState): string {
  return JSON.stringify(
    {
      ...state,
      pendingToasts: [],
      activeFinaleEndingId: null,
      lastSavedAt: Date.now(),
    },
    null,
    2,
  );
}

export function importGameStateJson(
  jsonText: string,
): { ok: true; state: GameState } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(jsonText.trim());
    const sanitized = sanitizeLoadedState(parsed);
    if (!sanitized) {
      return {
        ok: false,
        error: 'Save JSON is missing required Brineward: Again fields.',
      };
    }
    return { ok: true, state: sanitized };
  } catch {
    return {
      ok: false,
      error: 'Could not parse JSON. Check that the entire save text was pasted.',
    };
  }
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
  if (Math.abs(n) >= 100) return Math.floor(n).toLocaleString('en-US');
  if (Math.abs(n) >= 10) return n.toFixed(1);
  return n.toFixed(1);
}

export function formatGold(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (Math.abs(n) >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
  return Math.floor(n).toLocaleString('en-US');
}

export function formatSignedRate(n: number): string {
  if (Math.abs(n) < 0.05) return '0/s';
  const sign = n > 0 ? '+' : '-';
  const abs = Math.abs(n);
  return `${sign}${abs >= 100 ? abs.toFixed(0) : abs.toFixed(1)}/s`;
}

export function getTotalPeakLevels(state: GameState): number {
  let total = 0;
  for (const id of ALL_ACTION_IDS) {
    total += Math.max(state.lifeMastery[id], state.actions[id].level);
  }
  return total;
}

export function getUnlockedEndingCount(state: GameState): number {
  return ENDING_IDS.filter((id) => Boolean(state.unlockedEndings[id])).length;
}

export function getDiscoveredMemoryTagsByLane(
  state: GameState,
): Record<MemoryLaneId, MemoryTagId[]> {
  const result: Record<MemoryLaneId, MemoryTagId[]> = {
    brig_ghost: [],
    deck_trusted: [],
    reef_listener: [],
  };
  for (const def of MEMORY_TAGS) {
    if (state.memoryTags.includes(def.id)) {
      result[def.lane].push(def.id);
    }
  }
  return result;
}
