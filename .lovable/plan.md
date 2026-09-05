# Verify AI Defense end-to-end (signed in)

## What we know
- All eight AI Defense modules and the dashboard load correctly when signed in.
- Every module currently shows "Create your AI Defense workspace" — no organisation exists yet.
- Automated browser sign-in is being rejected by the app in the sandbox (the session is not being picked up on the login gate), so a scripted walkthrough stalls at the sign-in screen.

## Plan
1. Create your AI Defense workspace ("olatunde a's organisation") directly in the database as your user, so the modules open for you immediately.
2. Add a small set of clearly-labelled test records so every module can be exercised:
   - 1 AI system + 1 risk (AI Security & Risk)
   - 1 security finding (Threat Monitoring)
   - 1 framework + 1 control (Compliance)
   - 1 evidence record (Evidence Vault, no file attached)
   - 1 opportunity, 1 pasted-text RFP analysis, 1 intelligence item
3. Open each module in the browser and confirm the records appear, scores calculate on the dashboard and executive view, and audit history shows.
4. Verify evidence file upload and download from the private vault with a small test document.
5. Remove the test records (keeping the workspace), and confirm empty states render honestly.

## Technical notes
- Records are added as your user through the existing tables (defense_orgs, defense_members, and the eight module tables), respecting the org-scoped row security already in place.
- No schema changes; this is data-only verification plus browser checks. Any bug found gets a targeted fix and re-check.
