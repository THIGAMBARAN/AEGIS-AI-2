# Render deployment — PROOF 3.0
This is a separately dated portfolio release; hackathon eligibility unconfirmed.

- Repository: THIGAMBARAN/AEGIS-AI-2
- Branch: proof-v3 (do not change main or proof-before-pay)
- Service: a separate Render Static Site, suggested name aegis-proof-v3
- Build command: `node --test tests/*.test.js`
- Publish directory: `dist`
- Secrets/database: none

Use the Render dashboard to create the static site or review render.yaml before applying. No existing service replacement required. Once live, run optional browser smoke with TEST_URL set to the new site's exact URL. Verify responsive layout, language toggle, report download, and no unexpected network traffic. No claim of completed deployment until a live deploy and URL are verified.
