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

- “Grupi anatomik” hap 14 grupet me ikonat dhe kodet përkatëse. Kërko me emër
  ose kod. Kur ka një rezultat të vetëm, Enter e zgjedh atë.
- “Kategoritë” hap listën e grupit aktiv pranë kërkimit. Në telefon të dy
  përzgjedhësit qëndrojnë në një rresht nën kërkim. Lista e barnave përdor
  gjithë gjerësinë e panelit.
- Shigjeta hap ose mbyll nënlistën pa ndryshuar kodin aktiv ose barnat.
  Prek emrin për të zgjedhur një kategori, një nënndarje farmakologjike
  ose një nënndarje kimike. “Të gjitha kategoritë” rikthen tërë grupin.
  Kur e rihap menunë, dega aktive është e hapur dhe zgjedhja ka shenjën ✓.
- Kërkimi në menunë e kategorive kufizohet te grupi aktual dhe tregon edhe nivelet mbi
  rezultatin. Kërkimi kryesor vazhdon të përfshijë të gjitha grupet.
- Me tastierë, ↑ dhe ↓ kalojnë mes emrave të dukshëm. → hap nënlistën ose
  kalon te zëri i parë dhe ← e mbyll ose kthehet një nivel lart.
  Enter zgjedh emrin, Esc mbyll menunë dhe Ctrl/Cmd + K hap kërkimin kryesor.
- “Substancat aktive” shfaq deri në katër zgjedhje të shpejta sipas numrit
  të barnave dhe hapësirës në ekran. “Të gjitha” hap listën alfabetike me kërkim. Në telefon
  të shkurtër lista hapet me ikonën e kërkimit në rreshtin e substancave.
- Numrat merren nga të gjitha faqet e `registry-facets` për kodin ATC dhe
  grupmoshën aktuale. Emri bosh përjashtohet vetëm nga zgjedhjet. Në rast
  gabimi lista e barnave mbetet e përdorshme dhe numrat e pjesshëm fshihen.
- Prek emrin kryesor për të parë të gjitha format e grupuara. Butoni i
  formave hap nënlistën pa ndryshuar filtrin. Me tastierë, → hap format
  dhe ← kthehet te emri kryesor. Kërkimi gjen tekstin edhe në nënlistat
  e mbyllura. Zgjedhja e një forme filtron sipas emrit të saktë.
- Kombinimet kanë zëra të veçantë. Një produkt me dy përbërës mbetet jashtë
  listës së secilit përbërës individual. Përbërësit e njëjtë në rend të
  kundërt kanë një rresht të përbashkët. Kërkimi pranon të dyja renditjet.
  Nënlista ruan rendin e secilit variant. Kartela ruan emrin e regjistrit
  dhe tregon edhe emrin në burim kur ndryshon shkrimi.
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

### Kartela dhe ilustrimet

- Emri, kodi ATC dhe grupmosha e produktit shfaqen në krye të kartelës.
  Kur grupmosha mungon, fusha mbetet e fshehur. Seksioni aktiv dallohet
  me një vijë nën buton. “Burimet” hap fushat e burimit kur nuk ka lidhje.
- Në telefon emërtimi i çdo fushe shfaqet mbi vlerën. Mbyllja me × ose
  Esc rikthen fokusin te bari në tabelë ose listë.
- Skedari `assets/atc-illustrations-v1.webp` përmban 29 ilustrime në
  pesë kolona dhe gjashtë rreshta. Tre rreshtat e parë përfshijnë 14 grupet
  dhe molekulën. Dy të tjerët paraqesin format, kutinë dhe seksionet e
  kartelës. Rreshti i fundit përmban filtrat e grupmoshës.
- Ilustrimet janë orientuese. Nuk përcaktojnë identitetin e barit, pamjen
  e tabletës ose të paketimit, dozën apo përshtatshmërinë për një grupmoshë.
  Emri dhe forma nga regjistri mbeten të lexueshme edhe pa figurat.

### Pamja dhe numri i barnave

- Pamja fillestare shfaq deri në 30 barna në faqe. Zgjedhësi lejon edhe
  10 ose 20 barna. Ndryshimi i numrit kthen listën në faqen e parë dhe
  ruan filtrin e grupmoshës e kodin ATC.
- Pamja fillestare “Tabelë” ka gjashtë kolona për barin, fortësinë,
  substancën aktive, formën, grupmoshën dhe kodin ATC. Kur paneli është i
  ngushtë, emri dhe fortësia qëndrojnë lart dhe hollësitë vijojnë poshtë.
- “Listë kompakte” bashkon substancën dhe formën në të njëjtin përshkrim.
  Ndërrimi i pamjes ruan filtrat, faqen dhe renditjen pa kërkesë të re te
  regjistri. Prekja e rreshtit hap hollësitë e barit dhe mbyllja e tyre
  rikthen fokusin te i njëjti bar.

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


### Kontrolli i varianteve në ATC, 13 dhjetor 2026

`atc-substance-families.js` përmban emërtime të plota të kontrolluara për
grupim në ndërfaqe. Emrat kalojnë së pari nëpër rregullat e regjistrit.
Një emër i panjohur mbetet veçmas, edhe kur pjesa e parë ose kodi ATC
përputhet. Mos i përdor këto grupe për llogaritje doze ose zëvendësim barnash.

- Në leximin e 4 177 produkteve të publikuara u gjetën 1 971 shkrime dhe
  1 545 emërtime pas normalizimit. Tri produkte nuk kishin kod ATC.
  U identifikuan 285 grupe me disa variante, përfshirë 71 kombinime.
  Grupimi zbatohet brenda kodit dhe grupmoshës aktive.
- Për A02, 43 emërtime u shfaqën në 14 rreshta me 122 produkte.
  Për pantoprazolin u numëruan 55 produkte në 11 variante. Varianti
  që përmend edhe Macrogol 400 ruan shënimin e plotë në nënlistë.
  Krahaso [listën e Kosovës, nr. 1367](https://msh.rks-gov.net/wp-content/uploads/2024/12/Vendi52614574.3635.pdf#page=34)
  dhe [fletëudhëzimin e Genericon, pika 6](https://medikamente.basg.gv.at/documents/1-27541__DOTC_GEBR_INFO.pdf#page=7).
- Për J01 u numëruan 44 produkte në 14 variante të kombinimit
  Amoxicillin + Clavulanic acid dhe 36 produkte për Amoxicillin veçmas.
  Krahasimi i emrave të përbërësve ruan çdo përsëritje e përbërës shtesë.
  Për çdo kombinim përdoren edhe variantet e njohura të secilit përbërës.
  Krahasimi kërkon përputhje të plotë. Njësitë, raportet dhe shënimet në
  kllapa mbeten pjesë e emrit. Një prapashtesë e panjohur mbetet e dallueshme.
- Kontrolli i rendit përfshiu 265 emërtime, prej tyre 194 jashtë 71 grupeve
  me disa variante të regjistruara. Për secilin u provuan renditje të
  ndryshuara në të dhënat e testit dhe u verifikuan 1 157 zgjedhje gjithsej.
  Ky është numër rastesh testi, jo inventar klinik i kombinimeve.
  Për shembull, kërkimi “Hydrochlorothiazide / Losartan” në C09 gjen
  “Losartan potassium; Hydrochlorothiazide” edhe kur ky është i vetmi shkrim
  i regjistruar. Te C09, 15 produktet me këtë emërtim mbeten veçmas nga
  12 produktet e grupit Losartan.
- Për 13 produkte emri dhe fortësia kërkojnë kontroll të përbërjes.
  Ato mbeten të dukshme veçmas me shënimin “Verifiko përbërjen”.
  Për këtë dallim `registry-facets` kthen edhe numrat sipas kodit të plotë
  ATC kur kërkohen me `byAtc=1` për substancën brenda një kodi ATC.
  Kontrollo çiftet emër dhe kod në `review` pas përditësimit të regjistrit.
- Prova `node tests/atc-substance-families-test.js` kontrollon që
  secili produkt numërohet një herë, filtrat e çdo forme dhe grupi
  japin totalet përkatëse dhe kombinimet mbeten të dallueshme.
  Të dhënat klinike, identiteti i produktit dhe dozat mbeten të pandryshuara.
