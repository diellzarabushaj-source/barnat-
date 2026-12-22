# Clinical Pathways · hipertensioni arterial I10

Hap /clinical-pathways.html nga Protokollet ose Algoritmet klinike. Katalogu ka 27 diagnoza. Vetëm hipertensioni ka diagrame për shqyrtim. Të dyja janë draft, pa miratim klinik ose signaturë. Ndërrimi i udhëzuesit pastron hapat. Zgjedhjet nuk ruhen dhe nuk dërgohen te serveri.

## Burimet dhe kufijtë

- [ESC 2024](https://doi.org/10.1093/eurheartj/ehae178) për të rritur jashtë shtatzënisë dhe periudhës pas lindjes. Korrigjimet [ehaf031](https://doi.org/10.1093/eurheartj/ehaf031) dhe [ehaf659](https://doi.org/10.1093/eurheartj/ehaf659) prekin materiale shtesë jashtë këtij diagrami ambulator.
- [NICE NG136](https://www.nice.org.uk/guidance/ng136/chapter/Recommendations), përditësuar më 26.02.2026. Përkufizimet e matjeve jashtë ordinancës, pragjet, trajtimi dhe objektivat janë të ndara nga ESC.
- Shtatë monografi i referohen produkteve specifike në eMC të Mbretërisë së Bashkuar. SmPC-të nuk provojnë autorizim në Kosovë. Mos transfero dozat ose ndarjen e tabletave mes produkteve.
- [Lista e çmimeve e MSh-së, versioni 1.5](https://msh.rks-gov.net/wp-content/uploads/2026/12/Lista-zyrtare-e-cmimeve-te-produkteve-medicinale-Versioni-1.5.xlsx) e datës 01.12.2026 është dëshmi historike. Për 85 rreshta, ks.index ruan vetëm ATC, PDID, numrin e rreshtit dhe SHA-256 të vlerave të normalizuara ATC, PDID, emër tregtar, fortësi dhe formë të ndara me |. Emrat e produkteve lexohen vetëm nga registry-page i DRx. Kontrollo veçmas autorizimin aktual te AKPPM dhe stokun.

## Mirëmbajtja

Katalogu përcakton guides për çdo diagnozë. Grafi ruan burimin, kapitujt, popullatën, nyjet, kushtet e shfaqura në lidhje dhe fjalorin. Çdo referencë NICE lidhet me pikën konkrete. Për ESC jepen seksioni, figura ose tabela pranë lidhjes së artikullit. Validimi refuzon ciklet, termat pa burim dhe nyjet e paarritshme.

Për përdorim offline nevojitet sesion i vlefshëm dhe miratim i dokumentuar si te diagnoza ashtu edhe te grafi, me reviewedAt, reviewedBy, reviewedVersion dhe reviewUntil sipas kontrollit në clinical-pathways-core.js. Ndryshimet klinike kërkojnë rikthim në draft dhe version të ri të aseteve, përfshirë kontrollin në sw.js. Kontrolli teknik i burimeve më 22.12.2026 nuk përbën verifikim klinik.

Kontrollet ekzekutohen me `node --test tests/clinical-pathways-test.js` dhe `pnpm exec playwright test tests/clinical-pathways-browser.spec.js`. Testi i shfletuesit përdor sesion dhe regjistër të simuluar.
