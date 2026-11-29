/* PvP shared artwork: all 250 current cards already live at /card-art/. */
(()=>{'use strict';
window.GL_PVP_CARD_ART_URL=function(id){
 const raw=String(id||'').trim();
 if(!/^S0-[A-Z0-9-]+$/.test(raw))return '';
 return '/card-art/'+encodeURIComponent(raw)+'.webp'+(["S0-CLE-020", "S0-CLE-022", "S0-CLE-024", "S0-WAR-021", "S0-WAR-022", "S0-WAR-023", "S0-WAR-024", "S0-WAR-025"].includes(raw)?'?v=20261129-art-r40':'');
};
})();
