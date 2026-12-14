# Grandis Legacy — Season 0 PvP Standalone

**Status:** RC48 P97, P103–P104 — Local QA Candidate (cumulative through P98–P102). Paired repository packages passed the recorded local regression and packaging checks. Native production WSS, real two-browser multiplayer and physical-device acceptance remain required before promotion to Stable.  
**Standalone UI donor reference:** **VS AI RC48 Standalone (v6)** (gameplay and presentation reference; PvP network authority retained). Card data targets Main / Legacy / Mana v2.0, Deck Builder v1.73 and Rulebook v3.8.  
**Network ownership:** Independent PvP server-authoritative multiplayer. It must not be overwritten by VS AI integration.

## What this repository contains

- A complete standalone PvP server, authoritative gameplay adapter and two-seat WebSocket implementation.
- Self-contained Lobby, Battlefield, card artwork, thumbnail-first loading, static UI and local assets.
- Five current public smoke and integrity tests, plus the public network engineering rules. The complete regression suite is maintained separately in the private development archive.

Private development notes, donor change histories, internal handoffs, QA screenshots/logs and internal release incident reports are intentionally **not included**. Network behavior and mandatory engineering rules remain public in [`docs/NETWORK_RULES.md`](docs/NETWORK_RULES.md).

Current gameplay and Card Review use the consolidated active RC48 registry (245 non-Mana definitions and 6 Mana cards); startup rejects an incomplete registry. The pinned DEV45 foundation is required for engine integrity, not a live historical fallback. The two historical RC44 overlay scripts are retired.

Current Casting: all ready Casting Attacks release by explicit player intent in Battle. Tornado and Aether Ball are mandatory at 1 turn; Runeforged Burst is optional at 1–2 turns and mandatory at 3 or its printed Hit trigger; Aura Infusion Bolt is mandatory at 5 counters. Mandatory releases require no extra payment and prevent phase advancement. Sleep suspends release; cancellation and locked target rules remain unchanged. Resource Battle Log lines contain only public committed counts, not private diagnostic text.

Dual Arrow uses the standard pre-commit exact Mana Payment selection after all legal target lanes are chosen. A generic target confirmation cannot spend its default recommendation. Collection popup fitting is independent of Hand hover transforms and preserves scroll for the same pending decision. Collection card faces resolve through the canonical root artwork path in both deployments.

## Install and run

Requires Node.js 22. In this standalone package, the static binary duplicate-asset aliases are restored before the server starts.

```bash
npm ci --omit=dev --ignore-scripts --no-audit --no-fund
npm start
```

**Always use `npm start` for the extracted ZIP**, or run `npm run prepare:assets` before using `node server.js` directly. `npm run verify:assets` checks that original public asset paths have been restored. `npm run check` runs the limited public checks (publication, gameplay, Mana, network and assets); full historical QA is maintained privately; `npm run check:publication` verifies public-repo documentation hygiene.

The server serves the Lobby at `/`, Battlefield at `/battle/`, WebSocket at `/ws`, and health information at `/health`. The included Dockerfile installs the required native WebSocket implementation, hydrates local binary aliases and precompresses static files.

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

This release uses an incompatible build identity (including versus RC48 P98–P102); replace the paired client/backend together. The Website requires the RC48 v5 shared root. Post-match cleanup defaults to 180 seconds after the authoritative finish timestamp; `POST_MATCH_CLEANUP_MS` can override it.
