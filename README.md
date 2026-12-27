# ARK Field Guide — Tame Collection

En mobilanpassad, inofficiell checklista för ARK: Survival Evolved (ASE).
Välj karta, sök efter varelser och markera vilka du har tämjt. Progressen sparas separat per karta i webbläsarens localStorage.

## Kom igång

Krav: Node.js 20 eller senare och Git.

```bash
git clone https://github.com/Kevin-a01/Ark-tame-collection.git
cd Ark-tame-collection
npm install
npm run dev
```

Öppna http://localhost:5173. Projektet har inga externa beroenden, så npm install är frivilligt.

För att testa sidan på en mobil i samma lokala nätverk:

```bash
npm run dev -- --host 0.0.0.0
```

Öppna datorns lokala IP-adress följd av :5173 på mobilen. Använd endast ett betrott nätverk.

## Teknik och struktur

- HTML, CSS och JavaScript (ES-moduler).
- Mobilanpassad navigation i mörklila, mörk neutral innehållsyta och kort utan djurbilder.
- Sökning, typfilter, sortering, kort/listvy, detaljdialog och separata checklistor per karta.
- Ingen backend, databas, inloggning eller synkronisering mellan enheter.

```text
index.html             HTML och struktur
style.css              Responsiv design
hero.webp              Originalillustration från designutkastet
src/app.js             Interaktivitet och localStorage
src/data/creatures.js  Varelser, kategorier, varianter och specialfall
src/data/maps.js       Kartor och deras creature-listor
scripts/dev.mjs        Lokal utvecklingsserver
scripts/build.mjs      Statisk distribution
tests/data.test.js     Dataintegritet och exempel på map-specifika spawns
```

`npm test` testar att datan är konsekvent. `npm run build` skapar en statisk version i dist/ som kan publiceras på exempelvis GitHub Pages.

## Data

Inventeringen är avsedd för **vanilla ARK: Survival Evolved**, inte Ascended eller moddade servrar. Den är en första källbaserad, manuellt sammanställd katalog, inte en export från spelets spawnfiler. Det finns 242 unika checklisteposter (inklusive varianter) och 1 379 kart–varelse-kombinationer.

| Karta | Listade checklisteposter |
| --- | --- |
| The Island | 104 |
| The Center | 102 |
| Scorched Earth | 58 |
| Ragnarok | 114 |
| Aberration | 52 |
| Extinction | 98 |
| Valguero | 140 |
| Genesis: Part 1 | 109 |
| Crystal Isles | 140 |
| Genesis: Part 2 | 140 |
| Lost Island | 136 |
| Fjordur | 186 |
 
Varianter som Tek, Aberrant, X- och R-varelser markeras separat. Äggkläckning och Reaper/Rhyniognatha ingår, liksom tillfälliga tames och vissa varelser som fångas med Fish Basket (kan kräva engram eller transfer). Bossar som inte kan tämjas, eventvarelser, enbart tillverkade varelser och Fenrir (bossbelöning) ingår inte. Tämjningsmöjligheter kan påverkas av serverinställningar, spawnzoner och tillgång till särskilda föremål. Typ är ett enkelt UI-filter, inte en vetenskaplig klassificering.

### Källor och granskning

Kart- och artnamn har sammanställts från:
- [Dododex: ASE tameable creatures](https://www.dododex.com/dinosaurs/tamable/ark-survival-evolved)
- [ARK Official Community Wiki](https://ark.wiki.gg/wiki/ARK:_Survival_Evolved)
- [Fish Basket](https://ark.wiki.gg/wiki/Fish_Basket)
- [Taming](https://ark.wiki.gg/wiki/Taming)

Varje kartpost i src/data/maps.js har sina egna länkar till Dododex och wikin. Källorna kan blanda ASE- och ASA-spawns, så kända ASE-specifika skillnader har hanterats separat. Finala spawntabeller och alla cave-/mission-specialfall är inte verifierade i spelets egna filer; listorna ska därför ses som en välgrundad första version och kan behöva rättas eller kompletteras. Testerna verifierar datastrukturen och ett urval av förekomster, inte alla spelspawns.

Korrigeringar görs i src/data/maps.js. Nya varelser läggs till i src/data/creatures.js. Ändra helst inte namnet på en befintlig varelse utan att också migrera dess sparade id (id skapas av namnet).

Katalogen är oberoende av spelets utvecklare och använder ingen officiell spelgrafik.
