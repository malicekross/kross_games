# Brineward: Again — Complete Game & Architecture Guide

> A cursed-ship time-loop incremental RPG built for **Kross Games** (React + TypeScript + Tailwind CSS, deployed with relative paths for GitHub Pages).

---

## Table of Contents

1. [What It Is](#1-what-it-is)
   - [Premise & Core Loop](#premise--core-loop)
   - [Design Pillars](#design-pillars)
   - [File & Directory Map](#file--directory-map)
   - [Save Data Schema (`localStorage`)](#save-data-schema-localstorage)
   - [Live Story Script (`public/story/brineward-script.xml`)](#live-story-script-publicstorybrineward-scriptxml)
2. [Why Each System Exists](#2-why-each-system-exists)
   - [Split Focus vs. Single Active Job](#split-focus-vs-single-active-job)
   - [Progressive Feature Reveals](#progressive-feature-reveals)
   - [Permanent One-Time Chronicle Rewards vs. Per-Life Path Choices](#permanent-one-time-chronicle-rewards-vs-per-life-path-choices)
   - [Deterministic Memory Paths (Zero RNG)](#deterministic-memory-paths-zero-rng)
   - [Study vs. Ship's Locker (Distinct Tactical Roles)](#study-vs-ships-locker-distinct-tactical-roles)
   - [Life Mastery & Oath Echo Prestige](#life-mastery--oath-echo-prestige)
   - [Single Live XML Source of Truth](#single-live-xml-source-of-truth)
3. [When Everything Happens](#3-when-everything-happens)
   - [Life Clock & Startup Hold](#life-clock--startup-hold)
   - [Progressive Feature Reveal Timeline](#progressive-feature-reveal-timeline)
   - [Work & Study Action Unlock Gates](#work--study-action-unlock-gates)
   - [Flavor Progression Tiers](#flavor-progression-tiers)
   - [Chronicle Encounter Triggers & Choices](#chronicle-encounter-triggers--choices)
   - [Rewind, Sinking & End-of-Life Recap](#rewind-sinking--end-of-life-recap)
   - [All 10 Endings & Unlock Conditions](#all-10-endings--unlock-conditions)
4. [How Every Formula Works](#4-how-every-formula-works)
   - [Simulation Loop & Time Step](#simulation-loop--time-step)
   - [Action XP Curves & Leveling](#action-xp-curves--leveling)
   - [Speed Multipliers & XP/Second](#speed-multipliers--xpsecond)
   - [Gold Generation](#gold-generation)
   - [Focus Cap & Max Age](#focus-cap--max-age)
   - [Life Mastery Multiplier](#life-mastery-multiplier)
   - [Ship's Locker Gear & Cost Scaling](#ships-locker-gear--cost-scaling)
   - [Oath Echo Calculation & Rewind Upgrade Costs](#oath-echo-calculation--rewind-upgrade-costs)
   - [Chronicle Encounter Priority & Closest Upcoming Milestone](#chronicle-encounter-priority--closest-upcoming-milestone)
   - [Save, Autosave, Export, Import & Hard Reset Lifecycle](#save-autosave-export-import--hard-reset-lifecycle)
   - [How to Safely Edit `public/story/brineward-script.xml`](#how-to-safely-edit-publicstorybrineward-scriptxml)

---

## 1. What It Is

### Premise & Core Loop

You stowed away aboard the **Brineward**, a wooden barque cursed by the sea god to smash against a jagged black reef and repeat its sinking forever. Every time the hull goes under, every other sailor wakes with their memory washed clean. Only you remember.

Each **Life** begins at **Age 16.0** in the bilge with **0 Gold** and **Lv 0** in all actions. You allocate a limited pool of **Focus** across **Work** (earning Gold and climbing shipboard ranks) and **Study** (boosting Work XP, stretching Max Age, and amplifying Oath Echoes). As you hit milestones, deterministic **Chronicle** encounters offer choices aligned with three narrative lanes—**Stowaway Path**, **Quarterdeck Path**, and **Reef Path**—or an **Unaligned** fallback.

When you reach **Max Age** (or manually **Rewind** at Age 30.0+), the Brineward goes down:
1. Your highest level reached in every action is archived permanently as **Life Mastery**.
2. You claim **Oath Echoes** to spend on permanent **Rewind Upgrades**.
3. Every unlocked **Chronicle bonus**, **Memory**, **Ending**, and **revealed UI feature** persists forever.
4. You wake at **Age 16.0** on the next life—faster, richer, and able to push deeper into the ship's hierarchy toward all **10 Endings**.

### Design Pillars

- **Compact, Progress Knight–inspired clarity**: Scannable action rows with level, XP bar, Focus stepper (`-` / `+` / `Max`), XP/s, Gold/s, and evolving 3-tier flavor lines.
- **Responsive Mobile Portrait + Desktop Widescreen**: Engineered for `360px–430px` portrait (`100dvh`, `44px+` tap targets, safe-area bottom padding, non-overlapping header pills) and `1280px+` two-column widescreen (active panel on the left, live Ship's Log on the right). Full pointer and keyboard (`Spacebar` pause, `Escape` modal close) support with zero hover-only tooltips.
- **Zero raw internal IDs in UI**: All player-facing surfaces use human-readable names (`Stowaway Path`, `Quarterdeck Path`, `Reef Path`, `Unaligned`) rather than snake_case code keys.
- **Static GitHub Pages compatibility**: Every asset and the live XML story script are loaded with relative paths (`./assets/...`, `./story/brineward-script.xml`).

### File & Directory Map

| Path | Role |
|---|---|
| `brineward_again/index.html` | Multi-page HTML entry point for the game |
| `brineward_again/BRINEWARD_README.md` | This comprehensive game & technical reference |
| `public/story/brineward-script.xml` | **Sole source of truth** for all story text (intro, 7x3 flavor tiers, 6 encounters x 3 choices, 10 endings) |
| `public/brineward_again/assets/brineward_intro_reef.jpg` | Opening atmospheric deep-sea ship artwork |
| `public/brineward_again/assets/brineward_curse_broken.jpg` | Victory / curse-broken finale artwork |
| `vite.config.js` | Serves `public/story/brineward-script.xml` live at `/brineward_again/story/brineward-script.xml` (`no-store`) and emits it into `dist/brineward_again/story/brineward-script.xml` on build |
| `brineward_again/src/data/gameData.ts` | Mechanical constants, action stats, encounter specs/perks, Ship's Locker definitions, Rewind Upgrade definitions, and Ending IDs (zero duplicated story prose) |
| `brineward_again/src/data/storyLoader.ts` | Runtime XML fetcher (`cache: "no-store"`) and strict `DOMParser` validator |
| `brineward_again/src/game/engine.ts` | Fixed-step simulation loop, derived stat formulas, feature reveals, encounter sync, ending evaluation, Rewind/Recap transitions, and `localStorage` persistence/migration |
| `brineward_again/src/main.tsx` | React entry point mounting `<App />` |
| `brineward_again/src/index.css` | Tailwind v4 theme variables, typography, tabular numeric utilities, and safe-area helpers |
| `brineward_again/src/App.tsx` | Root shell: XML loading/error screen, sticky single-row header, `Jobs \| Locker` switcher, tab navigation, desktop 2-column layout, modals, and autosave hooks |
| `brineward_again/src/components/ActionRow.tsx` | Work/Study bar with Focus controls, Life Mastery badge, unlock status, and XML flavor line |
| `brineward_again/src/components/ShipsLockerPanel.tsx` | Per-life tactical gear shop (`Buy` & `Max` buttons) |
| `brineward_again/src/components/ChroniclePanel.tsx` | Active encounters, single closest upcoming milestone, claimed permanent bonuses, Memory lane tracker, QoL toggles, and story intro viewer |
| `brineward_again/src/components/EncounterCard.tsx` | Interactive 3-choice encounter card with deterministic requirements and `"Bonus Claimed"` badges |
| `brineward_again/src/components/RewindPanel.tsx` | Rewind trigger, projected Oath Echoes, permanent Rewind Upgrades, and JSON Export/Import |
| `brineward_again/src/components/ShipsLogPanel.tsx` | Chronological Ship's Log & active run stat summary |
| `brineward_again/src/components/IntroOverlay.tsx` | Full-screen first-launch story overlay with artwork and `"Wake in the Bilge"` CTA |
| `brineward_again/src/components/SettingsModal.tsx` | Gear modal: Pause/Resume, Unlocked Endings (`X / 10`), Back to Kross Games, and two-step Reset Game Data |
| `brineward_again/src/components/EndingsGalleryModal.tsx` | Scrollable 10-ending tracker with unlocked epilogues and live requirement progress for locked endings |
| `brineward_again/src/components/FinaleOverlay.tsx` | Full-screen ending epilogue screen (`Sail On (Endless)` or `Begin Next Crossing`) |
| `brineward_again/src/components/LifeRecapModal.tsx` | End-of-life summary: trained bars, new mastery peaks, **Path Choices This Life**, new permanent bonuses/memories, endings cleared, and Oath Echoes earned |

### Save Data Schema (`localStorage`)

All progress is stored under a single key: **`"kross_brineward_again_v1"`** (schema **`version: 5`**; automatic forward migration is supported for versions 1 through 5).

| Field | Persistence | Description |
|---|---|---|
| `version` | Permanent | Schema version (`5`) |
| `life` | Permanent | Current voyage counter (starts at `1`) |
| `age` | Resets on Rewind | Current age in years (`16.0` to `maxAge`) |
| `gold`, `peakGoldHeldThisLife`, `goldEarnedThisLife` | Resets on Rewind | Current purse, highest gold held this life, and cumulative gross gold earned this life |
| `totalGoldAllLives` | Permanent | Lifetime gross gold across all lives |
| `oathEchoes`, `totalOathEchoesEarned` | Permanent | Unspent and lifetime Oath Echoes |
| `introSeen` | Permanent | `true` after clicking `"Wake in the Bilge"` |
| `unlockedFeatures` | Permanent | Array of revealed UI tabs/rows/controls (never re-hidden) |
| `lifeMastery` | Permanent | Highest level ever achieved per `ActionId` |
| `rewindUpgrades` | Permanent | Ranks of `extra_focus`, `salt_lungs`, `muscle_memory` |
| `lockerUpgrades` | Resets on Rewind | Ranks of `spare_watch_bell`, `waxed_oilskins`, `bribed_quartermaster` |
| `memoryTags` | Permanent | All unlocked Memory Tag IDs across all 3 paths |
| `claimedChoiceIds` | Permanent | All encounter option IDs whose permanent bonuses have been claimed |
| `currentLifeChoices` | Resets on Rewind | Encounters resolved during the current life (used for the Life Summary recap) |
| `completedBeats` | Permanent | Latest resolved option & first-cleared life per encounter |
| `unlockedEndings` | Permanent | Map of cleared endings with `clearedOnLife` and ISO timestamp |
| `qol` | Permanent | `{ autoRestoreFocus, autoPickEncounter }` toggle states |
| `lastFocusSetup`, `lastBeatChoices` | Permanent | Cached allocations/choices used by Stowaway and Quarterdeck QoL toggles |
| `actions` | Resets on Rewind | `{ level, xp, focus }` for each of the 7 actions |
| `attemptedBeatsThisLife`, `announcedBeatsThisLife` | Resets on Rewind | Encounters already resolved or logged during this life |
| `shipsMasterUnlockedThisLife` | Resets on Rewind | Set `true` only when Focus is assigned to Ship's Master or Ship's Master exceeds Lv 0 this life (tracks *Ghost in the Brig* eligibility) |
| `log` | Permanent (capped at 50) | Recent Ship's Log entries |

### Live Story Script (`public/story/brineward-script.xml`)

At startup, `brineward_again/src/data/storyLoader.ts` fetches `./story/brineward-script.xml` with `{ cache: 'no-store' }` and validates every required element via `DOMParser`. No prose is duplicated in TypeScript. If the XML file is missing, unreadable, or malformed, the game displays an explicit error screen naming `public/story/brineward-script.xml` with a **Retry** button and a **Back to Kross Games** link—it never silently falls back to stale hardcoded copy.

---

## 2. Why Each System Exists

### Split Focus vs. Single Active Job
In traditional single-job idle games, players constantly micromanage toggling between income and training. Splitting a finite **Focus** pool (`3` at start, expandable via Rewind Upgrades, Quarterdeck Path, Helmsman's Mandate, and Spare Watch Bell) turns every minute into a tactical routing decision: pour all Focus into Bilge Hand for a fast level spike, or split Focus across Work + Seamanship + Chart Reading to race an ending before the reef hits.

### Progressive Feature Reveals
Starting Life 1 with only **Work -> Bilge Hand** visible prevents cognitive overload and makes every early level-up feel like discovering a new deck of the ship. Because revealed features are saved permanently in `unlockedFeatures`, veteran players on Life 2+ keep full visibility of tabs and panels immediately without losing clarity.

### Permanent One-Time Chronicle Rewards vs. Per-Life Path Choices
Previously, branching encounters punished players for experimenting with alternate paths on later lives. Separating **`claimedChoiceIds`** (permanent, additive, never lost) from **`currentLifeChoices`** (per-life narrative record) solves both problems:
- Trying a new choice on a later life **adds** its permanent bonus without stripping the one you earned earlier.
- Re-picking a choice you already claimed does **not** double-grant its stats, while still recording that choice's path on the current life's recap and satisfying same-life route play.
- Already-claimed choices show a subtle `"Bonus Claimed"` badge so players immediately see which branches still hold unclaimed permanent perks.

### Deterministic Memory Paths (Zero RNG)
Every encounter choice is 100% deterministic—there are **no random success percentages or gamble rolls**. Each encounter always offers an **Unaligned** starter option (`None` required) plus two lane-aligned choices gated cleanly by live action levels and accumulated path memories. Players plan builds rather than save-scumming coin flips.

### Study vs. Ship's Locker (Distinct Tactical Roles)
Gold and Study serve completely non-overlapping purposes so neither eclipses the other:
- **Study** (`Seamanship`, `Chart Reading`, `Tide Lore`) governs **Work XP scaling, Max Age, and Oath Echo yield**.
- **Ship's Locker** (pinned via the `Jobs | Locker` pill switcher at the top of the Work panel for zero-scroll access) converts per-life Gold into three distinct tactical tools that reset on Rewind:
  1. **Spare Watch Bell**: temporary `+1 Focus cap` to run more simultaneous bars.
  2. **Waxed Oilskins**: `+15%` active Work bar tick speed to accelerate rank climbing.
  3. **Bribed Quartermaster** (max 2): lowers action unlock level requirements by `1` each (minimum `Lv 1`) so Gold literally buys early entry into Rigging Hand, Tide Lore, Bell Diver, and Ship's Master.

### Life Mastery & Oath Echo Prestige
Two complementary meta-progression engines guarantee every crossing feels faster than the last:
- **Life Mastery** rewards pushing specific bars to new personal bests (`+35%` speed per peak level, boosted to `+40.25%` once you enter the Reef Path).
- **Oath Echoes** reward overall breadth of levels, Gold earned, and Tide Lore study, funding foundational permanent upgrades (`Extra Focus`, `Salt-Hardened Lungs`, `Muscle Memory`).

### Single Live XML Source of Truth
Keeping every line of narrative copy in `public/story/brineward-script.xml` lets writers edit intro text, action flavor lines, encounter dialogue, choice labels, or ending epilogues in one readable file and test changes immediately on browser reload without touching TypeScript or risking out-of-sync duplicates.

---

## 3. When Everything Happens

### Life Clock & Startup Hold

- **First Launch**: Simulation is paused at **Age 16.0** behind the full-screen opening overlay (`brineward_intro_reef.jpg` + story copy + `"Wake in the Bilge"`).
- **Life 1 Onboarding Hold**: After dismissing the intro, all actions start at **0 Focus** (`0 / 3 used`). While `life === 1`, `focusUsed === 0`, and `bilge_hand.level === 0`, Age stays frozen at **16.0** and Bilge Hand's `+` button pulses with `"Tap + to assign Focus"`. Assigning your first Focus starts the clock immediately.
- **Clock Rate**: Age advances at **`0.25 years per real second`** (`4 real seconds = 1.0 in-game year`).
  - A base life (`16.0 -> 60.0` = `44.0 years`) takes **`176 real seconds`** (`2 min 56 sec`).
- **Pause**: Toggle via **Settings gear -> Pause / Resume** or press **`Spacebar`** anywhere outside text inputs.

### Progressive Feature Reveal Timeline

Once unlocked, each feature is saved permanently in `unlockedFeatures`:

| Feature ID | Reveals | Trigger Condition |
|---|---|---|
| *(Default)* | **Work** tab + **Bilge Hand** | Visible from start |
| `pause_and_log` | **Ship's Log** panel (desktop right column / mobile toggle) | Bilge Hand `Lv 1` |
| `rigging_hand` | **Rigging Hand** Work row | Bilge Hand `Lv 2` *(or `Lv 1` with Bribed Quartermaster)* |
| `ships_locker` | **`Jobs \| Locker`** pill switcher in Work header | `25 Gold` earned this life |
| `study_tab` | **Study** tab + **Seamanship** row | Rigging Hand `Lv 1` |
| `chart_reading` | **Chart Reading** Study row | `40 Gold` earned this life |
| `chronicle_tab` | **Chronicle** tab (with numbered badge for active encounters) | First milestone encounter triggers (usually Bilge Hand `Lv 2`) |
| `tide_lore` | **Tide Lore** Study row | Seamanship `Lv 3` *(reduced by Bribed Quartermaster, min `Lv 1`)* |
| `bell_diver` | **Bell Diver** Work row | Seamanship `Lv 4` *(reduced by Bribed Quartermaster, min `Lv 1`)* |
| `ships_master` | **Ship's Master** Work row | Bell Diver `Lv 5` *(reduced by Bribed Quartermaster, min `Lv 1`)* **AND** `>= 1` Chronicle Oath |
| `rewind_tab` | **Rewind** tab | Reach `Age 30.0` (or complete your first sinking) |

### Work & Study Action Unlock Gates

**Bribed Quartermaster** reduces all level-based unlock gates by `1` per rank (max rank `2`, minimum requirement `Lv 1`). Gold and Oath gates are unchanged.

| Action | Category | Base Gate | With Bribed QM ×1 | With Bribed QM ×2 |
|---|---|---|---|---|
| **Bilge Hand** | Work | Unlocked | Unlocked | Unlocked |
| **Rigging Hand** | Work | Bilge Hand `Lv 2` | Bilge Hand `Lv 1` | Bilge Hand `Lv 1` |
| **Bell Diver** | Work | Seamanship `Lv 4` | Seamanship `Lv 3` | Seamanship `Lv 2` |
| **Ship's Master** | Work | Bell Diver `Lv 5` + 1 Oath | Bell Diver `Lv 4` + 1 Oath | Bell Diver `Lv 3` + 1 Oath |
| **Seamanship** | Study | Rigging Hand `Lv 1` *(or `study_tab` already revealed)* | Rigging Hand `Lv 1` | Rigging Hand `Lv 1` |
| **Chart Reading** | Study | `40 Gold` earned this life | `40 Gold` earned this life | `40 Gold` earned this life |
| **Tide Lore** | Study | Seamanship `Lv 3` | Seamanship `Lv 2` | Seamanship `Lv 1` |

### Flavor Progression Tiers

Every Work and Study action displays one evolving story line from `public/story/brineward-script.xml`:
- **Tier 1**: Action `Lv 0 – 2`
- **Tier 2**: Action `Lv 3 – 5` *(also logged in Ship's Log upon hitting `Lv 3`)*
- **Tier 3**: Action `Lv 6+` *(also logged in Ship's Log upon hitting `Lv 6`)*

### Chronicle Encounter Triggers & Choices

Encounters are evaluated against live stats on **every simulation tick**. As soon as a trigger is met, the encounter moves immediately into the active section of **Chronicle** and increments the numbered badge on the Chronicle tab button.

#### Path Passives (unlocked as soon as you earn `>= 1` Memory in that Path)
- **Stowaway Path**: Unlocks QoL toggle — *Auto-Restore Last Focus Setup on Rewind*.
- **Quarterdeck Path**: Unlocks QoL toggle — *Auto-Pick Previously Chosen Encounter Option* **AND** permanent **`+1 Focus cap`**.
- **Reef Path**: Permanent **`+25% Oath Echoes`** on Rewind **AND** **`+15%` Life Mastery speed retention** (`+40.25%` per peak level instead of `+35%`).

#### All 6 Encounters

| # | Encounter | Trigger | Choices (`Branch` · Requirement -> Permanent Bonus & Memory) |
|---|---|---|---|
| 1 | **The Bosun's Ledger** (`bilge_ledger`, Tier 1) | Bilge Hand `Lv 2` | • **Unaligned** (`None`): *Quiet Berth* — `+12% Work XP`<br>• **Stowaway Path** (Bilge Hand `Lv 2`): *Stowaway's Instinct* — `+15% Work XP` · Memory: *Bilge Phantom*<br>• **Quarterdeck Path** (Seamanship `Lv 2`): *Bosun's Favor* — `+12% Work XP` · Memory: *Deck-Trusted Hand* |
| 2 | **The Salt-Rimed Compass** (`salt_compass`, Tier 1) | `Age 25.0` | • **Unaligned** (`None`): *Steady Bearings* — `+15% Gold`<br>• **Stowaway Path** (Bilge Hand `Lv 2`): *Smuggler's Cut* — `+22% Gold` · Memory: *Hidden Cache*<br>• **Quarterdeck Path** (Seamanship `Lv 2`): *Officer's Ledger* — `+22% Gold` · Memory: *Quarterdeck Credit* |
| 3 | **Whispers in the Shrouds** (`shroud_whispers`, Tier 2) | Seamanship `Lv 4` | • **Unaligned** (`None`): *Storm-Tested Grip* — `+12% all speed`<br>• **Quarterdeck Path** (1 Quarterdeck memory + Rigging Hand `Lv 3`): *Eye of the Squall* — `+18% all speed` · Memory: *Voice of the Watch*<br>• **Reef Path** (Chart Reading `Lv 3`): *Tide-Bound Recall* — `+15% all speed` · Memory: *Reef Listener* |
| 4 | **The Purser's Strongbox** (`purser_strongbox`, Tier 2) | `250 Gold` earned (or held) | • **Unaligned** (`None`): *Quartermaster's Cut* — `+18% Gold`<br>• **Stowaway Path** (1 Stowaway memory + Bilge Hand `Lv 4`): *Unseen Hand* — `+25% Gold, +10% Work XP` · Memory: *Ghost of the Bilge*<br>• **Reef Path** (1 Reef memory + Chart Reading `Lv 3`): *Sunken Charting* — `+2.5 Max Age, +20% Gold` · Memory: *Shoal Reader* |
| 5 | **The Chained Keel** (`chained_keel`, Tier 3) | Bell Diver `Lv 1` | • **Unaligned** (`None`): *Keel-Iron Oath* — `+3.0 Max Age, +15% Gold`<br>• **Stowaway Path** (2 Stowaway memories + Bell Diver `Lv 3`): *Hollow Hull Oath* — `+4.0 Max Age, +15% Work XP` · Memory: *Keel Phantom*<br>• **Reef Path** (2 Reef memories + Bell Diver `Lv 3`): *Shackle-Breaker's Oath* — `+5.0 Max Age, +20% Gold` · Memory: *Chain-Speaker* |
| 6 | **Lantern on the Reef** (`reef_lantern`, Tier 3) | `Age 45.0` | • **Unaligned** (`None`): *Watchkeeper's Vow* — `+20% Oath Echoes`<br>• **Quarterdeck Path** (2 Quarterdeck memories + Tide Lore `Lv 3`): *Helmsman's Mandate* — `+1 Focus cap, +20% Work XP` · Memory: *Eight-Bells Commander*<br>• **Reef Path** (2 Reef memories + Tide Lore `Lv 3`): *Tide-Caller's Vow* — `+35% Oath Echoes, +3.0 Max Age` · Memory: *Abyssal Witness* |

### Rewind, Sinking & End-of-Life Recap

- **Manual Rewind**: Available in the **Rewind** tab anytime `Age >= 30.0`. Immediately executes Rewind and saves progress.
- **Natural Sinking**: When `Age >= maxAge` (unless **Endless Mode** is active after claiming an ending), the simulation pauses and opens **The Brineward Goes Down — Life X Summary**, showing final Age, peak/total Gold, trained bars (highlighting new Life Mastery records), **Path Choices This Life**, newly unlocked Memories/permanent bonuses/Endings, and Oath Echoes awarded. Clicking **Begin Life X+1** executes Rewind and saves.
- **Auto-Restore Focus (Stowaway QoL)**: If unlocked and toggled ON, Rewind restores your previous Focus split across immediately unlocked starting stations (`Bilge Hand` and, if Study is revealed, `Seamanship`), falling back to a default starter split if none were assigned. Otherwise, every new life starts cleanly at `0` Focus assigned.

### All 10 Endings & Unlock Conditions

When any ending's requirements are met, its claim banner appears so you can trigger the finale overlay (and either **Sail On (Endless)** or **Begin Next Crossing**). All 10 endings and live progress counts can be inspected anytime in **Settings -> Unlocked Endings (`X / 10`)**.

| # | Ending Title | Route | Exact Requirements |
|---|---|---|---|
| I | **Break the Curse** | Flagship | Ship's Master `Lv 8`, Tide Lore `Lv 5`, `3` Chronicle Oaths, `2` Reef Path memories |
| II | **Ghost in the Brig** | Stowaway Path | `Age 48.0`, Bilge Hand `Lv 6`, `3` Stowaway Path memories, Ship's Master **never worked this life** (no Focus assigned & Lv 0) |
| III | **Mutiny at Eight Bells** | Quarterdeck Path | Ship's Master `Lv 5`, Rigging Hand `Lv 6`, `3` Quarterdeck Path memories, `600 Gold` held |
| IV | **Cartographer of Drowned Shoals** | Reef Path | Chart Reading `Lv 8`, Tide Lore `Lv 4`, `2` Reef Path memories |
| V | **Brass Bell Covenant** | Deep Sea | Bell Diver `Lv 7`, Tide Lore `Lv 5`, `1,200 Gold` held |
| VI | **Unbroken Stowaway** | Challenge | `Age 58.0`, **`0` Ship's Locker gear bought this life**, `2` Stowaway Path memories |
| VII | **Harbor Baron's Ransom** | Gold | `2,500 Gold` held, Rigging Hand `Lv 5`, `2` Quarterdeck Path memories |
| VIII | **The Quiet Manifest** | Balanced | `1` Stowaway memory, `1` Quarterdeck memory, `1` Reef memory, Seamanship `Lv 6` |
| IX | **Salt-Turned Oracle** | Endurance | `Age 75.0`, Chart Reading `Lv 4`, Salt-Hardened Lungs `Rank 1`, Tide Lore `Lv 6` |
| X | **Sovereign of Every Wreck** | Completionist | `6` other endings unlocked, `4` Chronicle Oaths, Ship's Master `Lv 10` |

---

## 4. How Every Formula Works

### Simulation Loop & Time Step

- Driven by `requestAnimationFrame` in `App.tsx`, stepped in fixed **`0.05s`** slices (`FIXED_STEP_SEC = 0.05`).
- Raw frame delta is clamped to **`0.25s`** (`MAX_TICK_DELTA_SEC = 0.25`) so switching browser tabs never causes runaway jumps.
- Each step:
  1. Advances `age += dt * 0.25`.
  2. Adds `xpPerSecond * dt` to every unlocked action with `focus > 0` and processes multi-level overflow cleanly via `while (xp >= required)`.
  3. Adds `grossGoldPerSecond * dt` to `gold`, `goldEarnedThisLife`, `totalGoldAllLives`, and updates `peakGoldHeldThisLife`.
  4. Runs `evaluateFeatureReveals()` and `syncTriggeredEncounters()` immediately.
  5. Triggers `triggerEndOfLifeRecap()` if `!endlessMode && age >= updatedMaxAge`.

### Action XP Curves & Leveling

XP required to advance from level $L$ to level $L + 1$:

$$\text{XP}_{\text{req}}(L) = \left\lfloor \text{baseXpRequired} \times (\text{xpGrowth})^{L} \right\rfloor$$

| Action | Category | Gold/s per Focus | Base XP/s per Focus | `baseXpRequired` | `xpGrowth` | Lv 0->1 | Lv 3->4 | Lv 5->6 |
|---|---|---|---|---|---|---|---|---|
| **Bilge Hand** | Work | `2` | `10` | `45` | `1.38` | `45` | `118` | `225` |
| **Rigging Hand** | Work | `6` | `10` | `85` | `1.42` | `85` | `243` | `490` |
| **Bell Diver** | Work | `18` | `10` | `170` | `1.45` | `170` | `518` | `1,089` |
| **Ship's Master** | Work | `55` | `10` | `380` | `1.48` | `380` | `1,231` | `2,698` |
| **Seamanship** | Study | `0` | `10` | `60` | `1.40` | `60` | `164` | `322` |
| **Chart Reading** | Study | `0` | `10` | `75` | `1.42` | `75` | `214` | `433` |
| **Tide Lore** | Study | `0` | `10` | `120` | `1.45` | `120` | `365` | `769` |

### Speed Multipliers & XP/Second

For any action $a$:

$$\text{MuscleMemoryMult} = 1 + 0.20 \times \text{muscle\_memory\_rank}$$

$$\text{GlobalSpeedMult} = \text{MuscleMemoryMult} \times \left(1 + \sum \text{allSpeedPctBonus}\right)$$

$$\text{SeamanshipMult} = 1 + 0.12 \times \text{SeamanshipLv}$$

$$\text{LockerWorkSpeedMult} = 1 + 0.15 \times \text{waxed\_oilskins\_count}$$

$$\text{CategoryMult}(a) = \begin{cases} \text{SeamanshipMult} \times \left(1 + \sum \text{workXpPctBonus}\right) \times \text{LockerWorkSpeedMult} & \text{if } a \in \text{Work} \\ 1 & \text{if } a \in \text{Study} \end{cases}$$

$$\text{XP/s}(a) = \text{focus}(a) \times \text{baseXpPerFocus}(a) \times \text{MasteryMult}(a) \times \text{CategoryMult}(a) \times \text{GlobalSpeedMult}$$

*(All Chronicle percentage bonuses of the same type stack additively inside their respective `(1 + sum)` term; distinct multiplier buckets multiply together.)*

### Gold Generation

$$\text{GoldMult} = 1 + \sum \text{goldPctBonus}$$

$$\text{Gold/s}(a) = \text{goldPerFocus}(a) \times \text{focus}(a) \times \text{GoldMult}$$

$$\text{Total Gold/s} = \sum_{a \in \text{Work}} \text{Gold/s}(a)$$

*(There is no passive gold upkeep drain—gross Gold/s equals net Gold/s.)*

### Focus Cap & Max Age

$$\text{FocusCap} = 3 + \text{extra\_focus\_rank} + \text{ChronicleFocusBonus} + \text{spare\_watch\_bell\_count}$$

where `ChronicleFocusBonus` includes `+1` from unlocking **Quarterdeck Path** (`>= 1` Quarterdeck memory) and `+1` from claiming **Helmsman's Mandate** (`reef_lantern_deck`).

$$\text{MaxAge} = 60.0 + 5.0 \times \text{salt\_lungs\_rank} + 1.5 \times \text{ChartReadingLv} + \sum \text{ChronicleMaxAgeBonus}$$

### Life Mastery Multiplier

$$\text{MasteryRate} = \begin{cases} 0.35 & \text{default} \\ 0.35 \times 1.15 = 0.4025 & \text{with Reef Path unlocked} \end{cases}$$

$$\text{MasteryMult}(a) = 1 + \text{peakLevel}(a) \times \text{MasteryRate}$$

Peaks update at Rewind: `lifeMastery[a] = max(lifeMastery[a], actions[a].level)`.

### Ship's Locker Gear & Cost Scaling

Per-life gear resets to `0` on Rewind. Cost of the $(n+1)$-th purchase (0-indexed current count $n$):

$$\text{LockerCost}(n) = \text{round}\left(\text{baseCost} \times (\text{costScale})^{n}\right)$$

| Gear | Effect (This Life Only) | `baseCost` | `costScale` | Max Rank | First 4 Costs (`n=0..3`) |
|---|---|---|---|---|---|
| **Spare Watch Bell** | `+1` temporary Focus cap | `45g` | `1.75` | Unlimited (Max-buy cap 50) | `45g`, `79g`, `138g`, `241g` |
| **Waxed Oilskins** | `+15%` active Work bar tick speed | `75g` | `1.70` | Unlimited (Max-buy cap 50) | `75g`, `128g`, `217g`, `368g` |
| **Bribed Quartermaster** | `-1` action unlock level req (min `Lv 1`) | `140g` | `1.85` | **`2`** | `140g`, `259g` *(Maxed)* |

The **Jobs | Locker** pill switcher displays a brass indicator dot whenever at least one non-maxed Locker item is affordable with current Gold.

### Oath Echo Calculation & Rewind Upgrade Costs

**Oath Echoes earned on Rewind:**

$$\text{WeightedLevels} = \sum_{a \in \text{AllActions}} \text{level}(a) \times w(a)$$

where action weights $w(a)$ are:
- **Ship's Master**: `1.8`
- **Bell Diver**, **Tide Lore**: `1.25`
- **Bilge Hand**, **Rigging Hand**, **Seamanship**, **Chart Reading**: `0.75`

$$\text{GoldPart} = \sqrt{\frac{\max(0, \text{goldEarnedThisLife})}{40}}$$

$$\text{TideLoreMult} = 1 + 0.15 \times \text{TideLoreLv}$$

$$\text{EchoMult} = 1 + \sum \text{ChronicleEchoPctBonus} + \begin{cases} 0.25 & \text{if Reef Path unlocked} \\ 0 & \text{otherwise} \end{cases}$$

$$\text{RawEchoes} = (\text{WeightedLevels} + \text{GoldPart}) \times \text{TideLoreMult} \times \text{EchoMult}$$

$$\text{ProjectedEchoes} = \begin{cases} 0 & \text{if Age} < 30.0 \text{ and RawEchoes} < 1 \\ \max\left(1, \left\lfloor \text{RawEchoes} \right\rfloor\right) & \text{otherwise} \end{cases}$$

**Permanent Rewind Upgrade Cost** for rank $r$ (0-indexed):

$$\text{UpgradeCost}(r) = \left\lceil \text{baseCost} \times (\text{costScale})^{r} \right\rceil$$

| Upgrade | Permanent Effect | `baseCost` | `costScale` | First 5 Ranks (`r=0..4`) |
|---|---|---|---|---|
| **Extra Focus** | `+1 Focus cap` | `3` | `2.00` | `3`, `6`, `12`, `24`, `48` |
| **Salt-Hardened Lungs** | `+5.0 Max Age` | `2` | `1.75` | `2`, `4`, `7`, `11`, `19` |
| **Muscle Memory** | `+20%` speed on all bars | `2` | `1.65` | `2`, `4`, `6`, `9`, `15` |

### Chronicle Encounter Priority & Closest Upcoming Milestone

To keep the **Chronicle** tab focused and clutter-free, `computeDerivedStats` partitions the 6 encounters every tick into three groups:
1. **Active (`activeBeatIds`)**: All encounters not yet resolved this life whose trigger condition is currently `true`. Shown at the top and counted in the Chronicle tab's numbered badge.
2. **Closest Upcoming (`closestUpcomingBeatId`)**: Among encounters neither resolved this life nor previously claimed in any life, the single encounter with the **smallest normalized remaining gap** (distance left divided by total span, plus a `+0.5` / `+0.75` offset if its prerequisite action is not yet unlocked). All other locked future encounters stay hidden until earlier milestones trigger.
3. **Completed / Claimed**: Previously resolved encounters and all permanently unlocked bonuses from `claimedChoiceIds`.

### Save, Autosave, Export, Import & Hard Reset Lifecycle

- **Autosave**: Saves to `localStorage["kross_brineward_again_v1"]` every **5 seconds** (`AUTOSAVE_INTERVAL_MS = 5000`).
- **Event Saves**: Also saves immediately on **Rewind**, **Back to Kross Games**, `beforeunload`, and `visibilitychange` (`hidden`).
- **Export / Import**: Inside the **Rewind** tab, players can copy/download their full JSON save or paste JSON to restore/migrate across browsers (validated through `sanitizeLoadedState`).
- **Hard Reset**: Located inside **Settings (gear icon) -> Reset Game Data** with an inline two-step confirmation (`Confirm Reset` / `Cancel`) that removes `"kross_brineward_again_v1"` and restarts cleanly at the opening intro overlay.

### How to Safely Edit `public/story/brineward-script.xml`

Because `public/story/brineward-script.xml` is fetched live with `cache: "no-store"`, you can edit any prose and refresh the page to see updates immediately.

**Safe to edit freely:**
- `<intro>` `kicker`, `button`, `<title>`, and `<body order="...">` paragraphs.
- `<action id="...">` `<flavor tier="1|2|3">` text.
- `<encounter>` `trigger`, `<title>`, `<prompt>`, and each `<choice>`'s `requires`, `reward`, `perkName`, `<label>`, and `<outcome>`.
- `<ending>` `route`, `kicker`, `button`, `requirements`, `<title>`, and `<epilogue order="...">` paragraphs.

**Do NOT change or remove (bound to `brineward_again/src/game/engine.ts`):**
- Any `id` attribute (`bilge_hand`, `bilge_ledger`, `bilge_ledger_brig`, `break_the_curse`, etc.).
- `tier="1"`, `tier="2"`, `tier="3"` on `<flavor>` elements.
- `order` attributes on `<encounter>`, `<choice>`, and `<ending>`.
- `branch` values on `<choice>` must remain one of: `Unaligned`, `Stowaway Path`, `Quarterdeck Path`, or `Reef Path`.
- Escape XML special characters (`&amp;`, `&lt;`, `&gt;`) inside text nodes and attributes. If XML syntax is invalid, the game will display an explicit error screen pointing directly to `public/story/brineward-script.xml` so issues are caught immediately.
