# Dům, který si pamatuje — Kapitola I: 03:17

Psychologická hororová detektivní adventura v češtině. Prozkoumávej dům, sbírej důkazy, řeš hádanky a odhal tři možné konce.

## Spuštění lokálně

Požadavky: Node.js a npm.

```bash
npm install
npm run dev
```

Produkční sestavení a lokální náhled:

```bash
npm run build
npm run preview
```

## Ovládání a průchod

- Spusť kapitolu tlačítkem **Vstoupit do domu**.
- Klikáním na označené hotspoty prozkoumávej místnosti a sbírej předměty.
- Mezi místnostmi se pohybuj šipkami nebo dveřmi v prostředí.
- Otevři **Deník** pro nalezené stopy a příběhové poznámky.
- Hádanka v pokoji 13 používá datum z dětské kresby: **2710**.
- Ve sklepě vlož pojistku a zapni okruhy v pořadí **Paměť → Hlas → Tělo**.
- V zrcadlovém pokoji použij stříbrný přívěsek a vyber jedno ze tří zakončení.

## Ukládání

Rozehraná hra se automaticky ukládá do localStorage tohoto prohlížeče a po obnovení stránky se vrátí do poslední rozehrané místnosti. Objevené konce se ukládají samostatně. Uložený postup je lokální pro konkrétní prohlížeč a zařízení.

## Technologie

- React 19 + TypeScript
- Vite 8
- Lucide React
- Původní procedurálně generovaný ambientní zvuk přes Web Audio API

## AI funkce

- **AI Game Master** vytváří české atmosférické reakce podle místnosti, inventáře, stop a voleb.
- **AI detektivní deník** odděluje nalezená fakta od hypotéz a nabídne nápovědu podle aktuálního postupu.
- AI funkce potřebují internetové připojení a běží přes AppDeploy backend. Hráčská data se posílají jen jako omezený kontext aktuální hry.

## Android APK

GitHub Actions workflow **Build Android APK** vytvoří instalovatelnou debug APK. Po dokončení otevři v repozitáři **Actions → Build Android APK → poslední úspěšný běh → Artifacts** a stáhni archiv `dum-ktery-si-pamatuje-android-apk`.

APK je Android obal nad živou webovou verzí hry, proto při hraní vyžaduje internetové připojení. Herní postup se ukládá lokálně v zařízení.

## Testy

End-to-end scénáře jsou v `tests/tests.json`: základní průchod, datová hádanka, elektrický rozvaděč, obě AI funkce na mobilu a tři zakončení.
