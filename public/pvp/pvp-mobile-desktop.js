/* PvP lobby handset presentation: preserve the canonical desktop UI geometry.
 * Like the VS AI RC36 landscape lobby, rotate the existing DOM on portrait
 * touch screens and scale it; never rebuild a second, stacked mobile UI.
 * Battlefield is a separate iframe and is deliberately not affected. */
(() => {
  'use strict';
  const WIDTH = 1180;
  const HEIGHT = 545; // VS AI v9 logical landscape reference
  const root = document.documentElement;
  let lobby = null;
  let lobbyObserver = null;
  let frameScheduled = false;

  function handset() {
    // Same phone/tablet profile as the Battlefield and current VS AI lobby.
    return window.GL_PLATFORM?.isMobile()===true;
  }
  let lastOrientation=null;

  function position() {
    const open = !!(lobby && lobby.classList.contains('open'));
    const enabled = handset() && open;
    root.classList.toggle('gl-pvp-mobile-desktop', enabled);
    lobby?.querySelector('.gl-site-app-header')?.classList.toggle('gl-site-app-header-logical',enabled);
    if (!enabled) {
      root.style.removeProperty('--gl-pvp-mobile-transform');
      root.style.removeProperty('--gl-pvp-mobile-scale');
      root.style.removeProperty('--gl-pvp-mobile-width');
      root.style.removeProperty('--gl-pvp-mobile-height');
      return;
    }
    // The editor tracks the IME separately; do not resize the rotated Lobby
    // underneath the keyboard. A real orientation change still repositions it.
    const editing=!!document.getElementById('pvpNameEditor')&&!document.getElementById('pvpNameEditor').hidden;
    const orientation=window.screen.orientation?.type||null;
    if(editing&&lastOrientation===orientation&&root.style.getPropertyValue('--gl-pvp-mobile-transform'))return;
    lastOrientation=orientation;
    const vp=editing?{width:window.innerWidth,height:window.innerHeight,x:0,y:0}:window.GL_VIEWPORT.read();
    const width=Math.max(vp.width||1,1),height=Math.max(vp.height||1,1);
    const portrait=height>width;
    const availableWidth = portrait ? height : width;
    const availableHeight = portrait ? width : height;
    // Use the same uniform, expanding landscape canvas as VS AI v9.
    // The native name editor is outside this canvas; keyboard changes do not
    // change its orientation or participate in the Lobby's geometry.
    const scale = Math.min(availableWidth / WIDTH, availableHeight / HEIGHT);
    const transform = portrait
      ? `translate(${vp.x+width}px, ${vp.y}px) rotate(90deg) scale(${scale})`
      : `translate(${vp.x}px, ${vp.y}px) scale(${scale})`;
    root.style.setProperty('--gl-pvp-mobile-transform', transform);
    root.style.setProperty('--gl-pvp-mobile-scale', String(scale));
    root.style.setProperty('--gl-pvp-mobile-width', `${availableWidth / scale}px`);
    root.style.setProperty('--gl-pvp-mobile-height', `${availableHeight / scale}px`);
  }

  function requestPosition() {
    if (frameScheduled) return;
    frameScheduled = true;
    requestAnimationFrame(() => { frameScheduled = false; position(); });
  }
  function attach() {
    const next = document.getElementById('pvpSetupOverlay');
    if (next !== lobby) {
      if (lobbyObserver) lobbyObserver.disconnect();
      lobby = next;
      if (lobby) {
        lobbyObserver = new MutationObserver(requestPosition);
        lobbyObserver.observe(lobby, {attributes: true, attributeFilter: ['class']});
      }
    }
    requestPosition();
  }
  // No fixed stage is added to the page. Watch creation of the existing lobby.
  function begin() {
    new MutationObserver(attach).observe(document.body, {childList: true});
    window.addEventListener('resize', requestPosition, {passive: true});
    window.addEventListener('orientationchange', requestPosition, {passive: true});
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', requestPosition, {passive: true});
      window.visualViewport.addEventListener('scroll', requestPosition, {passive: true});
    }
    window.screen.orientation?.addEventListener('change',requestPosition);
    window.addEventListener('gl-pvp-name-editor-closed',requestPosition);
    attach();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin, {once: true});
  else begin();
})();
