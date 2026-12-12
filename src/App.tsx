import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  Volume2,
  VolumeX,
  BookOpen,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Lock,
  Moon,
  Footprints,
  Search,
  X,
  Save,
  KeyRound,
  Image,
  Zap,
  CassetteTape,
  DoorOpen,
  Sparkles,
} from 'lucide-react';
import { api } from '@appdeploy/client';

type Item = { id: string; name: string; icon: string; desc: string };
type Hotspot = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  item?: Item;
  once?: boolean;
  scare?: boolean;
};
type Scene = {
  id: string;
  title: string;
  subtitle: string;
  atmosphere: string;
  hotspots: Hotspot[];
};

const items: Record<string, Item> = {
  pendant: {
    id: 'pendant',
    name: 'Stříbrný přívěsek',
    icon: '◉',
    desc: 'Kruh s drobným klíčovým otvorem. Je teplý, přestože ležel ve studené místnosti.',
  },
  key: {
    id: 'key',
    name: 'Rezavý klíč',
    icon: '⚿',
    desc: 'Klíč od dveří s číslem 13. Na zubech je zaschlá tmavá hmota.',
  },
  photo: {
    id: 'photo',
    name: 'Fotografická deska',
    icon: '▧',
    desc: 'Na skle je zachycená chodba. V odrazu stojí někdo, kdo na původní fotografii nebyl.',
  },
  fuse: {
    id: 'fuse',
    name: 'Pojistka',
    icon: 'ϟ',
    desc: 'Keramická pojistka. Uvnitř se cosi nepatrně pohybuje.',
  },
  tape: {
    id: 'tape',
    name: 'Kazeta 03:17',
    icon: '▣',
    desc: 'Na pásce je napsáno: NEPOUŠTĚJ TO CELÉ.',
  },
};

const scenes: Scene[] = [
  {
    id: 'hall',
    title: 'Vstupní hala',
    subtitle: 'Dům, který měl být zbourán před 27 lety',
    atmosphere:
      'Vlhkost ve zdech má nasládlý pach. Někde nad tebou pomalu vržou kroky.',
    hotspots: [
      {
        id: 'clock',
        label: 'Zastavené hodiny',
        x: 43,
        y: 12,
        w: 17,
        h: 26,
        text: 'Ručičky stojí na 03:17. Vteřinová ručička se ale stále chvěje. Zevnitř ciferníku někdo třikrát zaškrábe.',
      },
      {
        id: 'coat',
        label: 'Starý kabát',
        x: 7,
        y: 34,
        w: 22,
        h: 48,
        text: 'V kapse kabátu nahmatáš něco ostrého. Když vytáhneš ruku, látka je zevnitř mokrá.',
        item: items.key,
        once: true,
      },
      {
        id: 'mirror',
        label: 'Zrcadlo',
        x: 72,
        y: 23,
        w: 19,
        h: 52,
        text: 'Tvůj odraz se usmívá o zlomek vteřiny později. Pak zvedne prst ke rtům. Ty ses nepohnul.',
        scare: true,
      },
      {
        id: 'door',
        label: 'Dveře do chodby',
        x: 42,
        y: 58,
        w: 20,
        h: 39,
        text: 'Dveře vedou dál. Z druhé strany někdo tiše šeptá tvoje jméno.',
      },
    ],
  },
  {
    id: 'corridor',
    title: 'Chodba',
    subtitle: 'Rodinné portréty sledují každý pohyb',
    atmosphere:
      'Tapety jsou nafouklé, jako by za nimi někdo dýchal. Na konci chodby se cosi stáhne ze světla.',
    hotspots: [
      {
        id: 'portraits',
        label: 'Rodinné portréty',
        x: 12,
        y: 16,
        w: 24,
        h: 38,
        text: 'Na všech portrétech má rodina zavřené oči. Na posledním je tvoje tvář. Fotografie vypadá čerstvě.',
        item: items.photo,
        once: true,
      },
      {
        id: 'door13',
        label: 'Dveře 13',
        x: 66,
        y: 19,
        w: 22,
        h: 67,
        text: 'Dveře jsou zamčené. Na mosazné destičce je vyryto: NEOTEVÍREJ, KDYŽ TĚ ZAVOLÁ.',
      },
      {
        id: 'dark',
        label: 'Temný konec chodby',
        x: 39,
        y: 28,
        w: 22,
        h: 55,
        text: 'Ve tmě stojí vysoká postava. Nemá obličej. Když mrkneš, je o několik kroků blíž.',
        scare: true,
      },
      {
        id: 'back',
        label: 'Zpět do haly',
        x: 0,
        y: 65,
        w: 15,
        h: 32,
        text: 'Vracíš se do vstupní haly.',
      },
    ],
  },
  {
    id: 'room13',
    title: 'Pokoj 13',
    subtitle: 'Dětský pokoj, ve kterém nikdo nestárne',
    atmosphere:
      'Papírové hvězdy visí ze stropu. Kolébka se pohupuje, ačkoli tu není průvan.',
    hotspots: [
      {
        id: 'drawer',
        label: 'Zamčená zásuvka',
        x: 10,
        y: 60,
        w: 25,
        h: 26,
        text: 'Na zásuvce je číselný zámek. Čtyři číslice. Na dřevě jsou vryté: DEN / MĚSÍC / ROK.',
      },
      {
        id: 'crib',
        label: 'Kolébka',
        x: 55,
        y: 53,
        w: 25,
        h: 30,
        text: 'Uvnitř leží panenka s tvým obličejem. Její ústa se pohybují: „Už jsi tu byl. Jen sis to nechal vzít.“',
        scare: true,
      },
      {
        id: 'wall',
        label: 'Dětská kresba',
        x: 39,
        y: 13,
        w: 22,
        h: 28,
        text: 'Kresba domu. V okně stojí pět postav. Jedna je přeškrtnutá. Pod ní je datum 27. 10.',
      },
      {
        id: 'door',
        label: 'Dveře do chodby',
        x: 0,
        y: 58,
        w: 14,
        h: 38,
        text: 'Z chodby se ozve dětské: „Mami?“',
      },
    ],
  },
  {
    id: 'basement',
    title: 'Sklep',
    subtitle: 'Pod domem je ještě jedno patro',
    atmosphere:
      'Voda sahá po kotníky. Ze stropu visí kabely. Ve tmě cvaká vypínač, který nikdo nedrží.',
    hotspots: [
      {
        id: 'panel',
        label: 'Elektrický rozvaděč',
        x: 65,
        y: 19,
        w: 23,
        h: 42,
        text: 'Rozvaděč je otevřený. Chybí pojistka. Tři páčky jsou označené: PAMĚŤ / HLAS / TĚLO.',
      },
      {
        id: 'shelf',
        label: 'Police',
        x: 11,
        y: 39,
        w: 23,
        h: 32,
        text: 'Na polici leží keramická pojistka. Je teplá jako lidská kůže.',
        item: items.fuse,
        once: true,
      },
      {
        id: 'recorder',
        label: 'Magnetofon',
        x: 40,
        y: 60,
        w: 24,
        h: 25,
        text: 'Uvnitř je kazeta. Na štítku stojí 03:17. Přehraješ ji až tehdy, když budeš připravený slyšet pravdu.',
        item: items.tape,
        once: true,
      },
      {
        id: 'stairs',
        label: 'Schody nahoru',
        x: 0,
        y: 70,
        w: 18,
        h: 28,
        text: 'Schody vedou zpět. Zespodu někdo drží zábradlí.',
      },
    ],
  },
  {
    id: 'mirror',
    title: 'Zrcadlový pokoj',
    subtitle: 'Některé vzpomínky nejsou tvoje',
    atmosphere:
      'Stěny tvoří zrcadla. Každé ukazuje jinou verzi místnosti. V jednom odrazu stojíš zády.',
    hotspots: [
      {
        id: 'center',
        label: 'Přívěsek ve středu místnosti',
        x: 40,
        y: 36,
        w: 20,
        h: 32,
        text: 'Přívěsek zapadne do otvoru v podlaze. Zrcadla se rozechvějí. Za sklem se objeví tvář, kterou znáš.',
      },
      {
        id: 'left',
        label: 'Levý odraz',
        x: 5,
        y: 20,
        w: 22,
        h: 62,
        text: 'Odraz ukazuje pokoj 13. Dítě za sklem ti ukazuje tři prsty. Pak jeden po druhém zmizí.',
        scare: true,
      },
      {
        id: 'right',
        label: 'Pravý odraz',
        x: 73,
        y: 20,
        w: 22,
        h: 62,
        text: 'V odrazu stojí někdo přímo za tebou. Na skutečné podlaze ale nejsou žádné další stopy.',
      },
      {
        id: 'end',
        label: 'Černé dveře',
        x: 42,
        y: 72,
        w: 18,
        h: 26,
        text: 'Dveře nemají kliku. Jen otvor ve tvaru přívěsku.',
      },
    ],
  },
];

const lines = [
  'NIKDY NEODPOVÍDEJ, KDYŽ TĚ DŮM OSLOVÍ.',
  'ZRCADLO SI PAMATUJE I TO, CO JSI ZAPOMNĚL.',
  'NEJSI PRVNÍ, KDO SE VRÁTIL.',
  '03:17 — ČAS, KDY SE DVEŘE OTEVŘELY ZE ŠPATNÉ STRANY.',
];

function App() {
  const [started, setStarted] = useState(false);
  const [sceneId, setSceneId] = useState('hall');
  const [inventory, setInventory] = useState<Item[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const [message, setMessage] = useState('Dům je tichý. Až příliš tichý.');
  const [dialogTitle, setDialogTitle] = useState('');
  const [dialog, setDialog] = useState('');
  const [dialogItem, setDialogItem] = useState<Item | null>(null);
  const [drawerSolved, setDrawerSolved] = useState(false);
  const [panelSolved, setPanelSolved] = useState(false);
  const [mirrorSolved, setMirrorSolved] = useState(false);
  const [code, setCode] = useState('');
  const [switches, setSwitches] = useState([false, false, false]);
  const [switchStep, setSwitchStep] = useState(0);
  const [showJournal, setShowJournal] = useState(false);
  const [aiMode, setAiMode] = useState<'master' | 'journal' | null>(null);
  const [aiReply, setAiReply] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [muted, setMuted] = useState(true);
  const [scare, setScare] = useState(false);
  const [ending, setEnding] = useState(false);
  const [endingId, setEndingId] = useState<string | null>(null);
  const [discoveredEndings, setDiscoveredEndings] = useState<string[]>([]);
  const [choices, setChoices] = useState<string[]>([]);
  const [randomEvents, setRandomEvents] = useState(0);
  const [visited, setVisited] = useState<string[]>(['hall']);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const current = scenes.find(s => s.id === sceneId)!;
  // The house gradually rewrites the protagonist's sense of self as evidence accumulates.
  const fracture = Math.min(4, Math.floor((seen.length + Math.max(0, visited.length - 1)) / 3));
  const fractureLabels = ['JASNÁ PAMĚŤ', 'PRVNÍ TRHLINA', 'CIZÍ VZPOMÍNKY', 'ROZPAD IDENTITY', 'DŮM PŘEVZAL HLAS'];
  const fractureWhispers = [
    'Zatím si pamatuješ, proč jsi přišel.',
    'Tenhle detail sis určitě pamatoval jinak.',
    'V deníku přibývá věta, kterou sis nenapsal.',
    'Některé vzpomínky už nemají tvoji tvář.',
    'Už nevíš, jestli dům opouštíš, nebo se do něj vracíš.'
  ];
  const journalTruths = [
    'Přišel jsem hledat odesílatele zprávy.',
    'Na fotografii je postava, kterou si nepamatuji.',
    'Moje poznámky používají jiné zájmeno. Písmo je ale moje.',
    'Vím, že jsem tu byl. Nevím, jestli jsem byl tím, kdo se vrátil.',
    'Jméno vyšetřovatele je přeškrtnuté. Pod ním je moje.'
  ];

  useEffect(() => {
    try {
      const raw = localStorage.getItem('dum-save-v1');
      if (raw) {
        const d = JSON.parse(raw);
        setStarted(d.started === true || (d.started === undefined && ((d.inventory || []).length > 0 || (d.seen || []).length > 0 || (d.visited || []).length > 1 || d.drawerSolved || d.panelSolved)));
        setSceneId(d.sceneId || 'hall');
        setInventory(
          (d.inventory || []).map((id: string) => items[id]).filter(Boolean)
        );
        setSeen(d.seen || []);
        setDrawerSolved(!!d.drawerSolved);
        setPanelSolved(!!d.panelSolved);
        setMirrorSolved(!!d.mirrorSolved);
        setVisited(d.visited || ['hall']);
        setChoices(d.choices || []);
        setRandomEvents(d.randomEvents || 0);
      }
      const savedEndings = localStorage.getItem('dum-endings-v1');
      if (savedEndings) setDiscoveredEndings(JSON.parse(savedEndings));
    } catch {
      /* ignore damaged save */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      'dum-save-v1',
      JSON.stringify({
        started,
        sceneId,
        inventory: inventory.map(i => i.id),
        seen,
        drawerSolved,
        panelSolved,
        mirrorSolved,
        visited,
        choices,
        randomEvents,
      })
    );
  }, [
    started,
    sceneId,
    inventory,
    seen,
    drawerSolved,
    panelSolved,
    mirrorSolved,
    visited,
    choices,
    randomEvents,
  ]);

  useEffect(() => {
    localStorage.setItem('dum-endings-v1', JSON.stringify(discoveredEndings));
  }, [discoveredEndings]);

  const has = (id: string) => inventory.some(i => i.id === id);
  const addItem = (item: Item) => {
    setInventory(old =>
      old.some(i => i.id === item.id) ? old : [...old, item]
    );
  };
  const speak = (title: string, text: string, item: Item | null = null) => {
    setDialogTitle(title);
    setDialog(text);
    setDialogItem(item);
  };
  useEffect(() => {
    if (!started || muted) return;
    let ctx: AudioContext | null = null;
    let oscillators: OscillatorNode[] = [];
    let timer: number | undefined;
    try {
      ctx = audioRef.current && audioRef.current.state !== 'closed' ? audioRef.current : new AudioContext();
      audioRef.current = ctx;
      void ctx.resume();
      const master = ctx.createGain();
      master.gain.value = 0.018 + fracture * 0.004;
      master.connect(ctx.destination);
      [43.65, 65.41, 87.31].forEach((frequency, index) => {
        const osc = ctx!.createOscillator();
        const gain = ctx!.createGain();
        osc.type = index === 0 ? 'sine' : 'triangle';
        osc.frequency.value = frequency * (fracture > 2 && index === 2 ? 1.013 : 1);
        gain.gain.value = index === 0 ? 0.8 : 0.22;
        osc.connect(gain);
        gain.connect(master);
        osc.start();
        oscillators.push(osc);
      });
      // A slow, original three-note motif; intervals become less settled as the story fractures.
      const notes = fracture < 2 ? [174.61, 164.81, 146.83, 164.81] : [174.61, 155.56, 146.83, 207.65, 155.56];
      let note = 0;
      const playNote = () => {
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[note % notes.length];
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.1);
        osc.connect(gain);
        gain.connect(master);
        osc.start();
        osc.stop(ctx.currentTime + 2.2);
        note++;
      };
      playNote();
      timer = window.setInterval(playNote, fracture > 2 ? 1850 : 2600);
    } catch {
      // Audio is optional; gameplay remains available if the browser blocks it.
    }
    return () => {
      if (timer !== undefined) window.clearInterval(timer);
      oscillators.forEach(osc => { try { osc.stop(); } catch { /* already stopped */ } });
      if (ctx && ctx.state !== 'closed') {
        void ctx.close();
        if (audioRef.current === ctx) audioRef.current = null;
      }
    };
  }, [started, muted, fracture]);

  const playTone = (freq = 58, duration = 1.1) => {
    if (muted) return;
    try {
      const ctx = audioRef.current && audioRef.current.state !== 'closed' ? audioRef.current : new AudioContext();
      audioRef.current = ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        ctx.currentTime + duration
      );
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      /* audio is optional */
    }
  };
  const triggerScare = () => {
    setScare(true);
    playTone(34, 1.5);
    window.setTimeout(() => setScare(false), 850);
  };
  const move = (id: string) => {
    if (id === 'corridor' && !has('key')) {
      speak(
        'Zamčeno',
        'Dveře povolí jen rezavému klíči. Z kapsy kabátu se ozve tiché zašustění.'
      );
      return;
    }
    if (id === 'room13' && !has('key')) {
      speak(
        'Pokoj 13',
        'Zámek je starý. Potřebuješ klíč z kabátu ve vstupní hale.'
      );
      return;
    }
    if (id === 'basement' && !drawerSolved) {
      speak(
        'Schodiště',
        'Dveře do sklepa jsou zajištěné. V pokoji 13 něco čeká v zamčené zásuvce.'
      );
      return;
    }
    if (id === 'mirror' && !panelSolved) {
      speak('Tma', 'Za rozvaděčem se rýsují dveře. Bez proudu je neuvidíš.');
      return;
    }
    setSceneId(id);
    setVisited(old => (old.includes(id) ? old : [...old, id]));
    setDialogTitle('');
    setDialog('');
    if (visited.includes(id)) {
      if (id === 'hall' || id === 'corridor') triggerScare();
    }
    // Rare, non-blocking events are seeded by actual exploration, not by a timer.
    if (Math.random() < 0.22 + fracture * 0.07) {
      setRandomEvents(n => n + 1);
      const events = [
        'Za tebou se ozvalo jedno pomalé nadechnutí.',
        'Na okamžik máš pocit, že se místnost naklonila.',
        'Někdo za zdí zopakoval poslední slovo, které sis pomyslel.',
        'Světlo zhaslo jen v odrazu. Skutečná místnost zůstala stejná.'
      ];
      setMessage(events[Math.floor(Math.random() * events.length)]);
      if (Math.random() < 0.32) triggerScare();
    }
  };
  const inspect = (h: Hotspot) => {
    if (h.once && seen.includes(h.id)) {
      speak(
        h.label,
        'Už tu nic dalšího není. Ale máš pocit, že se předmět pohnul.'
      );
      return;
    }
    if (h.id === 'door') {
      move('corridor');
      return;
    }
    if (h.id === 'back') {
      move('hall');
      return;
    }
    if (h.id === 'door13') {
      if (has('key')) move('room13');
      else
        speak(
          'Zamčeno',
          'Klíčová dírka je plná černé tekutiny. Potřebuješ klíč.'
        );
      return;
    }
    if (h.id === 'drawer') {
      if (drawerSolved) {
        speak('Zásuvka', 'Uvnitř zůstala jen panenka bez očí.');
        return;
      }
      speak(
        'Číselný zámek',
        'Zadej datum z kresby. Den a měsíc. Čtyři číslice. (27. října)'
      );
      setDialogTitle('PUZZLE: DATUM');
      return;
    }
    if (h.id === 'panel') {
      if (!has('fuse')) {
        speak(
          'Rozvaděč',
          'Chybí pojistka. Na polici ve sklepě musí být náhradní.'
        );
        return;
      }
      if (panelSolved) {
        speak(
          'Rozvaděč',
          'Proud už běží. Ale světlo osvětluje něco, co tam předtím nebylo.'
        );
        return;
      }
      speak(
        'Rozvaděč',
        'Vlož pojistku a nastav tři okruhy. Pořadí je napsané na zadní straně dětské kresby: PAMĚŤ → HLAS → TĚLO.'
      );
      setDialogTitle('PUZZLE: OKRUHY');
      return;
    }
    if (h.id === 'center') {
      if (!has('pendant')) {
        speak(
          'Podlaha',
          'Uprostřed je otvor. Něco kruhového do něj musí zapadnout.'
        );
        return;
      }
      if (!panelSolved) {
        speak(
          'Zamčený mechanismus',
          'Zrcadla se nepohnou. Nejprve musíš obnovit proud ve sklepě.'
        );
        return;
      }
      setMirrorSolved(true);
      setEndingId(null);
      setEnding(true);
      triggerScare();
      speak(
        'Zrcadlo',
        'Za sklem stojí člověk, který ti poslal hlasovou zprávu. Jeho ústa se pohnou: „Nezachránil jsi mě. Přivedl jsi mě zpátky.“ Teď musíš rozhodnout, čemu uvěříš.'
      );
      return;
    }
    if (h.id === 'end') {
      if (mirrorSolved) setEnding(true);
      else
        speak(
          'Černé dveře',
          'Z otvoru se ozývá tlukot. Stejný rytmus jako tvoje srdce.'
        );
      return;
    }
    if (h.id === 'recorder' && !has('tape')) {
      addItem(items.tape);
      setSeen(old => [...old, h.id]);
      speak(
        'Kazeta nalezena',
        'Páska je popsaná tvým rukopisem. Datum nahrávky: zítřek.',
        items.tape
      );
      return;
    }
    if (h.item) {
      addItem(h.item);
      setSeen(old => [...old, h.id]);
      speak(h.label, h.text, h.item);
      if (h.scare) triggerScare();
      return;
    }
    setSeen(old => [...old, h.id]);
    speak(h.label, h.text);
    if (h.scare) triggerScare();
  };
  const submitCode = () => {
    if (code === '2710') {
      setDrawerSolved(true);
      setCode('');
      addItem(items.pendant);
      speak(
        'Zásuvka se otevřela',
        'Uvnitř leží stříbrný přívěsek. Pod ním fotografie, na které stojíš před tímto domem. Datum na zadní straně: dnes.',
        items.pendant
      );
    } else {
      setCode('');
      speak(
        'Špatný kód',
        'Zásuvka zevnitř třikrát udeří. Pak se ozve dětský smích.'
      );
      triggerScare();
    }
  };
  const submitSwitches = () => {
    if (switches.every(Boolean)) {
      setPanelSolved(true);
      setSwitchStep(0);
      speak(
        'Proud obnoven',
        'Světla se rozsvítí. Na okamžik vidíš mokré otisky rukou na stropě. Všechny míří k tobě.'
      );
      playTone(42, 2);
    } else {
      speak(
        'Nesprávné pořadí',
        'V rozvaděči něco zapraská. Zhasne i světlo, které jsi přinesl.'
      );
    }
  };
  const requestAi = async (mode: 'master' | 'journal') => {
    setAiMode(mode);
    setAiBusy(true);
    setAiReply('');
    try {
      const response = await api.post('/api/story-guide', {
        mode,
        scene: current.title,
        atmosphere: current.atmosphere,
        inventory: inventory.map(item => item.name),
        clues: seen,
        visited: visited.map(id => scenes.find(scene => scene.id === id)?.title || id),
        fracture: fractureLabels[fracture],
        recentObservation: dialog || message,
        choices: choices.slice(-6),
        endingsFound: discoveredEndings.length,
      });
      const generated = response.data?.text;
      setAiReply(typeof generated === 'string' && generated.trim()
        ? generated.trim()
        : 'Dům tentokrát mlčí. Zkus to znovu.');
    } catch {
      setAiReply('Spojení s vypravěčem se přerušilo. Tvoje uložená hra je v bezpečí. Zkus požádat znovu.');
    } finally {
      setAiBusy(false);
    }
  };

  const chooseEnding = (id: string) => {
    setEndingId(id);
    setDiscoveredEndings(old => old.includes(id) ? old : [...old, id]);
    setChoices(old => [...old, id]);
    const endings: Record<string, string> = {
      leave: 'ODEŠEL JSI SÁM. Dům zůstal za tebou, ale ve všech fotografiích máš nyní zavřené oči. Možná ses dostal ven. Možná tě jen pustil.',
      remember: 'PŘIJAL JSI VZPOMÍNKU. Za sklem se objeví tvoje dětská tvář. Konečně si vzpomeneš, kdo v domě čekal celých 27 let.',
      replace: 'ZŮSTAL JSI MÍSTO NĚJ. Hlasová zpráva se uloží jako nová. Odesílatel: ty. Datum: 03:17, zítřek.'
    };
    setDialogTitle('ZAKONČENÍ: ' + id.toUpperCase());
    setDialog(endings[id]);
    setMessage('Objevené konce: ' + (discoveredEndings.includes(id) ? discoveredEndings.length : discoveredEndings.length + 1) + '/3');
  };

  const reset = () => {
    if (!confirm('Opravdu smazat uložený postup a začít znovu? Objevené konce zůstanou zachované.')) return;
    localStorage.removeItem('dum-save-v1');
    location.reload();
  };

  const nav = (direction: 'left' | 'right') => {
    if (sceneId === 'hall' && direction === 'right') move('corridor');
    else if (sceneId === 'corridor' && direction === 'left') move('hall');
    else if (sceneId === 'corridor' && direction === 'right') move('room13');
    else if (sceneId === 'room13' && direction === 'left') move('corridor');
    else if (sceneId === 'room13' && direction === 'right') move('basement');
    else if (sceneId === 'basement' && direction === 'left') move('room13');
    else if (sceneId === 'basement' && direction === 'right') move('mirror');
    else if (sceneId === 'mirror' && direction === 'left') move('basement');
  };

  if (!started)
    return (
      <main className="title-screen">
        <div className="title-grain" />
        <div className="title-art">
          <div className="house-silhouette">
            <div className="window w1" />
            <div className="window w2" />
            <div className="door-shape" />
          </div>
          <div className="figure"> </div>
        </div>
        <div className="title-copy">
          <div className="eyebrow">
            PSYCHOLOGICKÁ HOROROVÁ DETEKTIVNÍ ADVENTURA
          </div>
          <h1>
            DŮM, KTERÝ
            <br />
            <em>SI PAMATUJE</em>
          </h1>
          <p>
            „Některé domy tě nepustí ven. Některé tě nikdy nepustily dovnitř.“
          </p>
          <button
            className="primary"
            onClick={() => {
              setStarted(true);
              playTone(48, 1.8);
            }}
          >
            VSTOUPIT DO DOMU <ArrowRight size={16} />
          </button>
          <div className="title-foot">
            KAPITOLA I · 03:17 · SLUCHÁTKA DOPORUČENA
          </div>
        </div>
        <div className="title-note">ZÁZNAM 001 — NÁLEZ NEZNÁMÉHO PŮVODU</div>
      </main>
    );

  return (
    <main className="game-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">◉</span>
          <span>DŮM, KTERÝ SI PAMATUJE</span>
        </div>
        <div className="top-actions">
          <button title="Deník" onClick={() => setShowJournal(true)}>
            <BookOpen size={17} />
            <span>DENÍK</span>
          </button>
          <button title="AI Game Master" onClick={() => void requestAi('master')}>
            <Sparkles size={17} />
            <span>VYPRAVĚČ</span>
          </button>
          <button title="Zvuk" onClick={() => setMuted(v => !v)}>
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            <span>{muted ? 'ZVUK VYPNUT' : 'ZVUK'}</span>
          </button>
          <button title="Nová hra" onClick={reset}>
            <RotateCcw size={17} />
          </button>
        </div>
      </header>
      <section
        className={'scene scene-' + sceneId}
        style={{
          filter: fracture === 0 ? 'none' : `contrast(${1 + fracture * 0.035}) saturate(${1 - fracture * 0.13}) hue-rotate(${fracture * -3}deg)`,
          transition: 'filter 2.5s ease'
        }}
      >
        <div className="scene-backdrop" />
        <div className="scene-vignette" />
        <div className="scene-grain" />
        <div className="scene-title">
          <span>
            KAPITOLA I /{' '}
            {String(scenes.findIndex(s => s.id === sceneId) + 1).padStart(
              2,
              '0'
            )}
          </span>
          <h2>{current.title}</h2>
          <p>{current.subtitle}</p>
        </div>
        <div className="room-art" aria-hidden="true">
          <div className="ceiling" />
          <div className="wall-stains" />
          <div className="light-beam" />
          <div className="shadow-crawler" />
          <div className="back-wall" />
          <div className="left-wall" />
          <div className="right-wall" />
          <div className="floor" />
          <div className="architecture arch-a" />
          <div className="architecture arch-b" />
          <div className="room-object object-a" />
          <div className="room-object object-b" />
          <div className="room-object object-c" />
          <div className="far-figure" />
          <div className="dust dust-a" />
          <div className="dust dust-b" />
          <div className="dust dust-c" />
        </div>
        {current.hotspots.map(h => (
          <button
            key={h.id}
            className="hotspot"
            style={{
              left: h.x + '%',
              top: h.y + '%',
              width: h.w + '%',
              height: h.h + '%',
            }}
            onClick={() => inspect(h)}
            aria-label={h.label}
          >
            <span className="hotspot-dot" />
            <span className="hotspot-label">{h.label}</span>
          </button>
        ))}
        <div className="atmosphere-caption">
          <Footprints size={14} />
          {current.atmosphere}
        </div>
        <div className="edge-nav">
          <button onClick={() => nav('left')} aria-label="Předchozí místnost">
            <ArrowLeft />
          </button>
          <button onClick={() => nav('right')} aria-label="Další místnost">
            <ArrowRight />
          </button>
        </div>
        <div
          aria-live="polite"
          style={{
            position: 'absolute', top: '18%', right: '4%', zIndex: 2,
            maxWidth: 'min(270px, 42%)', padding: '10px 12px',
            borderLeft: '1px solid #9b7770', background: '#090909a8',
            color: fracture > 2 ? '#c18b85' : '#b7aa9b',
            fontSize: '9px', letterSpacing: '0.12em', lineHeight: 1.7,
            textShadow: '0 0 12px #000', pointerEvents: 'none',
            opacity: fracture === 0 ? 0.55 : 0.9
          }}
        >
          <b>{fractureLabels[fracture]}</b><br />
          {fractureWhispers[fracture]}
        </div>
        {fracture >= 2 && (
          <div aria-hidden="true" style={{
            position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
            background: fracture === 2
              ? 'radial-gradient(ellipse, transparent 48%, #160b0d66 100%)'
              : 'radial-gradient(ellipse, transparent 28%, #12070999 100%)',
            mixBlendMode: 'multiply'
          }} />
        )}
        <div className="scene-stamp">
          03:17 <span>● REC</span>
        </div>
      </section>
      <section className="lower-panel">
        <div className="status-line">
          <span>
            <Eye size={14} /> {message}
          </span>
          <span className="autosave">
            <Save size={13} /> AUTOMATICKÉ ULOŽENÍ
          </span>
        </div>
        <div className="inventory-row">
          <div className="inventory-label">
            DŮKAZY <small>{inventory.length}/5</small>
          </div>
          <div className="inventory-slots">
            {inventory.length === 0 && (
              <span className="empty-inventory">
                Zatím nemáš žádné předměty. Prozkoumej okolí.
              </span>
            )}
            {inventory.map(item => (
              <button
                key={item.id}
                className={
                  'inventory-item ' +
                  (selectedItem === item.id ? 'selected' : '')
                }
                onClick={() => {
                  setSelectedItem(selectedItem === item.id ? null : item.id);
                  if (item.id === 'tape') {
                    setChoices(old => old.includes('heard_tape') ? old : [...old, 'heard_tape']);
                    speak('Kazeta 03:17', choices.includes('heard_tape')
                      ? 'Páska už hrála. Tentokrát ale slyšíš na konci vlastní hlas: „Nevybírej dveře.“'
                      : 'Pustíš kazetu. Z reproduktoru se ozve tvůj hlas: „Jestli tohle posloucháš, neotevírej černé dveře.“', item);
                  } else {
                    speak(item.name, item.desc, item);
                  }
                }}
              >
                <b>{item.icon}</b>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </div>
        {selectedItem && (
          <div className="selected-item-note">
            {inventory.find(i => i.id === selectedItem)?.desc}
          </div>
        )}
      </section>

      {dialog && (
        <div
          className="dialog-shade"
          onClick={() => {
            setDialog('');
            setDialogTitle('');
          }}
        >
          <div className="dialog-card" onClick={e => e.stopPropagation()}>
            <button
              className="close-dialog"
              onClick={() => {
                setDialog('');
                setDialogTitle('');
              }}
            >
              <X size={18} />
            </button>
            <div className="dialog-kicker">ZÁZNAM / POZOROVÁNÍ</div>
            <h3>{dialogTitle}</h3>
            <p>{dialog}</p>
            {dialogItem && (
              <div className="found-item">
                <span>{dialogItem.icon}</span>
                <div>
                  <b>ZÍSKÁNO: {dialogItem.name}</b>
                  <small>{dialogItem.desc}</small>
                </div>
              </div>
            )}
            {dialogTitle === 'PUZZLE: DATUM' && (
              <div className="puzzle-form">
                <label>ČTYŘMÍSTNÝ KÓD</label>
                <input
                  value={code}
                  onChange={e =>
                    setCode(e.target.value.replace(/\D/g, '').slice(0, 4))
                  }
                  placeholder="••••"
                  inputMode="numeric"
                  maxLength={4}
                />
                <button className="primary" onClick={submitCode}>
                  POTVRDIT
                </button>
              </div>
            )}
            {dialogTitle === 'PUZZLE: OKRUHY' && (
              <div className="switch-puzzle">
                <p>Zapni okruhy ve správném pořadí:</p>
                {['PAMĚŤ', 'HLAS', 'TĚLO'].map((s, i) => (
                  <button
                    key={s}
                    className={switches[i] ? 'switch-on' : ''}
                    onClick={() => {
                      if (i === switchStep) {
                        setSwitches(old => old.map((v, j) => (j === i ? true : v)));
                        setSwitchStep(i + 1);
                        playTone([49, 41, 31][i], 0.45);
                      } else {
                        setSwitches([false, false, false]);
                        setSwitchStep(0);
                        setMessage('Rozvaděč cvakl. Pořadí bylo porušeno. Za zdí někdo zašeptal tvoje jméno.');
                        playTone(26, 1.2);
                      }
                    }}
                  >
                    <span>{switches[i] ? '●' : '○'}</span>
                    {s}
                  </button>
                ))}
                <button className="primary" onClick={submitSwitches}>
                  UZAVŘÍT OKRUH
                </button>
              </div>
            )}
            <button
              className="dialog-continue"
              onClick={() => {
                setDialog('');
                setDialogTitle('');
              }}
            >
              POKRAČOVAT <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
      {aiMode && (
        <div
          className="dialog-shade"
          onClick={() => setAiMode(null)}
          style={{ zIndex: 30 }}
        >
          <section
            className="dialog-card"
            onClick={event => event.stopPropagation()}
            style={{ width: 'min(620px, 92vw)', maxHeight: '82svh', overflowY: 'auto' }}
            aria-live="polite"
          >
            <button className="close-dialog" onClick={() => setAiMode(null)} aria-label="Zavřít AI panel">
              <X size={18} />
            </button>
            <div className="dialog-kicker">NEZNÁMÝ HLAS · 03:17</div>
            <h3>{aiMode === 'master' ? 'AI GAME MASTER' : 'INTELIGENTNÍ DETEKTIVNÍ DENÍK'}</h3>
            <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
              {aiBusy
                ? 'Dům skládá tvoje stopy dohromady…'
                : aiReply || 'Zatím tu není žádný nový záznam.'}
            </p>
            <div className="found-item" style={{ marginTop: 18 }}>
              <span><Sparkles size={20} /></span>
              <div>
                <b>{aiMode === 'master' ? 'ŽIVÝ VYPRAVĚČ' : 'ANALÝZA DŮKAZŮ'}</b>
                <small>
                  {aiMode === 'master'
                    ? 'Reaguje na aktuální místnost, nalezené předměty, rozhodnutí a narušení paměti. Nemění ani nepřeskakuje herní hádanky.'
                    : 'Spojuje pouze objevené stopy a nabídne kontextovou nápovědu bez automatického prozrazení řešení.'}
                </small>
              </div>
            </div>
            <button
              className="primary"
              disabled={aiBusy}
              onClick={() => void requestAi(aiMode)}
              style={{ marginTop: 16, opacity: aiBusy ? 0.6 : 1 }}
            >
              {aiBusy ? 'VYPRAVĚČ PŘEMÝŠLÍ…' : 'ZKUSIT ZNOVU'}
            </button>
          </section>
        </div>
      )}
      {showJournal && (
        <div className="journal-shade" onClick={() => setShowJournal(false)}>
          <aside className="journal" onClick={e => e.stopPropagation()}>
            <button
              className="close-dialog"
              onClick={() => setShowJournal(false)}
            >
              <X />
            </button>
            <div className="dialog-kicker">OSOBNÍ ZÁZNAMNÍK · {fractureLabels[fracture]}</div>
            <h2>Deník vyšetřovatele</h2>
            <p>
              {journalTruths[fracture]} Hlasová zpráva přišla přesně ve 03:17.
              Odesílatel zmizel před 27 lety. Dům byl zbourán, ale zpráva
              obsahovala zvuk otevíraných dveří.
            </p>
            <h3>Stopy</h3>
            <ul>
              {seen.map(s => (
                <li key={s}>{s.replace(/([A-Z])/g, ' $1')}</li>
              ))}
            </ul>
            <h3>Známé poznámky</h3>
            <p>
              {lines.map(l => (
                <span className="journal-line" key={l}>
                  {l}
                </span>
              ))}
            </p>
            <div className="journal-progress">
              PROZKOUMÁNO {visited.length}/5 MÍSTNOSTÍ
            </div>
            <button
              className="primary"
              style={{ marginTop: 18, width: '100%' }}
              onClick={() => void requestAi('journal')}
            >
              <Sparkles size={15} /> ANALYZOVAT STOPY S AI
            </button>
          </aside>
        </div>
      )}
      {scare && (
        <div className="scare-flash">
          <div className="scare-face">
            <div className="eyes">
              <i />
              <i />
            </div>
            <div className="mouth" />
          </div>
        </div>
      )}
      {ending && (
        <div className="ending-shade">
          <div className="ending-card">
            <div className="dialog-kicker">{endingId ? 'ZAKONČENÍ ' + endingId.toUpperCase() : 'ROZHODNUTÍ · KONEC KAPITOLY I'}</div>
            {endingId ? (
              <>
                <h2><em>{endingId === 'leave' ? 'VENKU.' : endingId === 'remember' ? 'VZPOMÍNÁŠ.' : 'NAHRÁVÁŠ.'}</em></h2>
                <p>{dialog || 'Dům ztichl. Ale příběh ještě neskončil.'}</p>
                <small>OBJEVENÉ KONCE: {discoveredEndings.length}/3 · POSTUP A OBJEVENÉ KONCE JSOU ULOŽENÉ</small>
                <button className="primary" onClick={() => { setEnding(false); setEndingId(null); setDialog(''); setDialogTitle(''); setSceneId('mirror'); }}>
                  ZPĚT DO DOMU
                </button>
              </>
            ) : (
              <>
                <h2>NEBYL JSI<br /><em>POZVÁN.</em></h2>
                <p>Na pásce je slyšet tvůj hlas. Říká datum, které ještě nenastalo. Teď se rozhodni. Každá volba zavře jednu cestu a otevře jinou.</p>
                <div className="ending-choices">
                  <button className="primary" onClick={() => chooseEnding('leave')}>ODEJÍT A NEOTÁČET SE</button>
                  <button className="primary" onClick={() => chooseEnding('remember')}>PŘIJMOUT VZPOMÍNKU</button>
                  <button className="primary" onClick={() => chooseEnding('replace')}>ZŮSTAT MÍSTO NĚJ</button>
                </div>
                <small>OBJEVENÉ KONCE: {discoveredEndings.length}/3 · {choices.includes('heard_tape') ? 'KAZETU JSI POSLOUCHAL' : 'KAZETU JSI NEPOSLOUCHAL'}</small>
              </>
            )}
          </div>
        </div>
      )}
      <footer className="footer-note">
        NIKDY NEODPOVÍDEJ NA HLAS, KTERÝ ZNÍ JAKO TY.{' '}
        <span>ULOŽENO V TOMTO ZAŘÍZENÍ</span>
      </footer>
    </main>
  );
}

export default App;
