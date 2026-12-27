# MedIndex — regjistri klinik i barnave

MedIndex është një aplikacion i lehtë për kërkimin e barnave, klasifikimeve ATC/ICD, dozologjisë, protokolleve, analizave dhe përgatitjen e recetave. Ndërfaqja është statike dhe e shpejtë; funksionet private ekspozohen si API të vogla serverless.

Në regjistrin e barnave, qelizat me tekst të prerë mund të zgjerohen brenda vetë rreshtit të tabelës. Nuk hapet modal i veçantë; klikimi i dytë e kthen rreshtin në pamjen kompakte.

Verifikimi për të rritur dhe fëmijë është fail-closed: `Po` kërkon dozë të publikuar, rrugë administrimi dhe burim HTTPS; `Jo` kërkon vendim eksplicit të dokumentuar; kur evidenca nuk mjafton shfaqet `Pa të dhëna`.

Faqja **Sistemi** përmban edhe Media Library të lidhur me Vercel Blob. Ajo përdoret vetëm për logo, imazhe të ndërfaqes dhe materiale vizuale publike; dokumentet e pacientëve dhe të dhënat sensitive nuk duhet të ngarkohen aty.

## Nisja lokale

Kërkohen Node.js 24 dhe pnpm 10+.

```bash
pnpm install
pnpm preview
```

Hape `http://127.0.0.1:4173`. Preview-i përdor dy barna testuese dhe një sesion lokal të simuluar, prandaj funksionon pa kredenciale dhe pa prekur të dhënat e prodhimit.

Para publikimit:

```bash
pnpm test
```

`pnpm test` rigjeneron runtime-et, kontrollon sintaksën, sigurinë, kontratat klinike, performancën, PWA/offline dhe UI-në responsive.

## Si është organizuar

| Pjesa | Përgjegjësia |
| --- | --- |
| `*.html`, `*.css`, `*.js` | Faqet dhe ndërfaqja që ekzekutohet në shfletues |
| `app-parts/` | Burimi i ndarë i regjistrit; build-i gjeneron `app-runtime.js` |
| `api/` | Endpoint-et e vogla serverless |
| `lib/` | Logjika e përbashkët për autentikim, të dhëna, media dhe Gemini |
| `data/` | Të dhënat lokale dhe metadata e cilësisë |
| `scripts/` | Build-i dhe sinkronizimi i të dhënave |
| `tests/` | Testet statike, klinike dhe browser smoke |

Rrjedha kryesore është e thjeshtë:

1. `auth-client.js` verifikon sesionin me `/api/auth`.
2. Faqja e regjistrit lexon së pari kopjen lokale, pastaj `/api/registry`.
3. Service worker-i ruan shell-in dhe të dhënat private vetëm pas autentikimit.
4. Kërkimi, filtrimi dhe formatimi bazë i recetës punojnë lokalisht.
5. Funksionet që kërkojnë rrjet, si sugjerimi me AI dhe Media Library, shënohen qartë.

## Klasifikimi ATC

Faqja `/klasifikimi.html` shfaq barnat e publikuara të grupit ose nënkategorisë së zgjedhur. Zgjidh një bar për ta hapur kartelën anash, me të dhënat e regjistrimit, dozologjinë, profilin klinik dhe burimet kur janë në dispozicion. Kodi ATC aktiv ruhet në adresën e faqes. Pranë kërkimit hap **Grupi anatomik** për të gjetur grupin me emër ose kod. Te **Kategoritë** mund të kërkosh brenda grupit të zgjedhur. Shigjetat hapin nënlistat brenda së njëjtës menu. Prek emrin për të shfaqur barnat e atij niveli. Në krye të kartelës qëndrojnë emri, kodi ATC dhe grupmosha kur është e përcaktuar. Butonat poshtë emrit të çojnë te të dhënat, dozologjia dhe burimet e disponueshme.

Te **Substancat aktive** shfaqen emrat më të shpeshtë në grupin dhe grupmoshën e zgjedhur. Numri pranë secilit emër tregon sa barna përmban lista e plotë për atë substancë ose kombinim. Te **Të gjitha** hap listën e plotë dhe kërko edhe sipas varianteve të njohura të shkrimit. Prek emrin për t’i parë të gjitha format së bashku. Me shigjetën pranë numrit të formave mund të hapësh nënlistën dhe të zgjedhësh një formë të vetme. Çdo kombinim ka rreshtin e vet. Mund t’i kërkosh përbërësit edhe në rend të kundërt me variantet e njohura të emrave, p.sh. “Hydrochlorothiazide + Losartan”. Prek × për ta hequr filtrin. **Hap në regjistër** ruan substancën dhe grupmoshën.

Pamja **Tabelë** shfaq emrin, fortësinë, substancën aktive, formën, grupmoshën dhe kodin ATC. Në telefon këto të dhëna vazhdojnë poshtë emrit dhe fortësisë. Mund të kalosh te **Listë kompakte** ose të zgjedhësh 10, 20 a 30 barna për faqe. Fillimisht shfaqen deri në 30 barna. Ndërrimi i pamjes ruan faqen dhe filtrat. Vetëm barnat e shënuara si ekskluzivisht pediatrike kanë sfond rozë. Ilustrimet tregojnë kategorinë ose formën e përgjithshme. Për identifikimin e produktit lexo të dhënat e regjistrit.

## Antibiotikët

Në `/antibiotiket.html` zgjidh indikacionin nga lista e grupuar ose përdor lupën pranë saj. Kërkimi brenda kësaj liste pranon emrin e diagnozës ose të sistemit. Shkrimi i tekstit nuk e ndryshon indikacionin pa përzgjedhje. Kërkimi në krye filtron katalogun sipas substancës, markës, ATC-së, fortësisë ose numrit të autorizimit. Kur disa paketime kanë të njëjtin numër, verifiko edhe paketimin.

Plotëso grupmoshën dhe kontekstin e pacientit. Për fëmijët shëno moshën reale dhe peshën. Për të porsalindurit kërkohet protokoll neonatal. **Pastro filtrat e kërkimit** ruan alergjitë dhe të dhënat e pacientit. **Pacient i ri** i heq ato bashkë me produktin dhe rezultatin e mëparshëm. Lista personale mbetet e lidhur me llogarinë.

Pas zgjedhjes së substancës, formës, fortësisë dhe produktit, kontrollo burimin dhe kufizimet. **Vetëm me referencë** përfshin edhe monografitë për krahasim. Këto nuk gjenerojnë signaturë. Për skemat e kushtëzuara, konfirmo statusin e kërkuar para shfaqjes së signaturës. Një dozë në burim nuk vërteton se tableta mund të ndahet.

- [Burimet sipas formës dhe indikacionit](docs/antibiotics-dose-references.md)
- [Signaturat dhe kufijtë e tyre](docs/antibiotics-signature.md)
- [Produktet e përjashtuara dhe mbulimi i katalogut](docs/antibiotics-verification-20261219.md)

Kontrollo kopjen e eksportit dhe matricën e signaturave me `node scripts/audit-antibiotics-coverage.js --check` dhe `node scripts/audit-antibiotic-signatures.js --check`. Miratimi klinik lokal dhe verifikimi aktual i regjistrimit mbeten të veçantë nga këto kontrolle.

## Librat mjekësorë

Katalogu në `/librat-mjekesore.html` ruan emrat e librave dhe hierarkinë në `data/medical-books.json`. Çdo libër në katalog ka PDF-në origjinale dhe kopertinën e krijuar nga faqja e parë në Sanity. Publiko vetëm skedarë të verifikuar dhe përjashto hyrjet pa origjinal të përdorshëm.

Faqja lexon vetëm metadatat e katalogut në nisje. Kopertinat WebP ngarkohen pranë zonës së dukshme. PDF-ja hapet drejtpërdrejt nga CDN-ja e Sanity në një skedë të re kur zgjidhet libri.

Çdo dosje shfaq librat e vet dhe të nëndosjeve të saj. Zgjidh një nëndosje për ta ngushtuar listën ose përdor shtegun për t’u kthyer te dosja kryesore. Kërkimi dhe filtri i vitit vazhdojnë të zbatohen gjatë navigimit. Kërkimi përdor titullin dhe shtegun e dosjes. Shtyp `/` për ta fokusuar. Filtrat e koleksionit, lëndës dhe vitit në titull mund të kombinohen. Viti merret nga emri i skedarit kur shënohet aty. Adresa e faqes ruan kërkimin, filtrat, renditjen dhe pamjen me kopertina ose listë.

Pamja përdor përshtatje HTML/CSS të komponentëve Card, Input dhe Button të shadcn/ui për runtime-in statik. Licenca e komponentëve gjendet te `vendor/shadcn/LICENSE`.

## API-të

| Endpoint | Çfarë bën |
| --- | --- |
| `/api/auth` | Hap, verifikon ose mbyll sesionin |
| `/api/registry` | Jep regjistrin e validuar të barnave |
| `/api/drug-search` | Kërkim i kufizuar në server |
| `/api/dosage` | Jep dozologjinë dhe kartelat klinike |
| `/api/icd` | Jep të dhënat ICD dhe laboratorike |
| `/api/protocol-document` | Jep dokumentin e një protokolli |
| `/api/media` | Liston, ngarkon ose fshin media publike në Vercel Blob |
| `/api/gemini-prescription` | Sugjerime opsionale për fushat që mungojnë në recetë |

Endpoint-et private përdorin `Cache-Control: private, no-store`; autentikimi dhe përgjigjet e AI-së nuk ruhen në cache.

## Konfigurimi

Kopjo `.env.example` në konfigurimin e ambientit të Vercel-it. Minimumi i nevojshëm:

```text
SESSION_SECRET=<vlerë e rastësishme, së paku 32 karaktere>
GOOGLE_CLIENT_ID=<Google Web Client ID>
MEDINDEX_SUPABASE_URL=https://ftuchtmolddhhsdcwnqe.supabase.co
MEDINDEX_SUPABASE_PUBLISHABLE_KEY=<publishable key>
MEDINDEX_SUPABASE_SECRET_KEY=<server-only secret key>
```

Për Media Library, lidhe një **Public Vercel Blob store** me projektin `barnat`. Vercel krijon automatikisht:

```text
BLOB_READ_WRITE_TOKEN=<tokeni i menaxhuar nga Vercel>
```

`ACCESS_CODE` ose `ACCESS_CODE_SCRYPT` mund të përdoret vetëm si hyrje emergjente e pronarit; llogaritë normale autorizohen nga profili live në Supabase. `GEMINI_API_KEY` dhe parametrat e sinkronizimit janë opsionalë. Sekretet nuk duhet të futen në skedarët e frontend-it apo në Git.

Supabase është i vetmi database/runtime provider. Neon nuk përdoret nga aplikacioni, build-i ose komandat e publikimit. Emri historik `lib/neon-data-api.js` mbetet vetëm si adapter kompatibil dhe testet garantojnë se asnjë flag ambienti nuk mund ta riaktivizojë Neon-in.

Regjistrimet e reja krijohen `pending`. Para shqyrtimit duhet të dërgohet një PDF/JPEG/PNG profesional deri në 3 MB. Dokumenti ruhet në bucket privat, admini e hap vetëm me URL 60-sekondëshe dhe çdo hapje auditohet. Aktivizimi pa dokument bllokohet në transaksionin e databazës.

## Offline dhe internet i dobët

- Pas vizitës së parë të autentikuar ruhen faqet, asetet kryesore dhe dataset-et klinike të lejuara.
- Faqja shfaq kopjen lokale menjëherë dhe rifreskon të dhënat në prapavijë kur rrjeti është i disponueshëm.
- Receta mund të formatohet lokalisht; AI dhe Media Library kërkojnë internet.
- Dalja nga llogaria fshin cache-et dhe të dhënat private lokale.
- Një instalim i ri pa vizitë të parë online nuk mund të ketë ende dataset-et private.

## Përditësimi i të dhënave

```bash
pnpm sync:protocols
pnpm sync:supabase
pnpm sync:all
```

Këto komanda ndryshojnë të dhëna klinike dhe duhen ekzekutuar vetëm me kredencialet e duhura. Pas sinkronizimit, ekzekuto gjithmonë `pnpm test`.

## Shënim klinik

Përmbajtja ndihmon kërkimin dhe dokumentimin. Ajo nuk zëvendëson SmPC-në, fletëudhëzimin zyrtar, protokollet e institucionit apo gjykimin klinik. Statusi i burimit duhet kontrolluar para përdorimit.
