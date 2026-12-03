# Phone, tablet and desktop refinement

The shared shell now enforces 44px-high buttons, selectors and disclosure controls on phones and coarse-pointer devices. Small icon actions also receive 44px width. Form text stays at 16px on touch tablets, wrapping tabs and filters remain readable, and dosage headings use full-width text on narrow phones. Desktop pointer controls retain their compact layout.

The audit uncovered a navigation gap at 1024–1100px: tablet CSS hid the sidebar while the shared controller treated this range as desktop and hid the menu button. The shared stylesheet now uses the controller's 1024px boundary and explicitly restores desktop sidebar position, overriding legacy page rules.

Clinical data and dose calculations are unchanged. Asset versions are updated on all 11 workspace pages.

## Reproduction

Start `PORT=4190 node tests/clinical-smoke-server.js`, then run `PHASE=after node tests/responsive-refinement-browser.js`. The browser test covers 11 pages at widths 320, 390, 768, 844 (landscape height 390), 1024, 1440 and 1920. It checks page startup, document overflow, visible touch target height and input font size, menu Escape/focus restoration, resize recovery and desktop navigation position. WIDTHS and BROWSER=webkit can narrow the matrix or change engines. Reports and phone screenshots go to the adjacent scratch directory.

These are fixture-backed UI checks, not a production data audit. Local Windows WebKit returned about:blank on navigation; use the repository's Linux WebKit CI for that engine.

## December 2026 phone layout

On portrait phones, the shared navigation returns as soon as the software keyboard closes, even when the search field still has focus. On short landscape screens, the header menu remains available and the page uses the additional vertical space for content. The selected diagnosis and reset action now sit below the two laboratory controls. Protocol search appears before the catalog overview on phones, and emergency search appears before the chapter and lesson selectors.

The premium responsive test covers the shared shell with simulated keyboard resize and recovery at 320 px, navigation after rotation, and the relative positions of the clinical search controls. Run it in the supported Chromium and WebKit environments with the synthetic clinical preview.

## Section search and narrow headers

The expanded sidebar includes a section search. It uses the existing DRx destinations and matches Albanian spellings with or without diacritics. Arrow Down moves to the first match. Enter opens a single match. On narrow phones, the availability indicator leaves more room for the page title when the connection is healthy.

The premium browser test exercises search, no-result recovery, focus, and navigation from the phone drawer and expanded desktop sidebar.
