import {
  ALL_ACTIONS,
  ActionId,
  ENDING_IDS,
  EndingId,
  STORY_BEATS,
  STORY_SCRIPT_DISPLAY_PATH,
  STORY_SCRIPT_FETCH_PATH,
  StoryBeatId,
} from './gameData';

export interface LoadedIntroCopy {
  title: string;
  kicker: string;
  imagePath: string;
  imageAlt: string;
  paragraphs: readonly string[];
  dismissLabel: string;
}

export interface LoadedChoiceCopy {
  id: string;
  order: number;
  branch: string;
  requires: string;
  reward: string;
  perkName: string;
  label: string;
  outcome: string;
}

export interface LoadedEncounterCopy {
  id: StoryBeatId;
  order: number;
  tier: 1 | 2 | 3;
  trigger: string;
  title: string;
  prompt: string;
  choices: readonly LoadedChoiceCopy[];
  choiceMap: Record<string, LoadedChoiceCopy>;
}

export interface LoadedEndingCopy {
  id: EndingId;
  order: number;
  route: string;
  kicker: string;
  buttonLabel: string;
  imagePath: string;
  imageAlt: string;
  requirementsSummary: string;
  title: string;
  epilogue: readonly string[];
}

export interface LoadedStoryScript {
  intro: LoadedIntroCopy;
  actionFlavors: Record<ActionId, readonly [string, string, string]>;
  encounters: Record<StoryBeatId, LoadedEncounterCopy>;
  encounterOrder: readonly StoryBeatId[];
  endings: Record<EndingId, LoadedEndingCopy>;
  endingOrder: readonly EndingId[];
}

function requireAttr(el: Element, attr: string, context: string): string {
  const val = el.getAttribute(attr)?.trim();
  if (!val) {
    throw new Error(
      `Missing required attribute "${attr}" on ${context} in ${STORY_SCRIPT_DISPLAY_PATH}.`,
    );
  }
  return val;
}

function requireChildText(
  parent: Element,
  tagName: string,
  context: string,
): string {
  const child = parent.querySelector(`:scope > ${tagName}`);
  const text = child?.textContent?.trim();
  if (!text) {
    throw new Error(
      `Missing required <${tagName}> text inside ${context} in ${STORY_SCRIPT_DISPLAY_PATH}.`,
    );
  }
  return text;
}

function parseOrderAttr(el: Element, fallback: number): number {
  const raw = el.getAttribute('order');
  const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function parseStoryScriptXml(xmlText: string): LoadedStoryScript {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');

  const parseError = doc.querySelector('parsererror');
  if (parseError) {
    const detail = parseError.textContent?.trim() ?? 'Invalid XML syntax';
    throw new Error(
      `Failed to parse ${STORY_SCRIPT_DISPLAY_PATH}: ${detail}`,
    );
  }

  const root = doc.documentElement;
  if (!root || root.tagName !== 'brinewardScript') {
    throw new Error(
      `Expected <brinewardScript> root element in ${STORY_SCRIPT_DISPLAY_PATH}.`,
    );
  }

  // 1. Parse <intro>
  const introEl = root.querySelector(':scope > intro');
  if (!introEl) {
    throw new Error(`Missing <intro> block in ${STORY_SCRIPT_DISPLAY_PATH}.`);
  }

  const introTitle = requireChildText(introEl, 'title', '<intro>');
  const introBodies = Array.from(introEl.querySelectorAll(':scope > body'))
    .sort((a, b) => parseOrderAttr(a, 0) - parseOrderAttr(b, 0))
    .map((el) => el.textContent?.trim() ?? '')
    .filter((t) => t.length > 0);
  if (introBodies.length === 0) {
    throw new Error(
      `Missing <body> paragraphs inside <intro> in ${STORY_SCRIPT_DISPLAY_PATH}.`,
    );
  }

  const intro: LoadedIntroCopy = {
    title: introTitle,
    kicker: requireAttr(introEl, 'kicker', '<intro>'),
    dismissLabel: requireAttr(introEl, 'button', '<intro>'),
    imagePath: requireAttr(introEl, 'image', '<intro>'),
    imageAlt: requireAttr(introEl, 'imageAlt', '<intro>'),
    paragraphs: introBodies,
  };

  // 2. Parse <actions>
  const actionsEl = root.querySelector(':scope > actions');
  if (!actionsEl) {
    throw new Error(`Missing <actions> block in ${STORY_SCRIPT_DISPLAY_PATH}.`);
  }

  const actionFlavorMap = {} as Record<
    ActionId,
    readonly [string, string, string]
  >;
  const actionEls = Array.from(actionsEl.querySelectorAll(':scope > action'));
  const actionById = new Map<string, Element>();
  for (const el of actionEls) {
    const id = el.getAttribute('id')?.trim();
    if (id) actionById.set(id, el);
  }

  for (const actionDef of ALL_ACTIONS) {
    const el = actionById.get(actionDef.id);
    if (!el) {
      throw new Error(
        `Missing <action id="${actionDef.id}"> in ${STORY_SCRIPT_DISPLAY_PATH}.`,
      );
    }
    const tierTexts: [string, string, string] = ['', '', ''];
    const flavors = Array.from(el.querySelectorAll(':scope > flavor'));
    for (const f of flavors) {
      const tierNum = Number.parseInt(f.getAttribute('tier') ?? '', 10);
      const txt = f.textContent?.trim() ?? '';
      if (tierNum >= 1 && tierNum <= 3 && txt) {
        tierTexts[tierNum - 1] = txt;
      }
    }
    if (!tierTexts[0] || !tierTexts[1] || !tierTexts[2]) {
      throw new Error(
        `Action "${actionDef.id}" must provide tier="1", tier="2", and tier="3" <flavor> lines in ${STORY_SCRIPT_DISPLAY_PATH}.`,
      );
    }
    actionFlavorMap[actionDef.id] = tierTexts;
  }

  // 3. Parse <encounters>
  const encountersEl = root.querySelector(':scope > encounters');
  if (!encountersEl) {
    throw new Error(
      `Missing <encounters> block in ${STORY_SCRIPT_DISPLAY_PATH}.`,
    );
  }

  const encounterEls = Array.from(
    encountersEl.querySelectorAll(':scope > encounter'),
  );
  const encounterById = new Map<string, Element>();
  for (const el of encounterEls) {
    const id = el.getAttribute('id')?.trim();
    if (id) encounterById.set(id, el);
  }

  const encounters = {} as Record<StoryBeatId, LoadedEncounterCopy>;
  const encounterEntries: LoadedEncounterCopy[] = [];

  for (const beatSpec of STORY_BEATS) {
    const el = encounterById.get(beatSpec.id);
    if (!el) {
      throw new Error(
        `Missing <encounter id="${beatSpec.id}"> in ${STORY_SCRIPT_DISPLAY_PATH}.`,
      );
    }

    const order = parseOrderAttr(el, encounterEntries.length + 1);
    const trigger = requireAttr(el, 'trigger', `<encounter id="${beatSpec.id}">`);
    const title = requireChildText(el, 'title', `<encounter id="${beatSpec.id}">`);
    const prompt = requireChildText(
      el,
      'prompt',
      `<encounter id="${beatSpec.id}">`,
    );

    const choiceEls = Array.from(el.querySelectorAll(':scope > choice'));
    const choiceById = new Map<string, Element>();
    for (const c of choiceEls) {
      const cid = c.getAttribute('id')?.trim();
      if (cid) choiceById.set(cid, c);
    }

    const choices: LoadedChoiceCopy[] = [];
    const choiceMap: Record<string, LoadedChoiceCopy> = {};

    for (const optSpec of beatSpec.options) {
      const cEl = choiceById.get(optSpec.id);
      if (!cEl) {
        throw new Error(
          `Missing <choice id="${optSpec.id}"> inside <encounter id="${beatSpec.id}"> in ${STORY_SCRIPT_DISPLAY_PATH}.`,
        );
      }

      const choiceCopy: LoadedChoiceCopy = {
        id: optSpec.id,
        order: parseOrderAttr(cEl, choices.length + 1),
        branch: requireAttr(cEl, 'branch', `<choice id="${optSpec.id}">`),
        requires: requireAttr(cEl, 'requires', `<choice id="${optSpec.id}">`),
        reward: requireAttr(cEl, 'reward', `<choice id="${optSpec.id}">`),
        perkName: requireAttr(cEl, 'perkName', `<choice id="${optSpec.id}">`),
        label: requireChildText(cEl, 'label', `<choice id="${optSpec.id}">`),
        outcome: requireChildText(cEl, 'outcome', `<choice id="${optSpec.id}">`),
      };
      choices.push(choiceCopy);
      choiceMap[choiceCopy.id] = choiceCopy;
    }

    choices.sort((a, b) => a.order - b.order);

    const parsedEncounter: LoadedEncounterCopy = {
      id: beatSpec.id,
      order,
      tier: beatSpec.tier,
      trigger,
      title,
      prompt,
      choices,
      choiceMap,
    };

    encounters[beatSpec.id] = parsedEncounter;
    encounterEntries.push(parsedEncounter);
  }

  encounterEntries.sort((a, b) => a.order - b.order);
  const encounterOrder = encounterEntries.map((e) => e.id);

  // 4. Parse <endings>
  const endingsEl = root.querySelector(':scope > endings');
  if (!endingsEl) {
    throw new Error(`Missing <endings> block in ${STORY_SCRIPT_DISPLAY_PATH}.`);
  }

  const endingEls = Array.from(endingsEl.querySelectorAll(':scope > ending'));
  const endingById = new Map<string, Element>();
  for (const el of endingEls) {
    const id = el.getAttribute('id')?.trim();
    if (id) endingById.set(id, el);
  }

  const endings = {} as Record<EndingId, LoadedEndingCopy>;
  const endingEntries: LoadedEndingCopy[] = [];

  for (const endingId of ENDING_IDS) {
    const el = endingById.get(endingId);
    if (!el) {
      throw new Error(
        `Missing <ending id="${endingId}"> in ${STORY_SCRIPT_DISPLAY_PATH}.`,
      );
    }

    const epilogues = Array.from(el.querySelectorAll(':scope > epilogue'))
      .sort((a, b) => parseOrderAttr(a, 0) - parseOrderAttr(b, 0))
      .map((p) => p.textContent?.trim() ?? '')
      .filter((t) => t.length > 0);
    if (epilogues.length === 0) {
      throw new Error(
        `Missing <epilogue> text inside <ending id="${endingId}"> in ${STORY_SCRIPT_DISPLAY_PATH}.`,
      );
    }

    const endingCopy: LoadedEndingCopy = {
      id: endingId,
      order: parseOrderAttr(el, endingEntries.length + 1),
      route: requireAttr(el, 'route', `<ending id="${endingId}">`),
      kicker: requireAttr(el, 'kicker', `<ending id="${endingId}">`),
      buttonLabel: requireAttr(el, 'button', `<ending id="${endingId}">`),
      imagePath: requireAttr(el, 'image', `<ending id="${endingId}">`),
      imageAlt: requireAttr(el, 'imageAlt', `<ending id="${endingId}">`),
      requirementsSummary: requireAttr(
        el,
        'requirements',
        `<ending id="${endingId}">`,
      ),
      title: requireChildText(el, 'title', `<ending id="${endingId}">`),
      epilogue: epilogues,
    };

    endings[endingId] = endingCopy;
    endingEntries.push(endingCopy);
  }

  endingEntries.sort((a, b) => a.order - b.order);
  const endingOrder = endingEntries.map((e) => e.id);

  return {
    intro,
    actionFlavors: actionFlavorMap,
    encounters,
    encounterOrder,
    endings,
    endingOrder,
  };
}

export async function fetchAndParseStoryScript(): Promise<LoadedStoryScript> {
  let response: Response;
  try {
    response = await fetch(STORY_SCRIPT_FETCH_PATH, { cache: 'no-store' });
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Network error';
    throw new Error(
      `Could not load ${STORY_SCRIPT_DISPLAY_PATH} (${STORY_SCRIPT_FETCH_PATH}): ${reason}`,
    );
  }

  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${STORY_SCRIPT_DISPLAY_PATH} (${STORY_SCRIPT_FETCH_PATH}): HTTP ${response.status} ${response.statusText}`,
    );
  }

  const xmlText = await response.text();
  return parseStoryScriptXml(xmlText);
}

export function getFlavorForLevelFromScript(
  story: LoadedStoryScript,
  actionId: ActionId,
  level: number,
): { tier: 1 | 2 | 3; text: string } {
  const tiers = story.actionFlavors[actionId];
  if (level >= 6) return { tier: 3, text: tiers[2] };
  if (level >= 3) return { tier: 2, text: tiers[1] };
  return { tier: 1, text: tiers[0] };
}
