# Antibiotikët · burimet sipas formës dhe indikacionit

Te [çështja #692](https://github.com/diellzarabushaj-source/barnat-/issues/692), pesë çiftet e mëposhtme plotësojnë referencat krahasuese për të rritur. Secili rresht lidhet me dokumentin e huaj që përshkruan formën dhe indikacionin. Këto përmbledhje nuk krijojnë signaturë, nuk aktivizojnë llogaritjen automatike dhe nuk ndryshojnë eksportin ose statusin e miratimit klinik.

| Indikacioni | Dokumenti dhe forma | Kufiri i referencës |
| --- | --- | --- |
| Sëmundja Lyme | [Amoksicilinë, kapsulë e fortë 500 mg · SmPC 4.2](https://www.medicines.org.uk/emc/product/13501/smpc) | Vetëm faza e hershme, ≥40 kg dhe funksion renal normal. Faza e vonshme me përfshirje sistemike ka skemë tjetër. |
| Profilaksi e endokarditit | [Amoksicilinë, kapsulë e fortë 500 mg · SmPC 4.2](https://www.medicines.org.uk/emc/product/13501/smpc) | Dozë e vetme para procedurës, ≥40 kg dhe funksion renal normal. Mjeku verifikon rrezikun kardiak dhe procedurën për të cilën indikohet profilaksia. |
| Infeksione bakteriale të jashtme të syrit | [Levofloksacinë, solucion okular 5 mg/mL · SmPC 4.1–4.2](https://www.medicines.org.uk/emc/product/10520/smpc) | Vetëm për sy dhe mikroorganizma të ndjeshëm. Për Levoximed 0,5% duhen kontrolluar përqendrimi dhe përdorimi okular në dokumentin vendor. Referenca nuk zbatohet për veshin ose tabletën me të njëjtin emër. |
| Inflamacioni dhe profilaksia e infeksionit në kirurgjinë e kataraktit | [Tobramicinë 3 mg/mL dhe deksametazon 1 mg/mL, suspension okular · SmPC 4.1–4.4](https://www.medicines.org.uk/emc/product/15924/smpc) | Vetëm regjimi bazë për të rritur, nën mbikëqyrjen e okulistit. Duhet kontrolluar rendi i përbërësve, ulja graduale e shpeshtësisë dhe presioni intraokular. Pomada përjashtohet. |
| Akne vulgaris | [Nadifloksacinë, krem 1% · AEMPS 4.1–4.6](https://cima.aemps.es/cima/dochtml/ft/64291/FichaTecnica_64291.html) | Vetëm forma inflamatore e lehtë ose mesatare. Nuk përdoret gjatë gjidhënies ose nën fashë okluzive. |

## Cefpodoksima

Për tabletat e veshura me film 100 dhe 200 mg, burimi është [DailyMed · Dosage and Administration](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ce5646cb-a450-4c2c-8499-6ecf71b12b0e). Katalogu ruan kufirin konservator nga 13 vjeç për këto tableta, ndonëse tabela e burimit fillon në 12 vjeç. Kufizimet vlejnë për faringjit ose tonsilit nga *S. pyogenes* i ndjeshëm dhe për sinusit maksilar akut bakterial. Skemat standarde kërkojnë rishikim në insuficiencë renale të rëndë ose hemodializë. Dokumenti i tabletave nuk zgjidh mospërputhjet për [suspensionin TRIDOX](antibiotics-verification-20261219.md).

## Çfarë mbetet për t’u verifikuar

Këto burime nuk konfirmojnë autorizimin aktual në Kosovë, barasvlershmërinë e produktit vendor ose mundësinë e ndarjes së tabletës. Mjeku duhet të kontrollojë fletëudhëzimin vendor, funksionin renal dhe kushtet e tjera të monografisë. Aplikacioni nuk i mat këta parametra. [Matrica e signaturave](antibiotics-signature.md) përshkruan veçmas skemat që japin tekst për verifikim.

Kontrollet lokale `node tests/antibiotics-dose-references-test.js` dhe `node tests/antibiotics-choice-calculator-test.js` krahasojnë referencat me rastet e ruajtura dhe kontrollojnë përjashtimet. Nuk rilexojnë dokumentet e jashtme.
