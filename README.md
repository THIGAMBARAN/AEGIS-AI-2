# AEGIS AI 2.1 — Proof-Before-Pay
A local-first educational scam investigation assistant. Original portfolio commit: 888c04eaa02b7497fda36c2a43cf2e00762e1b92 (12 Dec 2026). This is a separately dated 22 Dec 2026 update, not evidence of the earlier competition submission. Confirm organizer eligibility before submitting this revision.

## What works
- Nine weighted local rules across four analytical categories.
- Narrow context handling for security advice plus gift-card request detection.
- Claim-based verification checklist with unverified and observed status labels. No automated verification or claim of authenticity.
- URL parsing and redacted domain display; external domain checks require consent.
- Device-local history, redacted JSON reports, partial Tamil guidance.
- Image preview and browser-dependent QR decoding. No screenshot OCR.

## Run locally
```sh
python3 -m http.server 8000 --directory dist
node --test tests/*.test.js
```
Open http://localhost:8000. No API keys required.
The regression suite contains developer-authored synthetic examples, not an independent accuracy benchmark. `tests/baseline-engine.js` preserves the original rule engine.
## Limitations
Not a trained model, autonomous AI agent, calibrated probability or protection guarantee. Context rules are narrow, and both false positives and false negatives remain possible. External providers are manual. QR compatibility varies. Tamil is partial. No independent evaluation or security certification.
AI assistance: ChatGPT contributed code, UI, tests and documentation. Participant should document their own actual contributions.
