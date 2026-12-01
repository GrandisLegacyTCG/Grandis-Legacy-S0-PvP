/* Hand drag/drop for touch and legal desktop damage Responses / committed Event Tribute.
 * The existing PLAY/TRIBUTE buttons stay in place. Gameplay legality and
 * resolution are exclusively the existing server-authoritative PvP projection.
 * Ordinary desktop PLAY/TRIBUTE is intentionally unchanged.
 */
(()=>{'use strict';
  const bridge=window.GL_PVP_HAND_DROP;
  if(!bridge)return;
  const root=document.documentElement;
  const touchProfile=()=>window.GL_PLATFORM?.isTouch?.()===true;
  const handSelector='.hand.bottom .hand-card[data-hand-index]:not(.gl-presentation-hidden):not(.gl-draw-reservation-slot)';
  const heroSelector='.hero-lane[data-side][data-lane]';
  const MOVE_PX=14;
  let gesture=null,menuSelection=null,suppressClick=null,cancelledPointer=null;
  const ghost=document.createElement('div');
  ghost.className='gl-touch-drag-ghost';ghost.setAttribute('aria-hidden','true');
  const ghostImage=document.createElement('img');ghostImage.alt='';ghostImage.draggable=false;ghost.appendChild(ghostImage);
  root.appendChild(ghost); // viewport portal, outside the transformed PvP body
  const menu=document.createElement('div');menu.className='gl-touch-action-popup';
  menu.setAttribute('role','dialog');menu.setAttribute('aria-label','Choose card action');
  menu.setAttribute('aria-hidden','true');
  menu.innerHTML='<strong>CHOOSE ACTION</strong><div class="gl-touch-action-buttons"><button type="button" class="gl-touch-action-play">PLAY</button><button type="button" class="gl-touch-action-tribute">TRIBUTE</button></div><button type="button" class="gl-touch-action-cancel" aria-label="Cancel drag action">CANCEL</button>';
  root.appendChild(menu); // same physical coordinate space as pointer events
  const playButton=menu.querySelector('.gl-touch-action-play');
  const tributeButton=menu.querySelector('.gl-touch-action-tribute');
  const cancelButton=menu.querySelector('.gl-touch-action-cancel');
  const targetKey=(side,lane)=>side+'|'+lane;
  function sessionKey(){const n=window.GL_S0_PVP_NETWORK?.state;return {seat:n?.seat,ws:n?.ws,role:n?.role};}
  function sameFrame(d){const n=sessionKey();return d.revision===bridge.getRevision()&&d.session?.seat===n.seat&&d.session?.ws===n.ws&&d.session?.role===n.role;}
  function gameReady(){
    const state=bridge.getSnapshot();
    return !!state&&!document.querySelector('.gl-lobby-overlay.open,.gl-result-overlay.open,.gl-center-choice-stage.open,.gl-inspect-overlay.open,.gl-card-review-overlay.open,.gl-played-detail-overlay.open,.gl-phone-ability-overlay.open,.gl-vsai-choice-overlay.open,.gl-exp-inspector-overlay.open,.gl-progression-overlay.open,.gl-coin-overlay.open,.app.gl-phone-sidebar-open');
  }
  function computeTargets(index,cardId){
    const out=new Map();
    if(!gameReady())return out;
    for(const row of bridge.getTargets(index,cardId)){
      if(!touchProfile()&&!row.response&&!row.effectTribute)continue;
      const key=targetKey(row.side,row.lane);
      out.set(key,{side:row.side,lane:row.lane,play:row.play===true,tribute:row.tribute===true,response:row.response===true,effectTribute:row.effectTribute===true});
    }
    return out;
  }
  function allHeroLanes(){return [...document.querySelectorAll(heroSelector)];}
  function clearGlows(){
    for(const el of allHeroLanes())el.classList.remove('gl-drop-play-ready','gl-drop-tribute-ready','gl-drop-both-ready','gl-drop-over');
  }
  function applyGlows(targets,overKey){
    clearGlows();
    for(const el of allHeroLanes()){
      const target=targets.get(targetKey(el.dataset.side,el.dataset.lane));
      if(!target)continue;
      el.classList.add(target.play&&target.tribute?'gl-drop-both-ready':target.play?'gl-drop-play-ready':'gl-drop-tribute-ready');
      if(overKey===targetKey(el.dataset.side,el.dataset.lane))el.classList.add('gl-drop-over');
    }
  }
  function targetAt(x,y,targets){
    for(const el of allHeroLanes()){
      const side=el.dataset.side,lane=el.dataset.lane,key=targetKey(side,lane);
      if(!targets.has(key))continue;
      const r=el.getBoundingClientRect();
      if(r.width>0&&r.height>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)
        return {entry:targets.get(key),element:el};
    }
    return null;
  }
  function hideMenu(){
    menu.classList.remove('open','gl-action-guiding');
    menu.setAttribute('aria-hidden','true');
  }
  function placeMenu(element){
    const r=element.getBoundingClientRect(),viewW=window.innerWidth,viewH=window.innerHeight;
    let x=r.left+r.width/2,y=r.top-47;
    if(y<60)y=r.bottom+54;
    menu.style.left=Math.max(12,Math.min(viewW-12,x))+'px';
    menu.style.top=Math.max(12,Math.min(viewH-12,y))+'px';
    // A portrait phone rotates the logical battlefield. Match its reading
    // orientation without changing the game's own stage transform.
    menu.classList.toggle('gl-action-portrait',root.classList.contains('gl-stage-portrait'));
    const b=menu.getBoundingClientRect();
    x+=b.left<8?8-b.left:b.right>viewW-8?viewW-8-b.right:0;
    y+=b.top<8?8-b.top:b.bottom>viewH-8?viewH-8-b.bottom:0;
    menu.style.left=Math.round(x)+'px';menu.style.top=Math.round(y)+'px';
  }
  function revealMenu(hit,guiding){
    if(!hit){hideMenu();return;}
    menu.classList.add('open');menu.classList.toggle('gl-action-guiding',!!guiding);
    menu.setAttribute('aria-hidden','false');
    menu.setAttribute('aria-label','Choose PLAY or TRIBUTE for '+hit.entry.lane+' Hero');
    placeMenu(hit.element);
  }
  function hideGhost(){ghost.classList.remove('open');ghostImage.removeAttribute('src')}
  function clearGesture(cancel=false){
    if(cancel&&gesture?.dragging)cancelledPointer=gesture.pointerId;
    if(gesture?.card?.isConnected)gesture.card.classList.remove('gl-dragging-source');
    gesture=null;hideGhost();clearGlows();
  }
  function hideSelection(){menuSelection=null;hideMenu();clearGlows();}
  function follow(x,y){
    ghost.style.left=x+'px';ghost.style.top=y+'px';
  }
  function startDragging(d,e){
    if(!d.card.isConnected||!gameReady())return false;
    const now=computeTargets(d.index,d.cardId);
    if(!now.size)return false;
    d.targets=now;d.dragging=true;window.dispatchEvent(new Event('gl-phone-hand-drag-start'));d.card.classList.add('gl-dragging-source');
    const r=d.card.getBoundingClientRect(),portrait=root.classList.contains('gl-stage-portrait');
    ghost.classList.toggle('gl-ghost-portrait',portrait);
    ghost.style.width=Math.max(20,portrait?r.height:r.width)+'px';
    ghost.style.height=Math.max(25,portrait?r.width:r.height)+'px';
    ghostImage.src=d.card.querySelector('img.hand-art')?.src||'';
    ghost.classList.add('open');follow(e.clientX,e.clientY);
    applyGlows(now,null);
    return true;
  }
  function perform(index,cardId,hit,mode){
    const fresh=computeTargets(index,cardId).get(targetKey(hit.side,hit.lane));
    if(!fresh||!(mode==='PLAY'?fresh.play:fresh.tribute))return false;
    return bridge.perform(index,cardId,hit.side,hit.lane,mode)===true;
  }
  function commitChoice(mode){
    const selection=menuSelection;
    hideSelection();
    if(!selection)return;
    if(sameFrame(selection))perform(selection.index,selection.cardId,selection.hit,mode);
  }
  playButton.addEventListener('click',()=>commitChoice('PLAY'));
  tributeButton.addEventListener('click',()=>commitChoice('TRIBUTE'));
  cancelButton.addEventListener('click',hideSelection);
  document.addEventListener('pointerdown',e=>{
    if(e.button!==0||!(touchProfile()?(e.pointerType==='touch'||e.pointerType==='pen'):e.pointerType==='mouse'))return;
    if(menuSelection&&!menu.contains(e.target))hideSelection();
    if(gesture)return;
    cancelledPointer=null;
    const card=e.target?.closest?.(handSelector);
    if(!card||e.target.closest?.('.card-actions,button,a,[role="button"]'))return;
    const index=Number(card.dataset.handIndex),cardId=card.dataset.glHandCardId;
    if(!Number.isInteger(index)||!cardId)return;
    const targets=computeTargets(index,cardId);
    if(!targets.size)return; // Ordinary tap/hold preview remains unchanged.
    gesture={pointerId:e.pointerId,card,index,cardId,downX:e.clientX,downY:e.clientY,dragging:false,targets,over:null,revision:bridge.getRevision(),session:sessionKey()};
  },true);
  document.addEventListener('dragstart',e=>{if(gesture)e.preventDefault();},true);
  document.addEventListener('pointermove',e=>{
    const d=gesture;
    if(!d||d.pointerId!==e.pointerId)return;
    if(!sameFrame(d)){clearGesture(true);hideSelection();return;}
    if(!d.dragging){
      if(Math.hypot(e.clientX-d.downX,e.clientY-d.downY)<MOVE_PX)return;
      // Hold-to-enlarge wins if it has already fired. A movement before
      // 400ms cancels the hold through mobile-preview-hold.js's own listener.
      if(window.GL_MOBILE_PREVIEW_HOLD?.isPreviewHoldTriggered?.(e.pointerId)){gesture=null;return;}
      if(!startDragging(d,e)){gesture=null;return;}
    }
    if(e.cancelable)e.preventDefault();
    follow(e.clientX,e.clientY);
    const hit=targetAt(e.clientX,e.clientY,d.targets);
    const key=hit?targetKey(hit.entry.side,hit.entry.lane):null;
    if(key!==d.over){d.over=key;applyGlows(d.targets,key);}
    if(hit?.entry.play&&hit?.entry.tribute)revealMenu(hit,true);
    else hideMenu();
  },{capture:true,passive:false});
  document.addEventListener('pointerup',e=>{
    if(cancelledPointer===e.pointerId){cancelledPointer=null;suppressClick={x:e.clientX,y:e.clientY,until:Date.now()+420};if(e.cancelable)e.preventDefault();return;}
    const d=gesture;
    if(!d||d.pointerId!==e.pointerId)return;
    if(!sameFrame(d)){suppressClick={x:e.clientX,y:e.clientY,until:Date.now()+420};clearGesture();hideSelection();return;}
    if(!d.dragging){gesture=null;return;}
    const hit=targetAt(e.clientX,e.clientY,d.targets);
    const candidate=hit?.entry||null;
    suppressClick={x:e.clientX,y:e.clientY,until:Date.now()+420};
    clearGesture();
    if(e.cancelable)e.preventDefault();
    if(!candidate){hideMenu();return;}
    if(candidate.play&&candidate.tribute){
      menuSelection={index:d.index,cardId:d.cardId,hit:candidate,revision:d.revision,session:d.session};
      revealMenu(hit,false);
      playButton.focus({preventScroll:true});
      return;
    }
    hideMenu();
    perform(d.index,d.cardId,candidate,candidate.play?'PLAY':'TRIBUTE');
  },true);
  ['pointercancel','lostpointercapture'].forEach(event=>document.addEventListener(event,e=>{
    if(gesture&&gesture.pointerId===e.pointerId){clearGesture();hideMenu();}
  },true));
  document.addEventListener('click',e=>{
    const s=suppressClick;
    if(!s||Date.now()>s.until){suppressClick=null;return;}
    if(Math.hypot(e.clientX-s.x,e.clientY-s.y)<28&&e.target?.closest?.('.hand-card,.hero-lane')){
      e.preventDefault();e.stopImmediatePropagation();suppressClick=null;
    }
  },true);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menuSelection){e.preventDefault();e.stopImmediatePropagation();hideSelection()}
  },true);
  for(const event of ['gl-pvp-intent-error','gl-pvp-local-choice-reset'])window.addEventListener(event,()=>{clearGesture(true);hideSelection()});
  window.addEventListener('orientationchange',()=>{clearGesture(true);hideSelection()},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearGesture(true);hideSelection()}});
  // Small diagnostic interface for read-only QA and device tests. No mutations.
  window.GL_TOUCH_DRAG_DIAGNOSTICS=Object.freeze({
    targets:(index,cardId)=>[...computeTargets(index,cardId).values()].map(x=>({...x})),
    active:()=>!!gesture?.dragging,menuOpen:()=>!!menuSelection,
    sync:()=>{if((gesture&&!sameFrame(gesture))||(menuSelection&&!sameFrame(menuSelection))||((gesture||menuSelection)&&!gameReady())){clearGesture(true);hideSelection()}}
  });
})();
