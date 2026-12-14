# ICD phone experience — 24 October 2026

The existing ICD interface now prioritizes search and the selected diagnosis on phones. The desktop catalog, sidebar, search engine, clinical content and prescription handoff remain in the same application.

## Chapter directory on phones, 14 December 2026

- Up to 940 px wide, open **Shfleto kapitujt** for a vertical list. Each row shows the whole title, chapter number and source range. A check marks the selected chapter. Opening the directory brings that row into view.
- Use the field inside the directory to narrow the list by title, Roman numeral or code. An entry such as `D51.9` identifies a chapter by its published range. This local filter neither validates the code nor selects a diagnosis. Closing the directory or switching to desktop clears this field.
- Choosing a chapter closes the list. The active filters appear below the main search field and can be cleared together. Blocks and subcodes still open inline. The desktop sidebar and medical records are unchanged.
- The mobile directory tests in `tests/icd-query-memory-browser.spec.js` measure overflow inside the list and in all 22 titles. They also cover returning to the last chapter, filtering with and without diacritics, keyboard navigation and switching to desktop.

## Search and mobile performance, 14 December 2026

- The lookup accepts a complete pasted code with optional ICD or ICD-10 prefix, spaces, a decimal comma or no dot. The original input remains visible. Normalization applies only to a complete code or block range. Explicit AI requests continue using the original wording and consent flow.
- The local index uses existing catalog titles and aliases. Code lookup bypasses fuzzy title matching. For text, exact and prefix matches run first. The shared lexical scorer runs on at most 36 candidates in each local index. An exact short abbreviation suppresses unrelated fuzzy spelling guesses. Approximate code corrections require explicit selection.
- Local suggestions respect chapter, block and level filters. Tap the active scope to clear filters and repeat the search. An exact code is marked separately from its children and parent. Closing a pending search leaves it closed when the results arrive.
- After authentication the first chapter can reuse the complete block list in the navigation response. Incomplete snapshots still fetch children. Stored categories are prepared outside the initial render. The offline preview covers loaded categories, common codes and cached branches. Uncached subcodes may still need a connection.
- Regression coverage lives in `tests/icd-query-memory-browser.spec.js` and `tests/icd-lexical-relevance-test.js`. The changes affect lookup and presentation only. They leave the published ICD source, guidance, personal dictionary and prescription format intact.

## Inline ICD lists, December 2026

- Choose a block to display its categories immediately below it. Choose a category with children to show a plain ordered list of subcodes. The main codes retain their colored labels. Multiple branches may be open together. Selecting the same row again folds it, and Escape closes the nearest disclosure.
- The chapter title, address and scroll position stay in place. Filtering hides unmatched branches without discarding their expanded children. EN / LA updates all open levels. Selecting a different chapter or a main search result starts a fresh list.
- A leaf row or the information button beside a category opens actions for that exact code. Copy, prescription handoff and medicine lookup use the row identity. Clinical guidance is requested on demand. Its anchors are local to that panel, including when an inherited guide has the same content as the parent.
- Branches use the existing authenticated children endpoint. Concurrent requests for one code are deduplicated. Late responses cannot open a closed branch or replace a new chapter. Retry is local to the affected row. No medical source records or search rankings change.

## Catalog update, December 2026

- The search box accepts a code, diagnosis or symptom. Only complete code-shaped queries are normalized for the catalog. For example, `e 11,9` and `E119` resolve through the same lookup as `E11.9`. The field retains the original wording. AI still requires consent.
- Suggestions lead with the local display name. A low-confidence symptom match cannot label an unrelated catalog result. Symptoms, possible diagnoses, pending terminology and AI suggestions retain distinct labels. With no highlighted result, use the arrow keys or choose a row explicitly.
- Chapters show the code range from the source title when available. The list filter searches only the loaded branch, including English and Latin names. EN / LA toggles translations. Choosing a subcode shortcut jumps past the clinical panel to the full list.
- On small screens the chapter menu and search filters open independently. Empty scoped searches can repeat the original query without filters. Chapter illustrations reuse the decorative ATC atlas. The text and codes remain usable without the image.
- Run `pnpm exec playwright test tests/icd-query-memory-browser.spec.js --config=playwright.registry-v2.config.js --workers=1`. The fixture uses the local hierarchy snapshot with simulated authentication, terminology and model responses.

## Original changes

- At widths up to 940 px, filters and chapter browsing are native disclosures. Active filters have a count and a separate one-tap reset.
- Repeated introductory text is removed on phones. Search results use the page scroll rather than a nested scrollbox. Verification and symptom/differential distinctions remain visible.
- Selecting a diagnosis dismisses the keyboard, closes secondary controls and reveals the diagnosis. A return button focuses search. Copy, prescription and navigation controls have larger touch targets.
- Desktop disclosures stay open. Keyboard selection still scrolls the active result; typing no longer jumps the page.
- Explicit terminology assistance has a 45-second model deadline and stage-specific operational error metadata. Logs exclude queries, responses and user identity. Failed requests leave no answer cache entry and can be retried. Standard search never waits for AI.

## Verification

Twenty browser cases passed in Chromium and WebKit, including 320, 390 and 430 px phone layouts, a reduced-height viewport, filter/reset/chapter navigation, keyboard dismissal, diagnosis return, no horizontal overflow, and existing memory, consent, CSRF, offline search and prescription behavior. Phone and desktop screenshots were inspected. These are simulated browser checks, not physical-device certification.

The runtime build and deployment checks passed. Current memory/security/database, Gemini prescription, command-center, scoped-filter, published-immutability and production-health checks are release checks. An additional historical asset audit fails on an unchanged Analizat version expectation; it is not evidence of an ICD asset mismatch. ICD HTML and runtime manifest versions advance together.

The user authorized one generic live expression, `pom ne majte`, for explicit assistance and pending-only storage. The first attempt returned a service error; diagnostic retries timed out at 25 seconds and then 45 seconds with low thinking. Terminology now also gives each existing Gemini endpoint 10 seconds, so a stalled endpoint can reach the configured alternate endpoint/model within the 45-second overall deadline. This option is confined to explicit terminology assistance. It covers stalled headers and response bodies, preserves global cancellation, and logs only model/endpoint metadata. Prescription model, transport signal, thinking defaults and response token budget are unchanged. Google's [Interactions API](https://ai.google.dev/api/interactions-api.md) documents the thinking setting; its [thinking guidance](https://ai.google.dev/gemini-api/docs/thought-signatures) recommends reducing thinking rather than imposing a small token limit. Node's [AbortSignal documentation](https://nodejs.org/api/globals.html#static-method-abortsignalanysignals) documents composed deadlines. The final deployed retry and its actual result must be recorded separately; this document does not claim that the live AI check has passed. No automatic clinical approval is performed.
