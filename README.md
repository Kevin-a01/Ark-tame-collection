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
- Mobilanpassad navigation i mörklila, mörk neutral innehållsyta och kort med kompakta, externt länkade creaturebilder.
- Sökning, typfilter, sortering, kort/listvy, detaljdialog och separata checklistor per karta.
- Ingen backend, databas, inloggning eller synkronisering mellan enheter.

```text
index.html             HTML och struktur
style.css              Responsiv design
hero.webp              Originalillustration från designutkastet
src/app.js             Interaktivitet och localStorage
src/progress.js        Könsspecifika avprickningar och migrering
src/images.js          Wikibildlänkar och bildkällor
src/data/creatures.js  Varelser, kategorier, varianter, kön, bildfilnamn och specialfall
src/data/maps.js       Kartor och deras creature-listor
scripts/dev.mjs        Lokal utvecklingsserver
scripts/build.mjs      Statisk distribution
tests/data.test.js     Dataintegritet och exempel på map-specifika spawns
tests/progress.test.js Kön, progress och äldre sparade markeringar
```

`npm test` testar att datan är konsekvent. `npm run build` skapar en statisk version i dist/ som kan publiceras på exempelvis GitHub Pages.

## Data

Inventeringen är avsedd för **vanilla ARK: Survival Evolved**, inte Ascended eller moddade servrar. Den är en första källbaserad, manuellt sammanställd katalog, inte en export från spelets spawnfiler. Den vanliga checklistan omfattar 225 unika varelser och varianter samt 1 286 kart–varelse-kombinationer. Om specialtames visas omfattar katalogen 242 unika poster och 1 378 kart–varelse-kombinationer.

| Karta | Vanliga tames | Inklusive specialtames |
| --- | ---: | ---: |
| The Island | 96 | 104 |
| The Center | 95 | 102 |
| Scorched Earth | 56 | 58 |
| Ragnarok | 107 | 114 |
| Aberration | 47 | 52 |
| Extinction | 91 | 98 |
| Valguero | 131 | 140 |
| Genesis: Part 1 | 102 | 109 |
| Crystal Isles | 127 | 140 |
| Genesis: Part 2 | 132 | 139 |
| Lost Island | 128 | 136 |
| Fjordur | 174 | 186 |
 
Varianter som Tek, Aberrant, X- och R-varelser markeras separat. Äggkläckning och Reaper/Rhyniognatha ingår i den vanliga checklistan. Fish Basket-fångster, tillfälliga tames (exempelvis Titanosaur och Liopleurodon) och Basilisk på Crystal Isles (kräver importerade ägg) finns endast när **Visa även specialtames** är aktiverat. De kan fortfarande tämjas under rätt förutsättningar, men påverkar inte standardlistans progress. Avprickningar för dolda specialtames behålls i localStorage. Alla räknare, listor och samlingen använder samma aktiva urval. Bossar som inte kan tämjas, eventvarelser, enbart tillverkade varelser och Fenrir (bossbelöning) ingår inte. Tämjningsmöjligheter kan påverkas av serverinställningar, spawnzoner och tillgång till särskilda föremål. Typ är ett enkelt UI-filter, inte en vetenskaplig klassificering.

### Källor och granskning

Kart- och artnamn har sammanställts från:
- [Dododex: ASE tameable creatures](https://www.dododex.com/dinosaurs/tamable/ark-survival-evolved)
- [ARK Official Community Wiki](https://ark.wiki.gg/wiki/ARK:_Survival_Evolved)
- [Fish Basket](https://ark.wiki.gg/wiki/Fish_Basket)
- [Taming](https://ark.wiki.gg/wiki/Taming)

Vid den senaste granskningen matchades samtliga katalogposters grundart mot Dododex ASE-lista över tameable creatures. Det är inte tillräckligt för att veta vilken variant som kan tämjas på respektive karta. Därför korrigerades Rock Elemental (Fjordur), Gasbags (Genesis: Part 2) och R-Gasbags (Fjordur) separat mot wikins habitat- och variantinformation. Den vanliga Rock Elemental på Extinction behålls eftersom den också har en sällsynt vanlig spawn där; Rubble Golem är en separat, otämjbar variant. Källor: [Rock Elemental](https://ark.wiki.gg/wiki/Rock_Elemental), [Gasbags](https://ark.wiki.gg/wiki/Gasbags), [Crystal Isles – Desert Savannah](https://ark.wiki.gg/wiki/Desert_Savannah), [Titanosaur](https://ark.wiki.gg/wiki/Titanosaur), [Liopleurodon](https://ark.wiki.gg/wiki/Liopleurodon).

Varje kartpost i src/data/maps.js har sina egna länkar till Dododex och wikin. Källorna kan blanda ASE- och ASA-spawns, så kända ASE-specifika skillnader har hanterats separat. Finala spawntabeller och alla cave-/mission-specialfall är inte verifierade i spelets egna filer; listorna ska därför ses som en välgrundad första version och kan behöva rättas eller kompletteras. Testerna verifierar datastrukturen och ett urval av förekomster, inte alla spelspawns.

Korrigeringar görs i src/data/maps.js. Funktionen `checklistCreatureIds` avgör vilka mål räknas och visas. `tameKind` i creatures.js markerar Fish Basket- och tillfälliga tames; `specialNotes` i kartdata markerar kartberoende specialfall. Nya varelser läggs till i src/data/creatures.js. Ändra helst inte namnet på en befintlig varelse utan att också migrera dess sparade id (id skapas av namnet).

### Kön och progress

En varelse med två kön har två oberoende mål (hane och hona); en könslös varelse har ett mål. Progressräknaren räknar mål, medan antal varelser och filtren Klara/Kvar räknar arter och varianter. En varelse blir klar när alla könsspecifika mål är avprickade. Samlingen inkluderar även delvis avprickade varelser. Könsdata kommer från ARK Smart Breeding, ASE values.json (version 358.17.12291776), och exakt namn/variant har matchats mot katalogen. Undantag: Aberrant Sabertooth Salmon använder samma könsegenskap som standardvarianten. Se [ARK Smart Breeding data](https://github.com/cadon/ARKStatsExtractor/blob/dev/ARKBreedingStats/json/values/values.json).

Tidigare sparade markeringar behålls med samma localStorage-nyckel. Om en gammal markering saknar kön visas den som "Tidigare tämjd – välj kön" och räknas som ett mål tills det riktiga könet väljs. Att välja ett kön klassificerar markeringen, det lägger inte dubbelt till den gamla tämjningen.

### Creaturebilder

Bildfilnamnen kommer från [ARK Official Community Wiki – Creature icons](https://ark.wiki.gg/wiki/Category:Creature_icons) och dess underkategorier. Filerna länkas direkt från wikin och kopieras inte in i repot. Bildkällan är tillgänglig i detaljvyn och bilderna tillhör sina respektive rättighetsinnehavare, bland annat Studio Wildcard. Se [ARK Wikis copyrightinformation](https://ark.wiki.gg/wiki/ARK_Wiki:Copyrights). Onlineanslutning krävs för bilderna; om någon bild saknas eller blockeras ersätts den med en neutral symbol. Checklistan fungerar fortfarande lokalt utan bilder.

Katalogen är oberoende av spelets utvecklare.
