# Antibiotikët në DRx · kontrolli i 19 dhjetorit 2026

**Dozat janë referenca të burimeve. Asnjë produkt nuk ka miratim klinik lokal për llogaritje automatike.**

## Çfarë u kontrollua

- Krahasimi vetëm për lexim i fletëve Antibiotiket, Produktet, Indikacionet, Burimet, Fjalori indikacioneve dhe Dozimi Mayo me kopjen e 02.11.2026 dha 47 680 qeliza të njëjta. Te Mayo titujt e kolonave fillojnë në rreshtin 4. U krahasuan vlerat e shfaqura, me qelizat bosh të njëvlershme. Skripti lokal kontrollon kopjen dhe aplikacionin. Krahasimi i drejtpërdrejtë me Google Sheets është dokumentuar në [raportin e 16 dhjetorit](antibiotics-verification-20261216.md).
- SHA-256 i kopjes së krahasuar është `6738d5dcf112e1444362bbd392dfc979ae0a8e9a7bad038fe90e704538be7b9c`.
- 135 kontekste të substancës dhe kodit ATC, 660 produkte aktive sipas eksportit dhe 47 vetëm historike. Asnjë produkt nuk ka datë të konfirmuar të verifikimit në regjistrin aktual të AKPPM.
- 89 kontekste kanë të paktën një indikacion me formë dhe rrugë të përputhshme. Për 46 të tjera nuk shfaqet një lidhje e tillë. Janë 54 çifte me dozë në listë për 19 nga 148 indikacionet e fjalorit.
- U krahasuan skemat e paraqitura në 21 profile me tabelat përkatëse të NICE dhe referencat shtesë me DailyMed dhe CDC. Për ceftazidimën Qilu 1 g u kontrollua veçmas [SmPC i AEMPS, seksioni 4.2](https://cima.aemps.es/cima/dochtml/ft/83901/FT_83901.html). Ky profil nuk transferohet te CEFIN.
- Nga 290 rreshtat historikë të Mayo, 197 janë të bllokuar dhe 93 në rishikim. Krahasimi me fletën nuk vërteton vlefshmërinë klinike të këtyre skemave. Vlerat numerike të bllokuara nuk shfaqen si doza.
- U kontrolluan 2835 kombinime të filtrave të alergjisë me katalogun. Filtri i beta-laktamëve është konservator. Nuk kontrollohen të gjithë eksipientët, lloji i reaksionit ose ndërveprimet e pacientit. [CDC](https://www.cdc.gov/std/treatment-guidelines/penicillin-allergy.htm).

## Rishikimi i skemave historike më 19 dhjetor

U krahasuan 93 rreshtat e hapur me 18 faqet e Mayo Clinic për indikacionin, formën, grupmoshën, dozën, shpeshtësinë dhe kohëzgjatjen kur jepet. Skripti kontrollon përputhjen e të dhënave lokale dhe kufizimet e shfaqjes. Nuk rilexon faqet e jashtme.

- 48 rreshta nuk kanë lidhje me një indikacion të përcaktuar. Këtu përfshihen M054–M056 për cefaleksinën. Burimi aktual nuk konfirmon të gjitha hollësitë e dozës dhe kohëzgjatjes së arkivuar.
- M114 dhe M115 për infeksionin MAC kërkojnë tableta azitromicine 600 mg. Në eksport mungon ajo fortësi.
- M093, M096, M194 dhe M195 tregojnë paralajmërim dhe lidhje me burimet. Udhëzimet numerike janë fshehur për shkak të mospërputhjeve të përshkruara më poshtë.
- 39 rreshta mund të lexohen si referenca numerike në detaje. Këta numra janë të ndryshëm nga çiftet e listës së shpejtë, e cila përdor burime të tjera.

| Mayo Clinic | Rreshtat e shqyrtuar | Me vlera numerike në detaje |
|---|---|---:|
| [Amoxicillin / clavulanate · PO](https://www.mayoclinic.org/drugs-supplements/amoxicillin-and-clavulanate-oral-route/description/drg-20072709) | M009, M010, M011, M012, M013, M014, M015, M016, M017 | 0 |
| [Amoxicillin · PO](https://www.mayoclinic.org/drugs-supplements/amoxicillin-oral-route/description/drg-20075356) | M001, M002, M003, M004, M005, M006, M007 | 2 |
| [Azithromycin · PO](https://www.mayoclinic.org/drugs-supplements/azithromycin-oral-route/description/drg-20072362) | M106, M107, M108, M109, M110, M111, M112, M114, M115 | 3 |
| [Cefdinir · PO](https://www.mayoclinic.org/drugs-supplements/cefdinir-oral-route/description/drg-20073288) | M098, M099, M100, M101 | 0 |
| [Cefixime · PO](https://www.mayoclinic.org/drugs-supplements/cefixime-oral-route/description/drg-20073374) | M084, M085, M086, M087 | 0 |
| [Cefpodoxime · PO](https://www.mayoclinic.org/drugs-supplements/cefpodoxime-oral-route/description/drg-20073381) | M088, M089, M091, M092, M093, M094, M095, M096, M097 | 6 |
| [Cefuroxime · IV / IM](https://www.mayoclinic.org/drugs-supplements/cefuroxime-injection-route-intravenous-route/description/drg-20062607) | M063 | 0 |
| [Cefuroxime · PO](https://www.mayoclinic.org/drugs-supplements/cefuroxime-oral-route/description/drg-20073295) | M059, M061, M062 | 0 |
| [Cephalexin · PO](https://www.mayoclinic.org/drugs-supplements/cephalexin-oral-route/description/drg-20073325) | M054, M055, M056 | 0 |
| [Ciprofloxacin · PO](https://www.mayoclinic.org/drugs-supplements/ciprofloxacin-oral-route/description/drg-20072288) | M172, M175, M176, M178 | 3 |
| [Clarithromycin · PO](https://www.mayoclinic.org/drugs-supplements/clarithromycin-oral-route/description/drg-20067672) | M119, M120, M121, M122, M123, M124, M125, M126 | 6 |
| [Doxycycline · PO](https://www.mayoclinic.org/drugs-supplements/doxycycline-oral-route/description/drg-20068229) | M221, M222, M223, M224, M225, M227, M228, M230 | 3 |
| [Erythromycin · PO](https://www.mayoclinic.org/drugs-supplements/erythromycin-oral-route/description/drg-20075495) | M260, M261, M262 | 0 |
| [Fosfomycin · PO](https://www.mayoclinic.org/drugs-supplements/fosfomycin-oral-route/description/drg-20063920) | M257 | 1 |
| [Levofloxacin · PO](https://www.mayoclinic.org/drugs-supplements/levofloxacin-oral-route/description/drg-20064518) | M183, M184, M188, M189 | 4 |
| [Metronidazole · PO](https://www.mayoclinic.org/drugs-supplements/metronidazole-oral-route/description/drg-20064745) | M268, M269, M270, M271 | 3 |
| [Nitrofurantoin · PO](https://www.mayoclinic.org/drugs-supplements/nitrofurantoin-oral-route/description/drg-20065102) | M191, M192, M193, M194, M195 | 3 |
| [Trimethoprim / sulfamethoxazole · PO](https://www.mayoclinic.org/drugs-supplements/sulfamethoxazole-and-trimethoprim-oral-route/description/drg-20071899) | M133, M134, M139, M140, M149, M150, M151 | 5 |

## Dallime që ndikojnë në përzgjedhjen e produktit

Dokumentet e tregjeve të tjera ndihmojnë në identifikimin e mospërputhjeve. Autorizimi dhe dokumenti vendor i produktit mbeten për t’u konfirmuar.

- TRIDOX 40 mg/5 mL ka dallime për moshën, dozën dhe maksimumin midis [ALIMS, pika 4.2](https://www.alims.gov.rs/doc_file/lekovi/smpc/515-01-04606-21-001.pdf) dhe [DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=edf589b2-f796-4522-a5e6-2bd0a833922f).
- Për PiYELOSEPTYL 25 mg/5 mL, kufiri i moshës në Mayo dhe kohëzgjatja për cistitin në [NICE NG109](https://www.nice.org.uk/guidance/ng109/chapter/Recommendations) ndryshojnë nga [dokumenti i Biofarma, pika 4.2](https://www.biofarma.com.tr/upload/Piyeloseptyl-Oral-Suspansiyon-100-ml_KUB.pdf). [MHRA](https://www.gov.uk/drug-safety-update/nitrofurantoin-now-contraindicated-in-most-patients-with-an-estimated-glomerular-filtration-rate-egfr-of-less-than-45-ml-min-1-73m2) kufizon përdorimin e nitrofurantoinës sipas vendit të infeksionit dhe funksionit renal.
- MEZYL 125 mg/5 mL nuk përputhet me suspensionin 100 mg/mL të [Mayo Clinic](https://www.mayoclinic.org/drugs-supplements/metronidazole-oral-route/description/drg-20064745). Skema e arkivuar për formën e ngurtë ruhet veçmas.
- Për fosfomicinën M257–M259 kufizohen te cistiti. Për H. pylori shfaqet kujtesa për ndjeshmërinë ndaj klaritromicinës sipas [ACG](https://gi.org/wp-content/uploads/2025/01/ACG-Hpylori-Guidelines-Highlights-2024-FINAL.pdf.pdf).
- Për ko-trimoksazolin, rendi i emrave te BACTRE në eksport nuk ndjek rendin e masave. Përbërësit dhe sasitë paraqiten veçmas sipas [TrePharm](https://trepharm.com/rx-products/) dhe [Atabay për Trimoks Fort](https://www.atabay.com/wp-content/uploads/2022/02/TRIMOKS-FORT-KT.pdf). Të dhënat e [DailyMed](https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f59d0c04-9c66-4d53-a0e1-cb55570deb62) ndihmojnë në dallimin e tabletës së zakonshme nga ajo DS. Titulli i përbashkët nuk e ndryshon produktin origjinal.

## Dozat e dukshme në listë

“Po” tregon të paktën një skemë të kufizuar nga mosha, indikacioni, forma ose konteksti i burimit. Shenja “—” tregon mungesën e një doze të lidhur. Nuk shpreh kundërindikacion. Asnjë rresht nuk garanton disponueshmëri në Kosovë.

¹ Për disa profile urinare kufiri është 16 vjeç. Referencat nga 16 vjeç nuk zbatohen automatikisht për moshat më të vogla. Për këmbën diabetike nën 18 vjeç kërkohet këshillë specialistike sipas NG19 pika 1.6.9.

| Substanca | Indikacioni | Të rritur | Fëmijë ose adoleshentë | Burimet |
|---|---|---|---|---|
| Amoxicillin | Otit media akut | — | Po | [NG91](https://www.nice.org.uk/guidance/ng91/chapter/Recommendations) |
| Amoxicillin | Pneumoni e fituar në komunitet | Po | Po | [NG250](https://www.nice.org.uk/guidance/ng250/chapter/Recommendations) |
| Amoxicillin | Cistit akut | — | Po | [NG109](https://www.nice.org.uk/guidance/ng109/chapter/Recommendations) |
| Amoxicillin | Përkeqësim akut i sëmundjes pulmonare obstruktive kronike | Po | — | [NG114](https://www.nice.org.uk/guidance/ng114/chapter/Recommendations) |
| Amoxicillin | Cistit akut i pakomplikuar | — | Po | [NG109](https://www.nice.org.uk/guidance/ng109/chapter/Recommendations) |
| Amoxicillin + Clavulanic acid | Sinusit akut bakterial | Po | Po | [NG79](https://www.nice.org.uk/guidance/ng79/chapter/Recommendations) |
| Amoxicillin + Clavulanic acid | Otit media akut | — | Po | [NG91](https://www.nice.org.uk/guidance/ng91/chapter/Recommendations) |
| Amoxicillin + Clavulanic acid | Celulit bakterial | — | Po | [NG141](https://www.nice.org.uk/guidance/ng141/chapter/Recommendations) |
| Amoxicillin + Clavulanic acid | Pielonefrit akut | Po | Shih moshën¹ | [NG111](https://www.nice.org.uk/guidance/ng111/chapter/Recommendations) |
| Azithromycin | Faringjit | Po | Po | [DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db52b91e-79f7-4cc1-9564-f2eee8e31c45) |
| Azithromycin | Tonsilit | Po | Po | [DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db52b91e-79f7-4cc1-9564-f2eee8e31c45) |
| Cefalexin | Pielonefrit akut | Po | Shih moshën¹ | [NG111](https://www.nice.org.uk/guidance/ng111/chapter/Recommendations) |
| Cefalexin | Cistit akut | — | Po | [NG109](https://www.nice.org.uk/guidance/ng109/chapter/Recommendations) |
| Cefalexin | Cistit akut i pakomplikuar | — | Po | [NG109](https://www.nice.org.uk/guidance/ng109/chapter/Recommendations) |
| Cefpodoxime | Sinusit bakterial | Po | Po | [DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=edf589b2-f796-4522-a5e6-2bd0a833922f) · [ALIMS](https://www.alims.gov.rs/doc_file/lekovi/smpc/515-01-04606-21-001.pdf) |
| Cefpodoxime | Faringjit | Po | Po | [DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=edf589b2-f796-4522-a5e6-2bd0a833922f) · [ALIMS](https://www.alims.gov.rs/doc_file/lekovi/smpc/515-01-04606-21-001.pdf) |
| Cefpodoxime | Tonsilit | Po | Po | [DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=edf589b2-f796-4522-a5e6-2bd0a833922f) · [ALIMS](https://www.alims.gov.rs/doc_file/lekovi/smpc/515-01-04606-21-001.pdf) |
| Ciprofloxacin | Pielonefrit akut | Po | Shih moshën¹ | [NG111](https://www.nice.org.uk/guidance/ng111/chapter/Recommendations) |
| Clarithromycin | Pneumoni e fituar në komunitet | Po | Po | [NG250](https://www.nice.org.uk/guidance/ng250/chapter/Recommendations) |
| Clarithromycin | Otit media akut | — | Po | [NG91](https://www.nice.org.uk/guidance/ng91/chapter/Recommendations) |
| Clarithromycin | Sinusit akut bakterial | Po | Po | [NG79](https://www.nice.org.uk/guidance/ng79/chapter/Recommendations) |
| Clarithromycin | Faringjit streptokoksik | Po | Po | [NG84](https://www.nice.org.uk/guidance/ng84/chapter/Recommendations) |
| Clarithromycin | Tonsilit streptokoksik | Po | Po | [NG84](https://www.nice.org.uk/guidance/ng84/chapter/Recommendations) |
| Clarithromycin | Celulit bakterial | Po | Po | [NG141](https://www.nice.org.uk/guidance/ng141/chapter/Recommendations) |
| Clarithromycin | Impetigo | Po | Po | [NG153](https://www.nice.org.uk/guidance/ng153/chapter/Recommendations) |
| Clarithromycin | Ekzemë / dermatit me infeksion bakterial sekondar | Po | Po | [NG190](https://www.nice.org.uk/guidance/ng190/chapter/Recommendations) |
| Clarithromycin | Përkeqësim akut i sëmundjes pulmonare obstruktive kronike | Po | — | [NG114](https://www.nice.org.uk/guidance/ng114/chapter/Recommendations) |
| Clarithromycin | Infeksion i këmbës diabetike pa osteomielit shoqërues | Po | — | [NG19](https://www.nice.org.uk/guidance/ng19/chapter/Recommendations) |
| Doxycycline | Sinusit akut bakterial | Po | Po | [NG79](https://www.nice.org.uk/guidance/ng79/chapter/Recommendations) |
| Doxycycline | Pneumoni e fituar në komunitet | Po | Po | [NG250](https://www.nice.org.uk/guidance/ng250/chapter/Recommendations) |
| Doxycycline | Celulit bakterial | Po | — | [NG141](https://www.nice.org.uk/guidance/ng141/chapter/Recommendations) |
| Doxycycline | Përkeqësim akut i sëmundjes pulmonare obstruktive kronike | Po | — | [NG114](https://www.nice.org.uk/guidance/ng114/chapter/Recommendations) |
| Doxycycline | Infeksion i këmbës diabetike pa osteomielit shoqërues | Po | — | [NG19](https://www.nice.org.uk/guidance/ng19/chapter/Recommendations) |
| Erythromycin | Otit media akut | — | Po | [NG91](https://www.nice.org.uk/guidance/ng91/chapter/Recommendations) |
| Erythromycin | Sinusit akut bakterial | Po | Po | [NG79](https://www.nice.org.uk/guidance/ng79/chapter/Recommendations) |
| Erythromycin | Faringjit streptokoksik | Po | Po | [NG84](https://www.nice.org.uk/guidance/ng84/chapter/Recommendations) |
| Erythromycin | Tonsilit streptokoksik | Po | Po | [NG84](https://www.nice.org.uk/guidance/ng84/chapter/Recommendations) |
| Erythromycin | Pneumoni e fituar në komunitet | Po | Po | [NG250](https://www.nice.org.uk/guidance/ng250/chapter/Recommendations) |
| Erythromycin | Celulit bakterial | Po | Po | [NG141](https://www.nice.org.uk/guidance/ng141/chapter/Recommendations) |
| Erythromycin | Impetigo | Po | Po | [NG153](https://www.nice.org.uk/guidance/ng153/chapter/Recommendations) |
| Erythromycin | Ekzemë / dermatit me infeksion bakterial sekondar | Po | Po | [NG190](https://www.nice.org.uk/guidance/ng190/chapter/Recommendations) |
| Erythromycin | Infeksion i këmbës diabetike pa osteomielit shoqërues | Po | — | [NG19](https://www.nice.org.uk/guidance/ng19/chapter/Recommendations) |
| Fosfomycin | Cistit akut | Po | Shih moshën¹ | [NG109](https://www.nice.org.uk/guidance/ng109/chapter/Recommendations) |
| Fosfomycin | Cistit akut i pakomplikuar | Po | Shih moshën¹ | [NG109](https://www.nice.org.uk/guidance/ng109/chapter/Recommendations) |
| Fusidic acid | Impetigo | Po | Po | [NG153](https://www.nice.org.uk/guidance/ng153/chapter/Recommendations) |
| Metronidazole | Amebiazë intestinale akute | Po | — | [DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4920fcf7-5ceb-46e9-82e0-dc508900bb91) · [CDC](https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/travelers-diarrhea.html) |
| Metronidazole | Absces amebik i mëlçisë | Po | — | [DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4920fcf7-5ceb-46e9-82e0-dc508900bb91) · [CDC](https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/travelers-diarrhea.html) |
| Metronidazole | Trikomoniazë | Po | — | [CDC](https://www.cdc.gov/std/treatment-guidelines/trichomoniasis.htm) |
| Mupirocin | Impetigo | Po | Po | [NG153](https://www.nice.org.uk/guidance/ng153/chapter/Recommendations) |
| Nitrofurantoin | Cistit akut | Po | Shih moshën¹ | [NG109](https://www.nice.org.uk/guidance/ng109/chapter/Recommendations) |
| Nitrofurantoin | Cistit akut i pakomplikuar | Po | Shih moshën¹ | [NG109](https://www.nice.org.uk/guidance/ng109/chapter/Recommendations) |
| Phenoxymethylpenicillin | Faringjit streptokoksik | Po | Po | [NG84](https://www.nice.org.uk/guidance/ng84/chapter/Recommendations) |
| Phenoxymethylpenicillin | Sinusit akut bakterial | Po | Po | [NG79](https://www.nice.org.uk/guidance/ng79/chapter/Recommendations) |
| Phenoxymethylpenicillin | Tonsilit streptokoksik | Po | Po | [NG84](https://www.nice.org.uk/guidance/ng84/chapter/Recommendations) |

## Produkte të përjashtuara nga lidhja me dozën

Në eksport 25 produkte kishin paqartësi. U izoluan edhe cefaleksina me numër të përbashkët me kloramfenikolin dhe PANKLAV me fortësi të shkruar në mënyrë të paqartë. [Lista e çmimeve e MSh 2025, rreshtat 285 dhe 315](https://msh.rks-gov.net/wp-content/uploads/2025/04/Vendi67762598.2976.pdf) përsërit të njëjtin numër për dy barna. Kërkohet konfirmim nga regjistri aktual dhe dokumenti origjinal i produktit. CEFEXEL 400 mg me të njëjtin numër ka dy paketime të ndryshme, me 5 dhe 10 kapsula. Të dyja ruhen.

| Rreshti | Produkti | Fortësia në eksport | MA/RMA | Arsyeja |
|---|---|---|---|---|
| 199 | AMOKLAVIN BID | 200 mg+28 mg | RMA-3529/28/09/2023 | Përbërja origjinale nuk konfirmon identitetin që sugjeron ATC; kërkohet dokumenti i produktit. |
| 390 | AVEGGIO | 875 mg+125 mg | RMA-3327/23/03/2023 | Përbërja origjinale nuk konfirmon identitetin që sugjeron ATC; kërkohet dokumenti i produktit. |
| 490 | Betaklav® | 500 mg+125 mg | RMA-3395/11/05/2023 | Përbërja origjinale nuk konfirmon identitetin që sugjeron ATC; kërkohet dokumenti i produktit. |
| 489 | Betaklav® | 875 mg+125 mg | RMA-3394/11/05/2023 | Përbërja origjinale nuk konfirmon identitetin që sugjeron ATC; kërkohet dokumenti i produktit. |
| 491 | Betaklav® | (400 mg+57 mg)/5 ml | RMA-3396/11/05/2023 | Përbërja origjinale nuk konfirmon identitetin që sugjeron ATC; kërkohet dokumenti i produktit. |
| 3091 | PANKLAV | 50 0mg+125 mg | RMA-02663/02/09/2026 | Fortësia ka shifra të ndara në eksport. Kontrollo dokumentin origjinal. |
| 1117 | DEVAPEN | 800000 IU | RMA-02150/22/11/2024 | Përbërja origjinale nuk konfirmon identitetin që sugjeron ATC; kërkohet dokumenti i produktit. \| Përbërës shtesë / formulim specifik: mos përdor skemën e monokomponentit. |
| 1990 | IECILLINE 800.000 IU vial | 600000 IU+200000 IU | RMA-04706/28/05/2024 | Përbërja origjinale nuk konfirmon identitetin që sugjeron ATC; kërkohet dokumenti i produktit. \| Përbërës shtesë / formulim specifik: mos përdor skemën e monokomponentit. |
| 734 | CEFALEXIN ALKALOID ® | 250 mg/5 ml | PMA-181/20/03/2017 | I njëjti numër figuron për cefaleksinë dhe kloramfenikol. Verifiko autorizimin te AKPPM. |
| 726 | CEFACLOR ALKALOID ® | 125 mg/5 ml | PMA-141/06/03/2017 | Përbërja origjinale nuk konfirmon identitetin që sugjeron ATC; kërkohet dokumenti i produktit. \| Përbërës shtesë / formulim specifik: mos përdor skemën e monokomponentit. |
| 2479 | MEDAXONE | 1 g | RMA-2586/04/11/2021 | Përbërja origjinale nuk konfirmon identitetin që sugjeron ATC; kërkohet dokumenti i produktit. \| Përbërës shtesë / formulim specifik: mos përdor skemën e monokomponentit. |
| 750 | CEFTAGES | 1 g / 3,5 ml | MA-08262/08/05/2024 | Përbërës shtesë / formulim specifik: mos përdor skemën e monokomponentit. |
| 1700 | FRINEG | 1 g/3.5 ml | RMA-3217/24/01/2023 | Përbërës shtesë / formulim specifik: mos përdor skemën e monokomponentit. |
| 3700 | SIRTAP | 1 g/3.5 ml | MA-00437/24/01/2024 | Përbërës shtesë / formulim specifik: mos përdor skemën e monokomponentit. |
| 797 | CHLORAMPHENICOL ALKALOID ® | 5 % | PMA-181/20/03/2017 | Forma emulsion në kolonën e formës dhe ointment në paketim nuk përputhen; kërkohet verifikim. I njëjti numër figuron për cefaleksinë dhe kloramfenikol. Verifiko autorizimin te AKPPM. |
| 779 | Cervugid | 200 mg+500 mg+660000 IU+15 mg | RMA-3421/13/06/2023 | ATC jo i plotë në eksport; mos e plotëso me supozim. |
| 2515 | Meliora | 200 mg+500 mg+660000 IU+15 mg | RMA-3159/09/12/2022 | ATC jo i plotë në eksport; mos e plotëso me supozim. |
| 3011 | Orcipol | 500 mg+500 mg | RMA-2954/26/08/2022 | Përbërës shtesë / formulim specifik: mos përdor skemën e monokomponentit. |
| 2335 | Locacort | (0.2 mg+30 mg)/1 g | MA-0250/18/07/2023 | Forma e eksportit nuk konfirmon përdorimin sy/vesh të ATC. |
| 1141 | Dexamethason Neomycin Polymixin | 5 mg / Dropper Bottle | MA-08834/13/11/2025 | Fortësia e eksportit nuk ndan qartë të gjithë përbërësit; kërkohet dokumenti i produktit. |
| 2466 | MAXITROL | (500 IU+6000 IU)/1 ml | RMA-3256/13/02/2023 | Fortësia e eksportit nuk ndan qartë të gjithë përbërësit; kërkohet dokumenti i produktit. |
| 3035 | Ottoduo | 1mg/ml + 3mg/ml | MA-0319/15/09/2023 | Rendi i përbërësve / fortësive në eksport kërkon kontroll; mos i cakto fortësitë me supozim. |
| 1727 | FURASOL® | 100 mg | RMA-47696/10/12/2024 | ATC / forma e përdorimit kërkojnë verifikim të produktit lokal. |
| 1721 | FURAGIN® | 50 mg | RMA-47700/19/11/2024 | ATC jo i plotë në eksport; mos e plotëso me supozim. |
| 1725 | Furamag® | 25 mg | RMA-47699/19/11/2024 | ATC jo i plotë në eksport; mos e plotëso me supozim. |
| 1726 | Furamag® | 50 mg | RMA-47698/19/11/2024 | ATC jo i plotë në eksport; mos e plotëso me supozim. |
| 4444 | Zifex complex | 500 mg+100000 IU+65000 IU+15 mg | RMA-02516/02/12/2025 | ATC jo i plotë në eksport; mos e plotëso me supozim. |

## Mbulimi për çdo substancë dhe ATC

Dy kolonat e fundit numërojnë indikacionet me të paktën një dozë në listë për atë grupmoshë. Një indikacion mund të hyjë në të dyja kolonat.

| Substanca | ATC | Produkte | Për verifikim | Indikacione të lidhura | Të rritur | Fëmijë ose adoleshentë |
|---|---|---:|---:|---:|---:|---:|
| Amikacin | J01GB06 | 4 | 0 | 4 | 0 | 0 |
| Amoxicillin | J01CA04 | 32 | 0 | 17 | 2 | 4 |
| Amoxicillin | J01CR02 | 5 | 5 | 0 | 0 | 0 |
| Amoxicillin + Clavulanic acid | J01CR02 | 41 | 1 | 11 | 2 | 4 |
| Ampicillin | J01CA01 | 6 | 0 | 0 | 0 | 0 |
| Avibactam + Ceftazidime | J01DD52 | 1 | 0 | 4 | 0 | 0 |
| Azithromycin | J01FA10 | 34 | 0 | 2 | 2 | 2 |
| Bacitracin + Neomycin | D06AX04 | 1 | 0 | 3 | 0 | 0 |
| Bacitracin + Neomycin | D06AX54 | 3 | 0 | 6 | 0 | 0 |
| Benzathine benzylpenicillin | J01CE08 | 4 | 0 | 0 | 0 | 0 |
| Benzocaine + Hydrocortisone + Tetracycline | C05AA01 | 1 | 0 | 3 | 0 | 0 |
| Benzocaine + Hydrocortisone + Tetracycline | C05AX03 | 1 | 0 | 1 | 0 | 0 |
| Benzocaine + Tyrothricin | R02AB02 | 1 | 0 | 0 | 0 | 0 |
| Benzylpenicillin | J01CE01 | 2 | 0 | 0 | 0 | 0 |
| Benzylpenicillin potassium + Procaine benzylpenicillin | J01CE01 | 2 | 2 | 0 | 0 | 0 |
| Betamethasone + Chloramphenicol | S01CA05 | 2 | 0 | 0 | 0 | 0 |
| Betamethasone + Clotrimazole + Gentamicin | D07CC01 | 2 | 0 | 1 | 0 | 0 |
| Betamethasone + Fusidic acid | D07CC01 | 3 | 0 | 1 | 0 | 0 |
| Betamethasone + Gentamicin | D07CC01 | 9 | 0 | 1 | 0 | 0 |
| Betamethasone + Gentamicin | S03CA06 | 1 | 0 | 0 | 0 | 0 |
| Betamethasone + Gentamicin + Salicylic acid | D07XC01 | 1 | 0 | 0 | 0 | 0 |
| Bismuth subcitrate potassium + Metronidazole + Tetracycline | A02BD08 | 1 | 0 | 1 | 0 | 0 |
| Cefaclor | J01DC04 | 14 | 0 | 8 | 0 | 0 |
| Cefadroxil | J01DB05 | 2 | 0 | 5 | 0 | 0 |
| Cefalexin | J01DB01 | 6 | 1 | 8 | 1 | 3 |
| Cefazolin | J01DB04 | 3 | 0 | 9 | 0 | 0 |
| Cefcalor monohydrate eq. to cefaclo125mg | J01DC04 | 1 | 1 | 0 | 0 | 0 |
| Cefdinir | J01DD15 | 2 | 0 | 0 | 0 | 0 |
| Cefepime | J01DE01 | 8 | 0 | 6 | 0 | 0 |
| Cefixime | J01DD08 | 20 | 0 | 5 | 0 | 0 |
| Cefotaxime | J01DD01 | 2 | 0 | 0 | 0 | 0 |
| Cefpodoxime | J01DD13 | 4 | 0 | 8 | 3 | 3 |
| Cefradine | J01DB09 | 2 | 0 | 0 | 0 | 0 |
| Cefriaxone sodium | J01DD04 | 1 | 1 | 0 | 0 | 0 |
| Ceftazidime | J01DD02 | 2 | 0 | 10 | 0 | 0 |
| Ceftriaxone | J01DD04 | 44 | 0 | 12 | 0 | 0 |
| Ceftriaxone + Lidocaine | J01DD04 | 3 | 3 | 0 | 0 | 0 |
| Cefuroxime | J01DC02 | 15 | 0 | 10 | 0 | 0 |
| Chloramphenicol | D06AX02 | 2 | 1 | 0 | 0 | 0 |
| Chloramphenicol | S01AA01 | 4 | 0 | 1 | 0 | 0 |
| Chloramphenicol + Dexamethasone | S01CA01 | 1 | 0 | 0 | 0 | 0 |
| Chloramphenicol + Hydrocortisone + Metronidazole + Nystatin | G01BA | 2 | 2 | 0 | 0 | 0 |
| Cilastatin + Imipenem | J01DH51 | 4 | 0 | 8 | 0 | 0 |
| Ciprofloxacin | J01MA02 | 33 | 0 | 5 | 1 | 1 |
| Ciprofloxacin | S01AE03 | 1 | 0 | 2 | 0 | 0 |
| Ciprofloxacin | S02AA15 | 1 | 0 | 1 | 0 | 0 |
| Ciprofloxacin | S03AA07 | 3 | 0 | 3 | 0 | 0 |
| Ciprofloxacin + Fluocinolone | S02CA05 | 1 | 0 | 1 | 0 | 0 |
| Ciprofloxacin + Hydrocortisone | S02AA30 | 1 | 0 | 1 | 0 | 0 |
| Ciprofloxacin + Ornidazole | J01MA02 | 1 | 1 | 0 | 0 | 0 |
| Clarithromycin | J01FA09 | 15 | 0 | 13 | 9 | 8 |
| Clindamycin | D10AF01 | 4 | 0 | 1 | 0 | 0 |
| Clindamycin | G01AA10 | 1 | 0 | 1 | 0 | 0 |
| Clindamycin | J01FF01 | 1 | 0 | 10 | 0 | 0 |
| Clindamycin + Tretinoin | D10AF51 | 1 | 0 | 1 | 0 | 0 |
| Clioquinol + Flumethasone | S02CA02 | 1 | 1 | 0 | 0 | 0 |
| Clotrimazole + Metronidazole | G01AF20 | 5 | 0 | 2 | 0 | 0 |
| Colistimethate sodium | J01XB01 | 6 | 0 | 1 | 0 | 0 |
| Desonide + Neomycin | D07BB02 | 1 | 0 | 1 | 0 | 0 |
| Dexamethasone + Gentamicin | S01CA01 | 2 | 0 | 1 | 0 | 0 |
| Dexamethasone + Gentamicin | S03CA01 | 1 | 0 | 1 | 0 | 0 |
| Dexamethasone + Neomycin | D07CB04 | 1 | 0 | 0 | 0 | 0 |
| Dexamethasone + Neomycin | S01CA01 | 2 | 0 | 0 | 0 | 0 |
| Dexamethasone + Neomycin | S03CA01 | 2 | 0 | 0 | 0 | 0 |
| Dexamethasone + Neomycin + Polymyxin B | S01CA01 | 3 | 2 | 1 | 0 | 0 |
| Dexamethasone + Ofloxacin | S02CA06 | 1 | 1 | 0 | 0 | 0 |
| Dexamethasone + Tobramycin | S01CA01 | 5 | 0 | 1 | 0 | 0 |
| Doxycycline | J01AA02 | 7 | 0 | 7 | 5 | 2 |
| Erythromycin | D10AF02 | 3 | 0 | 1 | 0 | 0 |
| Erythromycin | J01FA01 | 6 | 0 | 9 | 8 | 8 |
| Erythromycin + Isotretinoin | D10AD54 | 1 | 0 | 0 | 0 | 0 |
| Flucloxacillin | J01CF05 | 3 | 0 | 0 | 0 | 0 |
| Fludrocortisone + Lidocaine + Polymyxin B | S02CA07 | 1 | 0 | 0 | 0 | 0 |
| Fluocinolone + Gentamicin | D07CC02 | 1 | 0 | 1 | 0 | 0 |
| Fluocinolone + Neomycin | D07CC02 | 2 | 0 | 0 | 0 | 0 |
| Fosfomycin | J01XX01 | 3 | 0 | 3 | 2 | 2 |
| Furazidin | A01AB11 | 1 | 1 | 0 | 0 | 0 |
| Furazidin | J01XE | 3 | 3 | 0 | 0 | 0 |
| Furazidin | J01XE03 | 3 | 0 | 1 | 0 | 0 |
| Fusidic acid | D06AX01 | 7 | 0 | 4 | 1 | 1 |
| Fusidic acid | S01AA13 | 1 | 0 | 1 | 0 | 0 |
| Fusidic acid + Hydrocortisone | D07CA01 | 1 | 0 | 1 | 0 | 0 |
| Fusidic acid + Triamcinolone | D07CB01 | 1 | 0 | 0 | 0 | 0 |
| Gentamicin | D06AX07 | 5 | 0 | 4 | 0 | 0 |
| Gentamicin | J01GB03 | 11 | 0 | 0 | 0 | 0 |
| Gentamicin | S01AA11 | 1 | 0 | 6 | 0 | 0 |
| Hyaluronic acid + Silver sulfadiazine | D06BA51 | 2 | 0 | 0 | 0 | 0 |
| Hydrocortisone + Metronidazole + Neomycin + Nystatin | G01BA | 1 | 1 | 0 | 0 | 0 |
| Hydrocortisone + Oxytetracycline | D07CA01 | 5 | 0 | 2 | 0 | 0 |
| Levofloxacin | J01MA12 | 35 | 0 | 2 | 0 | 0 |
| Levofloxacin | S01AE05 | 1 | 0 | 1 | 0 | 0 |
| Lidocaine + Metronidazole + Miconazole | G01AF20 | 2 | 0 | 0 | 0 | 0 |
| Lidocaine + Neomycin + Polymyxin B | S02AA30 | 1 | 0 | 0 | 0 | 0 |
| Lidocaine + Tinidazole + Tioconazole | G01AF20 | 1 | 0 | 3 | 0 | 0 |
| Lincomycin | J01FF02 | 1 | 0 | 0 | 0 | 0 |
| Linezolid | J01XX08 | 2 | 0 | 3 | 0 | 0 |
| Meropenem | J01DH02 | 16 | 0 | 9 | 0 | 0 |
| Metronidazole | D06BX01 | 2 | 0 | 1 | 0 | 0 |
| Metronidazole | J01XD01 | 10 | 0 | 4 | 3 | 0 |
| Metronidazole | P01AB01 | 8 | 0 | 2 | 0 | 0 |
| Metronidazole + Miconazole | G01AF20 | 2 | 0 | 4 | 0 | 0 |
| Midecamycin | J01FA03 | 1 | 0 | 0 | 0 | 0 |
| Minocycline | J01AA08 | 1 | 0 | 1 | 0 | 0 |
| Moxifloxacin | J01MA14 | 14 | 0 | 3 | 0 | 0 |
| Moxifloxacin | S01AE07 | 5 | 0 | 1 | 0 | 0 |
| Mupirocin | D06AX09 | 3 | 0 | 1 | 1 | 1 |
| Mupirocin | R01AX06 | 1 | 0 | 1 | 0 | 0 |
| Nadifloxacin | D10AF05 | 1 | 0 | 1 | 0 | 0 |
| Neomycin + Nystatin + Polymyxin B | G01AA51 | 1 | 0 | 4 | 0 | 0 |
| Neomycin + Nystatin + Triamcinolone | D07CB01 | 2 | 0 | 1 | 0 | 0 |
| Neomycin + Prednisolone | D07CA03 | 2 | 0 | 0 | 0 | 0 |
| Neomycin + Prednisolone | S01CA02 | 1 | 0 | 0 | 0 | 0 |
| Nifuratel + Nystatin | G01AA51 | 1 | 0 | 0 | 0 | 0 |
| Nifuroxazide | A07AX03 | 16 | 0 | 1 | 0 | 0 |
| Nitrofurantoin | J01XE01 | 5 | 0 | 4 | 2 | 2 |
| Norfloxacin | J01MA06 | 2 | 0 | 3 | 0 | 0 |
| Ofloxacin | J01MA01 | 2 | 0 | 3 | 0 | 0 |
| Ofloxacin | S01AE01 | 4 | 0 | 5 | 0 | 0 |
| Ornidazole | G01AF06 | 1 | 0 | 0 | 0 | 0 |
| Ornidazole | P01AB03 | 2 | 0 | 0 | 0 | 0 |
| Oxytetracycline | S01AA04 | 1 | 0 | 0 | 0 | 0 |
| Phenoxymethylpenicillin | J01CE02 | 8 | 0 | 5 | 3 | 3 |
| Piperacillin + Tazobactam | J01CR05 | 7 | 0 | 1 | 0 | 0 |
| Rifaximin | A07AA11 | 1 | 0 | 3 | 0 | 0 |
| Roxithromycin | J01FA06 | 1 | 0 | 6 | 0 | 0 |
| Silver sulfadiazine | D06BA01 | 6 | 0 | 1 | 0 | 0 |
| Sulfamethoxazole + Trimethoprim | J01EE01 | 9 | 0 | 4 | 0 | 0 |
| Sultamicillin | J01CR04 | 3 | 0 | 7 | 0 | 0 |
| Teicoplanin | J01XA02 | 2 | 0 | 0 | 0 | 0 |
| Tetracycline | D06AA04 | 2 | 0 | 1 | 0 | 0 |
| Tetracycline | S01AA09 | 2 | 0 | 0 | 0 | 0 |
| Tigecycline | J01AA12 | 1 | 0 | 2 | 0 | 0 |
| Tinidazole | P01AB02 | 2 | 0 | 4 | 0 | 0 |
| Tobramycin | S01AA12 | 4 | 0 | 1 | 0 | 0 |
| Vancomycin | J01XA01 | 4 | 0 | 7 | 0 | 0 |

Rikontrollo raportin me `node scripts/audit-antibiotics-coverage.js --check`. Përditësoje vetëm pas rishikimit të burimeve dhe ndryshimeve në katalog.
