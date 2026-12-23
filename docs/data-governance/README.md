# Data Governance Baseline (M0)

- Legacy `v1.1.0` datasets (`legacy/v1/data/*.json`) are **quarantined** and must not be imported directly as authoritative production records.
- Task 01 identified critical allergen omissions (`peanuts`, tree nuts, `wheat starch`, `barley flour`, sulphites, `lactose`, `rai`), a false-positive `cocoa butter` dairy tag, duplicate/conflicting INS aliases, and generic boilerplate `source` fields.
- Production ingestion requires the Task 03 pipeline: `SOURCE → NORMALIZE → VALIDATE → REVIEW → APPROVED → PRODUCTION`.
- Unresolved expert-review items (FSSAI category-scoped authorizations, sulphite wording, source-dependent `INS 322` lecithin, `VERIFIED_FREE_FROM` substantiation, Open Food Facts ODbL licensing, ICMR-NIN attribution) remain open before scientific data promotion.
