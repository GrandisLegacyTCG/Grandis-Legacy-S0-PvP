/* Current shared Season 0 artwork, RC48 v2.0. Both deployments resolve this path. */
(()=>{'use strict';window.GL_PVP_CARD_ART_URL=function(id){const raw=String(id||'').trim();return /^S0-[A-Z0-9-]+$/.test(raw)?'/card-art/'+encodeURIComponent(raw)+'.webp?v=gl-pvp-v2.0-20261224'+(['S0-ARC-015','S0-THF-012','S0-THF-027','S0-WAR-009'].includes(raw)?'-card4-20261228':''):'';};})();
