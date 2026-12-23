# AEGIS AI 3.0 — PROOF

**Local-first payment-intent investigation prototype.** Compare a suspicious sender claim with an embedded UPI payment URI before acting. The app never initiates a payment, authenticates a recipient, or guarantees safety.

## Release history and eligibility
- 2.0: independent portfolio edition, commit `888c04eaa02b7497fda36c2a43cf2e00762e1b92` (12 Dec 2026).
- 2.1: Proof-Before-Pay portfolio update, commit `c8a226cd14f42e4354dd079d5608de1e4e1b7f6d` (22 Dec 2026).
- 3.0: separately dated portfolio upgrade (23 Dec 2026), built on 2.1. This is not evidence of earlier competition work. Organizer eligibility and duplicate-entry handling remain unconfirmed.
- AI assistance: ChatGPT contributed code, UI, tests, benchmark fixtures and documentation. The participant should disclose their actual individual contribution.

## Run
No account, API key, backend, or package installation is required for core analysis.
```sh
python3 -m http.server 8765 --directory dist
# in another terminal
node --test tests/*.test.js
sha256sum -c benchmark/FIXTURES.sha256
node benchmark/run.js --write
```
Open http://localhost:8765. Node 18+ recommended; tested with Node 24.24.0.
Optional browser test: install Playwright and its Chromium, start the server above, then `node scripts/browser-smoke.js`. Set CHROMIUM_PATH to a supported executable if needed.

## Demo in 60 seconds
1. Select **Refund QR mismatch** and Analyze evidence.
2. Observe receive-money claim vs send-payment URI, masked recipient, amount and contradiction.
3. Review the independent verification checklist, switch to Tamil, open evidence graph, download redacted JSON.
4. Select Benign message: see insufficient evidence, not a safe verdict.

## Architecture
Message / optional browser QR decoding → local URL and UPI parsing → narrow claim inference → 11 weighted indicator rules → checklist → local metadata history and redacted report.

UPI payload handling checks supported URI shape, recipient syntax, duplicate known fields, amount and currency format, and encoding. It does NOT check whether a VPA exists or who owns it, initiate payment, resolve short links, infer all possible UPI modes, or certify protocol conformance. A mismatch is an indicator, not proof. Raw input stays visible in the investigation textarea; payment detail masks the recipient and the report excludes recipient, amount, raw input, URLs, quotes, references and notes. Local history stores only date, score, level and indicator labels; it is not encrypted. The core has a CSP restricting programmatic connections. Optional manual VirusTotal lookup shares a domain after consent; the third party may add it to its public dataset.

## Reproducible development benchmark
48 frozen author-created fixtures: 20 suspicious, 20 benign, 8 ambiguous. The fixture file was written before engine changes, but the scenarios were visible during development and overlap known audit failures. This is NOT an independent, blinded, representative or production accuracy study. For binary metrics, a score >=25 flags a case; v3 additionally flags malformed/mismatched payment payloads. The ambiguous class is reported separately. See benchmark/results.json for every result and benchmark/run.js for the calculation.

| Version | TP | FN | FP | TN | Precision | Recall | FPR |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2.0 baseline | 11 | 9 | 6 | 14 | 64.7% | 55% | 30% |
| 2.1 baseline | 11 | 9 | 3 | 17 | 78.6% | 55% | 15% |
| 3.0 | 19 | 1 | 0 | 20 | 100% | 95% | 0% |

3.0 flags 3/8 ambiguous cases. S06 bare suspicious-domain case has score 20, below threshold. Do not claim 100% scam detection or calibrated accuracy. The prior test expecting an indirect credential request to score zero was deliberately updated to expect 30; its original behavior is preserved in the baseline engine. All other inherited expectations pass.

## Validation scope
Automated unit/regression tests and source-level privacy assertions are in tests/. TEST_RESULTS.txt records the actual run. The optional Playwright workflow checks live browser behavior but could not run in the development environment because Chromium binaries were unavailable. No browser-level network, mobile or download verification is claimed for 3.0. No independent security audit.

## Render
See render.yaml for a separately named static-site blueprint; or create a Static Site on Render with branch `proof-v3`, build command `node --test tests/*.test.js`, publish directory `dist`. No secret configuration. Existing 2.0/2.1 branches and services need not change. Verify the newly deployed URL, mobile width, and browser smoke test before sharing.

## Limitations
Rule-based educational prototype, not a trained AI or LLM. English and Tamil core warnings / verification guidance, not full translation. Narrow context and language patterns; false positives/negatives remain. Screenshot OCR not implemented; QR decoding depends on browser BarcodeDetector support; manual transcription fallback. Score is a heuristic, never a probability. Bare domain detection is limited. No independent security certification.
