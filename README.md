# Grandis Legacy — Season 0 PvP v2.3 Standalone

Checkpoint v2.3 for review. No production deployment has been made.
The previous UI donor was VS AI RC48 Standalone. Current rules and presentation follow VS AI S0 v2.3 Final (December 31) with the latest gameplay and animation updates, Main / Legacy / Mana v2.3, Deck Builder v2.3 and Rulebook v2.3.
PvP retains its own server authority, room, revisions, action acknowledgements and reconnection. Use matched client and server builds.
Production requires secure ingress, HTTPS and WSS. Restrict direct access to the backend, replace forwarded protocol headers at ingress and redact WebSocket protocols from logs. Keep PVP_LOCAL_CI unset outside isolated CI.

## What this repository contains

- A complete standalone PvP server, authoritative gameplay adapter and two-seat WebSocket implementation.
- Self-contained Lobby, Battlefield, card artwork, thumbnail-first loading, static UI and local assets.
- Six current public smoke and integrity tests, plus the public network engineering rules. The complete regression suite is maintained separately in the private development archive.

Private development notes, donor change histories, internal handoffs, QA screenshots/logs and internal release incident reports are intentionally **not included**. Network behavior and mandatory engineering rules remain public in [`docs/NETWORK_RULES.md`](docs/NETWORK_RULES.md).

Current gameplay and Card Review use the consolidated active Season 0 registry (250 non-Mana definitions and 6 Mana cards); startup rejects an incomplete registry. The pinned DEV45 foundation is required for engine integrity, not a live historical fallback. The two historical RC44 overlay scripts are retired.

Current Casting: all ready Casting Attacks release by explicit player intent in Battle. Tornado and Aether Ball are mandatory at 1 turn; Runeforged Burst is optional at 1 turn and mandatory at 2 turns; taking a Hit no longer forces release; Aura Infusion Bolt is mandatory at 5 counters. Mandatory releases require no extra payment and prevent phase advancement. Casting cancellation and locked target rules remain unchanged. Resource Battle Log lines contain only public committed counts, not private diagnostic text.

Dual Arrow uses the standard pre-commit exact Mana Payment selection after all legal target lanes are chosen. A generic target confirmation cannot spend its default recommendation. Collection popup fitting is independent of Hand hover transforms and preserves scroll for the same pending decision. Collection card faces resolve through the canonical root artwork path in both deployments.

## Install and run

Requires Node.js 22. In this standalone package, the static file aliases are restored before the server starts.

```bash
npm ci --omit=dev --ignore-scripts --no-audit --no-fund
npm start
```

**Always use `npm start` for the extracted ZIP**, or run `npm run prepare:assets` before using `node server.js` directly. `npm run verify:assets` checks that original public asset paths have been restored. `npm run check` runs the limited public checks (publication, gameplay, Mana, network and assets); full historical QA is maintained privately; `npm run check:publication` verifies public-repo documentation hygiene.

The server serves the Lobby at `/`, Battlefield at `/battle/`, WebSocket at `/ws`, and health information at `/health`. The included Dockerfile installs the required native WebSocket implementation, hydrates local asset aliases and precompresses static files.

## Production requirements

- Use secure HTTPS/WSS behind an appropriate reverse proxy and configure allowed browser origins (`PVP_ALLOWED_ORIGINS`).
- Set `PVP_REQUIRE_WS=1` to enforce native WebSocket transport in production.
- Deploy **one replica** while match state is held in memory; multiple independent replicas would split room authority.
- Treat reconnect tokens as secrets; do not hardcode credentials, session tokens or privileged debugging data into this public repository.
- Validate `/health` and the build/protocol compatibility of the separately deployed website client.
- Run real two-browser, both-seat and reconnect acceptance before promoting any release to **Stable**.

## Deployment pairing

The separate Website package contains only a `pvp/` subtree. It uses root-owned Website artwork/assets where appropriate, while **this standalone package is self-contained**. Website and Standalone clients must use the same compatible build and protocol; the Website uses the approved remote `wss://` endpoint, whereas Standalone uses same-origin `/ws`.

**Do not import AI autoplay, local gameplay authority or a donor network implementation into PvP.** Do not auto-upload or deploy on behalf of the owner.

This release uses an incompatible build identity (including previous RC48 P104); replace the paired client/backend together. The Website requires the 27 December 2026 shared website root with Homepage and Deck Builder S0 v2.3. Post-match cleanup defaults to 180 seconds after the authoritative finish timestamp; `POST_MATCH_CLEANUP_MS` can override it.
