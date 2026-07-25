# Source Document Traceability — frontend prototype

Challenge 01. A CPA reviews AI-populated values on a tax return, traces each one back
to the document it came from, understands how it was derived, and either verifies or
corrects it.

The AI extraction, OCR, document parsing, confidence scoring and persistence are all
mocked. Every **interaction** is real.

## Running it

No build step, no dependencies, nothing to install.

```
# recommended — zero-dependency server, then open http://localhost:5173
node app/serve.js

# or any static server
npx serve app
python -m http.server 8000 --directory app

# or just open the file — it works from file:// too,
# though the browser may block localStorage, so review state won't persist
double-click app/index.html
```

Verified in headless Chrome: no console errors, page errors, failed requests or
horizontal overflow at 1560px, 900px or 430px.

### Deploying

There is no build step. `vercel.json` points Vercel's output directory at `app/`, so
importing the repo and deploying with the default settings is enough — leave **Root
Directory** empty and **Framework Preset** as *Other*. Any static host works the same
way: serve the `app/` directory.

## The sample return

**Jordan Lee — 2025 Individual Tax Return** · 11 fields across 5 sections · 11 source documents.

| Tax field | Scenario |
| --- | --- |
| Form 1040, Line 1a — Wages | High-confidence direct extraction from W-2 Box 1 |
| Schedule B, Line 1 — Interest income | Low confidence: the tax year on the 1099-INT is blurred |
| Schedule C, Line 8 — Advertising | Calculated from three vendor documents, with two exclusions |
| Schedule C, Line 18 — Office expense | No supporting document in the uploaded set |
| Form 1040, Line 26 — Estimated tax payments | IRS transcript ($12,000) conflicts with the client's log ($9,000) |
| Schedule C, Line 9 — Business mileage | Already corrected by the reviewer, with full audit history |

Five more fields (other earned income, dividends, standard deduction, student loan
interest, federal withholding) round out the sections so filters and progress are
meaningful.

Starting state: **2 of 11 resolved (18%)**, ~31 minutes of estimated review time.

## Screens

1. **Return overview** — progress ring, verified / corrected / requiring review /
   missing-or-conflicting counts, estimated remaining time, an attention queue and a
   **Continue review** button that jumps straight to the first unresolved field.
2. **Review workspace** — three panels: fields (left), the selected field (centre),
   the source document (right).
3. **Audit trail** — every AI action and reviewer decision on the return, plus a
   before/after card for each correction. Reachable from the top nav or from the
   toast shown after a correction.

## What actually works

- Selecting a field updates the centre and right panels together.
- The document viewer switches file, page and highlighted region per field, with page
  navigation, zoom and a *Jump to highlight* control.
- Filters (All / Needs review / Low confidence / Missing evidence / Conflicting /
  Corrected / Verified) plus free-text search over field, form and line.
- **Verify** → status changes, the verifier and timestamp are recorded, progress
  updates, and the next unresolved field opens automatically. Undo is offered and is
  itself written to the audit trail.
- **Edit value** → live delta against the original AI value, a reason picker with a
  free-text option, and a note. The original AI value is never overwritten.
- **Flag issue** → open issue banner, marker in the field list, and an audit entry.
- **Calculation details** → rule, inputs, total, excluded items, rounding note, and the
  pre-adjustment total. Every input opens its own source document at the right region;
  the excluded duplicate invoice opens page 2 of the Meta PDF with the duplicate row
  highlighted.
- **Conflict resolution** → both sources side by side with their provenance; choosing
  one carries it to the return and records the rejected source in the audit trail.
- **Missing evidence** → request the document from the client, or link an existing
  upload manually (which moves the field back into the review queue).
- Review state survives a page refresh via `localStorage`. **Reset demo** in the top
  bar clears it.

## Deliberate product choices

- **No bare confidence percentages.** Every field shows a level plus the specific
  reasons behind it ("the tax-year field in the top-right corner is blurred beyond
  recognition"), and a recommended next action.
- **No model internals.** No prompts, token counts, similarity scores or model
  settings appear anywhere in the UI.
- **The AI declines to guess.** The conflicting estimated-payments field carries no
  value at all until a reviewer picks a source — the audit trail records that decision.
- **Nothing disappears silently.** Corrections, undone verifications and closed issues
  all append to the audit trail rather than replacing what was there.

## Code map

```
README.md                this file
app/
  index.html
  serve.js               zero-dependency static server
  assets/styles.css      design system + all three screens
  src/data.js            the return, fields, documents and seeded audit trail
  src/store.js           state, derived review statistics, every reviewer action
  src/ui.js              formatting helpers (money, timestamps, pills, meters, icons)
  src/views.js           dashboard, three-panel workspace, document viewer, audit trail
  src/modals.js          calculation details, correction, flag, link-document
  src/app.js             render loop, event delegation, boot
```

Plain HTML, CSS and JavaScript — no framework, no build tooling. Scripts load in
dependency order and share a single `window.CPA` namespace, which is why the app runs
straight off the filesystem.

Documents are declarative: each page is a `form`, `table` or `receipt` layout whose
boxes and rows carry ids. A field points at `{docId, page, target}`, which is why the
highlight always lands in the right place when the reviewer switches fields. Swapping
in a real extraction payload means replacing `data.js` — nothing else assumes the data
is fabricated.
