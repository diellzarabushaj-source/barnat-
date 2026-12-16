# Antibiotikët · alergjitë dhe indikacionet

Puna për [#664](https://github.com/diellzarabushaj-source/barnat-/issues/664) prek faqen e katalogut. Versioni i të dhënave të renditjes është 2026-12-16.1.

## Përdorimi

1. Zgjidh infeksionin, grupmoshën dhe një ose disa grupe te **Alergji ndaj**. Kërkimi brenda panelit ndihmon të gjesh grupin sipas substancës ose markës. Vetëm kutitë e shënuara aktivizojnë përjashtime.
2. Verifiko historinë e reaksionit. Kontrollo profilin dhe çdo kufizim moshe, shtatzënie ose rëndese. Për profilet e kufizuara kërkohet përzgjedhja e kontekstit edhe kur ka vetëm një profil.
3. Shpalos produktet nën opsionin përkatës. Rruga, forma dhe, kur kërkohet, përqendrimi duhet të përputhen në të njëjtin produkt. Produkti duhet të jetë aktiv në eksportin e 02.11.2026. Disponueshmëria aktuale dhe miratimi i përdorimit të produktit për pacientin nuk konfirmohen nga ky eksport.
4. **Pastro filtrat** ruan alergjitë dhe statusin e shtatzënisë. **Pacient i ri** pastron kontekstin, kërkimin, fushat e përkohshme dhe rezultatet. Lista personale e substancave mbetet e lidhur me llogarinë. Faqja nuk shkruan alergjitë apo statusin e shtatzënisë në URL ose në ruajtjen e shfletuesit. Rikonfirmo përzgjedhjet pas ringarkimit.

## Kufijtë klinikë

- Katalogu i ngrirë ka 135 zëra dhe 660 produkte. Përjashtimi kontrollon 21 grupe antibiotikësh sipas nëngrupit, emrit dhe substancave të deklaruara në produkte. Për beta-laktamët kontrollon edhe grupin dhe kodet ATC. Kur një përbërës përputhet, përjashtohet i gjithë zëri, përfshirë kombinimet. Përbërësit ndihmës dhe alergjenët jashtë grupeve të listuara kërkojnë verifikim më vete.
- Kur zgjidhet një grup beta-laktam, filtri konservativ fsheh 11 penicilina, 17 cefalosporina dhe 2 karbapeneme. Kjo masë e ndërfaqes mund të fshehë edhe mundësi klinikisht të përdorshme. Vlerësimi individual i reaksionit dhe rrezikut të kryqëzuar mbetet i nevojshëm sipas [CDC](https://www.cdc.gov/std/treatment-guidelines/penicillin-allergy.htm).
- Në modalitetin e alergjisë, skemat e dozimit me tekst të lirë nuk shfaqen, sepse mund të përmendin barna të tjera. Për një indikacion të zgjedhur, katalogu i përgjithshëm hapet veçmas. Filtri i shtatzënisë zbatohet vetëm mbi kushtet e shënuara të profileve. Nuk kryen kontroll farmakologjik të sigurisë në shtatzëni.
- Ka 18 profile për 13 indikacione nga 148 emërtime në katalog. Kur mungon burimi, forma apo profili, nuk shpiket renditje dhe një alternativë nuk kalon automatikisht në zgjedhje të parë. Referencat NICE nuk janë protokolle lokale të miratuara për Kosovën. Rezistenca lokale, kulturat, funksioni renal, ndërveprimet dhe vlerësimi i mjekut mbeten të nevojshme.
- Nuk u ndryshuan produktet, dozat, statusi i aprovimit ose protokollet për llogaritje.

## Burimet

| Konteksti | Udhëzimi |
| --- | --- |
| Otit, sinusit dhe faringjit ose tonsilit | [NG91](https://www.nice.org.uk/guidance/ng91/chapter/recommendations), [NG79](https://www.nice.org.uk/guidance/ng79/chapter/recommendations), [NG84](https://www.nice.org.uk/guidance/ng84/chapter/recommendations) |
| Pneumoni komunitare, cistit dhe pielonefrit | [NG250](https://www.nice.org.uk/guidance/ng250/chapter/recommendations), [NG109](https://www.nice.org.uk/guidance/ng109/chapter/recommendations), [NG111](https://www.nice.org.uk/guidance/ng111/chapter/recommendations) |
| Celulit dhe impetigo, përfshirë dy profile të reja orale pediatrike | [NG141](https://www.nice.org.uk/guidance/ng141/chapter/Recommendations), [NG153](https://www.nice.org.uk/guidance/ng153/chapter/recommendations) |
| Ekzemë me infeksion dytësor, vetëm kur indikohet terapi orale | [NG190](https://www.nice.org.uk/guidance/ng190/chapter/Recommendations) |
| Përkeqësim akut i SPOK-ut, vetëm zgjedhjet fillestare orale te të rriturit jashtë shtatzënisë | [NG114](https://www.nice.org.uk/guidance/ng114/chapter/Recommendations) |
| Infeksion i lehtë i këmbës diabetike te të rriturit | [NG19](https://www.nice.org.uk/guidance/ng19/chapter/recommendations) |

## Verifikimi

Ekzekuto `node --test tests/antibiotics-*-test.js` dhe `pnpm exec playwright test tests/antibiotics-catalog-browser.spec.js --config=playwright.registry-v2.config.js`. Testet e ekranit mbulojnë përjashtimet dhe rikthimin e listës në 320, 390 dhe 1440 px me Chromium dhe WebKit. Testet teknike nuk përbëjnë validim klinik.
