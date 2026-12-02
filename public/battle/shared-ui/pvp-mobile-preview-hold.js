/* Grandis Legacy touch card inspection.
   400ms hold remains available; the touchscreen prototype also accepts a short
   tap on eligible battlefield card faces. Legal action clicks retain priority.
   Capture-phase click suppression prevents a long press from playing/selecting a card.
   Horizontal/vertical swipes cancel the pending hold. Desktop has no behavior change. */
(() => {
  const HOLD_MS = 400;
  const MOVE_TOLERANCE = 12; // CSS viewport pixels, regardless of stage rotation.
  const registrations = new WeakMap();
  let held = null;
  let suppressClick = null;
  let touchUntil=0;
  // Gesture eligibility follows the actual pointer, not the viewport/orientation.
  const mobile = () => !document.querySelector('.gl-lobby-overlay.open');
  const phone = () => window.GL_PLATFORM?.isTouch?.() === true;
  const visibleCard = el => el?.isConnected && !el.closest('.gl-presentation-hidden,.gl-draw-reservation-slot,.gl-blind-shard-layout') && !el.closest('[inert]');
  const isTouch = e => e.pointerType === 'touch' || e.pointerType === 'pen';
  const marker = 'data-gl-mobile-preview-hold';
  const getTarget = e => e.target?.closest?.('['+marker+']') || null;
  function cancelPending() {
    if (held?.timer) clearTimeout(held.timer);
    held = null;
  }
  document.addEventListener('pointerdown', e => {
    cancelPending();
    if(phone())suppressClick=null;
    if(isTouch(e))touchUntil=Date.now()+800;else if(e.pointerType==='mouse')touchUntil=0;
    if (!mobile() || !isTouch(e) || e.button !== 0) return;
    const element = getTarget(e);
    if (!element || !registrations.has(element) || (phone() && !visibleCard(element))) return;
    const item = { element, pointerId:e.pointerId, x:e.clientX, y:e.clientY, timer:null, triggered:false, tolerance:element.closest('.gl-vsai-choice-overlay.open .choice-grid')?7:MOVE_TOLERANCE };
    item.scope=registrations.get(element)?.scope?.();
    held = item;
    item.timer = setTimeout(() => {
      if (held !== item || !element.isConnected || !mobile() || (phone() && !visibleCard(element))) return;
      item.triggered = true;
      suppressClick = {element, until:Date.now() + 1000};
      registrations.get(element)?.show();
    }, HOLD_MS);
  }, true);
  document.addEventListener('pointermove', e => {
    if (!held || held.pointerId !== e.pointerId) return;
    const distance = Math.hypot(e.clientX-held.x, e.clientY-held.y);
    if (distance >= held.tolerance && !held.triggered) cancelPending();
  }, true);
  ['pointerup','pointercancel','lostpointercapture'].forEach(type =>
    document.addEventListener(type, e => {
      if (!held || held.pointerId !== e.pointerId) return;
      const item=held;
      if(phone()&&type==='pointerup'&&(item.triggered||(item.scope&&!item.element.isConnected)))suppressClick={element:item.element,consumed:!!item.scope,until:Date.now()+1000};
      // Only registered local-draft choices may consume a short tap. A captured
      // scope invalidates a gesture across revision/seat/socket changes.
      if(type==='pointerup' && phone() && !item.triggered && visibleCard(item.element) &&
         Math.hypot(e.clientX-item.x,e.clientY-item.y)<item.tolerance){
        const registration=registrations.get(item.element);
        const current=registration?.scope?.();
        const sameScope=!registration?.scope||(Array.isArray(item.scope)&&Array.isArray(current)&&item.scope.length===current.length&&item.scope.every((v,i)=>v===current[i]));
        if(!sameScope||registration?.tap?.()===true){
          // This gesture has already selected (or was invalidated). Its native
          // click can target a newly-rendered element; swallow it until next down.
          suppressClick={element:item.element,consumed:true,until:Date.now()+1000};
        }
      }
      cancelPending();
    }, true)
  );
  document.addEventListener('click', e => {
    const item = suppressClick;
    if (!item || Date.now() > item.until) {suppressClick=null;return;}
    const clicked = e.target;
    if (item.consumed || (clicked && (item.element===clicked || item.element.contains(clicked) || clicked.contains?.(item.element)))) {
      e.preventDefault();e.stopImmediatePropagation();
      suppressClick = null;
    }
  }, true);
  document.addEventListener('contextmenu', e => {
    if (mobile() && getTarget(e)) e.preventDefault();
  }, true);
  document.addEventListener('visibilitychange', () => {if (document.hidden) cancelPending();});
  window.GL_MOBILE_PREVIEW_HOLD = {
    bind(element,show,tap,scope) {
      if (!element || typeof show!=='function') return;
      element.setAttribute(marker, '');
      registrations.set(element,{show,tap,scope});
    },
    recentTouch:()=>Date.now()<touchUntil,
    isPreviewHoldTriggered:(pointerId)=>!!(held&&held.triggered&&(pointerId==null||held.pointerId===pointerId)),
    holdMs:HOLD_MS
  };
})();
