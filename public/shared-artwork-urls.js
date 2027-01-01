/* Canonical Season 0 v2.3 artwork; same URL for both deployments. */
(()=>{'use strict';window.GL_PVP_CARD_ART_URL=function(id){const raw=String(id||'').trim();return /^S0-[A-Z0-9-]+$/.test(raw)?'/card-art/'+encodeURIComponent(raw)+'.webp?v=gl-s0-pvp-v2.3-20270102'+(/^S0-CLE-H00[89]$/.test(raw)?'-barddraw1':/^(?:S0-MAG-02[023]|S0-THF-H00[89])$/.test(raw)?'-lucien0101':''):'';};})();
