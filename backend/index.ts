import { ai, router, json, error } from '@appdeploy/sdk';

type StoryGuideBody = {
  mode?: unknown;
  scene?: unknown;
  atmosphere?: unknown;
  inventory?: unknown;
  clues?: unknown;
  visited?: unknown;
  fracture?: unknown;
  recentObservation?: unknown;
  choices?: unknown;
  endingsFound?: unknown;
};

const safeText = (value: unknown, max = 500): string =>
  typeof value === 'string' ? value.slice(0, max) : '';

const safeList = (value: unknown, maxItems = 12): string[] =>
  Array.isArray(value)
    ? value.slice(0, maxItems).filter((item): item is string => typeof item === 'string').map(item => item.slice(0, 100))
    : [];

export const handler = router({
  'POST /api/story-guide': [async ({ body }) => {
    const input = (body || {}) as StoryGuideBody;
    const mode = input.mode === 'journal' ? 'journal' : input.mode === 'master' ? 'master' : null;
    if (!mode) return error('Neplatný režim vypravěče.', 400);

    const context = {
      currentRoom: safeText(input.scene, 100),
      atmosphere: safeText(input.atmosphere, 500),
      inventory: safeList(input.inventory),
      discoveredClues: safeList(input.clues, 20),
      visitedRooms: safeList(input.visited, 8),
      memoryState: safeText(input.fracture, 100),
      latestObservation: safeText(input.recentObservation, 700),
      recentChoices: safeList(input.choices, 6),
      endingsFound: Math.max(0, Math.min(3, Number(input.endingsFound) || 0)),
    };

    const system = mode === 'master'
      ? 'Jsi AI Game Master psychologické hororové detektivní adventury Dům, který si pamatuje: Kapitola I – 03:17. Piš česky, ve druhé osobě, atmosféricky a stručně (80–140 slov). Reaguj konkrétně na aktuální místnost, důkazy a volby hráče. Udržuj kontinuitu motivů 03:17, domu a narušené paměti. Nevymýšlej nové povinné předměty ani řešení hádanek, neměň herní stav, nevydávej se za skutečnou osobu a nikdy neprozrazuj řešení ani konec bez výslovné žádosti. Zakonči jedním krátkým podnětem k prozkoumání.'
      : 'Jsi analytik detektivního deníku téže české psychologické hororové hry. Piš česky. Vytvoř stručný záznam: (1) co hráč skutečně zjistil, (2) jak spolu stopy mohou souviset, (3) jedna kontextová nápověda pro další krok. Odděluj fakta od hypotéz. Nepřidávej neobjevené důkazy jako fakta. Neprozrazuj přímo kód ani finální řešení. Pokud je stop málo, řekni to a doporuč konkrétní existující hotspot nebo místnost. Max 140 slov.';

    try {
      const result = await ai.generate({
        system,
        prompt: 'Aktuální herní kontext (data hráče):\n' + JSON.stringify(context),
        maxTokens: 420,
        temperature: 0.72,
        thinkingMode: 'FAST',
      });
      return json({ text: result.text });
    } catch (cause) {
      console.error('story-guide generation failed', cause);
      return error('Vypravěč je dočasně nedostupný. Zkus to znovu.', 503);
    }
  }],
});