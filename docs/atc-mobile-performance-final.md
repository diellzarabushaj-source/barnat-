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

- Në ekranet prej 1120 px, barnat dhe kategoritë shfaqen krah për krah. Në
  ekranet më të ngushta, “Kategoritë” dhe “Shiko barnat” lëvizin fokusin
  ndërmjet listave.
- Fortësia që vjen nga regjistri shfaqet pranë emrit. Ikonat e formës janë
  vetëm për orientim. Teksti i formës mbetet i plotë.
- Gjatësia e vijës poshtë secilës kategori krahason numrin e barnave me
  numrin më të madh në atë grup. Kur numri mungon, shfaqen nënndarjet.
  Përditësimi i numrave ruan fokusin gjatë kërkimit me tastierë.
- Me serverin lokal të testeve në portën 4173, kontrolli
  `pnpm exec playwright test tests/atc-visual-audit.spec.js --config=playwright.registry-v2.config.js --project=chromium`
  mbulon gjerësitë 320, 390, 820 dhe 1440 px me të dhëna testuese.

### Filtri “Vetëm për fëmijë”

- Lista dhe kartela përdorin fushën e regjistrit `approvedPopulation`.
  Vetëm barnat ekskluzivisht pediatrike kanë rresht rozë dhe theksim rozë në
  kartelë. “Fëmijë dhe të rritur” ka etiketë neutrale në listën e plotë dhe
  në kartelë. Emri, forma dhe prania e një doze nuk
  përdoren për të përcaktuar grupmoshën. Vlerat e panjohura mbeten pa etiketë.
- Filtri zgjedh vetëm vlerën “Vetëm pediatrik” në kolonën e grupmoshës
  para ndarjes në faqe. Ndryshimi i kodit ATC ruan zgjedhjen dhe kthehet në
  faqen e parë. “Hap në regjistër” përcjell edhe filtrin. Totali i barnave
  i përket listës së filtruar. Numrat e përgjithshëm pranë kategorive fshihen
  kur filtri është aktiv.
- Te produktet vetëm për fëmijë, kartela e shfaq dozologjinë pediatrike
  para asaj për të rritur. Shkurtorja “Për fëmijë” e çon fokusin te ai seksion. Të dyja
  seksionet ruajnë tekstin burimor dhe mesazhet për dozat që mungojnë.
