# Etapa 3 — Mobile, performance dhe kontrolli final i kategorive

## Qëllimi

Ta bëjë seksionin e kategorive më të thjeshtë në telefon dhe ta izolojë rendering-un e sidebar-it nga tabela e madhe e Barnave.

## Sjellja mobile

- Kur hapet një grup ATC, grupet e tjera dhe “Të gjitha kategoritë” fshihen përkohësisht.
- Titulli i grupit të hapur bëhet komandë sticky me tekstin “Kthehu te grupet”.
- Prekja e atij titulli e mbyll grupin dhe rikthen listën e 14 grupeve.
- Nënkategoritë mbajnë touch target minimal 44 px.
- Numërimet, active state dhe dark mode ruhen.
- Sidebar-i vazhdon të mbyllet pas zgjedhjes së një nënkategorie.

## Performance

- Root panel-i dhe grupet përdorin CSS containment, kështu ndryshimet e sidebar-it nuk shkaktojnë relayout të panevojshëm të tabelës.
- Nested scrolling përdor `overscroll-behavior: contain`.
- `scrollbar-gutter: stable` shmang ndryshimin e gjerësisë gjatë scroll-it në mobile.
- Desktop-i nuk ndryshon dhe tabela/kolonat nuk preken.

## Mbrojtja nga regresionet

`tests/sidebar-atc-navigation-test.js` kontrollon:

- mobile focus mode;
- fshehjen e grupeve joaktive;
- komandën “Kthehu te grupet”;
- sticky header-in;
- dark mode;
- touch targets;
- containment dhe scroll stability;
- ruajtjen e navigimit, numërimeve dhe accessibility ekzistuese.

## Kufizimet

- Nuk ndryshohet Neon.
- Nuk krijohet serverless function i ri.
- Nuk krijohet faqe ose tabelë tjetër.
- Nuk ndryshohet struktura e kolonave të Barnave.

## Pamja e klasifikimit ATC · dhjetor 2026

Në `klasifikimi.html`, emri i grupit dhe kodi aktiv shfaqen pranë lidhjes për
regjistrin. Në nivelin e grupit nuk ka rrugë të përsëritur. Në nivelet e tjera
butonat e rrugës ATC mundësojnë kthimin te çdo nivel më lart.

- “Kategoritë” hap listën e grupit aktiv pranë kërkimit. Në telefon të dy
  përzgjedhësit qëndrojnë në një rresht nën kërkim. Lista e barnave përdor
  gjithë gjerësinë e panelit.
- Shigjeta hap ose mbyll nënlistën pa ndryshuar kodin aktiv ose barnat.
  Prek emrin për të zgjedhur një kategori, një nënndarje farmakologjike
  ose një nënndarje kimike. “Të gjitha kategoritë” rikthen tërë grupin.
  Kur e rihap menunë, dega aktive është e hapur dhe zgjedhja ka shenjën ✓.
- Kërkimi në menu kufizohet te grupi aktual dhe tregon edhe nivelet mbi
  rezultatin. Kërkimi kryesor vazhdon të përfshijë të gjitha grupet.
- Me tastierë, ↑ dhe ↓ kalojnë mes emrave të dukshëm. → hap nënlistën ose
  kalon te zëri i parë dhe ← e mbyll ose kthehet një nivel lart.
  Enter zgjedh emrin, Esc mbyll menunë dhe Ctrl/Cmd + K hap kërkimin kryesor.
- “Substancat aktive” shfaq deri në katër zgjedhje të shpejta sipas numrit
  të barnave. “Shiko të gjitha” hap listën alfabetike me kërkim. Në telefon
  të shkurtër lista hapet me ikonën e kërkimit në rreshtin e substancave.
- Numrat merren nga të gjitha faqet e `registry-facets` për kodin ATC dhe
  grupmoshën aktuale. Emri bosh përjashtohet vetëm nga zgjedhjet. Në rast
  gabimi lista e barnave mbetet e përdorshme dhe numrat e pjesshëm fshihen.
- Emrat ndjekin të njëjtat rregulla shkrimi si regjistri. Kripërat, hidratet
  dhe kombinimet që regjistri i dallon mbeten zgjedhje të veçanta.
  Kur drejtshkrimi ndryshon, kartela tregon edhe emrin në burim.
- Ndërrimi i substancës kthen faqen e parë. Filtri i saktë ruhet gjatë
  ndryshimit të faqes, pamjes ose grupmoshës dhe te “Hap në regjistër”.
  Prekja e × ose kalimi në kod tjetër ATC e heq filtrin e substancës.
- Fortësia që vjen nga regjistri shfaqet pranë emrit. Ikonat e formës janë
  vetëm për orientim. Teksti i formës mbetet i plotë.
- Gjatësia e vijës poshtë secilës kategori krahason numrin e barnave me
  numrin më të madh në atë grup. Kur numri mungon, shfaqen nënndarjet.
  Përditësimi i numrave ruan fokusin gjatë kërkimit me tastierë.
- Me serverin lokal të testeve në portën 4173, kontrolli
  `pnpm exec playwright test tests/atc-visual-audit.spec.js --config=playwright.registry-v2.config.js`
  mbulon gjerësitë 320, 390, 820 dhe 1440 px me të dhëna testuese.

### Pamja dhe numri i barnave

- Pamja fillestare shfaq deri në 30 barna në faqe. Zgjedhësi lejon edhe
  10 ose 20 barna. Ndryshimi i numrit kthen listën në faqen e parë dhe
  ruan filtrin e grupmoshës e kodin ATC.
- Butonat “Kartela” dhe “Listë kompakte” ndryshojnë paraqitjen e të njëjtave
  rezultate. Faqja dhe renditja ruhen pa kërkesë të re te regjistri.
- Numri i kolonave varet nga hapësira e panelit. Tekstet e gjata kalojnë
  në rreshtin tjetër. Prekja e kartelës hap hollësitë e barit dhe mbyllja
  e tyre rikthen fokusin te i njëjti bar.
- Efekti i ngritjes së lehtë të kartelës përdoret vetëm me tregues preciz
  dhe kur pajisja lejon animacionet. Në telefon mjafton një prekje.

### Filtri sipas grupmoshës

Lista dhe kartela lexojnë grupmoshën nga fusha `approvedPopulation` me të
njëjtin interpretim si kolona e regjistrit. Emri, forma dhe prania e një
doze nuk përdoren për të përcaktuar grupmoshën.

| Zgjedhja | Barnat që shfaqen |
| --- | --- |
| Të gjitha | Të gjitha barnat e kodit ATC, edhe ato pa grupmoshë të përcaktuar |
| Vetëm për fëmijë | Vetëm barnat e regjistruara si “Vetëm pediatrik” |
| Vetëm për të rritur | Vetëm barnat e regjistruara si “Vetëm të rritur” |
| Për të dyja | Vetëm barnat e regjistruara si “Të rritur + pediatrik” |

- Filtrat zënë dy rreshta në telefon. Me tastierë, shigjetat ndryshojnë
  grupmoshën. Nëse nuk ka rezultate, “Shfaq të gjitha barnat” heq filtrin
  dhe ruan kodin ATC.
- Rezultatet filtrohen para ndarjes në faqe. Ndryshimi i kodit ATC ruan
  zgjedhjen dhe kthehet në faqen e parë. “Hap në regjistër” përcjell kodin
  dhe të njëjtin filtër. Numri pranë “Barnat” i përket listës së filtruar.
  Numrat e përgjithshëm pranë kategorive fshihen kur filtri është aktiv.
- Vetëm barnat ekskluzivisht pediatrike kanë sfond rozë dhe dozologjinë
  pediatrike të parën. Në kartelat për të dyja grupmoshat, butonat “Të rritur”
  dhe “Fëmijë” e çojnë fokusin te seksionet përkatëse. Të dy seksionet
  ruajnë tekstin burimor dhe mesazhet për dozat që mungojnë.
