# Source Document Traceability & Trustworthy AI

A frontend prototype covering **Challenge 01 (Source Document Traceability)** and
**Challenge 10 (Trustworthy AI)**.

- **Live prototype** — https://green-growth-theta.vercel.app/
- **Walkthrough video** — [Google Drive recording](https://drive.google.com/file/d/1-ISiAeMZxQiG8ZYIo2ABY9F4ytQap5cd/view?usp=drive_link)

A CPA reviews AI-populated values on a tax return, traces each one back to the document
it came from, sees why the AI is or isn't confident, and either verifies or corrects it.

I built the two challenges as one screen rather than two. A reviewer won't trust an
extracted number just because they can trace it to a document — they also need the
reasoning, the uncertainty, and a way to correct it without losing the original. Putting
evidence and explanation in separate places would force them to click away from one to
read the other.

---

## What's real vs. what's simulated

**Genuinely wired up.** Real state, real code, no scripted click-path — you can do these
in any order and the app keeps up:

- Field selection drives the centre and document panels together
- Status filters and free-text search across field, form and line
- Document viewer: switching files, page navigation, zoom, and a highlight that lands on
  the correct region for whichever field is selected
- Calculation drill-through — each input opens its own source document at its own region
- **Verify** → status, verifier, timestamp, progress recalculation, auto-advance to the
  next unresolved field, and an undo that is itself logged
- **Edit value** → live delta against the AI figure, reason picker with free-text option,
  and the original AI value preserved permanently
- **Flag issue**, close issue, conflict resolution, request-document, link-document
- Audit history per field, plus a filterable return-level trail
- Every number on the dashboard — progress %, counts, estimated time — is derived from
  live field state, not hardcoded
- Review state persists across refresh via `localStorage`; **Reset demo** clears it

**Simulated.** All fabricated, exactly as the brief permits:

- **AI extraction** — every value, confidence level, explanation and piece of reasoning is
  authored in [`app/src/data.js`](app/src/data.js). No model is called.
- **OCR and document parsing** — the "PDFs" are declarative page layouts rendered as HTML.
  Nothing is parsed.
- **Document coordinates** — a field points at an element id, not a pixel box. The effect
  is identical from the reviewer's side, and swapping in real bounding boxes wouldn't
  change the interaction model.
- **Confidence scoring** — hand-authored per field, including the reasons behind each level
- **Tax logic** — the arithmetic shown is real and adds up, but the rules and inputs are
  authored, not computed from an IRS ruleset
- **Backend** — no server and no API. Persistence is `localStorage`.
- **Authentication and roles** — the reviewer is a constant, Maya Patel, CPA
- **Client requests** — "Request document from client" writes an audit entry; it doesn't
  send anything
- **Seeded audit timestamps** — pinned to today's date so the demo always reads as fresh

Swapping in a real extraction payload means replacing `data.js`. Nothing else in the app
assumes its data is fabricated.

---

## Running it

No build step, no dependencies, nothing to install.

```
node app/serve.js          # then open http://localhost:5173
npx serve app              # or any static server
```

It also runs straight from `file://` by opening `app/index.html`, though browsers may
block `localStorage` there, so review state won't persist.

Verified in headless Chrome: no console errors, page errors, failed requests or horizontal
overflow at 1560px, 900px or 430px.

**Deploying:** `vercel.json` points the output directory at `app/`, so importing the repo
and deploying with default settings works — leave **Root Directory** empty and the
framework preset as *Other*.

---

## Enough edge cases to be testable

**Jordan Lee — 2025 Individual Tax Return** · 11 fields across 5 sections · 11 source
documents. Six fields carry a distinct failure mode, so the prototype is testable well
past one happy path:

| Tax field | Scenario |
| --- | --- |
| Form 1040, Line 1a — Wages | High-confidence direct extraction from W-2 Box 1 |
| Schedule B, Line 1 — Interest income | Low confidence: the tax year on the 1099-INT is unreadable |
| Schedule C, Line 8 — Advertising | Calculated from three vendor documents, with two exclusions |
| Schedule C, Line 18 — Office expense | No supporting document in the uploaded set |
| Form 1040, Line 26 — Estimated tax payments | IRS transcript ($12,000) conflicts with the client's log ($9,000) |
| Schedule C, Line 9 — Business mileage | Already corrected by a reviewer, with full audit history |

Five more fields (other earned income, dividends, standard deduction, student loan
interest, federal withholding) fill out the sections so filters and progress mean
something. Starting state: **2 of 11 resolved (18%)**, ~31 minutes of estimated review
time remaining.

## Screens

1. **Return overview** — progress, verified / corrected / needs-review /
   missing-or-conflicting counts, estimated time, an attention queue, and a
   **Continue review** button that jumps to the first unresolved field.
2. **Review workspace** — three panels: fields, the selected field, the source document.
3. **Audit trail** — every AI action and reviewer decision, plus a before/after card per
   correction.

---

## Decisions I'd want to explain

**Confidence is never a bare percentage.** "87% confident" tells a CPA nothing actionable.
Every field shows a level *plus* the specific reasons behind it — "the tax-year field in
the top-right corner is blurred beyond recognition" — and a recommended next action. A
number invites either blind trust or blanket dismissal; a reason invites a decision.

**No model internals anywhere.** No prompts, token counts, similarity scores or model
settings. Full transparency about the *mechanism* is not the same as transparency about
the *evidence*, and only the second one helps a reviewer.

**The AI declines to guess.** On the conflicting estimated-payments field it places no
value at all and routes the decision to a human, recording that it did so. An AI that
silently picks the likelier source is exactly what erodes trust the first time it picks
wrong.

**Nothing disappears silently.** Corrections keep the original AI value visible beside the
new one. Undoing a verification appends an entry rather than deleting one. Closing a
flagged issue is logged. An audit trail that can lose information isn't an audit trail.

**Traceability and trust share one panel.** The evidence, the reasoning, the uncertainty
and the correction controls are all in view at once, because a reviewer shouldn't have to
choose which one to look at.

**Progressive disclosure over density.** The explanation and audit history are expandable;
calculation details and corrections are modals. The default view answers "what is this and
can I sign it off", and everything deeper is one click away.

### Where each challenge requirement lives

| Challenge 01 — trace a number to its source | Where |
| --- | --- |
| The return field and its extracted value | Centre panel |
| The source document, and the exact region on it | Right panel, highlighted and labelled "Matched to this field" |
| Any transformation applied | **Calculation details** — rule, inputs, exclusions, rounding, and the pre-adjustment total |

| Challenge 10 — trust in AI output | Where |
| --- | --- |
| What the AI did | "What the AI did" — one plain sentence per field |
| Why it reached that result | "Evidence it used" — the documents, fields and cross-checks behind the value |
| What evidence supports it | The document viewer, with the source region highlighted |
| What uncertainty exists | A confidence level with named reasons, plus "Where it could be wrong" |
| What to do next | A "Recommended action" line on every field |
| How to correct it | **Edit value** preserves the AI original and asks for a reason; verify, flag and conflict resolution all write to the audit trail |

---

## Code map

```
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
dependency order and share one `window.CPA` namespace, which is why the app runs straight
off the filesystem.

Documents are declarative: each page is a `form`, `table` or `receipt` layout whose boxes
and rows carry ids. A field points at `{docId, page, target}` — that indirection is why
the highlight always lands correctly when the reviewer switches fields.
