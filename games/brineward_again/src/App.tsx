import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  ArrowLeft,
  Compass,
  Flame,
  RefreshCw,
  RotateCcw,
  ScrollText,
} from 'lucide-react';
import {
  ActionId,
  EndingId,
  GAME_CONSTANTS,
  LockerUpgradeId,
  RewindUpgradeId,
  STORY_SCRIPT_DISPLAY_PATH,
  STUDY_ACTIONS,
  StoryBeatId,
  WORK_ACTIONS,
} from './data/gameData';
import {
  LoadedStoryScript,
  fetchAndParseStoryScript,
  getFlavorForLevelFromScript,
} from './data/storyLoader';
import {
  GameState,
  QoLSettings,
  adjustActionFocus,
  buyLockerUpgrade,
  buyMaxLockerUpgrade,
  buyRewindUpgrade,
  chooseNewVoyageFromFinale,
  chooseSailOnEndless,
  clearAllFocus,
  clearSavedGameAndReset,
  completeIntro,
  computeDerivedStats,
  dismissToast,
  getNextUnlockHint,
  hasFeature,
  isActionRevealed,
  loadGameState,
  performRewind,
  resolveStoryBeatOption,
  saveGameState,
  setMaxActionFocus,
  stepSimulation,
  syncTriggeredEncounters,
  toggleQoLSetting,
  triggerEndingFinale,
} from './game/engine';
import { ActionRow } from './components/ActionRow';
import { ChroniclePanel } from './components/ChroniclePanel';
import { EndingsGalleryModal } from './components/EndingsGalleryModal';
import { FinaleOverlay } from './components/FinaleOverlay';
import { IntroOverlay } from './components/IntroOverlay';
import { LifeRecapModal } from './components/LifeRecapModal';
import { RewindPanel } from './components/RewindPanel';
import { SettingsModal } from './components/SettingsModal';
import { ShipsLockerPanel } from './components/ShipsLockerPanel';
import { ShipsLogPanel } from './components/ShipsLogPanel';
import { TopBar } from './components/TopBar';

type TabId = 'work' | 'study' | 'chronicle' | 'rewind';
type WorkViewMode = 'jobs' | 'locker';

const ALL_TABS: readonly {
  id: TabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'work', label: 'Work', icon: Anchor },
  { id: 'study', label: 'Study', icon: Compass },
  { id: 'chronicle', label: 'Chronicle', icon: ScrollText },
  { id: 'rewind', label: 'Rewind', icon: RotateCcw },
];

export const App: React.FC = () => {
  const [story, setStory] = useState<LoadedStoryScript | null>(null);
  const [storyError, setStoryError] = useState<string | null>(null);
  const [loadingStory, setLoadingStory] = useState(true);

  const [state, setState] = useState<GameState>(() => loadGameState());
  const [activeTab, setActiveTab] = useState<TabId>('work');
  const [workView, setWorkView] = useState<WorkViewMode>('jobs');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [endingsOpen, setEndingsOpen] = useState(false);

  const stateRef = useRef<GameState>(state);
  stateRef.current = state;

  const storyRef = useRef<LoadedStoryScript | null>(story);
  storyRef.current = story;

  const loadScript = useCallback(async () => {
    setLoadingStory(true);
    setStoryError(null);
    try {
      const parsed = await fetchAndParseStoryScript();
      setStory(parsed);
      setState((prev) => syncTriggeredEncounters(prev, parsed));
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : `Failed to load ${STORY_SCRIPT_DISPLAY_PATH}.`;
      setStory(null);
      setStoryError(msg);
    } finally {
      setLoadingStory(false);
    }
  }, []);

  useEffect(() => {
    void loadScript();
  }, [loadScript]);

  const derived = useMemo(() => computeDerivedStats(state), [state]);

  const showLogPanel = hasFeature(state, 'pause_and_log');
  const lockerUnlocked =
    hasFeature(state, 'ships_locker') ||
    state.goldEarnedThisLife >= GAME_CONSTANTS.LOCKER_UNLOCK_GOLD;

  useEffect(() => {
    if (!lockerUnlocked && workView === 'locker') {
      setWorkView('jobs');
    }
  }, [lockerUnlocked, workView]);

  const visibleTabs = useMemo(() => {
    return ALL_TABS.filter((tab) => {
      if (tab.id === 'work') return true;
      if (tab.id === 'study') return hasFeature(state, 'study_tab');
      if (tab.id === 'chronicle') {
        return (
          hasFeature(state, 'chronicle_tab') ||
          derived.activeBeatIds.length > 0
        );
      }
      if (tab.id === 'rewind') return hasFeature(state, 'rewind_tab');
      return false;
    });
  }, [state, derived.activeBeatIds.length]);

  useEffect(() => {
    if (!visibleTabs.some((t) => t.id === activeTab)) {
      setActiveTab('work');
    }
  }, [visibleTabs, activeTab]);

  // Auto-dismiss unlock toasts after 4 seconds
  useEffect(() => {
    if (state.pendingToasts.length === 0) return;
    const timers = state.pendingToasts.map((toast) => {
      const elapsed = Date.now() - toast.createdAt;
      const remaining = Math.max(250, 4000 - elapsed);
      return window.setTimeout(() => {
        setState((prev) => dismissToast(prev, toast.id));
      }, remaining);
    });

    return () => {
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
    };
  }, [state.pendingToasts]);

  // Fixed-timestep requestAnimationFrame loop with delta clamping (max 0.25s)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;

    const frame = (now: number) => {
      const rawDtSec = Math.min(
        Math.max((now - lastTime) / 1000, 0),
        GAME_CONSTANTS.MAX_TICK_DELTA_SEC,
      );
      lastTime = now;

      const cur = stateRef.current;
      const loadedStory = storyRef.current;
      if (
        loadedStory &&
        cur.introSeen &&
        !cur.paused &&
        cur.activeFinaleEndingId === null &&
        cur.pendingRecap === null
      ) {
        accumulator += rawDtSec;
        if (accumulator >= GAME_CONSTANTS.FIXED_STEP_SEC) {
          const steps = Math.min(
            Math.floor(accumulator / GAME_CONSTANTS.FIXED_STEP_SEC),
            5,
          );
          const simDt = steps * GAME_CONSTANTS.FIXED_STEP_SEC;
          accumulator -= simDt;

          setState((prev) => {
            const next = stepSimulation(prev, simDt, loadedStory);
            if (
              next.life !== prev.life ||
              next.pendingRecap !== prev.pendingRecap ||
              next.unlockedFeatures.length !== prev.unlockedFeatures.length
            ) {
              saveGameState(next);
            }
            return next;
          });
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Auto-save every 5 seconds and on page hide / unload
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (stateRef.current.introSeen) {
        saveGameState(stateRef.current);
      }
    }, GAME_CONSTANTS.AUTOSAVE_INTERVAL_MS);

    const handleExitSave = () => {
      if (stateRef.current.introSeen) {
        saveGameState(stateRef.current);
      }
    };

    window.addEventListener('beforeunload', handleExitSave);
    window.addEventListener('pagehide', handleExitSave);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('beforeunload', handleExitSave);
      window.removeEventListener('pagehide', handleExitSave);
      if (stateRef.current.introSeen) {
        saveGameState(stateRef.current);
      }
    };
  }, []);

  // Spacebar pause toggle (works after intro when not in input/finale/recap)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const cur = stateRef.current;
      if (
        !storyRef.current ||
        !cur.introSeen ||
        cur.activeFinaleEndingId !== null ||
        cur.pendingRecap !== null
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      setState((prev) => ({ ...prev, paused: !prev.paused }));
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleWakeFromIntro = useCallback(() => {
    setState((prev) => {
      const next = completeIntro(prev);
      saveGameState(next);
      return next;
    });
  }, []);

  const handleTogglePause = useCallback(() => {
    setState((prev) => ({ ...prev, paused: !prev.paused }));
  }, []);

  const handleExitToLauncher = useCallback(() => {
    if (stateRef.current.introSeen) {
      saveGameState(stateRef.current);
    }
  }, []);

  const handleAdjustFocus = useCallback((id: ActionId, delta: number) => {
    setState((prev) => adjustActionFocus(prev, id, delta));
  }, []);

  const handleMaxFocus = useCallback((id: ActionId) => {
    setState((prev) => setMaxActionFocus(prev, id));
  }, []);

  const handleClearFocus = useCallback(() => {
    setState((prev) => clearAllFocus(prev));
  }, []);

  const handleChooseBeatOption = useCallback(
    (beatId: StoryBeatId, optionId: string) => {
      const loadedStory = storyRef.current;
      if (!loadedStory) return;
      setState((prev) => {
        const next = resolveStoryBeatOption(
          prev,
          beatId,
          optionId,
          loadedStory,
          false,
        );
        saveGameState(next);
        return next;
      });
    },
    [],
  );

  const handleToggleQoL = useCallback((key: keyof QoLSettings) => {
    setState((prev) => {
      const next = toggleQoLSetting(prev, key);
      saveGameState(next);
      return next;
    });
  }, []);

  const handleManualRewind = useCallback(() => {
    setState((prev) => {
      if (prev.age < GAME_CONSTANTS.REWIND_MIN_AGE) return prev;
      const next = performRewind(prev, 'manual');
      saveGameState(next);
      return next;
    });
    setWorkView('jobs');
  }, []);

  const handleWakeFromRecap = useCallback(() => {
    setState((prev) => {
      const next = performRewind(prev, 'wreck');
      saveGameState(next);
      return next;
    });
    setActiveTab('work');
    setWorkView('jobs');
  }, []);

  const handleBuyLocker = useCallback((id: LockerUpgradeId) => {
    setState((prev) => {
      const next = buyLockerUpgrade(prev, id);
      saveGameState(next);
      return next;
    });
  }, []);

  const handleBuyMaxLocker = useCallback((id: LockerUpgradeId) => {
    setState((prev) => {
      const next = buyMaxLockerUpgrade(prev, id);
      saveGameState(next);
      return next;
    });
  }, []);

  const handleBuyUpgrade = useCallback((id: RewindUpgradeId) => {
    setState((prev) => {
      const next = buyRewindUpgrade(prev, id);
      saveGameState(next);
      return next;
    });
  }, []);

  const handleImportState = useCallback((imported: GameState) => {
    const synced = storyRef.current
      ? syncTriggeredEncounters(imported, storyRef.current)
      : imported;
    saveGameState(synced);
    setState(synced);
    setActiveTab('work');
    setWorkView('jobs');
  }, []);

  const handleHardReset = useCallback(() => {
    const fresh = clearSavedGameAndReset();
    setSettingsOpen(false);
    setEndingsOpen(false);
    setState(fresh);
    setActiveTab('work');
    setWorkView('jobs');
  }, []);

  const handleTriggerEnding = useCallback((endingId: EndingId) => {
    const loadedStory = storyRef.current;
    if (!loadedStory) return;
    setSettingsOpen(false);
    setEndingsOpen(false);
    setState((prev) => {
      const next = triggerEndingFinale(prev, endingId, loadedStory);
      saveGameState(next);
      return next;
    });
  }, []);

  const handleSailOnEndless = useCallback(() => {
    setState((prev) => {
      const next = chooseSailOnEndless(prev);
      saveGameState(next);
      return next;
    });
  }, []);

  const handleNewVoyageFromFinale = useCallback(() => {
    setState((prev) => {
      const next = chooseNewVoyageFromFinale(prev);
      saveGameState(next);
      return next;
    });
    setActiveTab('work');
    setWorkView('jobs');
  }, []);

  const visibleWorkActions = useMemo(
    () => WORK_ACTIONS.filter((action) => isActionRevealed(state, action.id)),
    [state],
  );

  const visibleStudyActions = useMemo(
    () => STUDY_ACTIONS.filter((action) => isActionRevealed(state, action.id)),
    [state],
  );

  const workNextHint = useMemo(
    () => getNextUnlockHint(state, derived, 'work'),
    [state, derived],
  );
  const studyNextHint = useMemo(
    () => getNextUnlockHint(state, derived, 'study'),
    [state, derived],
  );

  const latestLog = state.log[0];
  const pendingEncounterCount = derived.activeBeatIds.length;

  const mobileTabGridCols =
    visibleTabs.length === 1
      ? 'grid-cols-1'
      : visibleTabs.length === 2
        ? 'grid-cols-2'
        : visibleTabs.length === 3
          ? 'grid-cols-3'
          : 'grid-cols-4';

  // Loading state while fetching live games/brineward_again/story/brineward-script.xml
  if (loadingStory) {
    return (
      <div className="abyss-canvas flex h-[100dvh] items-center justify-center p-6 text-cyan-50">
        <div className="sea-glass flex max-w-sm flex-col items-center gap-3 rounded-xl px-6 py-5 text-center">
          <Anchor className="h-7 w-7 animate-pulse text-[#22d3ee]" aria-hidden="true" />
          <div className="font-display text-base font-bold text-cyan-50">
            Brineward: Again
          </div>
          <p className="text-xs text-cyan-300/75">
            Loading story script from{' '}
            <span className="font-mono text-cyan-200">
              {STORY_SCRIPT_DISPLAY_PATH}
            </span>
            …
          </p>
        </div>
      </div>
    );
  }

  // Explicit error screen if games/brineward_again/story/brineward-script.xml fails to load or parse
  if (!story || storyError) {
    return (
      <div className="abyss-canvas flex h-[100dvh] items-center justify-center p-4 text-cyan-50">
        <div
          role="alert"
          className="sea-glass w-full max-w-lg space-y-4 rounded-xl border-rose-500/65 p-5 shadow-2xl sm:p-6"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-6 w-6 shrink-0 text-rose-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold text-rose-200">
                Story Script Load Error
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-cyan-100/85">
                Brineward: Again reads all story text live from{' '}
                <span className="font-mono font-semibold text-[#eab308]">
                  {STORY_SCRIPT_DISPLAY_PATH}
                </span>{' '}
                with no hardcoded fallback.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-rose-500/45 bg-rose-950/35 p-3 font-mono text-xs leading-relaxed text-rose-100 break-words">
            {storyError ??
              `Could not load or parse ${STORY_SCRIPT_DISPLAY_PATH}.`}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <a
              href="../index.html"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#164e63] bg-[#03131d]/85 px-4 text-xs font-semibold text-cyan-100 hover:border-[#22d3ee]"
            >
              <ArrowLeft className="h-4 w-4 text-[#22d3ee]" aria-hidden="true" />
              <span>Back to Kross Games</span>
            </a>

            <button
              type="button"
              onClick={() => void loadScript()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#eab308] px-4 text-xs font-bold text-[#03131d] hover:bg-amber-400"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry XML Load</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="abyss-canvas flex h-[100dvh] flex-col overflow-hidden text-cyan-50">
      {/* Full-Screen Opening Intro Overlay (live from XML) */}
      {!state.introSeen && (
        <IntroOverlay intro={story.intro} onWake={handleWakeFromIntro} />
      )}

      {/* End-of-Life Recap Modal (pauses and zeroes Focus on sinking) */}
      {state.pendingRecap && (
        <LifeRecapModal
          recap={state.pendingRecap}
          story={story}
          autoRestoreFocusActive={
            derived.chronicle.hasBrigLane && state.qol.autoRestoreFocus
          }
          onWakeNextLife={handleWakeFromRecap}
        />
      )}

      {/* Full-Screen Finale Overlay for any of the 10 Endings */}
      {state.activeFinaleEndingId && (
        <FinaleOverlay
          endingId={state.activeFinaleEndingId}
          state={state}
          derived={derived}
          story={story}
          onSailOn={handleSailOnEndless}
          onNewVoyage={handleNewVoyageFromFinale}
        />
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          state={state}
          onClose={() => setSettingsOpen(false)}
          onTogglePause={handleTogglePause}
          onOpenEndings={() => {
            setSettingsOpen(false);
            setEndingsOpen(true);
          }}
          onExitToLauncher={handleExitToLauncher}
          onHardReset={handleHardReset}
        />
      )}

      {/* Unlocked Endings (X / 10) Gallery Modal */}
      {endingsOpen && (
        <EndingsGalleryModal
          state={state}
          derived={derived}
          story={story}
          onClose={() => setEndingsOpen(false)}
          onReplayEnding={handleTriggerEnding}
        />
      )}

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <TopBar
          state={state}
          derived={derived}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {/* Main Content Area */}
        <div className="mx-auto flex min-h-0 w-full max-w-[1360px] flex-1 gap-6 px-3 py-2.5 lg:px-6 lg:py-4">
          {/* Left / Primary Column */}
          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-16 pr-0.5 lg:pb-4">
            {/* Desktop Tab Bar (only unlocked tabs appear) */}
            {visibleTabs.length > 1 && (
              <nav
                aria-label="Game sections"
                className="mb-3 hidden items-center justify-between gap-4 border-b border-[#164e63]/80 pb-2.5 lg:flex"
              >
                <div className="flex items-center gap-1 rounded-lg border border-[#164e63]/80 bg-[#03131d]/75 p-1">
                  {visibleTabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] ${
                          isActive
                            ? 'bg-[#072433] text-[#22d3ee]'
                            : 'text-cyan-200/75 hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span>{tab.label}</span>
                        {tab.id === 'chronicle' && pendingEncounterCount > 0 && (
                          <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#eab308] px-1.5 font-mono text-[11px] font-bold text-[#03131d]">
                            {pendingEncounterCount}
                          </span>
                        )}
                        {tab.id === 'rewind' && state.oathEchoes > 0 && (
                          <span className="font-mono text-xs tabular-nums text-[#eab308]">
                            · {state.oathEchoes}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {(activeTab === 'work' || activeTab === 'study') &&
                  derived.focusUsed > 0 && (
                    <button
                      type="button"
                      onClick={handleClearFocus}
                      className="min-h-[40px] rounded-md px-3 text-xs font-medium text-cyan-300/75 transition-colors hover:text-white whitespace-nowrap"
                    >
                      Clear Focus ({derived.focusUsed}/{derived.focusCap})
                    </button>
                  )}
              </nav>
            )}

            {/* Mobile Compact 2-Line Ship's Log Strip (revealed at Bilge Hand Lv 1) */}
            {showLogPanel && latestLog && (
              <div className="sea-glass-dim mb-2.5 rounded-lg px-3 py-2 lg:hidden">
                <div className="flex items-baseline justify-between gap-2 text-[11px]">
                  <span className="truncate font-semibold text-cyan-100">
                    {latestLog.title}
                  </span>
                  <span className="shrink-0 font-mono tabular-nums text-cyan-400/60">
                    Age {latestLog.age.toFixed(1)}y
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-cyan-200/70">
                  {latestLog.detail}
                </p>
              </div>
            )}

            {/* WORK TAB */}
            {activeTab === 'work' && (
              <section aria-label="Work actions" className="space-y-2.5">
                {/* Work Header + Compact Jobs | Locker Switcher pinned at top */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h2 className="font-display text-base font-bold text-cyan-50">
                      Deck Work
                    </h2>
                    <span className="font-mono text-xs tabular-nums text-cyan-300/70">
                      Life {state.life}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {lockerUnlocked && (
                      <div
                        role="tablist"
                        aria-label="Work view switcher"
                        className="inline-flex items-center rounded-lg border border-[#164e63] bg-[#03131d]/85 p-0.5"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={workView === 'jobs'}
                          onClick={() => setWorkView('jobs')}
                          className={`inline-flex min-h-[38px] items-center rounded-md px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] ${
                            workView === 'jobs'
                              ? 'bg-[#072433] text-[#22d3ee]'
                              : 'text-cyan-300/70 hover:text-white'
                          }`}
                        >
                          Jobs
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={workView === 'locker'}
                          onClick={() => setWorkView('locker')}
                          className={`relative inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] ${
                            workView === 'locker'
                              ? 'bg-[#072433] text-[#eab308]'
                              : 'text-cyan-300/70 hover:text-white'
                          }`}
                        >
                          <span>Locker</span>
                          {derived.canAffordLocker && (
                            <span
                              aria-label="Upgrade affordable"
                              className="h-2 w-2 rounded-full bg-[#eab308]"
                            />
                          )}
                        </button>
                      </div>
                    )}

                    {workView === 'jobs' && derived.focusUsed > 0 && (
                      <button
                        type="button"
                        onClick={handleClearFocus}
                        className="min-h-[36px] rounded px-2 text-xs text-cyan-300/75 hover:text-white lg:hidden whitespace-nowrap"
                      >
                        Clear Focus
                      </button>
                    )}
                  </div>
                </div>

                {/* Brass Ending Trigger Buttons whenever any Ending's requirements are met */}
                {derived.readyEndingIds.length > 0 && (
                  <div className="sea-glass space-y-2.5 rounded-lg border-[#eab308]/75 px-4 py-3">
                    <div>
                      <div className="text-xs font-semibold text-[#eab308]">
                        Ending Ready
                      </div>
                      <p className="mt-0.5 text-xs text-cyan-100/85">
                        Your actions on this voyage have opened a path out of the curse.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {derived.readyEndingIds.map((endingId) => {
                        const def = story.endings[endingId];
                        return (
                          <button
                            key={endingId}
                            type="button"
                            onClick={() => handleTriggerEnding(endingId)}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#eab308] px-4 text-xs font-bold text-[#03131d] transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] sm:text-sm"
                          >
                            <Flame className="h-4 w-4" aria-hidden="true" />
                            <span>{def.buttonLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {workView === 'locker' && lockerUnlocked ? (
                  <ShipsLockerPanel
                    state={state}
                    onBuyLocker={handleBuyLocker}
                    onBuyMaxLocker={handleBuyMaxLocker}
                  />
                ) : (
                  <>
                    {visibleWorkActions.map((action) => {
                      const stats = derived.actionStats[action.id];
                      const flavor = getFlavorForLevelFromScript(
                        story,
                        action.id,
                        stats.level,
                      );
                      return (
                        <ActionRow
                          key={action.id}
                          action={action}
                          stats={stats}
                          flavorText={flavor.text}
                          focusFree={derived.focusFree}
                          focusCap={derived.focusCap}
                          highlightFirstFocus={
                            derived.waitingForFirstFocus &&
                            action.id === 'bilge_hand'
                          }
                          onAdjustFocus={handleAdjustFocus}
                          onMaxFocus={handleMaxFocus}
                        />
                      );
                    })}

                    {workNextHint && (
                      <p className="pt-1 font-mono text-xs tabular-nums text-cyan-300/70">
                        {workNextHint}
                      </p>
                    )}
                  </>
                )}
              </section>
            )}

            {/* STUDY TAB */}
            {activeTab === 'study' && (
              <section aria-label="Study skills" className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-cyan-50">
                    Shipboard Study
                  </h2>
                  {derived.focusUsed > 0 && (
                    <button
                      type="button"
                      onClick={handleClearFocus}
                      className="min-h-[36px] rounded px-2 text-xs text-cyan-300/75 hover:text-white lg:hidden whitespace-nowrap"
                    >
                      Clear Focus
                    </button>
                  )}
                </div>

                {visibleStudyActions.map((action) => {
                  const stats = derived.actionStats[action.id];
                  const flavor = getFlavorForLevelFromScript(
                    story,
                    action.id,
                    stats.level,
                  );
                  return (
                    <ActionRow
                      key={action.id}
                      action={action}
                      stats={stats}
                      flavorText={flavor.text}
                      focusFree={derived.focusFree}
                      focusCap={derived.focusCap}
                      onAdjustFocus={handleAdjustFocus}
                      onMaxFocus={handleMaxFocus}
                    />
                  );
                })}

                {studyNextHint && (
                  <p className="pt-1 font-mono text-xs tabular-nums text-cyan-300/70">
                    {studyNextHint}
                  </p>
                )}
              </section>
            )}

            {/* CHRONICLE TAB */}
            {activeTab === 'chronicle' && (
              <ChroniclePanel
                state={state}
                derived={derived}
                story={story}
                onChooseBeatOption={handleChooseBeatOption}
                onToggleQoL={handleToggleQoL}
                onTriggerEnding={handleTriggerEnding}
              />
            )}

            {/* REWIND TAB */}
            {activeTab === 'rewind' && (
              <RewindPanel
                state={state}
                derived={derived}
                onManualRewind={handleManualRewind}
                onBuyUpgrade={handleBuyUpgrade}
                onImportState={handleImportState}
              />
            )}
          </main>

          {/* Desktop Pinned Right Column: Ship's Log (revealed at Bilge Hand Lv 1) */}
          {showLogPanel && (
            <div className="hidden w-[350px] shrink-0 lg:block xl:w-[385px]">
              <ShipsLogPanel state={state} derived={derived} />
            </div>
          )}
        </div>

        {/* Non-blocking 4-Second Unlock Toasts near bottom navigation */}
        {state.pendingToasts.length > 0 && (
          <div
            aria-live="polite"
            className="pointer-events-none fixed inset-x-3 bottom-16 z-40 flex flex-col items-center gap-1.5 lg:bottom-5"
          >
            {state.pendingToasts.map((toast) => (
              <div
                key={toast.id}
                className={`pointer-events-auto max-w-md rounded-full border px-4 py-2 text-center text-xs font-semibold shadow-lg backdrop-blur-md ${
                  toast.tone === 'brass'
                    ? 'border-[#eab308]/80 bg-[#072433]/95 text-[#eab308]'
                    : 'border-[#22d3ee]/80 bg-[#072433]/95 text-[#22d3ee]'
                }`}
              >
                {toast.message}
              </div>
            ))}
          </div>
        )}

        {/* Mobile Sticky Bottom Tab Bar (only shown once at least 2 tabs are revealed) */}
        {visibleTabs.length > 1 && (
          <nav
            aria-label="Mobile game navigation"
            className="sticky bottom-0 z-30 border-t border-[#164e63] bg-[#03131d]/94 backdrop-blur-md pb-safe lg:hidden"
          >
            <div className={`grid ${mobileTabGridCols}`}>
              {visibleTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 pt-1 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#22d3ee] ${
                      isActive
                        ? 'text-[#22d3ee]'
                        : 'text-cyan-300/65 hover:text-cyan-100'
                    }`}
                  >
                    <span className="relative inline-flex items-center justify-center">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {tab.id === 'chronicle' && pendingEncounterCount > 0 && (
                        <span className="absolute -top-1.5 -right-3 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#eab308] px-1 font-mono text-[10px] font-bold text-[#03131d]">
                          {pendingEncounterCount}
                        </span>
                      )}
                    </span>
                    <span className="whitespace-nowrap">
                      {tab.label}
                      {tab.id === 'rewind' && state.oathEchoes > 0
                        ? ` (${state.oathEchoes})`
                        : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};
