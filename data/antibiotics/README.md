# Antibiotic catalog source

The canonical editing surface is the existing native Google Sheet:
https://docs.google.com/spreadsheets/d/1uBAuT7BhAGQeH3yuueeZnlMF4SeUygU1Wu4QJB9ZBFg/edit

`sheet-snapshot-2026-11-02.json` is the versioned snapshot used for this release. It contains the final read-back values of Antibiotiket, Produktet, Indikacionet, Burimet and Fjalori indikacioneve, plus the unchanged 290 legacy Mayo rows. The source export is `Products.xlsx`, SHA-256 `c1ed98433e368239f92f2c9eb35a34ab187f6a42b8c6db7571bd853ea9b4fe0e`.

Rebuild with `node scripts/build-antibiotics-catalog.js`. The browser reads the generated `antibiotiket-catalog-data.js`; it does not read the private Sheet live. Future Sheet edits require a fresh, reviewed snapshot and regeneration. Do not expose or change the Sheet's access permissions to enable browser access.

## Data contracts

- `substance_id` identifies composition + original ATC context; it is not a universal molecule identifier.
- `product_id` identifies the authorization/product/presentation. All 14 original export fields are retained. Import date is not online registry verification date.
- `condition_id` is a controlled indication name. Source wording, age/weight criteria, formulation, route and regimen variant remain separate.
- Source references are not local product approvals. Display requires compatible route/form context, with local verification still explicitly missing.
- The displayed catalog contains 135 contexts with 660 Active products in the supplied export. The 47 Suspended/Withdrawn products remain in history.
- All original Mayo values are preserved in the snapshot and bundle. Nonspecific or incompatible presentations are excluded from displayed regimens, not converted or silently relabeled.
- The clinical release registry is empty. Every imported calculator flag remains false. A tested arithmetic engine accepts only a versioned, clinician-approved product/indication binding; patient input and checkbox selections cannot supply approval. No production dose result is enabled by this release.
- Dosing source policy: product-specific SmPC plus Mayo, explicitly selected by the user on 2026-11-02. A SmPC for a different product cannot fill a local product approval gap. The initial Qilu Ceftazidime reference is separate from CEFIN and awaits local/clinical approval.
- Each named antibiotic/indication pair has a separate in-memory workspace; no patient fields are persisted or transmitted. Raw source references remain separate from typed calculation models.
- Granules are recognized separately from tablets. Five tablet-only Midecamycin references no longer display against its granular local product; original references remain in the source snapshot for review.
- Personal selections are scoped to authenticated identity and composition ID, never ATC alone. They confer no clinical approval.

A future import must preserve IDs where identities are unchanged, reconcile authorization status, retain source history, and rerun the catalog tests. Clinical approval must name the exact regimen, product, route, form, concentration, clinician, date and source version; it cannot be inferred from a checkbox or from an Active registration.

## Verification on 2026-12-19

The [review report](../../docs/antibiotics-verification-20261219.md) lists every catalog context, age-specific dose coverage, source links, and products that require reconciliation. Rebuild with `node scripts/build-antibiotics-catalog.js` and run `node scripts/audit-antibiotics-coverage.js --check`. The latter checks the local snapshot and rendered reference coverage. It does not fetch live registry data.

The [previous comparison](../../docs/antibiotics-verification-20261216.md) records the Sheet check. The latest report traces the 93 pending rows to their 18 Mayo pages. Specific brand, strength, release and presentation restrictions also apply to aggregated references. Discrepancies between the reviewed foreign product information and general references suppress numerical instructions for the affected product. The archive retains its original values. Resolving a discrepancy requires review of the applicable local product documents.

Only explicit compatible routes and formulations qualify. The clinical review overlay excludes disputed registrations and ambiguous strengths while retaining the original records. Solid-only searches omit pediatric rows requiring a liquid presentation. This is a conservative display restriction. It does not validate suitability by age or authorize splitting, substitution, or conversion from IU. Brand-specific filters operate on one presentation at a time. Pregnancy remains separate from the allergy selection and is cleared for a new patient.

## Patient and product selection (2026-12-17)

The catalog supports both indication-first and product-first selection. The picker uses the local AKPPM export, with active status, review exclusions, allergy, route and form filters applied to the same presentation. Only unique form, strength or package choices are prefilled. Registration and source row distinguish otherwise identical packages. Changing a filter clears an incompatible presentation. The reference group signals coverage of at least one variant of a brand. It does not rank treatments or confirm stock.

The AKPPM picker opens with one collapsed row per exact catalog substance name. Combinations stay separate. Expand the substance, form and strength in order to see only matching brands. Search checks substance, ATC, brand, form and strength against a single eligible record. Opening or closing a branch leaves the previous selection untouched. Reference indicators are scoped to the matching presentation.

Within a substance and form, the picker groups exactly equal gram and milligram labels using decimal digits, so 1 g and 1000 mg share a heading. Both search boxes recognize those units and accept “gr” as search shorthand only. Concentration denominators, component order and explicit combinations are preserved. Components are never summed and ratios are never rescaled. Each product retains its original registry strength for selection, reference matching and the source detail view. The picker and catalog summaries use a shared presentation label. The product button selects the original catalog identity, raw form and strength together. If multiple packages remain, the user must choose a registration separately. The independent reference shortcut can still select an exact package by ID.

Pregnancy status starts unknown and is cleared on a population change. It is available for adults and after complete pediatric input. Below age 10 the control starts collapsed and can be opened regardless of age. A profile requiring explicit exclusion of pregnancy shows “Konfirmo statusin”. Age affects presentation only and never sets the status. During an incomplete weight edit the status is inactive and pediatric references stay hidden. Allergy checks remain independent of this field.

For a child, enter measured kg and completed months or years. The in-memory filter in `antibiotiket-patient.js` selects existing reference rows using explicit age and weight bands, without interpolating missing weights or converting a strength to a child's age. Where a table specifies a formulation, the picker can show the source age range separately, as in [NICE NG91, table 1](https://www.nice.org.uk/guidance/ng91/chapter/Recommendations). Neonates, incomplete entries and unsupported combinations receive no individual numeric result. The adult path has no child inputs. The separate adult IU examples below have their own weight filter. The unfiltered catalog remains available for reference browsing.

No clinical release or calculation was added. A reference in mg or mg/kg does not establish the tablet count or volume for a local product. Check the product information and clinical context. `Pacient i ri` resets the patient and current selection. Age and weight stay out of storage, URLs and requests.

## Search filters and unmatched presentations

The catalog and picker recognize whole ingredient names before narrowing by patient or route. An exact search for Ofloxacin also finds combinations containing Ofloxacin. It excludes Levofloxacin even when filters remove every exact hit. The catalog can retain records marked for review. Those records remain unavailable in the picker.

An explicit concentration matches one registered strength, including its denominator. The queries `125mg/5ml` and `0,125 g / 5 ml` use the same lookup key. The short form `/mL` means `/1 mL` for lookup only. Written component order is preserved except for the two documented co-trimoxazole tablet pairs, which are searchable in either order and displayed as sulfamethoxazole + trimethoprim. The lookup never rescales volumes, adds components or uses a registration number to complete a strength. An exact trade name can contain numbers that differ from the strength field. The product retains the original strength and package ID.

The strength formatter groups notation only. The clinical gate continues to use the exact source row, route, form, strength and registration. Every heading and original spelling must retrieve all eligible packages in that branch.

- The [Kosovo list](https://msh.rks-gov.net/wp-content/uploads/2026/09/DownloadDocument-3-4.pdf) prints Rebetyn as `3.g`. The [Albanian registry](https://akbpm.gov.al/wp-content/uploads/2024/08/30-KORRIK-2024.pdf) also lists this presentation as 3 g. A decimal followed by digits retains those digits.
- Known component separators include [co-amoxiclav tablets](https://www.medicines.org.uk/emc/product/10877/smpc), [co-amoxiclav suspension](https://www.medicines.org.uk/emc/product/6530/smpc) and [piperacillin/tazobactam](https://www.medicines.org.uk/emc/product/15108/smpc). The two mass components stay ordered. A missing volume or split cannot be inferred.
- A repeated unit denominator can be written once for the pair. Percentages are mapped to mg per gram only for the substance, strength and form entries in `byWeight`. The [Sterozinil product information](https://www.aesculapius.it/media/sterozinil/download/it/1663591642632864da8dee3.pdf) expresses each component per 100 g. Other reference labels include [Dermagent G](https://green-burgundy-9zxm.squarespace.com/registered-drugs), [chloramphenicol](https://www.medicines.org.uk/emc/medicine/32184/spc), [fusidic acid](https://www.medicines.org.uk/emc/product/3364/smpc), [gentamicin](https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=4cfbe37e-11d6-46fc-b287-0561387b17b7&type=display), [metronidazole](https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=706b09da-6cf9-421d-8e91-f3999474d322), [mupirocin](https://www.medicines.org.uk/emc/product/1156/smpc), [silver sulfadiazine](https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c437213a-1cd4-445e-a39f-bbcacb9f746f) and [tetracycline](https://cdn.who.int/media/docs/default-source/substandard-and-falsified/n2_2023_tetracycline-eye-ointment_ru.pdf). A common nominal strength does not establish product interchangeability. No percentage conversion is applied to liquids.

The read-only regimen formatter preserves discrete choices for [M125](https://www.mayoclinic.org/drugs-supplements/clarithromycin-oral-route/description/drg-20067672) and [M195](https://www.mayoclinic.org/drugs-supplements/nitrofurantoin-oral-route/description/drg-20065102). It separates daily totals from doses and states the division of the [M140 daily total](https://www.mayoclinic.org/drugs-supplements/sulfamethoxazole-and-trimethoprim-oral-route/description/drg-20071899). The source text and access restrictions remain in effect.

Search scopes, route shortcuts and advanced catalog filters open from the search bar. Resetting them preserves patient inputs, indication and compatible product selections. Use the separate new-patient action to clear the clinical context. An explicitly selected, unique product or indication suggestion fills the corresponding field. A text search alone never confirms a diagnosis or product.

The selected product view distinguishes an unspecified combination ratio from a missing age band, pregnancy restriction or missing reference. The example of AMOKLAVIN BID 1000 mg cannot be mapped to individual component amounts from its total strength. A reference list can be opened for the current context. It reuses the same eligibility checks and does not establish interchangeability. Changing presentations requires the user to select the exact product. The original export, source dose tables, and clinical release flags are unchanged.

## Draft instructions for a selected product

The [coverage matrix](../../docs/antibiotics-signature.md) lists the tested indication and substance pairs. A draft uses a single selected registration and an eligible reference for the current patient. Only documented fixed equivalents or specific printed examples are offered. The prescriber must resolve any alternatives and course length before the sentence appears. The original source and clinical limitations stay on the card. The draft does not confer product approval or enable the calculator.

The first line gives the amount per administration. For a uniform oral course, a separate line gives the daily total in the selected units. A fixed hourly interval needs an explicit source for that schedule. Single doses, changing courses and topical applications have no repeated daily total. A product with unresolved frequency must not inherit an incompatible generic signature. See the matrix for interval sources and exclusions.

Adult Ospen examples in IU are separate from the NICE reference in mg. They are limited to the two named Sandoz packs, specific indications and an explicit weight check. The Anaerobex half-tablet example requires verification of the local leaflet for that registration. Source links and limits are in the matrix. Neither confirmation changes approval status. If a draft is unavailable, the selected view can list other registrations of the same substance and route with an applicable draft. Choosing a registration is explicit. Opening the directory preserves the current course. Changing the patient, indication, allergy context, weight or pack discards the previous choices.

Run `node scripts/audit-antibiotic-signatures.js --check` to compare the matrix and `node --test tests/antibiotics-signature-test.js` for dosing and eligibility checks.
