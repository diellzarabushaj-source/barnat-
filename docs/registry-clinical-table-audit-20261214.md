# Clinical registry audit — 2026-12-14

Read-only SQL aggregate on published drugs in Supabase. No clinical values changed.
- 4,177 products; no blank class/use fields (nonblank is not evidence of accuracy).
- 3 missing ATC codes.
- 3,996 products with an adult text_verified/calculable_verified nonempty regimen; 3,423 pediatric. These counts include all editorial states, so do not represent published-only coverage.
- 2 adult sheet-only and 105 pediatric summary-only products under the above definition.
- Published text_verified regimens missing route: adult 10; pediatric 345.
- Published adult text_verified: 1 missing reviewed_at. Archived adult text_verified: 3 (the public dosage endpoint already excludes archived regimens).
- Published pediatric not_recommended: 609; contraindicated: 7. Counts are regimens, not necessarily unique products. Do not infer product-wide contraindications or fill missing doses.

## Safety scope
Batch cards use a published primary dose and its own route; they no longer attach a route or source from another source. Source summaries remain visible but are explicitly labelled as needing review. Missing route is shown explicitly. Review metadata is not independent verification against a SmPC. Older cached responses without provenance are labelled incomplete. No automatic clinical data correction or dose recommendations.

## Next review
1. Export products with missing ATC and regimens with incomplete route or review metadata, grouped by exact product identity (PDID, strength, form and route).
2. For each candidate check AKPPM product authorization and product-specific current SmPC, especially sections 4.1 and 4.2. Use WHO ATC classification for classification only, not as evidence of indication or dose.
3. Compare clinical class and use_text for every exact product to the verified source; review clinical profiles and source URLs separately. Do not infer indications from ATC.
4. Reconcile pediatric contraindicated/not-recommended/age limits per indication and formulation; do not treat absence of a regimen as a contraindication.
5. Review single-detail regimen fallback merging and source provenance separately before clinical-data release.
6. Record exact source, section, review date and reviewer for any correction; require review and regression tests before publication.

## Repeatable read-only checks
```sql
select count(*) as published_products,
 count(*) filter(where nullif(trim(drug_class),'') is null) as missing_class,
 count(*) filter(where nullif(trim(use_text),'') is null) as missing_use,
 count(*) filter(where nullif(trim(atc_code),'') is null) as missing_atc
from public.drugs where is_published;
select r.population,r.calculation_status,r.editorial_status,count(*) as regimens,
 count(*) filter(where nullif(trim(r.route),'') is null) as missing_route,
 count(*) filter(where nullif(trim(r.source_url),'') is null) as missing_source,
 count(*) filter(where r.reviewed_at is null) as missing_review
from public.dosage_regimens r join public.drugs d on d.id=r.drug_id
where d.is_published
group by r.population,r.calculation_status,r.editorial_status;
```
