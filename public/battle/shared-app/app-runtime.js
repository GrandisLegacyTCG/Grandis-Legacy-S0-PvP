(()=>{
'use strict';
const authority=()=>window.GL_AUTHORITY_ADAPTER?.getActive?.()||null;
const E=()=>authority()?.engine?.()||null;
const B=()=>authority()?.bridge?.()||null;
const BF=document.querySelector('.battlefield');
const sidebar=document.querySelector('.sidebar');
const primary=document.getElementById('phasePrimaryAction');
const nextBtn=document.querySelector('.phase-action.next');
const playerHandTrack=document.querySelector('.hand.bottom .hand-track');
const oppHandTrack=document.querySelector('.hand.top .hand-track');
const playerManaHost=document.getElementById('manaCards');
const playerManaCount=document.getElementById('manaCount');
const aiManaHost=document.getElementById('opponentManaCards');
const aiManaCount=document.getElementById('opponentManaCount');
const sharedBox=document.getElementById('sharedPreviewBox');
const preview=document.getElementById('hoverPreviewCard');
const playedGrid=document.querySelector('.played');
const historyGrid=document.querySelector('.history-grid');
const activeStage=document.querySelector('.active-card-stage');
const turnBox=document.querySelector('.sidebar > .sidebox:first-child');
const battleLogPanel=document.getElementById('battleLogPanel');
const appRoot=document.querySelector('.app');
const phonePrototype=()=>window.GL_PLATFORM?.isTouch?.()===true;
const phoneSidebarToggle=document.createElement('button');phoneSidebarToggle.type='button';phoneSidebarToggle.className='gl-phone-sidebar-toggle';phoneSidebarToggle.textContent='☰';phoneSidebarToggle.setAttribute('aria-label','Open match sidebar');phoneSidebarToggle.setAttribute('aria-expanded','false');
const phoneSidebarClose=document.createElement('button');phoneSidebarClose.type='button';phoneSidebarClose.className='gl-phone-sidebar-close';phoneSidebarClose.textContent='×';phoneSidebarClose.setAttribute('aria-label','Close match sidebar');
const phoneFullscreenButton=document.createElement('button');phoneFullscreenButton.type='button';phoneFullscreenButton.className='gl-phone-fullscreen';phoneFullscreenButton.hidden=true;phoneFullscreenButton.textContent='⛶';phoneFullscreenButton.setAttribute('aria-label','Enter fullscreen');
const phoneSidebarBackdrop=document.createElement('div');phoneSidebarBackdrop.className='gl-phone-sidebar-backdrop';phoneSidebarBackdrop.setAttribute('aria-hidden','true');
if(phonePrototype()){
 sidebar.id=sidebar.id||'glMatchSidebar';phoneSidebarToggle.setAttribute('aria-controls',sidebar.id);nextBtn.parentElement.appendChild(phoneSidebarToggle);appRoot.appendChild(phoneSidebarBackdrop);sidebar.append(phoneFullscreenButton,phoneSidebarClose);sidebar.inert=true;sidebar.setAttribute('aria-hidden','true');
}
const phoneAbilityOverlay=document.createElement('div');phoneAbilityOverlay.className='gl-phone-ability-overlay';
function abilityConfirmationMarkup(titleId,extraClass=''){
  return '<section class="gl-phone-ability-panel '+extraClass+'" role="dialog" aria-modal="true" aria-labelledby="'+titleId+'"><header><h2 id="'+titleId+'"></h2><div class="gl-phone-ability-kind"></div></header><div class="gl-phone-ability-body"><img alt=""><div class="gl-phone-ability-copy"><p class="gl-phone-ability-description"></p><p class="gl-phone-ability-question"></p></div></div><footer class="gl-phone-ability-actions"><button type="button" class="gl-phone-ability-no">NO</button><button type="button" class="gl-phone-ability-yes">YES</button></footer></section>';
}
phoneAbilityOverlay.innerHTML=abilityConfirmationMarkup('glPhoneAbilityTitle');
let phoneAbilityConfirmation=null;
// A non-blocking view of the existing Response Window. It has no independent
// choice state. PASS lives in the original phase action, not this notification.
const touchResponseOverlay=document.createElement('div');touchResponseOverlay.className='gl-touch-response-overlay';
touchResponseOverlay.innerHTML='<section class="gl-touch-response-panel" role="region" aria-label="Response Window"><div class="gl-touch-response-body"><div class="gl-touch-response-content"><img alt="" hidden><div class="gl-touch-response-copy"><h2></h2><strong class="gl-touch-response-damage"></strong><p class="gl-touch-response-modifier" hidden></p><p class="gl-touch-response-effect"></p></div></div></div></section>';
let touchResponseKey='',touchResponseSignature='';

document.body.append(phoneAbilityOverlay,touchResponseOverlay);
const soundBtn=document.getElementById('glSoundButton');
const soundControl=document.getElementById('glSoundControl');
const soundPanel=document.getElementById('glSoundPanel');
const musicSwitch=document.getElementById('glMusicSwitch');
const musicVolumeSlider=document.getElementById('glMusicVolume');
const musicVolumeValue=document.getElementById('glMusicVolumeValue');
const sfxSwitch=document.getElementById('glSfxSwitch');
const matchActionBtn=document.getElementById('matchActionButton');
const payBtn=document.createElement('button');payBtn.className='gl-pay-button';payBtn.type='button';payBtn.textContent='PAY';BF.appendChild(payBtn);
const focusDimmer=document.createElement('div');focusDimmer.className='gl-focus-dimmer';focusDimmer.setAttribute('aria-hidden','true');appRoot.appendChild(focusDimmer);
const responseRouteGuide=document.createElement('div');responseRouteGuide.className='gl-response-route-guide';responseRouteGuide.setAttribute('aria-live','polite');responseRouteGuide.setAttribute('aria-hidden','true');document.body.appendChild(responseRouteGuide);
const centerFocusBackdrop=document.createElement('div');centerFocusBackdrop.className='gl-center-focus-backdrop';centerFocusBackdrop.setAttribute('aria-hidden','true');document.body.appendChild(centerFocusBackdrop);
const centerChoiceStage=document.createElement('div');centerChoiceStage.className='gl-center-choice-stage';centerChoiceStage.setAttribute('aria-hidden','true');centerChoiceStage.innerHTML='<div class="gl-center-choice-copy"><section class="gl-outgoing-notice" hidden><h2></h2><p class="gl-outgoing-damage"></p><p class="gl-outgoing-modifier"></p><p class="gl-outgoing-effect"></p></section><h2 class="gl-center-choice-title"></h2><p class="gl-center-choice-helper"></p><strong class="gl-center-choice-status"></strong></div><div class="gl-center-choice-cards"></div><div class="gl-center-choice-actions"></div>';document.body.appendChild(centerChoiceStage);centerChoiceStage.insertAdjacentHTML('beforeend',abilityConfirmationMarkup('glStonebloodAbilityTitle','gl-stoneblood-panel'));
const battlefieldHoverPreview=document.createElement('div');battlefieldHoverPreview.className='gl-battlefield-hover-preview';battlefieldHoverPreview.setAttribute('aria-hidden','true');const battlefieldHoverImg=document.createElement('img');battlefieldHoverPreview.appendChild(battlefieldHoverImg);document.body.appendChild(battlefieldHoverPreview);
const matchTimer=document.getElementById('matchTimer');
const swapLayer=document.createElement('div');swapLayer.className='gl-swap-layer';BF.appendChild(swapLayer);
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='glVsaiAttackDirectionLayer';svg.classList.add('gl-pending-attack-direction-layer','gl-vsai-attack-direction-layer');svg.setAttribute('aria-hidden','true');
{
  const defs=document.createElementNS('http://www.w3.org/2000/svg','defs');
  const marker=document.createElementNS('http://www.w3.org/2000/svg','marker');marker.id='glVsaiAttackArrow';marker.setAttribute('markerWidth','13');marker.setAttribute('markerHeight','13');marker.setAttribute('viewBox','0 0 12 12');marker.setAttribute('refX','10.5');marker.setAttribute('refY','6');marker.setAttribute('orient','auto');marker.setAttribute('markerUnits','userSpaceOnUse');
  const arrow=document.createElementNS('http://www.w3.org/2000/svg','path');arrow.setAttribute('d','M 1 1 L 11 6 L 1 11 Z');arrow.setAttribute('class','gl-target-arrow');
  marker.appendChild(arrow);defs.appendChild(marker);svg.appendChild(defs);
}
document.body.appendChild(svg);
const feedback=document.createElement('div');feedback.className='gl-feedback';document.body.appendChild(feedback);
const choiceOverlay=document.createElement('div');choiceOverlay.className='overlay choice-overlay gl-vsai-choice-overlay';choiceOverlay.innerHTML='<section class="choice-panel"><header class="choice-head"><h2 class="gl-choice-title">Choice</h2></header><div class="choice-body gl-choice-body"></div><footer class="choice-foot"><button type="button" class="gl-choice-cancel" hidden>CANCEL</button><button type="button" class="gl-choice-confirm">CONFIRM</button></footer></section>';document.body.appendChild(choiceOverlay);
// F15 popup: keep the actual Hand visible during a search that adds cards to
// Hand, but prevent unrelated gameplay buttons from receiving its taps.
// RC43 UI: mask only the legally revealed Hand artwork; no rectangular transparent slot.
const handMaskNS='http://www.w3.org/2000/svg';
const choiceHandWindow=document.createElementNS(handMaskNS,'svg');choiceHandWindow.setAttribute('class','gl-choice-hand-window');choiceHandWindow.setAttribute('aria-hidden','true');choiceHandWindow.setAttribute('preserveAspectRatio','none');
choiceHandWindow.innerHTML='<defs><mask id="glChoiceHandArtMask" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" style="mask-type:luminance"><rect width="100%" height="100%" fill="white"/><g class="gl-hand-mask-cards" fill="black"/></mask></defs><rect width="100%" height="100%" fill="rgba(0,0,0,.72)" mask="url(#glChoiceHandArtMask)"/>';
choiceOverlay.prepend(choiceHandWindow);
for(const edge of ['top','left','right']){const shield=document.createElement('div');shield.className='gl-choice-hand-shield gl-choice-hand-shield-'+edge;shield.setAttribute('aria-hidden','true');choiceOverlay.insertBefore(shield,choiceOverlay.querySelector('.choice-panel'));}
const playedDetailOverlay=document.createElement('div');playedDetailOverlay.className='gl-played-detail-overlay';playedDetailOverlay.innerHTML='<section class="gl-played-detail-panel" role="dialog" aria-modal="true" aria-labelledby="glPlayedDetailTitle"><header class="gl-played-detail-head"><h2 id="glPlayedDetailTitle">Card Played</h2><button type="button" class="gl-played-detail-close" aria-label="Close Card Played detail">CLOSE</button></header><div class="gl-played-detail-body"></div></section>';document.body.appendChild(playedDetailOverlay);
const cardReviewOverlay=document.createElement('div');cardReviewOverlay.className='gl-card-review-overlay';cardReviewOverlay.innerHTML='<section class="gl-card-review-panel" role="dialog" aria-modal="true" aria-label="Card Review"><button class="gl-card-review-outer-close gl-card-review-close" type="button" aria-label="Close Card Review">×</button><div class="gl-card-review-body"></div></section>';document.body.appendChild(cardReviewOverlay);
const expInspectorOverlay=document.createElement('div');expInspectorOverlay.className='gl-exp-inspector-overlay';expInspectorOverlay.innerHTML='<section class="gl-exp-inspector-panel" id="glExpInspectorDialog" role="dialog" aria-modal="true" aria-labelledby="glExpInspectorTitle"><header class="gl-exp-inspector-head"><div><span class="gl-exp-inspector-eyebrow">HERO EXP CARDS</span><h2 id="glExpInspectorTitle">EXP Cards</h2></div><button type="button" class="gl-exp-inspector-close">CLOSE</button></header><div class="gl-exp-inspector-summary"></div><div class="gl-exp-inspector-list"></div><p class="gl-exp-inspector-foot">Hover to enlarge (as in Legacy Deck); click for full Card Review. Ultimate EXP cannot return to Hand.</p></section>';document.body.appendChild(expInspectorOverlay);
const animationLayer=document.createElement('div');animationLayer.className='gl-animation-layer';animationLayer.setAttribute('aria-hidden','true');document.body.appendChild(animationLayer);
const modalHoverPreview=document.createElement('div');modalHoverPreview.className='gl-modal-hover-preview';modalHoverPreview.setAttribute('aria-hidden','true');const modalHoverImg=document.createElement('img');modalHoverPreview.appendChild(modalHoverImg);document.body.appendChild(modalHoverPreview);
const sidebarHoverPreview=document.createElement('div');sidebarHoverPreview.className='gl-sidebar-hover-preview';sidebarHoverPreview.setAttribute('aria-hidden','true');const sidebarHoverImg=document.createElement('img');sidebarHoverPreview.appendChild(sidebarHoverImg);document.body.appendChild(sidebarHoverPreview);
const turnBanner=document.createElement('div');turnBanner.className='gl-turn-banner';turnBanner.setAttribute('aria-live','polite');document.body.appendChild(turnBanner);
const counterBanner=document.createElement('div');counterBanner.className='gl-counter-banner';counterBanner.setAttribute('aria-live','polite');counterBanner.setAttribute('aria-atomic','true');document.body.appendChild(counterBanner);
const counterChainBanner=document.createElement('div');counterChainBanner.className='gl-counter-chain-banner';counterChainBanner.setAttribute('role','status');counterChainBanner.setAttribute('aria-live','polite');document.body.appendChild(counterChainBanner);
let counterChainHoldTimer=null;const shownCompletedCounterChains=new Set();
const seenCounterMessages=new Set(),seenRacialMessages=new Set(),seenPlayedActionEvents=new Set(),seenDiscardNotifications=new Set(),pvpSeenHealingResultKeys=new Set(),presentationNoticeQueue=[];let counterBannerTimer=null,presentationNoticeActive=false,currentPresentationNotice=null;
// VS AI's standard resolution feedback is 2 seconds. PvP holds it for one
// additional second AFTER the committed result is received (never during RTT).
const pvpNoticeMs=base=>Math.max(100,Number(base)||2000)+(window.GL_APP_MODE==='PVP'?1000:0);
const lobbyOverlay=document.createElement('div');lobbyOverlay.className='gl-lobby-overlay';lobbyOverlay.innerHTML='<section class="gl-lobby-panel" role="dialog" aria-modal="true" aria-labelledby="glLobbyTitle"><header class="gl-lobby-head"><img class="gl-lobby-logo" src="/engine/assets/lobby/grandis-legacy-logo.webp" alt="Grandis Legacy"><h1 id="glLobbyTitle">VS AI LOBBY</h1></header><div class="gl-lobby-error" id="glLobbyError"></div><div class="gl-lobby-decks" id="glLobbyDecks"></div><footer class="gl-lobby-foot"><button type="button" class="gl-lobby-start" id="glLobbyStart">Start Match</button></footer></section>';document.body.appendChild(lobbyOverlay);
const coinOverlay=document.createElement('div');coinOverlay.className='gl-coin-overlay';coinOverlay.innerHTML='<section class="gl-coin-card" role="dialog" aria-modal="true" aria-label="Coin flip"><div class="gl-coin-body"></div><p class="gl-coin-touch-tip"><strong>TIP:</strong> Tap a card to enlarge</p></section>';document.body.appendChild(coinOverlay);
const progressionOverlay=document.createElement('div');progressionOverlay.className='gl-progression-overlay';progressionOverlay.innerHTML='<section class="gl-progression-card" role="dialog" aria-modal="true" aria-labelledby="glProgressionTitle"><header><div><span>HERO PROGRESSION</span><h2 id="glProgressionTitle">Hero Progression</h2></div><button type="button" class="gl-progression-close">Close</button></header><div class="gl-progression-row"></div><p>Select a Rank card to open Card Review.</p></section>';document.body.appendChild(progressionOverlay);
const resultOverlay=document.createElement('div');resultOverlay.className='gl-result-overlay';resultOverlay.innerHTML='<section class="gl-result-card" role="dialog" aria-modal="true" aria-labelledby="glResultTitle"><header><span>GAME RESULT</span><h2 id="glResultTitle">Match Complete</h2></header><div class="gl-result-body"></div></section>';document.body.appendChild(resultOverlay);
let lastSignature='',manaRenderKey='',lastChainKey='',lastFeedbackKey='',resolvedHistory=[],historyKnown=new Set(),playerHandShift=0,opponentHandShift=0;
let activeModalType='',heldCombatCards=[],handRenderKey='',opponentHandRenderKey='',modalRenderKey='',swapRenderKey='';
let uiResponseSourceChoice=null,responseRollbackSnapshot=null;
let activeCardHold=null,activeCardPhaseStamp='';
let inspectState=null,lobbyIsOpen=true,lobbyErrorText='';
let openingFirstSide='PLAYER',openingChoice='HEADS',openingOutcome='HEADS',openingPresentationActive=false;
let pvpOpeningWatchdog=null,pvpOpeningStartedAt=0,pvpOpeningSerial=0;
function abortPvPOpeningPresentation(){
  if(!openingPresentationActive)return;
  clearTimeout(pvpOpeningWatchdog);pvpOpeningWatchdog=null;pvpOpeningSerial++;
  openingPresentationActive=false;pvpOpeningStartedAt=0;
  // Remove only opening flights. A delayed callback cannot unlock slots in a
  // later presentation; every opening callback checks its serial.
  animationLayer?.querySelectorAll('.gl-opening-flight').forEach(el=>el.remove());
  glHiddenCommittedDrawSlots.PLAYER.clear();glHiddenCommittedDrawSlots.AI.clear();
  glOpeningHiddenShardUids.clear();handRenderKey='';opponentHandRenderKey='';manaRenderKey='';
}

function finishPvPOpeningPresentation(serial,interrupted=false){
  if(window.GL_APP_MODE!=='PVP'||!openingPresentationActive||serial!==pvpOpeningSerial)return;
  clearTimeout(pvpOpeningWatchdog);pvpOpeningWatchdog=null;
  // Invalidate any delayed motion callbacks before making controls interactive.
  pvpOpeningSerial++;
  glHiddenCommittedDrawSlots.PLAYER.clear();glHiddenCommittedDrawSlots.AI.clear();
  glOpeningHiddenShardUids.clear();handRenderKey='';opponentHandRenderKey='';manaRenderKey='';
  if(interrupted){animationLayer?.querySelectorAll('.gl-opening-flight').forEach(el=>el.remove());glPresentationBusyUntil=0;}
  previousVisualState=visualStateOf(st());presentationPrimed=true;openingPresentationActive=false;
  renderNow();
  if(interrupted)console.warn('[PvP] Opening presentation recovered after missed animation callback.');
}

let glOpeningHiddenShardUids=new Set(),resultShown=false;
let transientConnectorKey='',transientConnectorUntil=0,transientDefenseConnector=null;
let presentationPrimed=false,previousVisualState=null,lastTurnBannerKey='';
// RC39: committed Rank Up and returned EXP are independent authoritative events.
// While the player decides which EXP to return, keep the previous Hero visible.
let pvpDeferredRankTransitions=[],pvpDeferredExpReturns=[];
const pvpPresentedExpReturnIds=new Set();
const glTrialHandFlightKeys=new Set(),glTrialReturnBatches=new Set();
let glPresentationEpoch=0;
let lastPhaseIndicatorKey='',lastInteractionFocusMode='',matchStartedAt=0,matchStoppedElapsed=0;
let responsePassWindowKey='',responsePassWindowStartedAt=0;
let glPaymentProjectionCache=null;
let centerChoiceKey='',centerChoiceRenderSig='',centerChoiceBusy=false,centerChoiceMagicRevealed=false;
let glPresentationActive=0,glPresentationBusyUntil=0;
let glAttachmentLastPress={key:'',at:0};
const seenPresentationEvents=new Set();
// External draw presentation state. This mirrors the current VS AI model:
// reserved Draw Phase cards occupy an invisible destination slot until arrival,
// while already-committed multi-draw cards remain hidden in their own slots
// until each animation finishes. Stage 1.4 Hand fan/hover behavior is untouched.
const glPendingDrawReservations={PLAYER:[],AI:[]};
const glHiddenCommittedDrawSlots={PLAYER:new Map(),AI:new Map()};
let glExternalDrawSequence=Promise.resolve();
let glExternalManaDrawSequence=Promise.resolve();
const glExternallyPresentedShardUids=new Set();
const laneOrder=['LEFT','CENTER','RIGHT'];
function st(){const snap=E()?.getSnapshot?.(),s=snap?.appState||snap?.state||snap||null;
  return window.GL_APP_MODE==='PVP'&&s?
    (window.GL_S0_PVP_NETWORK?.projectChoiceState?.(s)||s):s;}
function cv(id){return id?E().cardView(id):null;}
function art(id){return window.GL_PVP_CARD_ART_URL(id);}

// The own Hand face is known only after a viewer-safe reveal. Immediately
// assign its exact-card embedded thumbnail and load full resolution in the
// background; never cover a revealed face with a Back-of-Card preload guard.
function glBindPlayerHandArtwork(card,img,id){
  const cardId=String(id||'');
  const fallback='/pvp/assets/ui/'+(cardId.startsWith('S0-MAN-')?'back-shard.webp':(/-[HL]\d+$/i.test(cardId)?'back-legacy.webp':'back-main.webp'));
  img.decoding='async';
  img.addEventListener('error',()=>{
    if(img.dataset.glHandArtFallback==='1')return;
    if(img.dataset.glPvpArtStage==='thumb')return;
    try{if(new URL(img.src,document.baseURI).href===new URL(fallback,document.baseURI).href)return;}catch{}
    img.dataset.glHandArtFallback='1';
    img.src=window.GL_PVP_ARTWORK?.thumb?.(cardId)||fallback;
  });
  if(!window.GL_PVP_ARTWORK?.bind?.(img,{cardId,src:art(cardId),priority:'hand'})){
    // A missing thumbnail is a build error, never a reason to hide own cards.
    if(!img.getAttribute('src'))img.src=art(cardId)||fallback;
  }
}

function shardArt(sh){const faces={Generic:'S0-MAN-001',Warrior:'S0-MAN-002',Mage:'S0-MAN-003',Cleric:'S0-MAN-004',Thief:'S0-MAN-005',Archer:'S0-MAN-006'};const name=sh&&sh.kind==='CLASS'?String(sh.class_name||'').trim():'Generic';return window.GL_PVP_CARD_ART_URL(faces[name]||faces.Generic);}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

// The shared full-art queue is owned by pvp-artwork-loader.js. This small
// compatibility adapter preserves Hero / Attachment warmups without creating
// a second loader or caching failed requests indefinitely.
function glPvpPreloadArtwork(src){
  return window.GL_PVP_ARTWORK?.load?.(src,{priority:'public'})||Promise.resolve(false);
}
function glPvpGuardHandFace(card,img,id){
  if(!img)return;
  // Clear classes left by old releases. They drew a Back-of-Card *over* a
  // successfully decoded own-Hand face whenever a separate preload failed.
  card.classList.remove('gl-hand-art-awaiting','gl-hand-art-unavailable');
  window.GL_PVP_ARTWORK?.bind?.(img,{cardId:String(id),src:art(id),priority:'hand'});
}
function glPvpWarmVisibleArtwork(state){
  if(window.GL_APP_MODE!=='PVP'||!state)return;
  const warm=(id,priority)=>{
    if(typeof id!=='string'||!id.startsWith('S0-'))return;
    window.GL_PVP_ARTWORK?.load?.(art(id),{priority})||glPvpPreloadArtwork(art(id));
  };
  // All six publicly visible Hero/Legacy faces and their active attachments.
  for(const side of ['PLAYER','AI'])for(const lane of laneOrder){
    const hero=sideHeroes(state,side)?.[lane];if(!hero)continue;
    warm(heroImageId(hero),'hero');
    (hero.attachments||[]).slice(0,2).forEach(a=>warm(typeof a==='string'?a:a?.card_id,'attachment'));
  }
  // Private Hand artwork can be requested only for the local viewer's own Hand.
  (state.playerHand||[]).slice(0,12).forEach(id=>warm(id,'hand'));
}
// On Rank Up/Legacy transitions, keep the last *visible* Hero portrait until
// the new public image has decoded, then swap exactly once. No stale async swap.
function glPvpStableHeroArtwork(img,target,fallback){
  if(!target)return;
  // Public Hero and Legacy faces are never secret. Give them the same exact-card
  // thumbnail -> decoded original treatment as the revealed local Hand.
  const cardId=String(target).match(/(?:^|\/)(S0-[A-Z0-9-]+)\.webp(?:[?#]|$)/)?.[1];
  if(cardId&&window.GL_PVP_ARTWORK?.hasThumbnail?.(cardId)){
    window.GL_PVP_ARTWORK.bind(img,{cardId,src:target,priority:'hero'});
    img._glPvpArtTarget=target;
    return;
  }
  // Preserve legacy fallback for non-card images only; never paint a hidden
  // opponent Hand this way (Hero targets are already viewer-safe public).
  const current=img.getAttribute('src')||'';
  if(current===target){img._glPvpArtTarget=target;return}
  if(img._glPvpArtTarget===target)return;
  img._glPvpArtTarget=target;
  if(!current||!img.complete||!img.naturalWidth){
    img.src=target;return;
  }
  glPvpPreloadArtwork(target).then(ok=>{
    if(img._glPvpArtTarget!==target||!img.isConnected)return;
    if(ok)img.src=target;
    else {img._glPvpArtFailed=target;img.src=fallback}
  });
}

function cloneLite(v){try{return JSON.parse(JSON.stringify(v))}catch{return null}}
function intent(name,args=[]){
  const r=E().intent(name,args);
  // In PvP, a remote intent changes NO authoritative browser state until the
  // server ACK arrives. Rendering the entire old scene after every click was
  // needless work that also delayed the subsequent payment overlay.
  // Local Mana / Tune Up draft choices already repaint inside the network
  // adapter; normal VS AI keeps its original immediate rendering behavior.
  if(window.GL_APP_MODE!=='PVP'&&!window.GL_PVP_SHARED_BOARD_ACTIVE)setTimeout(renderNow,0);
  return r;
}
function flash(msg){const vp=uiViewportSize();feedback.style.left=vp.width/2+'px';feedback.style.top=vp.height*.44+'px';feedback.textContent=msg;feedback.classList.add('show');clearTimeout(flash.t);flash.t=setTimeout(()=>feedback.classList.remove('show'),700);}
function sideHeroes(s,side){return side==='AI'?s.aiHeroes:s.playerHeroes;}
function sideHand(s,side){return side==='AI'?s.aiHand:s.playerHand;}
function sideDiscard(s,side){return side==='AI'?s.aiDiscard:s.playerDiscard;}
function uiLaneElement(side,lane){
  const lanes=[...document.querySelectorAll((side==='AI'?'.opponent-field':'.player-field')+' .hero-grid .hero-lane')];
  // Gameplay lane binding follows the proven VS AI runtime exactly on both sides:
  // visual slot 0/1/2 = logical LEFT/CENTER/RIGHT. the previous mirrored lane labels
  // are intentionally hidden, so the runtime remains the sole targeting authority.
  const map={LEFT:0,CENTER:1,RIGHT:2};
  return lanes[map[lane]]||null;
}
function heroCardEl(side,lane){return uiLaneElement(side,lane)?.querySelector('.hero-card')||null;}
function heroImageId(h){return h?.legacy_mode?(h.active_legacy_card_id||h.card_id):h?.card_id;}
function deferredLegacyArtId(s,side,lane,h){
  const hold=s?.pvpDeferredLegacyArtwork;
  return s?.pvpHumanVsHuman&&!s.gameOver&&h?.legacy_mode&&hold?.side===side&&hold?.lane===lane&&hold.hero_card_id===h.defeated_hero_snapshot?.card_id?hold.hero_card_id:null;
}
let glRawCardIndex=null;
function rawCardDef(id){
  if(!id)return null;
  if(!glRawCardIndex){glRawCardIndex=new Map();const defs=window.GL_CARD_DEFINITIONS||{},cards=Array.isArray(defs.cards)?defs.cards:[];cards.forEach(c=>{if(c?.card_id)glRawCardIndex.set(String(c.card_id),c)})}
  return glRawCardIndex.get(String(id))||null;
}
function heroClassAbilityName(h){const c=rawCardDef(h?.card_id||heroImageId(h));return String(c?.class_ability?.name||'').trim();}
function heroRacialAbilityName(h){const c=rawCardDef(h?.card_id||heroImageId(h));return String(c?.racial_ability?.name||'').trim();}
function heroHasDrawReplacementCounter(h){const id=String(h?.card_id||heroImageId(h)||'');return !h?.legacy_mode&&['S0-ARC-H008','S0-ARC-H009'].includes(id);}
// Stage 1.5.10: availability glow is deliberately limited to the five approved contextual Heroes.
// It is never inferred merely because a Hero owns an active Class Ability or Racial Trait.
const GL_CONTEXT_GLOW_IDS={
  ALDEN:new Set(['S0-ARC-H007','S0-ARC-H008','S0-ARC-H009']),
  LUCIEN:new Set(['S0-THF-H007','S0-THF-H008','S0-THF-H009']),
  AUREX:new Set(['S0-WAR-H007','S0-WAR-H008','S0-WAR-H009']),
  FINNIAN:new Set(['S0-THF-H001','S0-THF-H002','S0-THF-H003']),
  THRAIN:new Set(['S0-CLE-H004','S0-CLE-H005','S0-CLE-H006'])
};
function heroContextGlowKey(h){const id=String(h?.card_id||heroImageId(h)||'');for(const [key,set] of Object.entries(GL_CONTEXT_GLOW_IDS))if(set.has(id))return key;return '';}
function castingForAttachment(s,h,id,side,lane,slot){return (s?.pendingCastings||[]).find(x=>x&&x.card_id===id&&x.side===side&&Number(x.attachmentSlot)===Number(slot)&&((x.original_source_lane||x.source_lane)===lane||x.source_hero_card_id===h?.card_id||x.source_instance_id===h?.instance_id))||null;}
// RC20: visual-only Casting palette. Keep the same hue while a Casting remains
// pending; no damage, timer, target, or status mechanics are modified.
const glCastingVisualPalette=['violet','teal','amber'];
const glCastingVisualIds=new Map();
function castingVisualKey(c,occurrence){
  return [c.side||'',c.source_instance_id||c.source_hero_card_id||c.original_source_lane||c.source_lane||'',
    c.card_id||'',c.attachmentSlot??'',c.target_side||'',c.locked_target_lane||c.target_lane||'',occurrence||0].join('|');
}
function activeCastingColors(s){
  const entries=(s?.pendingCastings||[]).filter(Boolean),seen=new Map(),activeKeys=new Set(),used=new Set();
  const ordered=entries.map(c=>{
    const base=castingVisualKey(c,0),n=seen.get(base)||0;seen.set(base,n+1);
    const key=castingVisualKey(c,n);activeKeys.add(key);return {c,key};
  });
  for(const key of glCastingVisualIds.keys())if(!activeKeys.has(key))glCastingVisualIds.delete(key);
  for(const color of glCastingVisualIds.values())used.add(color);
  ordered.forEach(({key})=>{if(glCastingVisualIds.has(key))return;
    const free=glCastingVisualPalette.find(color=>!used.has(color));
    const color=free||glCastingVisualPalette[glCastingVisualIds.size%glCastingVisualPalette.length];
    glCastingVisualIds.set(key,color);used.add(color);
  });
  return ordered.map(({c,key})=>({casting:c,color:glCastingVisualIds.get(key)}));
}
function castingTargetColors(s,side,lane){
  const colors=activeCastingColors(s).filter(x=>x.casting.target_side===side&&String(x.casting.locked_target_lane||x.casting.target_lane||'')===String(lane)).map(x=>x.color);
  return [...new Set(colors)];
}
function castingAttachmentColor(s,casting){
  if(!casting)return '';
  const pair=activeCastingColors(s).find(x=>x.casting===casting);return pair?.color||'violet';
}
function castingTargetsPosition(s,side,lane){return castingTargetColors(s,side,lane).length>0;}
// Persistent self-hosted effects are visually different from Casting: Casting
// highlights its LOCKED OPPOSING POSITION, while a self effect highlights its
// owning Hero's current lane. Only verified self-targeting effects belong here;
// teamwide and ally-targeted Attachments must not be shown as self-only.
const GL_SELF_HOST_FOCUS_CARD_IDS=new Set(['S0-WAR-005']); // Taunt
function activeSelfHostAttachment(s,h,side,lane){
  if(!h||h.legacy_mode||Number(h.hp||0)<=0)return null;
  const slots=Array.isArray(h.attachments)?h.attachments:[];
  // Use the same active Attachment record as the engine, but match physical
  // placement by card identity rather than assuming a stale slot index is
  // authoritative. Do not light expired/orphaned physical cards.
  return(s?.activeAttachments||[]).find(a=>{
    if(!a||a.side!==side||a.lane!==lane||!GL_SELF_HOST_FOCUS_CARD_IDS.has(a.card_id))return false;
    if(a.remaining_count!=null&&Number(a.remaining_count)<=0)return false;
    return slots.some(entry=>(typeof entry==='string'?entry:entry?.card_id)===a.card_id);
  })||null;
}

function currentLaneForSourceCard(s,side,sourceCardId,fallbackLane){
  if(!sourceCardId||!side)return fallbackLane||null;
  const heroes=sideHeroes(s,side)||{};
  for(const lane of laneOrder){
    const h=heroes[lane];
    if(!h)continue;
    if(h.card_id===sourceCardId||h.active_legacy_card_id===sourceCardId||heroImageId(h)===sourceCardId)return lane;
  }
  return fallbackLane||null;
}
// PvP F01: Item target connectors follow the public Hero identity. A lane is
// only a display fallback if the engine never supplied a Hero ID. If the
// named Hero is no longer active, suppress a stale arrow rather than point
// at a different Hero occupying its old position.
function currentLaneForTargetHero(s,side,targetHeroId,fallbackLane){
  if(!targetHeroId)return fallbackLane||null;
  if(!s||!['PLAYER','AI'].includes(side))return null;
  const heroes=sideHeroes(s,side)||{};
  for(const lane of laneOrder){
    const hero=heroes[lane];
    if(hero&&(hero.card_id===targetHeroId||hero.active_legacy_card_id===targetHeroId||heroImageId(hero)===targetHeroId))return lane;
  }
  return null;
}
function resolveActionSourceLane(s,a){
  if(!a)return a;
  const lane=currentLaneForSourceCard(s,a.side,a.source_card_id,a.lane);
  return lane===a.lane?a:{...a,lane};
}
function statusIcon(name){return '/engine/assets/status-icons/Icon-'+String(name||'').replace(/[^A-Za-z]/g,'')+'.png';}
function purifyStatusArt(name){
  const valid=['Bleed','Burn','Freeze','Poison','Stun'];
  if(valid.includes(name))return statusIcon(name);
  const glyph=String(name||'?').slice(0,2).toUpperCase();
  const xml='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect x="6" y="6" width="148" height="148" rx="30" fill="#193244" stroke="#eac874" stroke-width="5"/><text x="80" y="100" fill="#ffe1a5" font-size="58" font-family="sans-serif" text-anchor="middle" font-weight="bold">'+glyph+'</text></svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);
}
function getStatusName(x){try{return E().getStatusLabel(x)||x?.name||x?.status||''}catch{return x?.name||x?.status||''}}
function isPrecommitCancelable(s){const p=s?.pending;if(!p||s?.responseWindow||pendingOwner(p)!=='PLAYER')return false;return ['warp_scroll_selection','source_selection','target_selection','scouting_target_selection','exact_two_target_selection','double_casting_target_selection','mana_spend_choice','mana_shard_payment_choice','optional_magical_surge','status_removal_choice','tribute_target','racial_target_selection','hero_ability_target_selection','legacy_cost_selection','legacy_hero_target_selection','manual_reposition'].includes(p.type);}
function pendingOwner(p){return p&&(p.decision_side||p.response_owner||p.side||p.source_side||(p.type==='hand_limit_discard'?'PLAYER':null));}
function isDirectHandCardSearch(p){return !!(p&&p.type==='card_search_choice'&&p.zone==='hand'&&['source_exp','discard_then_draw_three'].includes(p.resolve_to));}
function selectedChoiceIndex(p){if(p?.selected_index==null)return null;const n=Number(p.selected_index);return Number.isInteger(n)&&n>=0?n:null;}
function discardSelectionState(p,handIndex){
  if(!p)return{selected:false,index:-1};
  if(p.type==='hand_limit_discard')return{selected:(p.selected||[]).map(Number).includes(Number(handIndex)),index:Number(handIndex)};
  if(p.type==='response_payment_choice'){
    const ci=(p.candidates||[]).findIndex(x=>Number(x.hand_index)===Number(handIndex));
    return{selected:ci>=0&&(p.selected_indices||[]).map(Number).includes(ci),index:ci};
  }
  if(p.type==='legacy_cost_selection'){
    const ci=(p.cost_candidates||[]).findIndex(x=>Number(x.hand_index??x.index)===Number(handIndex));
    return{selected:ci>=0&&(p.selected_cost_indices||[]).map(Number).includes(ci),index:ci};
  }
  return{selected:false,index:-1};
}
function directTributeHeroReady(p,side,lane){return !!(isDirectHandCardSearch(p)&&p.resolve_to==='source_exp'&&selectedChoiceIndex(p)!=null&&side===(p.source_side||p.host_side||p.side||'PLAYER')&&lane===(p.source_lane||p.host_lane));}
function phaseName(p){return String(p||'').replace(/\s*Phase$/i,'');}
function playedCardCapacity(){
  const grid=playedGrid,box=grid?.closest('.played-box'),sidebar=box?.closest('.sidebar'),shared=sidebar?.querySelector('.shared-box'),stage=sidebar?.querySelector('.active-card-stage');
  if(!grid||!box||!sidebar||!shared||!stage||!grid.clientWidth||!sidebar.clientHeight)return 6;
  const css=getComputedStyle(grid),gap=parseFloat(css.columnGap)||0,rowGap=parseFloat(css.rowGap)||0;
  const cardW=Math.floor(Math.min(72,Math.max(0,(grid.clientWidth-gap*2)/3))),cardH=Math.floor(cardW*7/5);
  const first=grid.querySelector('.played-card'),margin=first?parseFloat(getComputedStyle(first).marginBottom)||0:12;
  const sb=getComputedStyle(sidebar),boxCss=getComputedStyle(box),head=box.querySelector('h3'),footer=box.querySelector('.history-btn');
  const add=(el,...keys)=>keys.reduce((v,k)=>v+(parseFloat(el[k])||0),0);
  const sideGap=parseFloat(sb.rowGap)||0;
  const fixed=add(sb,'paddingTop','paddingBottom')+3*sideGap+sidebar.firstElementChild.offsetHeight+sidebar.querySelector('.bottom-actions').offsetHeight;
  const playedChrome=add(boxCss,'paddingTop','paddingBottom','borderTopWidth','borderBottomWidth')+2*(parseFloat(boxCss.rowGap)||0)+head.offsetHeight+footer.offsetHeight;
  // Active Card uses (stage width - 8px) and a 5:7 ratio. Include its title,
  // bottom Battle Log rail and the stage's own padding/height safety margin.
  const activeChrome=Math.max(0,shared.clientHeight-stage.clientHeight)+2;
  const fullActive=Math.max(0,stage.clientWidth-8)*1.4+6+activeChrome;
  const required=fixed+playedChrome+3*(cardH+margin)+2*rowGap+fullActive+4;
  return sidebar.clientHeight>=required?9:6;
}
function fitPlayedCards(){const grid=playedGrid;if(!grid)return;const cs=getComputedStyle(grid),gap=parseFloat(cs.columnGap)||0,cell=Math.max(0,(grid.clientWidth-gap*2)/3),w=Math.floor(Math.min(72,cell)),h=Math.floor(w*7/5);grid.querySelectorAll(':scope > .played-card').forEach(x=>{x.style.width=w+'px';x.style.height=h+'px'});}
function backgroundPreviewSuppressed(anchor){return document.body.classList.contains('gl-center-choice-active')&&!anchor?.closest?.('.gl-center-choice-stage')}
function bindPreview(img){
  if(!img||img.dataset.glPreviewBound==='1')return;
  img.dataset.glPreviewBound='1';
  img.addEventListener('mouseenter',()=>{if(backgroundPreviewSuppressed(img))return;preview.src=img.src;sharedBox.classList.add('previewing')});
  img.addEventListener('mouseleave',()=>{sharedBox.classList.remove('previewing');preview.removeAttribute('src')});
}
/* Hover cards are temporary read-only previews: only the currently hovered
   card may be visible, and its portal must sit above all battlefield, sidebar,
   Active Card, status, and inspection layers. No gameplay state is changed. */
function promoteTemporaryCardPreview(active){
  [battlefieldHoverPreview,sidebarHoverPreview,modalHoverPreview].forEach(layer=>{
    if(layer===active)return;
    layer.classList.remove('open','is-hero','is-context-hero');
    layer.setAttribute('aria-hidden','true');
  });
  if(active&&active.parentElement===document.body)document.body.appendChild(active);
}
let battlefieldHoverSource=null;
let phoneSidebarDecisionKey='';
function phoneSidebarOpen(){return appRoot.classList.contains('gl-phone-sidebar-open');}
function setPhoneSidebar(open){
 if(!phonePrototype())return;
 appRoot.classList.toggle('gl-phone-sidebar-open',!!open);sidebar.inert=!open;sidebar.setAttribute('aria-hidden',String(!open));phoneSidebarToggle.setAttribute('aria-expanded',String(!!open));
 hideBattlefieldHoverPreview();hideSidebarHoverPreview();hideModalHoverPreview();
 if(!open){sidebar.classList.remove('history-open','battlelog-open');if(soundPanel)soundPanel.hidden=true;soundBtn?.setAttribute('aria-expanded','false');}
}
function syncPhoneFullscreenButton(){
 if(!phonePrototype())return;const root=document.documentElement;
 const show=((typeof root.requestFullscreen==='function'&&document.fullscreenEnabled!==false)||(typeof root.webkitRequestFullscreen==='function'&&document.webkitFullscreenEnabled!==false))&&!document.fullscreenElement&&!document.webkitFullscreenElement;
 phoneFullscreenButton.hidden=!show;sidebar.classList.toggle('gl-phone-can-fullscreen',show);
}
function initPhoneSidebar(){
 if(!phonePrototype())return;
 phoneSidebarToggle.onclick=()=>setPhoneSidebar(!phoneSidebarOpen());phoneSidebarClose.onclick=()=>{setPhoneSidebar(false);phoneSidebarToggle.focus({preventScroll:true});};phoneSidebarBackdrop.onclick=()=>setPhoneSidebar(false);
 phoneFullscreenButton.onclick=async()=>{try{const root=document.documentElement,request=root.requestFullscreen||root.webkitRequestFullscreen;if(request)await request.call(root);}catch(_){}finally{syncPhoneFullscreenButton();}};
 for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,syncPhoneFullscreenButton);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&phoneSidebarOpen()&&!document.querySelector('.gl-card-review-overlay.open,.gl-vsai-choice-overlay.open,.gl-center-choice-stage.open,.gl-exp-inspector-overlay.open,.gl-played-detail-overlay.open,.gl-result-overlay.open'))setPhoneSidebar(false);});
 syncPhoneFullscreenButton();
}
function phonePreviewSourceVisible(source){const img=source?.matches?.('img')?source:source?.querySelector?.('img');return !!(source?.isConnected&&img?.getAttribute('src')&&!img.closest('.gl-presentation-hidden,.gl-draw-reservation-slot,.gl-blind-shard-layout,[inert]')&&!img.closest('[data-gl-blind="1"],[data-gl-hand-card-id="__HIDDEN_CARD_BACK__"],[data-gl-opponent-hidden="1"]'));}
function phoneBlockingOverlay(ignoreAbility=false){return (!ignoreAbility&&phoneAbilityOverlay.classList.contains('open'))||!!document.querySelector('.gl-lobby-overlay.open,.gl-coin-overlay.open,.gl-result-overlay.open,.gl-card-review-overlay.open,.gl-vsai-choice-overlay.open,.gl-center-choice-stage.open,.gl-exp-inspector-overlay.open,.gl-played-detail-overlay.open,.gl-progression-overlay.open,.gl-touch-action-popup.open:not(.gl-action-guiding)');}

function phoneAbilityContext(s,lane){
  const h=sideHeroes(s,'PLAYER')?.[lane];
  const n=window.GL_S0_PVP_NETWORK?.state;
  return JSON.stringify([n?.revision,n?.seat,s?.turn,s?.phase,s?.round,s?.turnNumber,s?.gameOver,heroImageId(h),s?.pending||null,s?.responseWindow||null]);
}
function closePhoneAbilityConfirmation(restoreFocus=false){
  const old=phoneAbilityConfirmation;phoneAbilityConfirmation=null;phoneAbilityOverlay.classList.remove('open');
  if(restoreFocus&&old?.button?.isConnected)old.button.focus({preventScroll:true});
}
function phoneAbilityStillCurrent(s=st()){
  const c=phoneAbilityConfirmation,n=window.GL_S0_PVP_NETWORK?.state;
  return !!(c&&n?.connected&&n.role==='player'&&n.status==='started'&&!n.inflight&&n.lastImportedRevision===n.revision&&c.ws===n.ws&&s&&!s.gameOver&&!lobbyIsOpen&&c.button.isConnected&&!c.button.disabled&&
    phoneAbilityContext(s,c.lane)===c.context&&!phoneBlockingOverlay(true)&&!phoneSidebarOpen());
}
// Presentation-only: omit an already-satisfied activation-phase prefix.
// Preserve effect duration, cost, target conditions and non-phase triggers.
function compactAbilityDescription(text){
  const original=String(text||'').trim();
  const compact=original.replace(/^During (?:your |the |this )?(?:Draw|Deploy|Battle|Reform|End) Phase,\s*(?:you may\s+)?/i,'');
  return compact===original||!compact?original:compact.charAt(0).toUpperCase()+compact.slice(1);
}
function openPhoneAbilityConfirmation(button,action,hero,lane){
  const s=st();const n=window.GL_S0_PVP_NETWORK?.state;if(!n?.connected||n.role!=='player'||n.status!=='started'||n.inflight||n.revision!==n.lastImportedRevision||!s||s.gameOver||phoneBlockingOverlay()||phoneSidebarOpen()||phoneAbilityConfirmation||button.disabled)return;
  hideBattlefieldHoverPreview();hideSidebarHoverPreview();hideModalHoverPreview();closeHeroActionTip();closeMobileStatusTip();
  const kind=action.kind==='racial'?'Racial Trait':'Class Ability';
  const description=action.tooltip||heroActionHelp(action.kind,hero)||'Review the ability on this Hero card before activating it.';
  phoneAbilityConfirmation={button,action,lane,ws:n.ws,context:phoneAbilityContext(s,lane)};
  phoneAbilityOverlay.querySelector('h2').textContent=action.label;
  phoneAbilityOverlay.querySelector('.gl-phone-ability-kind').textContent=kind;
  const image=phoneAbilityOverlay.querySelector('img');setPvpNoticeArtwork(image,heroImageId(hero));image.alt=cv(heroImageId(hero))?.name||'Hero card';
  phoneAbilityOverlay.querySelector('.gl-phone-ability-description').textContent=compactAbilityDescription(description);
  phoneAbilityOverlay.querySelector('.gl-phone-ability-question').textContent='Activate '+action.label+'?';
  phoneAbilityOverlay.classList.add('open');
  phoneAbilityOverlay.querySelector('.gl-phone-ability-no').focus({preventScroll:true});
}
function pvpRuneforgedReleaseInfo(s,lane,slot){
  const n=window.GL_S0_PVP_NETWORK?.state;
  if(!n?.connected||n.role!=='player'||n.status!=='started'||n.inflight||n.revision!==n.lastImportedRevision||!s||s.gameOver||s.turn!=='PLAYER'||s.phase!=='Battle'||s.pending||s.responseWindow)return null;
  return (s.pvpLocalRuneforgedReleaseActions||[]).find(x=>x.lane===lane&&x.slot===slot)||null;
}
function openPvpRuneforgedRelease(button,lane,slot){
  const s=st(),n=window.GL_S0_PVP_NETWORK?.state,info=pvpRuneforgedReleaseInfo(s,lane,slot);
  if(!info||phoneBlockingOverlay()||phoneSidebarOpen()||phoneAbilityConfirmation||button.disabled)return;
  hideBattlefieldHoverPreview();hideSidebarHoverPreview();hideModalHoverPreview();closeHeroActionTip();closeMobileStatusTip();
  if(info.mandatory){intent('commitRuneforgedRelease',[lane,slot,info.token,info.time]);return;}
  phoneAbilityConfirmation={button,lane,releaseInfo:info,ws:n.ws,context:phoneAbilityContext(s,lane)};
  const name=cv(info.card_id)?.name||info.card_id,unit=info.unit||'turn';
  const multiplier=info.card_id==='S0-MAG-027'?Number(info.time):1;
  const modifier=Number(info.damage)-Number(info.base)*multiplier;
  const printed=rawCardDef(info.card_id),damageType=info.damage_type||(/Physical/i.test(String(printed?.classification||printed?.action_category||''))?'Physical':'Magical');
  phoneAbilityOverlay.querySelector('h2').textContent='RELEASE '+name.toUpperCase()+'?';
  phoneAbilityOverlay.querySelector('.gl-phone-ability-kind').textContent=info.time+' '+unit+(info.time===1?'':'s');
  const image=phoneAbilityOverlay.querySelector('img');setPvpNoticeArtwork(image,info.card_id);image.alt=name;
  phoneAbilityOverlay.querySelector('.gl-phone-ability-description').textContent=(multiplier!==1?info.base+' × '+multiplier:String(info.base))+(modifier?' '+(modifier>0?'+ ':'− ')+Math.abs(modifier):'')+' = '+info.damage+' '+damageType+' Damage (before Response).';
  phoneAbilityOverlay.querySelector('.gl-phone-ability-question').textContent='Release now?';
  phoneAbilityOverlay.classList.add('open');phoneAbilityOverlay.querySelector('.gl-phone-ability-no').focus({preventScroll:true});
}
function confirmPhoneAbility(){
  if(!phoneAbilityStillCurrent()){closePhoneAbilityConfirmation();return;}
  const c=phoneAbilityConfirmation,s=st();
  if(c.releaseInfo){const info=pvpRuneforgedReleaseInfo(s,c.lane,c.releaseInfo.slot);if(!info||info.mandatory||info.token!==c.releaseInfo.token||info.time!==c.releaseInfo.time){closePhoneAbilityConfirmation();return;}closePhoneAbilityConfirmation();intent('commitRuneforgedRelease',[c.lane,info.slot,info.token,info.time]);return;}
  // Refresh the legal action list before using the original intent. A removed
  // or changed button cannot commit a stale choice or response index.
  const laneEl=uiLaneElement('PLAYER',c.lane);
  if(!laneEl){closePhoneAbilityConfirmation();return;}
  renderHeroActions(laneEl,'PLAYER',c.lane,s);
  if(!phoneAbilityStillCurrent(st())){closePhoneAbilityConfirmation();return;}
  closePhoneAbilityConfirmation();c.action.fn();
}
function setPvpNoticeArtwork(img,id){
  if(!id||!cv(id)){img.hidden=true;img.removeAttribute('src');return;}
  img.hidden=false;glPvpStableHeroArtwork(img,art(id),'/pvp/assets/ui/back-main.webp');
}
function initAbilityControls(){
  window.addEventListener('gl-phone-hand-drag-start',hideBattlefieldHoverPreview);
  phoneAbilityOverlay.querySelector('.gl-phone-ability-no').onclick=()=>closePhoneAbilityConfirmation(true);
  phoneAbilityOverlay.querySelector('.gl-phone-ability-yes').onclick=confirmPhoneAbility;
  phoneAbilityOverlay.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePhoneAbilityConfirmation(true);}
    if(e.key==='Tab'){const buttons=[...phoneAbilityOverlay.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();}
  });
  for(const event of ['gl-pvp-intent-error','gl-pvp-local-choice-reset'])window.addEventListener(event,()=>{closePhoneAbilityConfirmation();centerChoiceRenderSig='';resetCenterChoiceVisualState();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)closePhoneAbilityConfirmation();});
}

function isPvpMobilePreviewStage(){
  const c=document.documentElement.classList;
  return c.contains('gl-adaptive-stage')&&c.contains('gl-pvp-mobile-gameplay')&&!c.contains('gl-mobile-landscape-stage');
}
function registerPvpMobileCardHold(element,show,tap,scope){window.GL_MOBILE_PREVIEW_HOLD?.bind(element,show,tap,scope)}
function pvpChoiceGestureScope(){const n=window.GL_S0_PVP_NETWORK?.state;return [n?.revision,n?.seat,n?.role,n?.ws,n?.connected,n?.status,glPresentationEpoch];}
function bindPvpDraftCardTap(card,show){
  registerPvpMobileCardHold(card,()=>show(),()=>{if(!card.isConnected||centerChoiceBusy)return true;show();if(card.classList.contains('is-clickable')&&card.classList.contains('is-face-up')&&!card.classList.contains('is-concealed'))card.onclick?.();return true;},pvpChoiceGestureScope);
}
function normalizePvpPortraitCardPreview(layer){
  const cls=document.documentElement.classList;
  if(!isPvpMobilePreviewStage()||!layer)return false;
  for(const prop of ['width','height','left','top','right','bottom'])layer.style.removeProperty(prop);
  return true;
}
// Approved VS AI RC42 Mobile Batch2 contextual inspection positions.
// PvP retains its distinct body-rotation portal and server-authoritative action.
function mobilePopupLogicalRect(el){return uiRect(el)}
function mobilePreviewIsCollectionChoice(anchor){
  const center=anchor.closest?.('.gl-center-choice-stage');
  if(center){
    // Return EXP / Scouting EXP are direct action selections even though the
    // existing renderer shares the generic 'discard' stage implementation.
    if(center.dataset.glActionPopup==='1')return false;
    return /(?:^|\s)gl-center-mode-(?:discard|legacy)(?:\s|$)/.test(center.className);
  }
  // The generic choice overlay hosts both collection searches and several
  // direct action choices (e.g. Return EXP). Distinguish by pending choice type,
  // not by reusing the overlay's generic CSS class for every action.
  if(anchor.closest?.('.gl-vsai-choice-overlay')){
    return !['trial_rankup_return_exp','scouting_exp_selection',
      'optional_swap','optional_target_swap'].includes(activeModalType);
  }
  return !!anchor.closest?.('.gl-progression-card');
}
function mobilePreviewMetrics(large){
  const rootStyle=getComputedStyle(document.documentElement);
  const w=Number.parseFloat(rootStyle.getPropertyValue('--gl-stage-logical-w'))||1600;
  const h=Number.parseFloat(rootStyle.getPropertyValue('--gl-stage-logical-h'))||747;
  const width=Math.max(90,Math.min(large?298:248,((h-24)*5/7),(w-24)));
  return {logicalW:w,logicalH:h,width,height:width*7/5,gap:12};
}
function mobilePreviewGroupBounds(anchor){
  const list=anchor.closest?.('.gl-center-choice-cards') ||
    (!mobilePreviewIsCollectionChoice(anchor) ? anchor.closest?.('.choice-grid') : null);
  if(!list)return mobilePopupLogicalRect(anchor.closest?.('.choice-panel,.gl-exp-inspector-panel,.gl-progression-card')||anchor);
  const boxes=[...list.querySelectorAll('.gl-center-choice-card,.card-search-choice,.discard-choice,.gl-inspect-card')].map(mobilePopupLogicalRect)
    .filter(q=>q&&q.width>0&&q.height>0);
  if(!boxes.length)return mobilePopupLogicalRect(list);
  const left=Math.min(...boxes.map(q=>q.left)),right=Math.max(...boxes.map(q=>q.right));
  const top=Math.min(...boxes.map(q=>q.top)),bottom=Math.max(...boxes.map(q=>q.bottom));
  return {left,right,top,bottom,width:right-left,height:bottom-top};
}
function mobilePreviewOverlap(a,b){
  if(!a||!b)return 0;
  return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*
    Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
}
function mobilePreviewPlacement(x,y,met){
  const px=Math.min(met.logicalW-met.width-met.gap,Math.max(met.gap,x));
  const py=Math.min(met.logicalH-met.height-met.gap,Math.max(met.gap,y));
  return {x:px,y:py,left:px,top:py,right:px+met.width,bottom:py+met.height};
}
function placeMobilePopupPreview(anchor,lockedSide=null){
  if(!isPvpMobilePreviewStage()||!anchor)return false;
  normalizePvpPortraitCardPreview(modalHoverPreview);
  const compact=mobilePreviewIsCollectionChoice(anchor);
  const met=mobilePreviewMetrics(!compact);
  const ar=mobilePopupLogicalRect(anchor),group=mobilePreviewGroupBounds(anchor);
  if(!ar||!group)return false;
  const g=met.gap,y=(met.logicalH-met.height)/2;
  const inset=Math.max(g,Math.min(68,Math.round(met.logicalW*.042)));
  const left=mobilePreviewPlacement(inset,y,met),right=mobilePreviewPlacement(met.logicalW-inset-met.width,y,met);
  const preferred=(ar.left+ar.width/2)<met.logicalW/2?right:left;
  const other=preferred===right?left:right;
  const best=lockedSide==='left'?left:lockedSide==='right'?right:mobilePreviewOverlap(preferred,ar)>0&&mobilePreviewOverlap(other,ar)===0?other:preferred;
  modalPreviewSide=best===left?'left':'right';
  modalHoverPreview.classList.toggle('gl-mobile-preview-large',!compact);
  modalHoverPreview.style.setProperty('--gl-popup-preview-width',Math.round(met.width)+'px');
  modalHoverPreview.style.setProperty('--gl-popup-preview-height',Math.round(met.height)+'px');
  modalHoverPreview.style.setProperty('--gl-popup-preview-x',Math.round(best.x)+'px');
  modalHoverPreview.style.setProperty('--gl-popup-preview-y',Math.round(best.y)+'px');
  return true;
}
// Desktop uses the existing hand/hero/mana geometry. On mobile the same
// three source categories are docked independently in logical stage space.
function placeMobileBattlefieldPreview(kind,anchor,layer){
  if(!isPvpMobilePreviewStage()||!anchor)return false;
  normalizePvpPortraitCardPreview(layer);
  const met=mobilePreviewMetrics(true),ar=mobilePopupLogicalRect(anchor);
  if(!ar)return false;
  if(phonePrototype()&&layer===battlefieldHoverPreview){
    const opponent=kind==='opponentShard'||!!anchor.closest('.opponent-field,.hand.top');
    const phase=mobilePopupLogicalRect(BF.querySelector('.phase'));
    const W=met.logicalW,H=met.logicalH,scale=Math.max(.001,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale'))||1),g=6/scale;
    const half=Math.max(1,Math.min(phase?.top??H/2,H-(phase?.bottom??H/2))-20);
    const width=Math.max(1,Math.min(half*1.50*5/7,W-2*g,(H-2*g)*5/7));
    const height=width*7/5;
    for(const [k,v] of Object.entries({x:opponent?W-g-width:g,y:opponent?H-g-height:g,width,height}))layer.style.setProperty('--gl-field-preview-'+k,v+'px');
    return true;
  }
  const dock=mobilePreviewPlacement(met.logicalW-met.width-met.gap,
    (met.logicalH-met.height)/2,met);
  const hero=kind==='hero',mana=kind==='shard'||kind==='opponentShard',hand=kind==='hand';
  let candidates=[];
  if(hero){
    const y=ar.top+(ar.height-met.height)/2;
    candidates=[mobilePreviewPlacement(ar.right+met.gap,y,met),mobilePreviewPlacement(ar.left-met.width-met.gap,y,met),
      mobilePreviewPlacement(dock.x,y,met)];
  }else if(mana){
    const pool=mobilePopupLogicalRect(anchor.closest?.('.mana-pool')||anchor),pr=pool||ar;
    const x=pr.left+(pr.width-met.width)/2;
    candidates=[mobilePreviewPlacement(x,kind==='opponentShard'?pr.bottom+met.gap:pr.top-met.height-met.gap,met),
      mobilePreviewPlacement(dock.x,kind==='opponentShard'?met.gap:met.logicalH-met.height-met.gap,met)];
  }else if(hand){
    candidates=[mobilePreviewPlacement(dock.x,met.logicalH-met.height-85,met)];
  }else{
    candidates=[mobilePreviewPlacement(ar.right+met.gap,ar.top+(ar.height-met.height)/2,met),dock];
  }
  const avoid=[...document.querySelectorAll('.hero-lane .hero-card,.hero-lane .attachment-card,.hand.bottom .hand-card,.player-mana-pool,.opponent-mana-pool')]
    .filter(e=>e.getClientRects().length).map(mobilePopupLogicalRect).filter(Boolean);
  const result=candidates.map((p,i)=>({p,score:avoid.reduce((sum,r)=>sum+mobilePreviewOverlap(p,r),0)*10+i*12})).sort((a,b)=>a.score-b.score)[0].p;
  layer.style.setProperty('--gl-field-preview-x',Math.round(result.x)+'px');
  layer.style.setProperty('--gl-field-preview-y',Math.round(result.y)+'px');
  layer.style.setProperty('--gl-field-preview-width',Math.round(met.width)+'px');
  layer.style.setProperty('--gl-field-preview-height',Math.round(met.height)+'px');
  return true;
}
function pvpPlaceMobilePopupPreview(anchor){return placeMobilePopupPreview(anchor,pvpModalPreviewSource===anchor?modalPreviewSide:null)}
let pvpSidebarPreviewSource=null, pvpModalPreviewSource=null,modalPreviewSide=null;
function hideBattlefieldHoverPreview(){battlefieldHoverSource=null;battlefieldHoverPreview.classList.remove('open','is-hero');battlefieldHoverPreview.style.removeProperty('width');battlefieldHoverPreview.style.removeProperty('height');battlefieldHoverPreview.setAttribute('aria-hidden','true');battlefieldHoverImg.removeAttribute('src');['--gl-field-preview-x','--gl-field-preview-y','--gl-field-preview-width','--gl-field-preview-height'].forEach(k=>battlefieldHoverPreview.style.removeProperty(k))}
function placeBattlefieldHoverPreview(kind,anchor){
  if(!anchor||!battlefieldHoverPreview)return;
  if(placeMobileBattlefieldPreview(kind,anchor,battlefieldHoverPreview))return;
  const cs=getComputedStyle(battlefieldHoverPreview),g=8,vp=uiViewportSize(),vw=vp.width,vh=vp.height;
  let w=parseFloat(cs.width)||259,h=parseFloat(cs.height)||362,left=g,top=g;
  // Adopt RC36 viewport-fit for Hero previews; keep them within actual visual viewport.
  const fit=Math.min(1,Math.max(.1,(vh-2*g)/h),Math.max(.1,(vw-2*g)/w));
  if(kind==='hero'||vw<640||vh<430){
    w=Math.max(1,Math.floor(w*fit));h=Math.max(1,Math.floor(h*fit));
    battlefieldHoverPreview.style.setProperty('width',w+'px','important');
    battlefieldHoverPreview.style.setProperty('height',h+'px','important');
  }
  if(kind==='hand'){
    const playerBox=uiRect(document.querySelector('.player-name'));if(!playerBox)return;
    const centerX=playerBox.left+playerBox.width/2;left=centerX-w/2+68;top=playerBox.top-6-h;
  }else if(kind==='hero'){
    // v6.89: restore the v6.83 contextual Hero/Legacy hover. Keep the preview close
    // to the hovered card and choose the side with more free battlefield space.
    const ar=uiRect(anchor),br=uiRect(BF),gap=12;
    const leftSpace=Math.max(0,ar.left-br.left),rightSpace=Math.max(0,br.right-ar.right),useRight=rightSpace>=leftSpace;
    left=useRight?ar.right+gap:ar.left-gap-w;top=ar.top+ar.height/2-h/2;
  }else if(kind==='shard'||kind==='opponentShard'){
    const opponent=kind==='opponentShard';
    const pool=anchor.closest?.('.mana-pool')||document.querySelector(opponent?'.opponent-mana-pool':'.player-mana-pool');if(!pool)return;
    const pr=uiRect(pool),clearance=30;left=pr.left+pr.width/2-w/2;top=opponent?pr.bottom+clearance:pr.top-clearance-h;
  }else{
    const ar=uiRect(anchor);left=ar.right+12;top=ar.top+ar.height/2-h/2;
  }
  left=Math.max(g,Math.min(left,vw-w-g));top=Math.max(g,Math.min(top,vh-h-g));
  battlefieldHoverPreview.style.left=Math.round(left)+'px';battlefieldHoverPreview.style.top=Math.round(top)+'px';
}
function pvpMouseHoverEvent(e){
  // Mouse hover is valid on desktop, hybrid laptops and phones with a mouse.
  // Touch-generated synthetic mouseenter must not trigger a hover popup.
  return !!e&&(e.pointerType==='mouse'||(!e.pointerType&&!e.sourceCapabilities?.firesTouchEvents&&!window.GL_MOBILE_PREVIEW_HOLD?.recentTouch?.()));
}
function denseCursorHand(card){return !phonePrototype()&&!!card?.closest?.('.hand.bottom .hand-track.gl-hand-dense');}
function showBattlefieldCardPreview(img,kind,anchor){if(anchor?.dataset?.glBlind==='1'||backgroundPreviewSuppressed(anchor||img)||!phonePreviewSourceVisible(img)||(phonePrototype()&&phoneSidebarOpen()))return;promoteTemporaryCardPreview(battlefieldHoverPreview);battlefieldHoverSource=img;battlefieldHoverPreview.classList.toggle('is-hero',kind==='hero');battlefieldHoverImg.src=img.src;placeBattlefieldHoverPreview(kind,anchor||img);battlefieldHoverPreview.classList.add('open');battlefieldHoverPreview.setAttribute('aria-hidden','false')}
function bindBattlefieldPreview(img,kind,anchor){
  if(!img)return;const key='glBattlefieldPreview'+String(kind||'card');if(img.dataset[key]==='1')return;img.dataset[key]='1';
  const show=()=>showBattlefieldCardPreview(img,kind,anchor);
  const directMouse=e=>pvpMouseHoverEvent(e)&&!(kind==='hand'&&denseCursorHand(anchor));;
  img.addEventListener('mouseenter',e=>{if(directMouse(e))show()});
  img.addEventListener('mousemove',e=>{if(directMouse(e)&&battlefieldHoverSource===img&&!backgroundPreviewSuppressed(anchor||img))placeBattlefieldHoverPreview(kind,anchor||img)});
  img.addEventListener('mouseleave',e=>{if(directMouse(e)&&battlefieldHoverSource===img)hideBattlefieldHoverPreview()});
  registerPvpMobileCardHold(img,show,()=>{
    if(!phonePrototype()||!phonePreviewSourceVisible(img)||phoneSidebarOpen()||(phoneBlockingOverlay()&&!(kind==='hand'&&choiceOverlay.classList.contains('gl-choice-to-hand'))))return;
    const target=anchor||img;
    if(['hero','shard','opponentShard'].includes(kind)&&typeof target.onclick==='function')return;
    if(battlefieldHoverSource===img&&battlefieldHoverPreview.classList.contains('open'))hideBattlefieldHoverPreview();else show();
  });
}
function formatMatchTime(ms){const total=Math.max(0,Math.floor(Number(ms||0)/1000)),m=Math.floor(total/60),sec=total%60;return String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0')}
function updateMatchTimer(){if(!matchTimer)return;const elapsed=matchStartedAt?(matchStoppedElapsed||Date.now()-matchStartedAt):0;matchTimer.textContent=formatMatchTime(elapsed);matchTimer.setAttribute('aria-label','Match time '+matchTimer.textContent)}
function resetMatchTimer(){matchStartedAt=0;matchStoppedElapsed=0;updateMatchTimer()}
function startMatchTimer(){matchStartedAt=Date.now();matchStoppedElapsed=0;updateMatchTimer()}
function stopMatchTimer(){if(matchStartedAt&&!matchStoppedElapsed)matchStoppedElapsed=Date.now()-matchStartedAt;updateMatchTimer()}
function placePhaseIndicator(activeLabel,animate){
  const track=document.querySelector('.phase-track'),underline=track?.querySelector('.gl-phase-underline'),diamond=track?.querySelector('.gl-phase-diamond'),tint=track?.querySelector('.gl-phase-tint');if(!track||!activeLabel||!underline||!diamond||!tint)return;
  const scale=currentUiScale(),tr=uiLayoutRect(track),lr=uiLayoutRect(activeLabel),left=(lr.left-tr.left)/scale,width=lr.width/scale,center=left+width/2;
  const labelTop=(lr.top-tr.top)/scale,labelBottom=(lr.bottom-tr.top)/scale,lineTop=labelBottom+6;
  underline.style.left=left+'px';underline.style.width=width+'px';underline.style.top=lineTop+'px';
  diamond.style.left=center+'px';diamond.style.top=(lineTop-2.5)+'px';
  tint.style.left=(left-7)+'px';tint.style.width=(width+14)+'px';tint.style.top=Math.max(0,labelTop-5)+'px';tint.style.bottom='auto';tint.style.height=(lr.height/scale+10)+'px';
  if(animate){activeLabel.classList.remove('gl-phase-enter');void activeLabel.offsetWidth;activeLabel.classList.add('gl-phase-enter');clearTimeout(placePhaseIndicator.t);placePhaseIndicator.t=setTimeout(()=>activeLabel.classList.remove('gl-phase-enter'),560)}
}
function clearResponseFocusLights(){
  document.querySelectorAll('.gl-focus-lit').forEach(el=>el.classList.remove('gl-focus-lit'));
  document.querySelectorAll('.gl-response-target-hero').forEach(el=>el.classList.remove('gl-response-target-hero'));
  sidebar?.classList.remove('gl-focus-response-sidebar');
}
function addResponseFocusLight(el){if(el)el.classList.add('gl-focus-lit')}
function renderResponseFocusLights(s){
  clearResponseFocusLights();
  if(s?.responseWindow?.response_owner!=='PLAYER')return;
  sidebar?.classList.add('gl-focus-response-sidebar');
  addResponseFocusLight(activeStage?.closest('.active-card-pane')||activeStage);
  const rw=s.responseWindow,action=normalizeAction(rw.action||rw,rw.card_id);
  // A defended Hero's HP must remain above the attacking Hero and its visual card
  // when different focused lanes overlap. Give the TARGET lane the higher peer stack.
  const defended=uiLaneElement(rw.target_side,rw.target_lane);
  if(defended){defended.classList.add('gl-response-target-hero');addResponseFocusLight(defended);}
  if(action?.source_side&&action?.source_lane)addResponseFocusLight(uiLaneElement(action.source_side,action.source_lane));
  const contexts=activeTargetContexts(s,chainActions(s));
  contexts.forEach(ctx=>{
    if(ctx?.source_kind!=='active-card'&&ctx?.source_side&&ctx?.source_lane)addResponseFocusLight(uiLaneElement(ctx.source_side,ctx.source_lane));
    addResponseFocusLight(targetElementForContext(ctx));
  });
}
function renderInteractionFocus(s){
  const p=s?.pending,responseOwned=s?.responseWindow?.response_owner==='PLAYER';
  const payment=pendingOwner(p)==='PLAYER'&&['mana_shard_payment_choice','mana_spend_choice','response_payment_choice'].includes(p?.type)&&Number(p?.mana_cost??p?.selected_mana??1)>0;
  const blindMana=pendingOwner(p)==='PLAYER'&&p?.type==='opponent_mana_selection';
  const centerOnly=pendingOwner(p)==='PLAYER'&&['opponent_hand_choice','magic_scope_reveal'].includes(p?.type);
  const bardSelecting=pendingOwner(p)==='PLAYER'&&p?.type==='s0_bard_draw_choice'&&p.selection_active===true;
  const mode=payment?'payment':(responseOwned?'response':(blindMana?'blind-mana':(centerOnly?'center-choice':(bardSelecting?'bard':''))));
  BF.classList.toggle('gl-focus-bard',mode==='bard');
  for(const lane of laneOrder)uiLaneElement('PLAYER',lane)?.classList.toggle('gl-bard-ability-source',mode==='bard'&&lane===p?.source_lane);
  BF.classList.toggle('gl-focus-payment',mode==='payment');BF.classList.toggle('gl-focus-response',mode==='response');BF.classList.toggle('gl-focus-blind-mana',mode==='blind-mana');
  focusDimmer.classList.toggle('is-visible',!!mode);focusDimmer.setAttribute('aria-hidden',mode?'false':'true');
  if(mode==='response')renderResponseFocusLights(s);else clearResponseFocusLights();
  if(mode!==lastInteractionFocusMode){
    lastInteractionFocusMode=mode;const el=mode==='payment'?payBtn:(mode==='response'&&primary.classList.contains('gl-pass')?primary:null);
    if(el){el.classList.remove('gl-attention-enter');void el.offsetWidth;el.classList.add('gl-attention-enter');setTimeout(()=>el.classList.remove('gl-attention-enter'),520)}
  }
}
function hideSidebarHoverPreview(){pvpSidebarPreviewSource=null;sidebarHoverPreview.classList.remove('open');sidebarHoverPreview.setAttribute('aria-hidden','true');sidebarHoverImg.removeAttribute('src');['--gl-field-preview-x','--gl-field-preview-y','--gl-field-preview-width','--gl-field-preview-height'].forEach(k=>sidebarHoverPreview.style.removeProperty(k))}
function placeSidebarHoverPreview(anchor){
  if(!anchor||!sidebarHoverPreview||!sidebar)return;
  if(placeMobileBattlefieldPreview('sidebar',anchor,sidebarHoverPreview))return;
  const sr=uiRect(sidebar),ar=uiRect(anchor),cs=getComputedStyle(sidebarHoverPreview);
  const vp=uiViewportSize(),w=parseFloat(cs.width)||259,h=parseFloat(cs.height)||362,g=10,vw=vp.width,vh=vp.height;
  let left=sr.left-w-g;
  left=Math.max(g,Math.min(left,vw-w-g));
  let top=ar.top+ar.height/2-h/2;
  top=Math.max(g,Math.min(top,vh-h-g));
  sidebarHoverPreview.style.left=Math.round(left)+'px';sidebarHoverPreview.style.top=Math.round(top)+'px';
}
function bindSidebarPreview(img){
  if(!img||img.dataset.glSidebarPreviewBound==='1')return;img.dataset.glSidebarPreviewBound='1';
  const show=()=>{if(backgroundPreviewSuppressed(img))return;pvpSidebarPreviewSource=img;promoteTemporaryCardPreview(sidebarHoverPreview);sidebarHoverImg.src=img.src;placeSidebarHoverPreview(img);sidebarHoverPreview.classList.add('open');sidebarHoverPreview.setAttribute('aria-hidden','false')};
  img.addEventListener('mouseenter',e=>{if(pvpMouseHoverEvent(e))show()});
  img.addEventListener('mousemove',e=>{if(pvpMouseHoverEvent(e)&&!backgroundPreviewSuppressed(img))placeSidebarHoverPreview(img)});
  img.addEventListener('mouseleave',e=>{if(pvpMouseHoverEvent(e))hideSidebarHoverPreview()});
  registerPvpMobileCardHold(img,show);
}
function hideModalHoverPreview(){pvpModalPreviewSource=null;modalPreviewSide=null;modalHoverPreview.style.removeProperty('width');modalHoverPreview.style.removeProperty('height');modalHoverPreview.classList.remove('open');modalHoverPreview.setAttribute('aria-hidden','true');modalHoverImg.removeAttribute('src');modalHoverPreview.classList.remove('gl-mobile-preview-large');['--gl-popup-preview-x','--gl-popup-preview-y','--gl-popup-preview-width','--gl-popup-preview-height'].forEach(k=>modalHoverPreview.style.removeProperty(k))}
function fixedChoicePreviewSlot(){return choiceOverlay.querySelector('.gl-choice-fixed-preview-slot')}
function setFixedChoicePreview(src,alt){
  const slot=fixedChoicePreviewSlot();if(!slot)return false;
  const im=slot.querySelector('img');if(!im)return false;
  im.src=src||'';im.alt=alt||'Card preview';slot.classList.toggle('has-card',!!src);return true;
}
function bindFixedChoicePreview(img,cardId){
  if(!img||img.dataset.glFixedChoicePreviewBound==='1')return;img.dataset.glFixedChoicePreviewBound='1';
  const show=()=>{if(backgroundPreviewSuppressed(img))return;hideModalHoverPreview();const v=cv(cardId);setFixedChoicePreview(art(cardId),v?.name||img.alt)};
  img.addEventListener('mouseenter',e=>{if(pvpMouseHoverEvent(e))show()});img.addEventListener('focus',()=>{if(!isPvpMobilePreviewStage())show()});
  registerPvpMobileCardHold(img,show);
}
function placeModalHoverPreview(anchor){
  if(pvpPlaceMobilePopupPreview(anchor))return;
  if(choiceOverlay.classList.contains('open')&&choiceOverlay.classList.contains('gl-collection-popup')){placeFixedOppositeChoicePreview(anchor);return;}
  const panel=choiceOverlay.querySelector('.choice-panel');
  const r=uiRect(panel||anchor);if(!r)return;
  const cs=getComputedStyle(modalHoverPreview),w=parseFloat(cs.width)||225,h=parseFloat(cs.height)||315,g=12,vp=uiViewportSize(),vw=vp.width,vh=vp.height;
  // Popup preview uses the exact same card size as the battlefield hover preview.
  // X is centered in the free space between the popup and the right viewport edge.
  // If that side cannot fit the full preview, use the left free space instead rather
  // than changing the established lobby/battlefield/component sizing.
  const rightAvailable=Math.max(0,vw-r.right),leftAvailable=Math.max(0,r.left);
  const useRight=rightAvailable>=w+g;
  const centerX=useRight?(r.right+rightAvailable/2):(leftAvailable/2);
  let left=centerX-w/2;
  if(useRight) left=Math.max(r.right+g,left);
  else left=Math.min(r.left-g-w,left);
  left=Math.max(g,Math.min(left,vw-w-g));
  let top=r.top+(r.height-h)/2;
  top=Math.max(g,Math.min(top,vh-h-g));
  modalHoverPreview.style.left=Math.round(left)+'px';modalHoverPreview.style.top=Math.round(top)+'px';
}
function togglePvpChoicePreview(img,show){if(!phonePreviewSourceVisible(img))return;if(pvpModalPreviewSource===img&&modalHoverPreview.classList.contains('open'))hideModalHoverPreview();else show();}
function bindModalPreview(img){
  if(!img||img.dataset.glModalPreviewBound==='1')return;img.dataset.glModalPreviewBound='1';
  const show=()=>{if(backgroundPreviewSuppressed(img))return;if(pvpModalPreviewSource!==img)modalPreviewSide=null;pvpModalPreviewSource=img;promoteTemporaryCardPreview(modalHoverPreview);modalHoverPreview.classList.remove('is-context-hero');modalHoverImg.src=img.src;placeModalHoverPreview(img);modalHoverPreview.classList.add('open');modalHoverPreview.setAttribute('aria-hidden','false')};
  img.addEventListener('mouseenter',e=>{if(pvpMouseHoverEvent(e))show()});
  img.addEventListener('mousemove',e=>{if(pvpMouseHoverEvent(e)&&!backgroundPreviewSuppressed(img))placeModalHoverPreview(img)});
  img.addEventListener('mouseleave',e=>{if(pvpMouseHoverEvent(e))hideModalHoverPreview()});
  img.__glShowChoicePreview=(side=null)=>{show();if(side&&pvpModalPreviewSource===img)placeMobilePopupPreview(img,side);};
  registerPvpMobileCardHold(img,show,()=>togglePvpChoicePreview(img,show));
}
function placeContextualModalHoverPreview(anchor,compactHero){
  if(!anchor||!modalHoverPreview)return;
  if(pvpPlaceMobilePopupPreview(anchor))return;
  if(choiceOverlay.classList.contains('open')&&choiceOverlay.classList.contains('gl-collection-popup')){placeFixedOppositeChoicePreview(anchor);return;}
  modalHoverPreview.classList.toggle('is-context-hero',!!compactHero);
  const cs=getComputedStyle(modalHoverPreview),w=parseFloat(cs.width)||259,h=parseFloat(cs.height)||362,g=10,vp=uiViewportSize(),vw=vp.width,vh=vp.height,ar=uiRect(anchor);
  // Contextual popup previews belong to the hovered card, but should not cover the
  // popup grid. Pick the outside edge that corresponds to the hovered card's half
  // of the popup, then fall back to whichever outside edge actually fits.
  const panel=anchor.closest?.('.gl-exp-inspector-panel')||anchor.closest?.('.choice-panel')||choiceOverlay.querySelector('.choice-panel'),pr=uiRect(panel);
  let useRight;
  if(pr){
    useRight=(ar.left+ar.width/2)>=(pr.left+pr.width/2);
    const canRight=(vw-pr.right)>=w+g,canLeft=pr.left>=w+g;
    if(useRight&&!canRight&&canLeft)useRight=false;
    else if(!useRight&&!canLeft&&canRight)useRight=true;
  }else{
    useRight=Math.max(0,vw-ar.right)>=Math.max(0,ar.left);
  }
  let left=pr?(useRight?pr.right+g:pr.left-g-w):(useRight?ar.right+g:ar.left-g-w),top=ar.top+ar.height/2-h/2;
  left=Math.max(g,Math.min(left,vw-w-g));top=Math.max(g,Math.min(top,vh-h-g));
  modalHoverPreview.style.left=Math.round(left)+'px';modalHoverPreview.style.top=Math.round(top)+'px';
}
/* RC25 follow-up: Class Ability preview is docked OUTSIDE the *visible cards*,
   not outside the full-width invisible row. This gives the same left/right
   interaction as the Legacy Deck hover even when the selection row fills 94vw. */
function placeFixedOppositeChoicePreview(anchor){
  if(!anchor)return;
  const vp=uiViewportSize(),margin=14;
  const card=anchor.closest?.('.gl-center-choice-card,.card-search-choice,.discard-choice,.gl-inspect-card')||anchor;
  const ar=uiRect(card);if(!ar)return;
  // UI31 RC44 v4: two viewport-fixed opposite-side docks, shifted inward
  // from the old edge-aligned preview. Candidate count and grid edges NEVER
  // move either dock. Keep the familiar art size and 5:7 aspect ratio.
  const inset=Math.min(68,Math.max(margin,Math.round(vp.width*.042)));
  const width=Math.max(1,Math.min(230,(vp.height-2*margin)*5/7,(vp.width-2*inset-margin)/2));
  const height=width*7/5;
  const dock={left:inset,right:vp.width-inset-width};
  let y=Math.max(margin,Math.round((vp.height-height)/2));
  const preferred=(ar.left+ar.width/2)<vp.width/2?'right':'left';
  let side=preferred;
  const overlap=(x,top)=>x<ar.right+4&&x+width>ar.left-4&&top<ar.bottom+4&&top+height>ar.top-4;
  if(overlap(dock[side],y)){
    const other=side==='left'?'right':'left';
    if(!overlap(dock[other],y))side=other;
    else{
      // Extremely narrow desktop windows: keep a fixed horizontal dock,
      // but use free vertical space instead of covering the selected card.
      const choices=[margin,Math.max(margin,vp.height-height-margin)];
      const safe=choices.find(t=>!overlap(dock[side],t));
      if(safe!==undefined)y=safe;
    }
  }
  modalHoverPreview.style.setProperty('width',Math.round(width)+'px','important');
  modalHoverPreview.style.setProperty('height',Math.round(height)+'px','important');
  modalHoverPreview.style.left=Math.round(dock[side])+'px';
  modalHoverPreview.style.top=Math.round(y)+'px';
  modalHoverPreview.dataset.glFixedDock=side;
}
function placeClassChoiceHoverPreview(anchor){if(!anchor)return;if(pvpPlaceMobilePopupPreview(anchor))return;placeFixedOppositeChoicePreview(anchor);}
let classChoiceHoverOwner=null;
function bindClassChoiceHoverPreview(card,cardId){
  if(!card||!cardId||card.dataset.glClassChoicePreviewBound==='1')return;
  card.dataset.glClassChoicePreviewBound='1';
  let leaveTimer=null;
  const show=(side=null)=>{
    clearTimeout(leaveTimer);
    if(backgroundPreviewSuppressed(card)||!card.isConnected||!card.classList.contains('is-face-up')||card.classList.contains('is-concealed'))return;
    classChoiceHoverOwner=card;if(pvpModalPreviewSource!==card)modalPreviewSide=null;pvpModalPreviewSource=card;if(side)modalPreviewSide=side;
    promoteTemporaryCardPreview(modalHoverPreview);
    modalHoverPreview.classList.remove('is-context-hero');
    modalHoverImg.src=art(cardId);
    placeClassChoiceHoverPreview(card);
    modalHoverPreview.classList.add('open');modalHoverPreview.setAttribute('aria-hidden','false');
  };
  // The stable BUTTON is the hover anchor. Binding to its 3D-flipped IMG used
  // to fire pointerleave when the image/hover transform changed under Firefox.
  card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show()});
  card.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    if(classChoiceHoverOwner!==card||!modalHoverPreview.classList.contains('open'))show();
    else placeClassChoiceHoverPreview(card);
  });
  card.addEventListener('pointerleave',e=>{
    clearTimeout(leaveTimer);
    // A touch release must not auto-dismiss the preview from a successful hold.
    if(e.pointerType!=='mouse')return;
    leaveTimer=setTimeout(()=>{
      if(classChoiceHoverOwner===card&&!card.matches(':hover')){classChoiceHoverOwner=null;hideModalHoverPreview()}
    },85);
  });
  card.addEventListener('focus',()=>{if(!isPvpMobilePreviewStage())show()});
  card.addEventListener('blur',()=>{
    clearTimeout(leaveTimer);
    if(classChoiceHoverOwner===card&&!isPvpMobilePreviewStage()){classChoiceHoverOwner=null;hideModalHoverPreview()}
  });
  card.__glShowChoicePreview=show;
  bindPvpDraftCardTap(card,show);
}
function bindContextualModalPreview(img,cardId){
  if(!img||img.dataset.glContextModalPreviewBound==='1')return;img.dataset.glContextModalPreviewBound='1';
  const v=cv(cardId),family=String(v?.family||v?.type||'').toLowerCase(),compactHero=/hero|legacy/.test(family)||/-(H\d{3}|L\d{3}|LEG)/i.test(String(cardId||''));
  const show=()=>{if(backgroundPreviewSuppressed(img))return;if(pvpModalPreviewSource!==img)modalPreviewSide=null;pvpModalPreviewSource=img;promoteTemporaryCardPreview(modalHoverPreview);modalHoverImg.src=img.src;placeContextualModalHoverPreview(img,compactHero);modalHoverPreview.classList.add('open');modalHoverPreview.setAttribute('aria-hidden','false')};
  img.addEventListener('mouseenter',e=>{if(pvpMouseHoverEvent(e))show()});
  img.addEventListener('mousemove',e=>{if(pvpMouseHoverEvent(e)&&!backgroundPreviewSuppressed(img))placeContextualModalHoverPreview(img,compactHero)});
  img.addEventListener('mouseleave',e=>{if(pvpMouseHoverEvent(e)){modalHoverPreview.classList.remove('is-context-hero');hideModalHoverPreview()}});
  // Center-choice buttons own their gesture. List images and other inspectable
  // cards use the same donor hold controller with no click-side effects.
  img.__glShowChoicePreview=(side=null)=>{show();if(side&&pvpModalPreviewSource===img)placeMobilePopupPreview(img,side);};
  if(!img.closest('.gl-center-choice-card'))registerPvpMobileCardHold(img,show,img.closest('.gl-exp-inspector-card')?undefined:()=>togglePvpChoicePreview(img,show));
}
function bindChoicePreview(img,cardId,mode){
  // Preview behavior follows the candidate zone, never the action/caller type.
  // Main Deck candidates restore the v6.88 floating fixed preview outside the popup.
  // Legacy Deck / Discard candidates remain contextual to the hovered card.
  if(mode==='fixed')bindModalPreview(img);else bindContextualModalPreview(img,cardId)
}
function candidateSourceZone(p){
  if(!p)return'';
  const explicit=String(p.choice_zone||p.zone||p.candidate_zone||p.source_zone||p.from_zone||'').trim().toLowerCase();
  if(explicit)return explicit;
  // These are source-zone fallbacks only when the pending object omits its zone.
  if(p.type==='legacy_defeat_choice')return'legacy_deck';
  if(p.type==='crystal_ball_reorder')return'deck_top';
  return'';
}
function choicePreviewModeFromCandidateZone(p){
  const z=candidateSourceZone(p);
  return /(^|_|\b)(deck|deck_search|deck_top|main|main_deck)(_|\b|$)/.test(z)&&!/discard|legacy_deck/.test(z)?'fixed':'contextual';
}
let lobbyReviewProgressionIds=[];
function closeCardReview(){
  clearTimeout(openCardReview.fallbackTimer);
  cardReviewOverlay.classList.remove('open');
  lobbyReviewProgressionIds=[];
  // Preserve the ready iframe. Reopening the same card does not recreate 19 stylesheets.
}
function openCardReview(cardId,options=null){
  if(!cardId)return;
  window.GL_PVP_ARTWORK?.load?.(art(cardId),{priority:"review"});
  const v=cv(cardId),body=cardReviewOverlay.querySelector('.gl-card-review-body');
  if(options?.lobbyLineageIds)lobbyReviewProgressionIds=options.lobbyLineageIds.slice(0,3);
  else if(!options?.keepLobbyLineage)lobbyReviewProgressionIds=[];
  const key=String(cardId)+'|'+lobbyReviewProgressionIds.join(',');
  const previous=body.querySelector('.gl-db158-review-frame');
  if(previous&&body.dataset.glReviewKey===key&&body.classList.contains('gl-review-ready')){
    window.GL_DB158_REVIEW?.syncMobileReview?.(previous);previous.contentDocument?.querySelectorAll('#cardReviewDialog .review-card,#cardReviewDialog .review-layout,#cardReviewDialog .review-detail-column').forEach(sc=>{sc.scrollTop=0;});
    cardReviewOverlay.classList.add('open');return;
  }
  clearTimeout(openCardReview.fallbackTimer);
  body.querySelector('.gl-review-emergency-art')?.remove();
  body.querySelector('.gl-review-emergency-close')?.remove();
  body.classList.remove('gl-review-ready');
  const oldFrame=body.querySelector('.gl-db158-review-frame');if(oldFrame)oldFrame.style.removeProperty('display');
  body.dataset.glReviewKey=key;
  // Show the modal immediately; the iframe's loading/decoding is non-blocking.
  let pendingFace=body.querySelector('.gl-review-loading-art');
  if(!pendingFace){pendingFace=document.createElement('img');pendingFace.className='gl-review-loading-art';pendingFace.alt='Card artwork';body.prepend(pendingFace);}
  pendingFace.src=window.GL_PVP_ARTWORK?.thumb?.(cardId)||art(cardId);
  pendingFace.hidden=!!(previous?.contentWindow?.GL_S0_REVIEW_RENDER);
  if(!window.GL_DB158_REVIEW?.mount?.(body,cardId,lobbyReviewProgressionIds)){
    let html='';try{html=window.GL_CARD_PREVIEW_QA?.html?.(cardId)||''}catch{}
    body.innerHTML='<button type="button" class="gl-card-review-close" aria-label="Close card review">×</button>'+(html||('<img class="gl-card-review-image" src="'+esc(art(cardId))+'" alt="'+esc(v?.name||'Card Review')+'">'));
    body.classList.add('gl-review-ready');
  }
  cardReviewOverlay.classList.add('open');
  clearTimeout(openCardReview.fallbackTimer);
  openCardReview.fallbackTimer=setTimeout(()=>{
    if(!cardReviewOverlay.classList.contains('open')||body.dataset.glReviewKey!==key||body.classList.contains('gl-review-ready'))return;
    const frame=body.querySelector('.gl-db158-review-frame');
    // A slow artwork decode is not a failed Card Review. Fall back only if
    // the iframe renderer itself never initialized. The outer CLOSE stays live.
    if(frame?.contentWindow?.GL_S0_REVIEW_RENDER&&frame.contentDocument?.querySelector('#cardReviewDialog[open]')){body.classList.add('gl-review-ready');pendingFace.hidden=true;return;}
    if(frame){frame.style.display='none';}
    let image=body.querySelector('.gl-review-emergency-art');
    if(!image){image=document.createElement('img');image.className='gl-review-emergency-art';body.appendChild(image);}
    pendingFace.hidden=true;
    image.src=window.GL_PVP_ARTWORK?.thumb?.(cardId)||art(cardId);image.alt=cv(cardId)?.name||cardId;
    body.classList.add('gl-review-ready');
    console.warn('[PvP] Card Review renderer did not become ready; using artwork fallback',cardId);
  },3000);
}
cardReviewOverlay.addEventListener('click',e=>{if(e.target.closest('.gl-card-review-close'))closeCardReview()});
window.addEventListener('message',e=>{
  const frame=cardReviewOverlay.querySelector('.gl-db158-review-frame');
  if(!frame||e.source!==frame.contentWindow)return;
  if(e.origin!==location.origin)return;
  if(e.data?.kind==='GL_S0_REVIEW_READY'){
    // The donor updates the cached iframe in place. Its own decode guard marks
    // gl-review-ready, so a stale bootstrap READY must not mark a new card.
    if(!frame.__glReviewRequest&&e.data.reviewKey===cardReviewOverlay.querySelector('.gl-card-review-body')?.dataset.glReviewKey)
      cardReviewOverlay.querySelector('.gl-card-review-body')?.classList.add('gl-review-ready');
    return;
  }
  if(e.data?.kind==='GL_S0_REVIEW_CLOSE'){closeCardReview();return;}
  if(e.data?.kind==='GL_S0_REVIEW_RANK'&&cardReviewOverlay.classList.contains('open')){
    const next=String(e.data.cardId||'');
    if(lobbyReviewProgressionIds.includes(next))openCardReview(next,{keepLobbyLineage:true});
    return;
  }
  if(e.data?.kind==='GL_S0_REVIEW_FIT')return;
});
cardReviewOverlay.addEventListener('click',e=>{if(e.target===cardReviewOverlay)closeCardReview()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cardReviewOverlay.classList.contains('open'))closeCardReview()});
// Prevent native image dragging / browser selection ghosts on game pieces. These blue drag ghosts
// were being mistaken for a gameplay selection overlay during double-click and payment interactions.
document.addEventListener('dragstart',e=>{if(e.target?.closest?.('.app img,.gl-vsai-choice-overlay img,.gl-played-detail-overlay img,.gl-card-review-overlay img'))e.preventDefault()},true);
document.addEventListener('selectstart',e=>{if(e.target?.closest?.('.hero-card,.hand-card,.mana-card,.played-card,.attachment-card,.gl-combat-card,.gl-inspect-card'))e.preventDefault()},true);
function closePlayedDetail(){playedDetailOverlay.classList.remove('open');playedDetailOverlay.querySelector('.gl-played-detail-body').innerHTML='';}
// RC7: The donor's rich audit detail is for a local engine, not for a masked
// PvP viewer. Render only committed, recipient-projected gameplay facts.
// PvP adapter: re-shape ONLY the public, viewer-filtered server journal into the
// source VS AI event schema. NO bespoke HTML/text presentation is produced here.
function pvpPlayedPerspective(){
  if(window.GL_PVP_LOCAL_ROLE!=='spectator')return {PLAYER:{label:'YOU',short:'YOU'},AI:{label:'OPPONENT',short:'OPPONENT'}};
  const identity=window.GL_PVP_IDENTITY||{};
  const row=(seat,name)=>{const label='Player '+seat,actual=String(name||'').trim();return {label:actual&&actual!==label?label+' · '+actual:label,short:'P'+seat};};
  return {PLAYER:row(1,identity.playerName),AI:row(2,identity.opponentName)};
}
function pvpCanonicalPlayedEvent(e){
  if(!e||!e.id||!e.card_id)return null;
  const event={};
  const keys=['id','card_id','side','label','title','action_line','source_side','source_lane','target_side',
    'target_lane','timestamp','played_event_order','resolution_state','result_lines',
    'response_lines','damage_type','damage_summary','damage_modifiers','card_movements',
    'card_played_chain_id','card_played_chain_step','response_to_event_id','response_to_side',
    'response_to_card_id','card_movement_only','source_action_id','source_action_side',
    'casting_stage','casting_action_id','exp_gained'];
  for(const key of keys)if(Object.hasOwn(e,key))event[key]=e[key];
  // These snapshots contain *names of public battlefield Heroes*, not private state.
  if(e.source_hero_card_id){const name=cv(e.source_hero_card_id)?.name;if(name)event.source_snapshot={name};}
  if(e.target_hero_card_id){const name=cv(e.target_hero_card_id)?.name;if(name)event.target_snapshot={name};}
  if(e.label==='TRIBUTE'&&Number.isFinite(Number(e.exp_gained)))
    event.result_lines=(event.result_lines||[]).concat('Gained '+Number(e.exp_gained)+' EXP.');
  event.damage_breakdown_by_hero=(e.damage_by_hero||[]).map(x=>({name:x.name,side:x.side,lane:x.lane,
    summary:{...x.summary,damage_type:x.summary?.damage_type||e.damage_type||undefined},modifiers:x.modifiers||[]}));
  event.healing_breakdown=(e.healing_by_hero||[]).map(x=>({...x}));
  event.status_breakdown=(e.status_by_hero||[]).map(x=>({name:x.name,side:x.side,lane:x.lane,
    status:x.status,previous_duration:x.before,final_duration:x.after,
    base_duration:x.base_duration??Math.max(0,(x.after||0)-(x.before||0)),
    bonus_duration:x.bonus_duration||0,duration_applied:x.duration_applied??Math.max(0,(x.after||0)-(x.before||0)),
    bonus_name:x.bonus_name||'',limit:x.limit||0}));
  event.effect_breakdown_by_hero=(e.effect_breakdown_by_hero||[]).map(x=>({...x}));
  if(e.discard_origin)event.discard_from={HAND:'Hand',MAIN_DECK:'Main Deck',FIELD:'Field',EXP:'EXP'}[e.discard_origin]||'Hand';
  // Mana identity can be published ONLY when the target-only committed
  // MANA_REMOVAL effect is present in this particular viewer's journal.
  const manaRows=Array.isArray(e.mana_results)?e.mana_results:(e.mana_result?[e.mana_result]:[]);
  for(const mana of manaRows){
    if(!mana||!['BURN','STEAL'].includes(mana.mode))continue;
    const loss=(e.effect_results||[]).find(x=>x.kind==='MANA_REMOVAL'&&(mana.loss_event_id?x.id===mana.loss_event_id:!Array.isArray(e.mana_results)));
    const count=Math.max(0,Math.trunc(Number(mana.removed_count)||0)),gain=Math.max(0,Math.trunc(Number(mana.gained_count)||0)),debt=Math.max(0,Math.trunc(Number(mana.mana_debt_added)||0));
    const kinds=loss?.removed_shards?.map(sh=>sh.kind==='CLASS'&&sh.class_name?sh.class_name+' Mana Shard':'Regular Mana Shard')||[];
    const removed=count>0&&kinds.length===count?kinds.join(', '):count+' Mana Shard'+(count===1?'':'s');
    const detail='Removed: '+removed+'.'+(mana.mode==='STEAL'?' Gained: '+gain+' Mana Shards.':'')+(debt?' Mana Debt +'+debt+'.':'');
    event.effect_breakdown_by_hero.push({kind:mana.mode==='STEAL'?'MANA STEAL':'MANA BURN',description:mana.mode==='STEAL'?'Mana Steal':'Mana Burn',scope:'team',name:'Game Resources',side:e.side,detail});
  }
  return event;
}
function openPlayedDetail(side,eventId){
  if(!resolvedHistory.some(x=>x.id===eventId&&x.side===side))return;
  // No custom PvP renderer/fallback: use the EXACT VS AI RC40 engine formatter.
  const viewerSafe=resolvedHistory.map(pvpCanonicalPlayedEvent).filter(Boolean);
  const detail=E()?.getPublicCardPlayedDetail?.(side,eventId,viewerSafe,pvpPlayedPerspective());
  if(!detail?.html){console.warn('[PvP] No canonical Card Played detail for committed event',eventId);return;}
  playedDetailOverlay.querySelector('#glPlayedDetailTitle').textContent=detail.title;
  playedDetailOverlay.querySelector('.gl-played-detail-body').innerHTML=detail.html;
  playedDetailOverlay.classList.add('open');
}
playedDetailOverlay.querySelector('.gl-played-detail-close').onclick=closePlayedDetail;
playedDetailOverlay.addEventListener('click',event=>{
  const link=event.target.closest?.('[data-gl-linked-event][data-gl-linked-side]');
  if(!link)return;
  event.preventDefault();openPlayedDetail(link.dataset.glLinkedSide,link.dataset.glLinkedEvent);
});
playedDetailOverlay.addEventListener('click',e=>{if(e.target===playedDetailOverlay)closePlayedDetail()});
function adaptiveStageActive(){return document.documentElement.classList.contains('gl-adaptive-stage');}
function currentUiScale(){return adaptiveStageActive()?1:(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale'))||1);}
/* All live-game portals follow the mobile landscape body transform. Client
   rectangles must therefore be converted back to the same 1600x747 logical
   stage before placing moving cards, arrows and hover previews. */
function pvpLandscapeStage(){return document.documentElement.classList.contains('gl-pvp-mobile-gameplay');}
function uiViewportSize(){
  if(!pvpLandscapeStage())return {width:Math.max(1,window.innerWidth||1),height:Math.max(1,window.innerHeight||1)};
  // Mobile VS AI RC42 extends the logical canvas rather than stretching cards.
  // PvP uses that same canvas for server-driven overlays, previews and VFX.
  const css=getComputedStyle(document.documentElement);
  return {
    width:Math.max(1,parseFloat(css.getPropertyValue('--gl-stage-logical-w'))||1600),
    height:Math.max(1,parseFloat(css.getPropertyValue('--gl-stage-logical-h'))||747)
  };
}
function uiRect(el){
  const r=el?.getBoundingClientRect?.();if(!r||el?.__glLogicalRect||!pvpLandscapeStage()||
    typeof DOMMatrixReadOnly==='undefined'||typeof DOMPoint==='undefined')return r||null;
  try{
    const matrix=new DOMMatrixReadOnly(getComputedStyle(document.body).transform);
    const inv=matrix.inverse();
    const pts=[[r.left,r.top],[r.right,r.top],[r.left,r.bottom],[r.right,r.bottom]]
      .map(([x,y])=>new DOMPoint(x,y).matrixTransform(inv));
    const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    return{left,right,top,bottom,width:right-left,height:bottom-top,x:left,y:top};
  }catch(_){return r;}
}
/* CSS layout offsets inside the scaled battlefield are expressed in the app's
   logical local coordinate system, not the viewport. */
function uiLayoutRect(el){
  if(!el)return null;
  if(pvpLandscapeStage())return uiRect(el);
  const r=el.getBoundingClientRect();
  const app=document.querySelector('.app');
  if(!adaptiveStageActive()||!app?.contains(el)||typeof DOMMatrixReadOnly==='undefined'||typeof DOMPoint==='undefined')return r;
  const raw=getComputedStyle(app).transform;
  if(!raw||raw==='none')return r;
  try{
    const inv=new DOMMatrixReadOnly(raw).inverse();
    const pts=[[r.left,r.top],[r.right,r.top],[r.left,r.bottom],[r.right,r.bottom]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(inv));
    const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    return{left,right,top,bottom,width:right-left,height:bottom-top,x:left,y:top};
  }catch(_){return r;}
}
const IDENTITY_MAX_CHARS=25,IDENTITY_VISIBLE_PREFIX=22;
function clampIdentityText(value,fallback){const raw=String(value==null||value===''?fallback:value).trim(),chars=Array.from(raw);if(chars.length<=IDENTITY_MAX_CHARS)return raw;return chars.slice(0,IDENTITY_VISIBLE_PREFIX).join('').replace(/\s+$/u,'')+'...';}
function syncBattlefieldIdentity(){
  const setup=E()?.getDeckSetupState?.()||{};
  const playerName=document.getElementById('playerIdentityName'),opponentName=document.getElementById('opponentPlayerIdentityName');
  const playerDeck=document.getElementById('playerDeckIdentity'),opponentDeck=document.getElementById('opponentDeckIdentity');
  const isPvP=window.GL_APP_MODE==='PVP',identity=window.GL_PVP_IDENTITY||{};
  if(playerName)playerName.textContent=clampIdentityText(isPvP?identity.playerName:'PLAYER','PLAYER');
  if(opponentName)opponentName.textContent=clampIdentityText(isPvP?identity.opponentName:'LOCAL AI',isPvP?'OPPONENT':'LOCAL AI');
  if(playerDeck){const full=String((isPvP?identity.playerDeck:null)||setup.player?.deck_name||'Player Deck');playerDeck.textContent=clampIdentityText(full,'Player Deck');playerDeck.title=full;}
  if(opponentDeck){const full=String((isPvP?identity.opponentDeck:null)||setup.ai?.deck_name||(isPvP?'Opponent Deck':'AI Deck'));opponentDeck.textContent=clampIdentityText(full,isPvP?'Opponent Deck':'AI Deck');opponentDeck.title=full;}
}
function syncPlayerNameBox(){syncBattlefieldIdentity();}
let phaseActionWidthMobile=null;
function lockPrimaryActionWidth(){
  if(!primary)return;
  primary.style.removeProperty('width');
  phaseActionWidthMobile=pvpLandscapeStage();
}

function negativeStatusName(name){return ['Bleed','Burn','Freeze','Poison','Stun'].some(x=>x.toLowerCase()===String(name||'').toLowerCase())}

function zoneEl(side,type){
  const map={
    'PLAYER|Legacy Deck':'.player-field > .rail-pair:first-child .zone:nth-child(1)',
    'PLAYER|Shard Deck':'.player-field > .rail-pair:first-child .zone:nth-child(2)',
    'PLAYER|Discard Pile':'.player-right-rail .zone:nth-child(1)',
    'PLAYER|Main Deck':'.player-right-rail .zone:nth-child(2)',
    'AI|Main Deck':'.opponent-left-rail .zone:nth-child(2)',
    'AI|Discard Pile':'.opponent-left-rail .zone:nth-child(3)',
    'AI|Shard Deck':'.opponent-right-rail .zone:nth-child(1)',
    'AI|Legacy Deck':'.opponent-right-rail .zone:nth-child(2)'
  };
  return document.querySelector(map[side+'|'+type]||'');
}
// M03: a first handset tap arms one specific Discard Pile; the second tap
// on that same pile within 1.1s opens it. This is presentation-only, never
// affects the authoritative Discard/inspection state or desktop click behavior.
let mobileDiscardArmed=null;
let mobileDiscardTimer=null;
function isHandsetViewport(){
  // The donor separates smartphone identity from touch input and viewport size.
  // Touch-enabled desktop laptops must not enter the two-tap mobile Discard UI.
  return window.GL_PLATFORM?.isMobile?.()===true;
}
function clearMobileDiscardArm(){
  if(mobileDiscardTimer!==null){clearTimeout(mobileDiscardTimer);mobileDiscardTimer=null}
  mobileDiscardArmed?.classList?.remove('gl-discard-tap-armed');
  mobileDiscardArmed=null;
}
function mobileDiscardDoubleTapGate(pile,open){
  if(!isHandsetViewport()){clearMobileDiscardArm();open();return}
  if(mobileDiscardArmed===pile){clearMobileDiscardArm();open();return}
  clearMobileDiscardArm();mobileDiscardArmed=pile;
  pile.classList.add('gl-discard-tap-armed');
  mobileDiscardTimer=setTimeout(clearMobileDiscardArm,1100);
}
document.addEventListener('pointerdown',event=>{
  if(mobileDiscardArmed&&!event.target.closest?.('.zone[data-zone-type="Discard Pile"]'))clearMobileDiscardArm();
},true);
function configureStaticZones(){
  [['PLAYER','Legacy Deck'],['PLAYER','Shard Deck'],['PLAYER','Discard Pile'],['PLAYER','Main Deck'],['AI','Main Deck'],['AI','Discard Pile'],['AI','Shard Deck'],['AI','Legacy Deck']].forEach(([side,type])=>{
    const z=zoneEl(side,type);if(!z)return;z.dataset.zoneSide=side;z.dataset.zoneType=type;z.querySelector('img')?.classList.add('zoneCard');
  });
  const pd=zoneEl('PLAYER','Discard Pile'),ad=zoneEl('AI','Discard Pile'),pl=zoneEl('PLAYER','Legacy Deck');
  if(pd&&!pd.dataset.glInspectBound){pd.dataset.glInspectBound='1';pd.addEventListener('click',()=>mobileDiscardDoubleTapGate(pd,()=>openInspectCards('Your Discard Pile — '+(st()?.playerDiscard||[]).length+' Cards',(st()?.playerDiscard||[]).slice(),'Discard Piles are public.','contextual')))}
  if(ad&&!ad.dataset.glInspectBound){ad.dataset.glInspectBound='1';ad.addEventListener('click',()=>mobileDiscardDoubleTapGate(ad,()=>openInspectCards('Opponent Discard Pile — '+(st()?.aiDiscard||[]).length+' Cards',(st()?.aiDiscard||[]).slice(),'Discard Piles are public.','contextual')))}
  if(pl&&!pl.dataset.glInspectBound){pl.dataset.glInspectBound='1';pl.addEventListener('click',()=>openInspectCards('Your Legacy Deck — '+(st()?.playerLegacy||[]).length+' Cards',(st()?.playerLegacy||[]).map(x=>typeof x==='string'?x:(x?.card_id||x?.id)).filter(Boolean),'Private zone: only your own Legacy Deck can be inspected.','contextual'))}
}
function openInspectCards(title,ids,instruction,previewMode='contextual'){
  if(st()?.pending)return;
  inspectState={title,ids:(ids||[]).filter(Boolean),instruction:instruction||'',previewMode};modalRenderKey='';renderInspectModal();
}
function closeInspectModal(){resetCollectionPopup();hideModalHoverPreview();inspectState=null;activeModalType='';modalRenderKey='';choiceOverlay.classList.remove('open','gl-choice-main-deck-preview')}
choiceOverlay.addEventListener('click',e=>{if(e.target===choiceOverlay&&activeModalType==='inspect'&&inspectState&&!st()?.pending){e.preventDefault();e.stopPropagation();closeInspectModal();}});
function renderInspectModal(){
  if(!inspectState)return;
  choiceOverlay.classList.remove('gl-choice-main-deck-preview');choiceOverlay.classList.add('open','gl-collection-popup');activeModalType='inspect';
  const sig='inspect|'+inspectState.title+'|'+inspectState.ids.join('|');if(modalRenderKey===sig)return;modalRenderKey=sig;
  const title=choiceOverlay.querySelector('.gl-choice-title'),body=choiceOverlay.querySelector('.gl-choice-body'),confirm=choiceOverlay.querySelector('.gl-choice-confirm');
  title.textContent=inspectState.title;body.innerHTML='';
  if(inspectState.instruction){const p=document.createElement('p');p.className='choice-instruction';p.textContent=inspectState.instruction;body.appendChild(p)}
  if(inspectState.ids.length){const grid=document.createElement('div');grid.className='choice-grid inspect-card-grid';inspectState.ids.forEach(id=>{const v=cv(id),b=document.createElement('button');b.type='button';b.className='gl-inspect-card';const im=document.createElement('img');im.src=art(id);im.alt=v?.name||id;im.draggable=false;const sp=document.createElement('span');sp.textContent=v?.name||id;b.append(im,sp);grid.appendChild(b);bindChoicePreview(im,id,inspectState.previewMode||'contextual')});body.appendChild(grid)}
  else{const e=document.createElement('div');e.className='gl-inspect-empty';e.textContent='This pile is empty.';body.appendChild(e)}
  const cancel=choiceOverlay.querySelector('.gl-choice-cancel');
  if(cancel){cancel.hidden=true;cancel.onclick=null;}
  confirm.textContent='CLOSE';confirm.disabled=false;confirm.onclick=closeInspectModal;fitCollectionPopup();requestAnimationFrame(fitCollectionPopup);
}
// Part 5: music remains OFF by default; the existing engine SFX switch remains ON by default.
// Save user choices without coupling BGM to the card / battle / coin sound effect setting.
const GL_S0_MUSIC_STORAGE_KEY='grandis_legacy_s0_background_music_v1';
// RC36: the approved ceiling is 45% of the original music-file gain.
// The on-screen 0-100% slider is relative to this ceiling (50% = .225).
const GL_S0_MUSIC_BASE_GAIN=.45;
const GL_S0_MUSIC_VOLUME_KEY='grandis_legacy_s0_background_music_relative_volume_v2';
const GL_S0_MUSIC_OLD_VOLUME_KEY='grandis_legacy_s0_background_music_volume_v1';
let glMusicEnabled=false,glMusicVolume=100;
try{
  glMusicEnabled=window.localStorage?.getItem(GL_S0_MUSIC_STORAGE_KEY)==='on';
  const stored=window.localStorage?.getItem(GL_S0_MUSIC_VOLUME_KEY);
  if(stored!==null&&stored!==undefined&&stored!==''){
    glMusicVolume=Math.max(0,Math.min(100,Math.round(Number(stored)||0)));
  }else{
    // One-time migration: RC35.4/5 stored the percentage of raw file gain.
    // Preserve lower user-selected levels, capping loud settings at the baseline.
    const previous=window.localStorage?.getItem(GL_S0_MUSIC_OLD_VOLUME_KEY);
    if(previous!==null&&previous!==undefined&&previous!==''){
      const oldGain=Math.max(0,Math.min(100,Number(previous)||0))/100;
      glMusicVolume=Math.max(0,Math.min(100,Math.round(oldGain/GL_S0_MUSIC_BASE_GAIN*100)));
    }
    window.localStorage?.setItem(GL_S0_MUSIC_VOLUME_KEY,String(glMusicVolume));
  }
}catch(_){}
const glBackgroundMusic=(typeof Audio==='function')?new Audio('/engine/assets/audio/Tavern Quest.mp3'):null;
function glAppliedMusicGain(){return GL_S0_MUSIC_BASE_GAIN*(glMusicVolume/100);}
if(glBackgroundMusic){glBackgroundMusic.loop=true;glBackgroundMusic.volume=glAppliedMusicGain();glBackgroundMusic.preload='none'}
function setS0MusicVolume(percent){
  glMusicVolume=Math.max(0,Math.min(100,Math.round(Number(percent)||0)));
  if(glBackgroundMusic)glBackgroundMusic.volume=glAppliedMusicGain();
  if(musicVolumeSlider)musicVolumeSlider.value=String(glMusicVolume);
  if(musicVolumeValue)musicVolumeValue.textContent=glMusicVolume+'%';
  try{window.localStorage?.setItem(GL_S0_MUSIC_VOLUME_KEY,String(glMusicVolume))}catch(_){}
}
function glMusicGameplayActive(){
  // Website/standalone PvP must follow the server's match lifecycle. Music is
  // exclusively local UI and is NEVER sent over WebSocket or used as an intent.
  const game=st();
  if(window.GL_APP_MODE==='PVP'){
    const net=window.GL_S0_PVP_NETWORK?.state;
    return !!game && !game.gameOver && net?.status==='started' &&
      !coinOverlay.classList.contains('open') && !openingPresentationActive &&
      !appRoot?.classList.contains('gl-lobby-hidden') &&
      // The initial snapshot arrives before the opening animation begins.
      // Hold music until that presentation finishes. Reconnected players
      // can start from a later authoritative revision without replaying it.
      (presentationPrimed || Number(net.revision)>2 || net.role==='spectator');
  }
  return !!game && !game.gameOver && !lobbyIsOpen &&
    !coinOverlay.classList.contains('open') && !openingPresentationActive &&
    matchStartedAt>0;
}
function syncS0MusicForGameState(){
  if(!glBackgroundMusic)return;
  if(!glMusicEnabled||!glMusicGameplayActive()){
    if(!glBackgroundMusic.paused)glBackgroundMusic.pause();
    return;
  }
  if(glBackgroundMusic.paused){
    try{const p=glBackgroundMusic.play();if(p&&typeof p.catch==='function')p.catch(()=>{});}catch(_){}
  }
}
function playS0BackgroundMusic(){syncS0MusicForGameState();}
window.addEventListener('pagehide',()=>{if(glBackgroundMusic&&!glBackgroundMusic.paused)glBackgroundMusic.pause()});
function setS0MusicEnabled(enabled){
  glMusicEnabled=!!enabled;
  try{window.localStorage?.setItem(GL_S0_MUSIC_STORAGE_KEY,glMusicEnabled?'on':'off')}catch(_){}
  if(musicSwitch)musicSwitch.checked=glMusicEnabled;
  syncS0MusicForGameState();
}
function closeSoundSettings(){if(!soundPanel||!soundBtn)return;soundPanel.hidden=true;soundBtn.setAttribute('aria-expanded','false')}
function syncSoundButton(){
  // Invoked by the existing battlefield renderer after every committed snapshot.
  // This keeps music in lockstep with server lifecycle without changing gameplay.
  syncS0MusicForGameState();
  if(!soundBtn)return;
  soundBtn.textContent='Sound';
  if(musicSwitch)musicSwitch.checked=glMusicEnabled;
  if(musicVolumeSlider)musicVolumeSlider.value=String(glMusicVolume);
  if(musicVolumeValue)musicVolumeValue.textContent=glMusicVolume+'%';
  if(sfxSwitch)sfxSwitch.checked=E()?.getSoundEnabled?.()!==false;
}
function initSoundSettings(){
  if(!soundBtn||!soundPanel)return;
  soundBtn.onclick=e=>{e.stopPropagation();const open=soundPanel.hidden;soundPanel.hidden=!open;soundBtn.setAttribute('aria-expanded',open?'true':'false')};
  musicSwitch.onchange=()=>setS0MusicEnabled(musicSwitch.checked);
  if(musicVolumeSlider)musicVolumeSlider.oninput=()=>setS0MusicVolume(musicVolumeSlider.value);
  sfxSwitch.onchange=()=>{E()?.setSoundEnabled?.(sfxSwitch.checked);syncSoundButton()};
  document.addEventListener('pointerdown',e=>{if(!soundControl.contains(e.target))closeSoundSettings()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!soundPanel.hidden)closeSoundSettings()});
  // If a stored ON setting encounters browser autoplay blocking, a real gesture can unlock it.
  document.addEventListener('pointerdown',playS0BackgroundMusic,{passive:true});
  syncSoundButton();
}

function closeLobbyProgression(){progressionOverlay.classList.remove('open');progressionOverlay.querySelector('.gl-progression-row').innerHTML='';}
progressionOverlay.querySelector('.gl-progression-close').onclick=closeLobbyProgression;
progressionOverlay.addEventListener('click',e=>{if(e.target===progressionOverlay)closeLobbyProgression()});
function openLobbyHeroProgression(side,rankOneId){
  const data=E()?.getHeroProgression?.(side,rankOneId),ids=(data?.ids||[]).slice(0,3);
  if(ids.length<3){lobbyErrorText='The selected Hero package is incomplete.';renderLobby();return;}
  // Deck Builder v1.58 Hero Review + inline HERO LINEAGES footer, not a second progression modal.
  closeLobbyProgression();
  openCardReview(ids[0],{lobbyLineageIds:ids});
}
function deckFormationHtml(side){
  const view=E()?.getLobbyFormationView?.(side)||{rank:1,lanes:{}},parts=[];
  laneOrder.forEach((lane,index)=>{const row=view.lanes?.[lane]||{},id=row.previewId||row.rankOneId||'',v=cv(id),r1=row.rankOneId||id;parts.push('<article class="gl-lobby-hero"><button type="button" data-lobby-progression-side="'+esc(side)+'" data-lobby-progression="'+esc(r1)+'" aria-label="View '+esc(lane)+' Hero Progression">'+(id?'<img src="'+art(id)+'" alt="'+esc(v?.name||id)+'">':'<span class="gl-lobby-hero-empty">—</span>')+'</button><small>'+(lane.charAt(0)+lane.slice(1).toLowerCase())+'</small></article>');if(index<laneOrder.length-1){const next=laneOrder[index+1];parts.push('<button class="gl-lobby-swap" type="button" data-lobby-swap-side="'+esc(side)+'" data-lobby-swap-left="'+lane+'" data-lobby-swap-right="'+next+'" aria-label="Swap '+lane+' and '+next+'"><img src="/engine/assets/lobby/Swap.webp" alt="" aria-hidden="true"></button>')}});
  return '<div class="gl-lobby-formation">'+parts.join('')+'</div><div class="gl-lobby-rank-control" data-lobby-rank-side="'+esc(side)+'"><button type="button" data-lobby-rank-delta="-1" data-lobby-rank-side="'+esc(side)+'" aria-label="Previous rank">‹</button><strong>RANK '+['I','II','III'][Math.max(1,Math.min(3,Number(view.rank||1)))-1]+'</strong><button type="button" data-lobby-rank-delta="1" data-lobby-rank-side="'+esc(side)+'" aria-label="Next rank">›</button></div>';
}
function renderLobby(){
  if(!lobbyIsOpen){lobbyOverlay.classList.remove('open');return}
  lobbyOverlay.classList.add('open');appRoot?.classList.add('gl-lobby-hidden');
  const opts=B()?.getStarterDeckOptions?.()||{},state=E()?.getDeckSetupState?.()||{},keys=Object.keys(opts);
  const host=document.getElementById('glLobbyDecks'),err=document.getElementById('glLobbyError');if(!host||!err)return;err.textContent=lobbyErrorText||'';err.classList.toggle('show',!!lobbyErrorText);
  const sideBlock=(side,data)=>{const selected=state.selectedDeckKey?.[side]||keys[0]||'',imported=selected==='IMPORTED',optionHtml=keys.map(k=>'<option value="'+esc(k)+'" '+(selected===k?'selected':'')+'>'+esc(opts[k]?.label||k)+'</option>').join('')+(imported?'<option value="IMPORTED" selected>'+esc(data?.deck_name||'Imported Deck')+'</option>':'');return '<section class="gl-lobby-deck" data-lobby-side="'+side+'"><header><h2>'+(side==='PLAYER'?'Player Deck':'AI Deck')+'</h2><span class="gl-lobby-valid">VALID</span></header><div class="gl-lobby-picker"><select aria-label="'+(side==='PLAYER'?'Player':'AI')+' deck selector" data-lobby-select="'+side+'">'+optionHtml+'</select><button type="button" data-lobby-import="'+side+'">Import Deck</button><input type="file" data-lobby-file="'+side+'" accept="application/json,.json" hidden></div>'+deckFormationHtml(side)+'</section>'};
  host.innerHTML=sideBlock('PLAYER',state.player)+sideBlock('AI',state.ai);
  host.querySelectorAll('[data-lobby-select]').forEach(sel=>sel.onchange=()=>{const side=sel.dataset.lobbySelect,r=E().selectDeck?.(side,sel.value);if(!r?.ok)lobbyErrorText=r?.error||'Could not select deck.';else lobbyErrorText='';renderLobby()});
  host.querySelectorAll('[data-lobby-import]').forEach(btn=>btn.onclick=()=>host.querySelector('[data-lobby-file="'+btn.dataset.lobbyImport+'"]')?.click());
  host.querySelectorAll('[data-lobby-file]').forEach(inp=>inp.onchange=()=>{const f=inp.files?.[0];if(!f)return;const side=inp.dataset.lobbyFile,reader=new FileReader();reader.onload=()=>{try{const raw=JSON.parse(String(reader.result||'')),r=E().importDeck?.(side,raw);if(!r?.ok)throw new Error(r?.error||'Invalid deck file.');lobbyErrorText='';renderLobby()}catch(err){lobbyErrorText=String(err?.message||err);renderLobby()}};reader.onerror=()=>{lobbyErrorText='Could not read the selected deck file.';renderLobby()};reader.readAsText(f);inp.value=''});
  host.querySelectorAll('[data-lobby-swap-left]').forEach(btn=>btn.onclick=()=>{E().swapLobbyFormation?.(btn.dataset.lobbySwapSide,btn.dataset.lobbySwapLeft,btn.dataset.lobbySwapRight);renderLobby()});
  host.querySelectorAll('[data-lobby-rank-delta]').forEach(btn=>btn.onclick=()=>{E().cycleLobbyRank?.(btn.dataset.lobbyRankSide,Number(btn.dataset.lobbyRankDelta||0));renderLobby()});
  host.querySelectorAll('[data-lobby-progression]').forEach(btn=>btn.onclick=()=>openLobbyHeroProgression(btn.dataset.lobbyProgressionSide,btn.dataset.lobbyProgression));
  document.getElementById('glLobbyStart').onclick=startMatchFromLobby;
}
const coinFaceThumbs=Object.freeze({"HEADS":"data:image/webp;base64,UklGRuwlAABXRUJQVlA4WAoAAAAQAAAAvwAAvwAAQUxQSJMHAAABoDxtfyLH+aRWLfPauyFPmPkYO8x4Nod2y76Gk3+AOcZULdzCzIwnZmZOzE7Mdo+kqlZPe6ZH+pxjREgCADRuG44gIYTddvMVC3jDFxRSKQGHywv1TTd0PfL2578MTcxpa/XcxNAvn7/zSPf1jQ2FZemdVEqCCopIpTZQU9/R/ep3E7YCnPj21Z7Ohlo4VJEgATL9Nzyopee9MZtGXSwWtTamFIzRqV2xaRx/t6floJJdJjBfAqi98J5P5lO/oDgualPJh9HFOE7t1/zH9164xSnCnh5FAOq2PTliEyzGRWNzQpPsok1w9Kltdam9D9VeAahpf27SWqtjbWzOaJJdTTxNPtteA0AFaC4jACftGHB+y/l757cZ53Zgx6muIcNrbex8N1tTXcW7nRsT1zKs1gE3/ekOE8ZWHUt2/s+b9g+nIZLWIX2Tib223qBOzCf6jkoaIoyjxSG909Zm2/thbu3cjoMDOIIkFnveMVXa8q8xceceQOT5rOVXDyZ+Ui0PG4mbgauWJ5N81p73SbaFnwafnJ9M8vRoJ1G4v9TC78b9dZDST+32Yau19R61tgMdiUsPfe7/dKK1QWDR2uf2982lBFqHF5nl/aThVsAnK4U1OzO0wSh3rIHyiI/7tCKtt8fwz47zhYRE26SNbXAY28k2SOGHj1szzQKzutUHFxHWPp5pFpzVk+sQVd1H4YMssxCtPipAVdv/r45Dpl8T91XlU0eyOUwXI6dCVZHPmXH+Q6eZc6CqxhfOWW2DR23nLoSqFs87ZkDzCVVnNMUkKBmsAp8865gFzZycO0U4dtQxDxo7NucTqETdb8mGiGDR/l6AzPVSce3HjrnQR2ukyPPZ0tM2tmQwtk9B5UYKt9oFSwcX7K1QuXFLus2n2ZoTRThqWhtGYPT0Ubk4F3LVl1ke2Dj4YpUUeeh2pXWcVLugctA1O+ZFTRWrpNhnTGteoPVYnZCVypdKjVjZPIeoQt6e1jFTXVYRSbHXSPa2OG1qfC8hK5EPOR078SCiCvisUuZmc1bZJOSyLznCl8vLPXsqXOGYIV0JVaasGdGaIWg9skXI8sbvdJvgKO4sa1iK/aayNsFuCzP7C1mO3JU1zm8L/WUIKQ6dc5KkME4sLvvdOG8hxT4TJpE8xfQ+iwmFm5xkKm5cRAixbsBJpmJgPUS27Ei8UMWi7YDKPud/ZNiC+UiITC8nWW3Jorb1iLLPmTFbiO2uDBDYOGINWzB2ZBNEqXVr2pqtcZsoMZZ43jAG8zxkSX+vKdfn253aK01KbHN9xt1t6W6Ep03MGGLzFKJUf9OY6zPujiWTnbzIaksZtb3ICYVum/Q5d7uRDAj5Ge+Pz6WAxIELljbOHwSp0JL2ytlpK5RCr41ZQ2x7oQTeY/7xPgRq/rOGNRj7bw1Q75g3NQCdboT3QAfQwx26gVedJW/DV7HsO6t5g7bfLy9McDeZKNSnWsQb9U2uz7zbfL2zZG54fRd76HqUPTzyNnv125+zh89/sdRdGfvLIHsYnLDkcXKOPcylrLkbLwH4P18Y/iaT7GGC/3mT/3UL/+vGt+hftz/C/r7p0S720M3/uUEze3XTCfSfm/F/brn8e/LPjZfxf26Pbu7fm/QAHdyhcwn43hA1/1rDm/+rgcD7zL83fw+C/3sLCq3MP1qgJA6a522ycCAkhPyc93tTn0mRem/NxLy/9Vf83xtcAt7bdOIp1u/NPo1oaXhvWTJ/b1xwf2//BUgg3W0jvW4ivfIpNZnzupWNENzXDe3OXvdUz3jd1kmZKxeFYLxuTi4t6xaxnu+60XVCLLJs+ka263Zvglp03fQ013XTE/sIyX3d+n2IgMXE/jM8hdFzhwoJ8BbF9DmzHMEzbsbU/kKWGbekyHL8LkRAOWLLMM24MbVlBu5RuJJ73B4IuZxk3KSvlkvBPW7VORUF3nrQxvz4IUQVxW0b5xe3bSQVt60CcRm/uHnbKw789xy7uIUvVRo4Uoo6dnEjU9e7FYombnE7mxHRj5uaS9zaL3jFrf1ylRRLW9zgrDAsMSddC9TSGDcbQuFJRnHLn84zp52Qaz7iEzf+47W5JgGSKPxui1z4tzrIvPMmjJHJm3AcovzzVsxYzYNnT4GinzeEft4W+nlz6OctqmreqNAptqOnVjnx1fHB5+367biqJx4rfGTjkPmDfaGqnrdu3ZNB561bi4h+3kDqeRvbIYU3eTM/CzJv5vFeJf5csyOxCsxs5xoo7/LGxiYg7UgbIL3L2/tcogxG+/T+HmavjoCOgVDyJg9vByI/81bX3W+9n2QS7f0FSAkvUQHnB5I3PPI6b/tVA37nbR+8ejki6Xne/D3unLA2Nn62pu7YE4gCqFvg4B3zftYtMN13CKBEGHUjHNU/4V/dCJOuFYlw6nbY/2bv6nY4ILzKIzZ2vudl3RQBNRSAU3d6UrfGSXAt1nWDPFdSN0jYdZs8NVqtuk1GSus2Cb9uli0X3ftx/nWzfHLvRbXpulmI1C3z7nhudcu819t6cEndMmTqxqlt6OyptG6c717t6sisG4cKZtbt09B4ffcj76Tq9jFZdft03dDUUFieUbePNxoAAFZQOCAyHgAAcGoAnQEqwADAAD49GopDoiGhFXl+eCADxLQG4sxAAxvnLfwvYRXP8J/a/3G9mis/2L+t/rD+7+33tx7B83vxj9w8+HoI/SfsAfqz+vHraeoD90vUB+2P7q+9L/jPVV/hfUC/qf+36x391PYJ/mf+19OH9xvg3/rf/K/cj/7fBv/mv///3fcA///qAcLH/VPxd8Jf7V+XPiX+kftX5U/2r/qaS38e+2f4r+0fuB8Y/5f/geBfAC/FP5J/iv6x+0v5PfS58p2Umx/5H0AvaT6r/rf7t+7H+A9Kz/A9Cfst/u/cA/of9R/1X5r/2/nN/TvoA+wH+c/2z/kf5n3Yv5X/tf4j/T/ub7Wfzj++f9r/F/535Bv5d/Tf99/ff8X/7P8v/////93/sZ/YP//+55+uX/zcQfPupkqETtijd5Q/7veHVs7c5ak+x2oaijRwDi8CG/KdhqkTCf5C9aUPB6NbwLbF/MRFMFd7r9hnEX4PIpJNyE3f/Ta9XWQt2mdj73SgSKTbqqAKm4jYKSkNV6NOLzELZUr9b6RstMPqyC//RKIStbZSxeSVd8xlz0EAezzeslnUTHczYPtaahaJrOqWaNpvy5d+pz3zpR/UeIhIpGLE4fWNWT8UsdS3QsMea6tncHVedTqK8eQ0OeLYI7R0B1ZsWVouh08/XXIMZYEfZMLesF1GqoW957FfTNUJXzL0PpH3dmK5ehZkYeLF23czSf2YTLY2vL1H1amaKxGK+23Oe6YYwRPWg6slxXJQiu2RuDYrt6+jsrhgp6KfyYvth4d/sDdwjzfAv+g+mdlTdC9KYyObRDRQCitkXt5T5v5QEriU2Jxg/r1hrr8h7s8RPxGn+a3n/aI0epEL6o3ecNySK0ZMUPH3TX5dpHrZeXlhMlWXR/h3k2geGYEq8H/7lWkue/UJoNmOK3fBFH4fmT8Fo8u5qv1Uvbg8ycxGWk7dqNyx0wcm8R0I1y9eFX5YGWq3TwxsslLM51Ncz8oCdUHbs1kdq5u14HTjdgSUdELs4xvxWduPixgVNhJn1rbrrW/x4vut33AiYo58Ihimyj4Wx3PX7EBslJ4NhVSsrEn1f+XhSG2S9gViAGEBWD+Lp7JYqc6SGUZP6/yq/oyeF1JlI6l6G23Z2xEeUvAA/vaRomf+DicTV02wG4Oz+Sy4EfhQ7dfsGDYSSjdu8+U/C+tcfi1ppz7pgu0BRJf8XYApmhNMVbAnaX8o5VMFNqWKjW/PPYnuGi70iGG/waoEAPnnLXMWC41l8gk57Y8ibuf2fEXHQl1Vb1ZSDYdu8dUmdVyTaLMQ96tbkBE6XcGP+KGOkDM2klRDp0klx0ImnTkp9+H4+wtgKQe78wm3uAZmqmqZuuWCQ8TQuum1pjXCECwewJgmoJcEI2lOisiTSOlAS1uNFpTxeQN+BAgNydLLL7TID3AdQBuT6Ym4opqkkraPdVVY07K7FRQDZx/TaI7OLlMkSVZ8ghWaFYbCaJ7cJ+BAoj5KKXWUsex8VPxxH0S0TmQHqMk+USBHaGA3D3N8VK6KytEwTzmsShn9ThR5ciY3GswOk+3cc/qdR7tGVmAl9+gL6j02DYXy2UAnSZZSytQ5kZQLQljqg4xpnnn3nwrpyOd5krWC8YXjT2BTJxIT+1DiEz6Vu5VUTRJhlUkXrAB1IxNnhbk/4T3b93/iJS2KXo0eu8UJ/mAB9prg8sMIhMjSvwUUii/erKyStfnSPRLEdRBkozMmQhR/xJ2ExPydrA8tkYscCBcLgDYTrf9VpaNzbkcDjDJghwihzbSmuGSVHhMWIlMBv6v4Ux5DWYloE90VgaJ90A405l5/irdZyh1EUWbugGVi8khSEA3rgW/lL3YCR/8YdKCyyhB2lx/8iDoFgGlqKfln1nrxLLUB5kCqdlOi9xfFWb2lQDFVzfr+RDL/OkpL96+wUiPz4ejdz1B2OVk9pOufrc2gKN1NPU7ihrlTG2Se9CARdgg55/keg5apaZAACM95WLVe/oYiIgcS7C5B/kQy+s4wvGWa36hRzSCnWKAqbDCjPe9ZKHgsuqSrbOP1tnaYa5OF+5qVF3VplreeNo7PsnxLVhCQB++iUHif4HnkOjw9bL7754Z7TG5FIwx7NOYtmtJPggvyWwu8nt6XgIMZWo/PpOAIbNzBHhpejV/Xsd0ifMzGmyG7lUp+VULqbMI/VxhrnooCfn+IbXzkMNRn2NQst32OxUaCI0Zybn2W7sf72iOJylS/qgtHm+2NhlpCKf33MaAneRnbX2MC9WnIGdYFhmBl9/wK5+XW3hnneYI/gEEPFrNEZ5T97NmdmfB+3G/FlAybF0IYUidV4+GQaykPvbiqccqYhHjNSpmetvIxZsGqTU5IO3/lVvtWVBnzeILspHCYm31gmocJfyr/4L2OdPFygX1aGbomSRC+NDyQX7lL7GSyZNTsbMmyPeyWGswdiXcNVIqKeSoxI4TUV5rG4GonjsFnFiRxPLYM0Pb4OkkLaJFbgsFJobFQVvji1Kg6UlU1YbTMD0dQRTRUsoo4t6eMVVNnv/O7YlDRllcQyEYufURWhdS0g6/+/QXMF2PYdmo5suQiPywjR9umzw0ZQs8p8yDtVPTNw3rCbdWNezfHMdAfOCUlEw1TonzIY183ArZom4eVIzwCsWZNlfGoyU/iPXnpFXtpb3jcsr8k0UIMt0kqsGUZjubWKOeut33zXzBtzjJXX/FNPCxR+QszAUA0nZFPfbYib4kUw3f/8TFO8srhj+z9C+dc1me7K1bO2RpPIIWcpyNzjMlg67PCPJ2M34ETp5cgT2jt8jP5IFCbd2/5uRBIXVWEZaRhIAj02P4AGEf9GLbeG/NnEsWq1iIImvYc0PqP5xe34d70ScRwv/xl5v7Ayn62R+cYm2pj+XKz/OzsVvToQAwLuHH80JoymWK5+JB5hyFech+kH0ClJvID6tgogmAD5DJrPF/01RcPRSSoPuQdPVwGXdcO1uCnRPIZduV9ia3/ybTrtTpZvkdeU3xOYQrsnoETjJPVcbPr1i3+eAszu9IMV1AJ6pS29/Zb7czA7SkiYsfmcQtxUo+h3cVQqYcjSHbob6qcWYWgfAiin/OZVJxu7OdK44A/IbFLZmFsTBzsXyROooxEvit/TRRb4/px/CCH70ljWhGQi3qXuTqOlBgc95DlT2499EP+uAmAhfq+e/IxHr8b/sZ1/VUWG3n/1Dz3fkhqyz2VGvQmO1hj1EChlp9wFwaUbYP2HIHgb4DLzSgBXMTS3/HCPj1iZyJGC1VzrFK6CEo6/kI1B1Wis+q0pb4Yr2r4cFTBG+C3vmP3DdE3Yufj9vWTdllYxoTWlPrz/8A5zbutN/p0HKUFsQHPkcNRh9nbL74IVskrqbVPTNcbHZ+r9UsBHmZuT5n/Qd7Ro91aztRToEk8C8RCDMHIIK4LG41X5sdcP75eo4ooiFfkDPu+SV765lBUqGlRsoL5QH58GlGgr7ZX2R+fdwnVIaWh0YX3IvG98vjNY91zD1YtHZ83vc/RPCvKUv2FT5WatWke2M1IFU/h9N4Kjf0lI8Xmmb3MFwkbaHLZLwIhotnDnYOqhWI87789nv+385LfWyCFvxp6qg5AZ3BpQhTxt9Ze8HM/YfN78tgfgqR6guwYSM7yJxmKb72gUQxpjGCdQ2SClXffyTvOaWxR+bkv2OG8iiFi7z9aZyzoIeSJGLVlf0z8Jh3T9i1oM9NHvLwJXvq2L37OZi3chkEW+SzT9uMQLsIONX/V5c2GZi+bk2xCAq/xXzDHwbPwIbUKtcLEG0NBJKfrsztAlbx4ywIvTAdKQOoMwdFKB01vm2wL77e4MLX8q5bvuW8tV8ogtHfYthMZhYdpXnA496uZvhJGul3aP490/4eizsWGZOUtMS/e3AzEYYGyXv8XIwr81Q/Qf71+v1gLZwYlYR8RfHA6qbvh5cyFSrPtnYWOWyspGqU4zVWshaEOykh4Ut84HsRMWzPU1c6JzFLar8qryURVIflDiqpmTsCnNn+TwhJnBEY3fXiLm55uQ/HE3FAzW6NjOq98DkOzq2I6bq7R1w3hrzxmsBTTBYR2ytJgjgX8KhZUbR5weKt2SXOcG8Z4fG+4r1fPV6NtJr4tvpNG+GVGjTdQAOS9IXpvH8stWOP9+e0VEFfh1xO06uTDttftWuECqlU8YujhFQovUjinZqNVM+kfrP/H6nhqT2XxKtvD5oLD/dQBgCOlcQeF3LE/G+2dHNgM+wL2UapP8YbHbMzY60iNzuxA5p2bdvpqaFF/HzwCwS/GRV30Hc/Xobii6L3XucRL1LzkYaupfH/Lt/txiyrTvzK+UdcBXQgo9a3Z9Kge2JXasvPQ4sFoa0zezn4FXez0yc02JMd3V/h2P4m0NaS2qg+1a9CP4EGZg4R7RiTGv2MsePkg3F0A+VeWUiY8NuIUqCyp08dK8hNn8fjcxd3kZK+4s91RmDOLa3ow55RtBEuq9dR//OgdByAsgSlgw2+AHYHyvJHmpRgmaj1XQVP/dQUzHckJzSvaRqUJVxrzZvDNMO5CNQpYSvIKneO0v2ReqODHf4jr7BOmvqlzLkgunQTLx3Z9R+4xrTECS6Nd3tmwzxvtBoRaxx+Gn/SEt5zHRweqKm782DPu4nIMwGzun4BitLtdNHb6k/RHQaZjae4CfRiPcfQs/dLheOS7XN6E81c3vuMm0E/uDG9W+sTwp9LX9Re+dmyXn8W3d6xemGSylIDI+jM4/Pcu+/EShr777iyiuhzwpSU5/B+hjNv/5GQGYTD6O3StmP8p2afoCVGsJjrFCO6SQ10q9RJvvvpW0omTUcOYpl4ci/H8ydWyDtISiNX4HDCurZP/7BD+LnGDLXWnDMAB0D/ywCJibaeVfrmeveDdREGnIXehrAF28U05WVisuLX0gmfR7ELbuiUwvEerkxMI62i7P9ihJ15jKkvFL0MtrHb2yR2s0kbLzOoMEf/KyU8jSCl49dtDQDjg/ZYQHu31wjaoSJpyCQGJozlYg6YyzxQ3+Uo1iMmkshSIduEWXlHJMluZY8tiN5y7j3lITmErtG4rkyYHbuYnCPFV2SQXMoZk1BKS6a3gSDAZ7jB70tT7IHVYb48WVYIUEPuBsB7RZr/1cJLs1vyACGx5SBhe2g6R34UAwwwIknh+IPdQ8bLuwoawrAxfkJzHXWE+oZjziDFWuSA/Y28zVtct/iopQcZlaVkX13AvW79zhxNv7Cp7rAK1n71zM75tewvT1vdHJvqwP5nqaMnssT1XKDRMS8SMlMWCCWjICUJuwXZalOJiigOukMXwARRaYttTfwOFtIqB8qVOSnajQD01APt0flI96DMcngEAVHfWIMB5nz6AKqLHms89j0ztWUzF59BK1PRLMaN80RCYPr0jSGQhYfl0CcxPi0d2JOlNqIl7rznlmvnPaMGmUzQ/888Z/P8ax/ZS6+SxRSheXA3/4OIfdwQpzPP8yTLqW2kks6II9lODnMdxaJC0mJvDVCE8jdVSDfkpjV9AxAC7g2Qm9sOEu7JWZFoGSJ3ziYwPGzZzcHI2iIxCuzANhxDiKs3Nm0W39zQnAzmOv5YjOJOriwTElgDxjnRB9QagbCLl7KqGR7Ze8jNgt1voQTAWRWxxyh+HHEW0csNtr5QOyaojprwwYqOhFdXQMJ8n49cJfWWumD31neMsmN/NxIYM2UjewFu8hrIJo+DPAvff0JPBhdncrZ/2pgb7CQzencI4uqkHEcxhDHeJwwwsn+wNDeyY1NnYfN7YtZClbQ8KRe0+3mrK83QPjlnEnawkf7v8r0z1I4/eMbz/00fAe+xN7YqRz+m3qEqBv3i5PUuYQkFKmF1d+p7jRGRHYbPmpYU8fX8E5PXHw59Kaez/hX2YZVm80yMnmPJ48jY1Y0ZP3WHn5ThSLh9P5m3t2vCudVrWMIjH+zQONxwmNajKABNjWPvEyTXHAaN7c3Ciz+1wBmgTHQ5oLlKYsbqWZFPq7emEY3A3x2KKX13WFaV/r8NcrVGFQxKTF0hliz2XvATm0ieetenfhptnH/fGvYYPDmAfjKg5Yyc6dYdeEhIK9zMwef6ArCmcpV42KRdFSBl2D74un5AvOw/mwQdp42iXHEuQd5TmBPETE9i+k0X3VRhrCQpGrNz4TK6i3vjSSy3J8LM8lUYvgs2HMGDZUKm6dtAhH+bde8CW+A1d4t6kfcP0X/r2ZdWe2jQzdrw7RN4MD126wHX/IpI436Q/K9vOV8QDCIvegdPYPeMHsDJuX2ErJ30Quica08begAr4AD+uaJ+k4Z+OmkodSIpXj2yC+/Fv5kdxC1wgZ032kgqROA+1GRF7LFAHq1v42mLM+ntu37VfduirUSX6t6VCwjTv0RK2Ka8dBOB9IPJsVtpKEzH2cO6+kNHfsjx/AiyoJMcOM2Ujf/ppXQsQ9U8XyUC+KJNXFbWMosF8xjwreZ+VbwDSK3fUh8uQIhsH9Ki5Yl4mOE3LaKQoxEhj0dqqm2lo19ncy56AfUgvIoy8f7Q0Uh1g4hKXIt3D94nQtt4fhOIS92bmoZQq+Ya+SGVJa20TN+583qQaTyxMfsBzwt8bHNy/2HrC/mwJpA76FmCyXUJQdFXL3IbJPnxcjQHZBgnax+4Ss/mN5xdcdFG8mrckABheTq+uHz7yYLPIVNZvReprVQ+7yO2MxbywB29cGcBQnmI1VbnEhem8UoK/yS325Q6HG9Pv/mArIF6l6+Hjmusjm1GryMCASyXgUOVB9Th5Q11dLxMHO+bDRXXShmDUTpwoGTR6hx8T56p9VC1zP1gQjgVTdzzD1iHlx71VuZgE8B9c0mpz8wZt4ucoPS8gZeCzxlN8YaIycXca0BE+cNbLXfZWIUkFRrk00RVHJtLBngM+cAbToeMXuZWOOnYUMjP17MQNwEHn4wpzVeuLXuhrhKRMfQuQtqxtKU3OMUS53YO87+1AFNqMM/KXeRxZhl9gSlOctX/HvcWhNz0PFKowCRqEgL4dgiqr17+8JKhBTSqj75qBkqkz/8Lcft26GSr+Yhpz0Ood/PQSD7ecFFj1mMbQ2jxYCyl/1Teo0ep3kvntddhpiY1FoRfW6Gc1s2u/N2t1OSvLjEOLk+lodS1sjtWRHLuvWmFDwnhnQ3x7ze4ocYMWLgE6aNa60C03v49xPp45gYp3gurYH44RlMuY3OgYj3TRcvAvoWPj/TBGCcgl9QN3UE8un/51g4yPAJcWfos1e+Kw0ssZ/HlOfjg0VkoxacTzXVUQLBJlt2/aj27DMhksVbxIbFo4JzDdkXHZ7h7D1lD6W3pRbGiehHpJS13qQo41QR/ZAx9mNj1mEiW6R6Lr/Yi5irAYClCCo2djHZ1b4hGykKxC0UuVH+uw7kC+GGzVfT/8tr4NfguXAZ0zHDxCOwmuKZXz6pXDRPVCKVG2LFFR6PqVO3gct/kPFKVksIPAlAAS40YA5Wf4L6l5oNVt0bR9ConHLa2EFV6Rs+mXdmtCwTfTGru0ByYmROA9kkXzAEEo6E0kdZXRbwPtTbuXI2/mLSATwzLDlKFKNEpZIKjd84RzHdsDn4FDB188EDa1VWVGMmoroGM0PObTHOHG9XVOoeuMRE4byhZvabJMfEG9dCpw2wbymBF4PHM3/2igL3JtCS/4nsXqiaTybsrkPjU2P+KPIvRqtuP8qlghFxpZtzGe2lzIAC42XJ4+mTnVL1TSZmI5rTb+R6GuzvDgJJQ95jX9/6juTc4RqKzxNXE00hbRRxstS4l0qnx5sPnXp6q7NUY9yb80UWGNy84v9nmX+zWVy3l3eY3OAvrN54T/O3uffGzqDs6M8iubpVKoAbawrFKNDXhw+Xp+hO15hZSu6RrR4LRQobVO8qYVSgbEmDLwkf4UPvSLDJJMtCPBALXdCB0Yjd/Ci0xarYSc759wlIMJhVnPI8HrqQa4pF9+u8OugQUNFTeLb+1H9A5Jzk+pHWgMmCpOYLDt3jKbEgcVXjxF7B3xx6dMk9+5tVTCEPu/ik+T5Zs5oAWA5NV2+f4mu0U+J9eZAI1TaP0wxteHOQ5dnz5vbGWk7sDjle5+oyq4BC42zKSEg7Ggn8Ik2qWtm+Q95pPWZ8EkAvFOfxehsIt9Ix0GtzeGo7Ghpv2IQraBbQzdAMEdLI6mx2mmoPe/fxdMTzNHeRaRUR1M+/UnduQ2D1Zf1igfq0KUeaqIN3oSF0WBSLbR5q1Uvzc7V3JkfOnI3S1s24HNiGNL/mcSR+kp6wQpSnenfrkv2AYS3Cc05YIbN5Ylo/fCekHFl8WthBZLLgE29rxiQq6rpwfATQHCJXRzxLIlcKm/KGvRxiAw8uR+vJMZmSz0nO/9cNdA9ZmAVXcXPgl9W9fadzyy7hi7xCwQHq+8c6mrTDS/86i6Sbuu2iN7IK93HwVmryi/95sb1P224mVjq0ZsXhD8VQVJjMmlhershHMFRhIjkq5FixSZDTImi4+bQmb7k3TEX+PUb9TrnyLLE8IlwwUjt7XDLa6AVpvyiXLUzmwlRdRY34kCDBkJH91Q21rOqumb5Gxmr/Nxy7+a8MwAsph9T3u1VPcZfSW+pN5dEz6nZgb/zja3maXLoMXiZXUmzvzTNYgs/Yc/odbqswRHeDRrpx2xBp6Nff1ImpnpuFCWZSQPTRSxfD0tPVyZTkJJ9tRmCt6BFdQHpPxg5AXpbC0DWJkaU2XgxJiPhv/mlG7nAZQwvwDJgAG/leE7uaSkNMEo/cKqypN6cx/Xj1Kz/oLy1bM/ySIXA0hv4YJab9C5mzWd/ftk/EaJuNnfVn7PP0/deOQuKAhXkJH7P0wzlV3cx+OENkYTpWT/bCwjBtjPwVkadbxSYITQIDTyYxBsGuocqKNAq4XL+kHO2U5gvkNBO2XpKMBUdV8AdyRp7A8JtJ9FM1fcVO6oPo59TNXX1PpEOejekEukDlDONKi7sTHKzzFeG1tBAk8zPPzbbIfVLHdmihNKvV3NheafgJYpyDYPHwAoln2Rb78tHGIUCKpWgrf1STpEXGyG7qEMMLqXOgyN6wK+xdbxFmwm8tMyD7bi9nx/+LIQARiHlRNzghrtS2y3juiaL/Jl5c3JYU+SxIBc/9QPUk7hGzEq/ibfxakFi6SzJK3+nKZVVWa4BColcn+GxzA8qgMb2fJqyBjM1328BL+2Zw3SPXE1RpxvprGPK18v6OmDnBsxZqBCiiYI7AaA00S1K/0zTYoAjY9WvA4HKMA5gvD/TMbLiV7XhK9YmiUExHofZpi2Cz+SkKC+8JPbRgbzegGmzJjPjERBEtxMWr69+SDID+44GpkBgHT46OU0KazZERopnSifh32OSutZ+saTTbHgREB1TT3KSAVblcXB07htZGIkPtcWjoAtL6x6qnvwGyeFkAhX3vmzhMj6P4L7dRfFw+YzIg9eNQM92+yP81ZTFewp57eSJ8w7CWvxYWB57DEcxk1zTHLUj2+1a7QoZetz4hPo6FmYxcA+djIzd4L5u+CYP58+4tzpMW/lU9nch9/IsNa/F8CpCJT8cJy4jCRCC8CdTAdFOylqlwQ0nrZDDHJzpTaOcZt4ZJOSLJIwUSZBDdBnDPKO5RGFywHqjNU5LlnZftWgZdqyMmgf9IgbeS/fg6bLHmEojjLs/p5oHh8+MZHlgAKOKd2IMbz7HTvfIix6vMU+dBC8AYtDoue76ifCV8nscEKJP46kBrfBOqxqws+/VEicPniHwJeEQhyTmqFYav46w2gLl0H8U2i49cXCxw0J6V07+05nGUaP/28ZmxwtJmwaRZ6LtdMGl79ACTheyN22B5KlkPMg3+Lh4n7FdmeFOz8SzXxx8OIP4e2SYQgbBcNex0dMr5z4xDPHEVJl/bl9+Z3DKJDzVJ5Qbktwxiyjsj3du6sd47neGVkx8r9VxYUPZxQAnquqQ11zzhVJDwpW1PWIpwMNqH/KoaY3E3MzTA91mEiFZmEfaNx0sNUZdTKAvief9zX/x6LALosj1h8El6vb+RfUXnEVxMUvF7FuVl1yBJCpOXLR2Dbp7W1daK8nqYQT+Fmpdy58cpadie9XQMZN90N2q9yz6Niwq8Kx4Ds99cJ9K8Omk/RZsQ5Qz2WYJV85cDaicQDv0LXRUQIBzeSjEQJ5FM5gpaVaz5stVE390pHAvLAsES294eqM60jk01Ke5sROVGTKcjV7Ixlu7bAz7GKqC1qEFpTVug9PKbv1mHL7Qsgwo5HdeyLA64dCN2zTPP5Eo2E2PzhmxMEzpXncGP82rXhLMqS1JqifP21yGyt5fUYfu2ysq6suSskk8hvCTR9OuAAAAAA=","TAILS":"data:image/webp;base64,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"});
const coinFacePreloads=Object.values(coinFaceThumbs).map(src=>{const image=new Image();image.src=src;image.decode?.().catch(()=>{});return image;});
function coinFaceSrc(face){return coinFaceThumbs[String(face||'HEADS').toUpperCase()==='TAILS'?'TAILS':'HEADS'];}
function fairCoinOutcome(){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return (a[0]&1)?'TAILS':'HEADS'}catch{return Math.random()<.5?'HEADS':'TAILS'}}
function renderCoinChoice(){const body=coinOverlay.querySelector('.gl-coin-body');body.innerHTML='<p>Choose Heads or Tails. The winner chooses to go FIRST or SECOND.</p><div class="gl-coin-actions"><button type="button" data-coin-choice="HEADS"><img src="'+coinFaceSrc('HEADS')+'" alt="Heads"><span>Heads</span></button><button type="button" data-coin-choice="TAILS"><img src="'+coinFaceSrc('TAILS')+'" alt="Tails"><span>Tails</span></button></div>';body.querySelectorAll('[data-coin-choice]').forEach(btn=>btn.onclick=()=>runCoinFlip(btn.dataset.coinChoice));coinOverlay.classList.add('open')}
function runCoinFlip(choice){openingChoice=choice==='TAILS'?'TAILS':'HEADS';openingOutcome=fairCoinOutcome();openingFirstSide=openingChoice===openingOutcome?'PLAYER':'AI';const body=coinOverlay.querySelector('.gl-coin-body');let face=openingOutcome==='HEADS'?'TAILS':'HEADS';body.innerHTML='<p>Flipping the coin...</p><div class="gl-coin-flip-stage"><img src="'+coinFaceSrc(face)+'" alt="Coin"></div>';const im=body.querySelector('img');let step=0;const totalSteps=8,halfDuration=72;B()?.playOpeningCoinSound?.();const runStep=()=>{if(step>=totalSteps){im.src=coinFaceSrc(openingOutcome);im.alt=openingOutcome==='HEADS'?'Heads':'Tails';im.style.transition='none';im.style.transform='translateY(0) scaleX(1)';const text=body.querySelector('p');if(text)text.textContent=(openingOutcome==='HEADS'?'Heads':'Tails')+'!';setTimeout(renderCoinResult,1000);return}const progress=(step+1)/totalSteps,lift=Math.round(Math.sin(progress*Math.PI)*22);im.style.transition='transform '+halfDuration+'ms cubic-bezier(.45,0,.55,1)';im.style.transform='translateY(-'+lift+'px) scaleX(.04)';setTimeout(()=>{face=face==='HEADS'?'TAILS':'HEADS';im.src=coinFaceSrc(face);im.style.transition='transform '+halfDuration+'ms cubic-bezier(.2,.75,.3,1)';im.style.transform='translateY(-'+lift+'px) scaleX(1)';setTimeout(()=>{step++;runStep()},halfDuration)},halfDuration)};runStep()}
function renderCoinResult(){const body=coinOverlay.querySelector('.gl-coin-body'),won=openingFirstSide==='PLAYER';body.innerHTML='<div class="gl-coin-winner '+(won?'player-wins':'ai-wins')+'"><span>WINNER</span><strong>'+(won?'You won the coin flip':'Local AI won the coin flip')+'</strong><p>'+(won?'You will take the first turn.':'Local AI will take the first turn.')+'</p></div><div class="gl-coin-result"><div><span>Your choice</span><img src="'+coinFaceSrc(openingChoice)+'" alt="'+(openingChoice==='TAILS'?'Tails':'Heads')+'"></div><div><span>Coin result</span><img src="'+coinFaceSrc(openingOutcome)+'" alt="'+(openingOutcome==='TAILS'?'Tails':'Heads')+'"></div></div><button class="gl-coin-start" type="button">Start Game</button>';body.querySelector('.gl-coin-start').onclick=beginOpeningPresentation}
// Multiplayer coin flow reuses RC32's own coin overlay, card art, animation
// timing and audio. Only the coin outcome and next-step permission come from
// the authoritative server; never generate another browser-local result.
let s0PvpCoinKey='',s0PvpCoinAnimating=false,s0PvpCoinLatest=null;
function s0PvpCoinChoice(info={}){
  lobbyIsOpen=false;lobbyOverlay.classList.remove('open');appRoot?.classList.add('gl-lobby-hidden');
  s0PvpCoinKey='';s0PvpCoinAnimating=false;s0PvpCoinLatest=null;coinOverlay.classList.remove('gl-pvp-coin-result');
  const body=coinOverlay.querySelector('.gl-coin-body');
  body.innerHTML='<p>Choose Heads or Tails. The winner chooses to go FIRST or SECOND.</p><div class="gl-coin-actions"><button type="button" data-coin-choice="HEADS"><img src="'+coinFaceSrc('HEADS')+'" alt="Heads"><span>Heads</span></button><button type="button" data-coin-choice="TAILS"><img src="'+coinFaceSrc('TAILS')+'" alt="Tails"><span>Tails</span></button></div>';
  body.querySelectorAll('[data-coin-choice]').forEach(btn=>{
    btn.disabled=!info.canChoose;
    if(info.canChoose)btn.onclick=()=>{body.querySelectorAll('[data-coin-choice]').forEach(b=>b.disabled=true);window.GL_PVP_HOST?.chooseCoin?.(btn.dataset.coinChoice)};
  });
  coinOverlay.classList.add('open');
}
function s0PvpDrawCoinResult(info){
  if(!info)return;
  const body=coinOverlay.querySelector('.gl-coin-body');
  const won=Number(info.winnerSeat)===Number(info.localSeat),winner=won?'You won the coin flip':esc(info.winnerName||'Opponent')+' won the coin flip';
  openingChoice=info.choice==='TAILS'?'TAILS':'HEADS';openingOutcome=info.outcome==='TAILS'?'TAILS':'HEADS';
  openingFirstSide=Number(info.firstSeat)===Number(info.localSeat)?'PLAYER':'AI';
  const pending=!!info.turnOrder;
  // The lower status already tells the waiting player what is happening.
  const headline='<div class="gl-coin-winner '+(won?'player-wins':'ai-wins')+'"><span>WINNER</span><strong>'+winner+'</strong>'+
    (pending?'<p>GO '+esc(info.turnOrder)+' selected. Starting match…</p>':won?'<p>Choose whether to take the first or second turn.</p>':'')+'</div>';
  const artwork='<div class="gl-coin-result gl-coin-single-result"><img src="'+coinFaceSrc(openingOutcome)+'" alt="Coin result: '+esc(openingOutcome)+'"></div>';
  const choices=won&&!pending?'<div class="gl-coin-turn-actions"><button class="gl-coin-start" type="button" data-gl-coin-order="FIRST" '+(info.canChoose?'':'disabled')+'>GO FIRST</button><button class="gl-coin-start" type="button" data-gl-coin-order="SECOND" '+(info.canChoose?'':'disabled')+'>GO SECOND</button></div>':
    '<p class="gl-coin-pvp-waiting" role="status">'+(pending?'Preparing opening…':'Waiting for winner’s choice…')+'</p>';
  body.innerHTML=headline+artwork+choices;
  body.querySelectorAll('[data-gl-coin-order]').forEach(btn=>btn.onclick=()=>{
    if(!info.canChoose)return;
    body.querySelectorAll('[data-gl-coin-order]').forEach(b=>b.disabled=true);
    window.GL_PVP_HOST?.chooseTurnOrder?.(btn.dataset.glCoinOrder);
  });
  coinOverlay.classList.add('gl-pvp-coin-result','open');
}
function s0PvpCoinResult(info={}){
  lobbyIsOpen=false;lobbyOverlay.classList.remove('open');appRoot?.classList.add('gl-lobby-hidden');
  coinOverlay.classList.add('open');s0PvpCoinLatest=info;
  const key=String(info.choice)+'|'+String(info.outcome)+'|'+String(info.winnerSeat);
  if(key!==s0PvpCoinKey&&!s0PvpCoinAnimating){
    s0PvpCoinKey=key;s0PvpCoinAnimating=true;
    openingOutcome=info.outcome==='TAILS'?'TAILS':'HEADS';
    const body=coinOverlay.querySelector('.gl-coin-body');
    let face=openingOutcome==='HEADS'?'TAILS':'HEADS';
    body.innerHTML='<p>Flipping the coin...</p><div class="gl-coin-flip-stage"><img src="'+coinFaceSrc(face)+'" alt="Coin"></div>';
    const im=body.querySelector('img');let step=0;const totalSteps=8,halfDuration=72;
    B()?.playOpeningCoinSound?.();
    const runStep=()=>{
      if(step>=totalSteps){im.src=coinFaceSrc(openingOutcome);im.alt=openingOutcome==='HEADS'?'Heads':'Tails';im.style.transition='none';im.style.transform='translateY(0) scaleX(1)';const t=body.querySelector('p');if(t)t.textContent=openingOutcome+'!';setTimeout(()=>{s0PvpCoinAnimating=false;s0PvpDrawCoinResult(s0PvpCoinLatest);window.GL_PVP_HOST?.coinPresented?.()},1000);return}
      const progress=(step+1)/totalSteps,lift=Math.round(Math.sin(progress*Math.PI)*22);
      im.style.transition='transform '+halfDuration+'ms cubic-bezier(.45,0,.55,1)';im.style.transform='translateY(-'+lift+'px) scaleX(.04)';
      setTimeout(()=>{face=face==='HEADS'?'TAILS':'HEADS';im.src=coinFaceSrc(face);im.style.transition='transform '+halfDuration+'ms cubic-bezier(.2,.75,.3,1)';im.style.transform='translateY(-'+lift+'px) scaleX(1)';setTimeout(()=>{step++;runStep()},halfDuration)},halfDuration);
    };runStep();return;
  }
  if(!s0PvpCoinAnimating)s0PvpDrawCoinResult(info);
}
function s0PvpCoinRelease(){coinOverlay.classList.remove('open','gl-pvp-coin-result');appRoot?.classList.remove('gl-lobby-hidden');}
window.GL_S0_RC32_PVP_COIN={showChoice:s0PvpCoinChoice,showResult:s0PvpCoinResult,release:s0PvpCoinRelease};
const rc44SeenFeedback=new Set();
function resetRc44FeedbackHistory(board){clearPvpSwapFlights();if(board){pvpSuppressSwapDiff=true;if(openingPresentationActive)abortPvPOpeningPresentation();}visualExhaust.clear();E()?.resetBattleFeedback?.();rc44SeenFeedback.clear();for(const e of board?.pvpRc44FeedbackEvents||[])if(e?.id&&!e.await_cleanse)rc44SeenFeedback.add(e.id);}
function resetPresentationState(){abortPvPOpeningPresentation();visualExhaust.clear();clearCenterChoiceFlights();document.querySelectorAll('.gl-pvp-transient-choice-flight').forEach(e=>e.remove());setPhoneSidebar(false);resetRc44FeedbackHistory(null);glPresentationEpoch++;for(const batch of [...glTrialReturnBatches])batch.cancel();glTrialHandFlightKeys.clear();if(expInspectorOverlay.classList.contains('open'))closeExpInspector();document.querySelectorAll('.gl-mana-loss-notice').forEach(el=>el.remove());pvpDeferredRankTransitions.length=0;pvpDeferredExpReturns.length=0;pvpPresentedExpReturnIds.clear();pvpPendingAttackVisual=null;pvpSeenCombatCommitIds.clear();seenCounterMessages.clear();shownCompletedCounterChains.clear();clearTimeout(counterChainHoldTimer);counterChainBanner.replaceChildren();counterChainBanner.classList.remove('show');seenRacialMessages.clear();seenPlayedActionEvents.clear();seenDiscardNotifications.clear();pvpSeenHealingResultKeys.clear();presentationNoticeQueue.length=0;presentationNoticeActive=false;currentPresentationNotice=null;clearTimeout(counterBannerTimer);counterBanner.classList.remove('show','is-racial','is-mana');counterBanner.style.removeProperty('--gl-notice-duration');presentationPrimed=false;previousVisualState=null;seenPresentationEvents.clear();resolvedHistory=[];historyKnown.clear();activeCardHold=null;glPendingDrawReservations.PLAYER.length=0;glPendingDrawReservations.AI.length=0;glHiddenCommittedDrawSlots.PLAYER.clear();glHiddenCommittedDrawSlots.AI.clear();glOpeningHiddenShardUids.clear();glExternalDrawSequence=Promise.resolve();glExternalManaDrawSequence=Promise.resolve();glExternallyPresentedShardUids.clear();resultShown=false;resultOverlay.classList.remove('open');syncMatchActionButton(null);closeLobbyProgression();resetMatchTimer()}
function startMatchFromLobby(){
  lobbyErrorText='';const r=E().prepareLocalMatch?.();if(!r?.ok){lobbyErrorText=r?.error||'Could not start match.';renderLobby();return}
  resetPresentationState();lobbyIsOpen=false;lobbyOverlay.classList.remove('open');appRoot?.classList.add('gl-lobby-hidden');renderCoinChoice();
}
function beginOpeningPresentation(){
  const r=E().commitOpeningSetup?.(openingChoice,openingOutcome,openingFirstSide);if(!r?.ok){coinOverlay.querySelector('.gl-coin-body').innerHTML='<p>'+esc(r?.error||'Could not begin the match.')+'</p>';return}
  startMatchTimer();coinOverlay.classList.remove('open');openingPresentationActive=true;lastTurnBannerKey='';
  (r.handEvents||[]).forEach(e=>{if(e?.id)seenPresentationEvents.add(e.id);const side=e.side==='AI'?'AI':'PLAYER';glHiddenCommittedDrawSlots[side].set(Number(e.hand_index),String(e.id||side+'-'+e.hand_index))});
  (r.manaEvents||[]).forEach(e=>glOpeningHiddenShardUids.add((e.side==='AI'?'AI':'PLAYER')+'|'+String(e.uid)));
  handRenderKey='';opponentHandRenderKey='';manaRenderKey='';renderNow();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{syncPlayerManaPoolToHeroLeft();syncPlayerHandToHeroCenter();syncOpponentHand();appRoot?.classList.remove('gl-lobby-hidden');runOpeningHandGroups(r.handEvents||[],r.manaEvents||[])}));
}
/* Playback of the server's already committed opening Hand and Shards.
 * All six paired draws are staged, and an already committed mandatory Draw
 * Phase is animated only after the three starting Shards have landed.
 * No Draw command or hidden opponent identity enters the presentation. */
function beginPvPOpeningPresentation(){
  if(window.GL_APP_MODE!=='PVP'||openingPresentationActive)return false;
  const game=st(),draws=(game?.presentationEvents||[]).filter(e=>e?.type==='CARD_DRAWN');
  const raw=draws.filter(e=>e.reason==='OPENING_HAND');
  const events=raw.filter(e=>['PLAYER','AI'].includes(e.side)&&Number.isInteger(Number(e.hand_index))).map(e=>({...e,
    group_index:e.group_index!=null&&Number.isFinite(Number(e.group_index))?Number(e.group_index):Math.max(0,Number(String(e.group_id||'').split('_').pop())-1)
  }));
  // The authoritative opening is six cards each. Do not replay an incomplete
  // history on reconnect. A corrupt duplicate cannot unlock a different slot.
  if(!game||events.length!==12||[...Array(6).keys()].some(i=>['PLAYER','AI'].some(side=>events.filter(e=>e.side===side&&e.group_index===i&&Number(e.hand_index)===i).length!==1)))return false;
  resetPresentationState();
  startMatchTimer();openingPresentationActive=true;lastTurnBannerKey='';
  const serial=++pvpOpeningSerial;pvpOpeningStartedAt=Date.now();
  clearTimeout(pvpOpeningWatchdog);
  pvpOpeningWatchdog=setTimeout(()=>finishPvPOpeningPresentation(serial,true),12000);
  const postHand=draws.filter(e=>e.reason!=='OPENING_HAND'&&['PLAYER','AI'].includes(e.side)&&Number.isInteger(Number(e.hand_index))&&Number(e.hand_index)>=6);
  for(const e of [...events,...postHand]){
    if(e.id)seenPresentationEvents.add(e.id);
    const side=e.side==='AI'?'AI':'PLAYER';glHiddenCommittedDrawSlots[side].set(Number(e.hand_index),String(e.id||side+'-'+e.hand_index));
    if(side==='PLAYER'&&e.card_id)glPvpPreloadArtwork(art(e.card_id));
  }
  const shardEvents=[],postMana=[];
  for(const [side,pool] of [['PLAYER',game.playerManaPoolCards],['AI',game.aiManaPoolCards]]){
    (pool||[]).forEach((sh,i)=>{if(!sh?.uid)return;glOpeningHiddenShardUids.add(side+'|'+String(sh.uid));(i<3?shardEvents:postMana).push({side,uid:sh.uid,group_index:i})});
  }
  handRenderKey='';opponentHandRenderKey='';manaRenderKey='';renderNow();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!openingPresentationActive||serial!==pvpOpeningSerial)return;
    syncPlayerManaPoolToHeroLeft();syncPlayerHandToHeroCenter();syncOpponentHand();
    try{runOpeningHandGroups(events,shardEvents,serial,postHand,postMana)}
    catch(e){console.warn('[PvP] Opening presentation exception',e);finishPvPOpeningPresentation(serial,true)}
  }));
  return true;
}
function runPairMotions(parts,duration,done){let left=parts.length;if(!left){done();return}parts.forEach((part,i)=>{const finish=()=>{left--;if(left<=0)done()};if(!flyBetween(part.src,part.from,part.to,duration,finish,i===0,false,part.front||null,null,true))finish()})}
function openingHandPart(e){
  const side=e.side==='AI'?'AI':'PLAYER',hand=side==='PLAYER'?playerHandTrack:oppHandTrack,
    to=hand?.querySelector('.hand-card[data-hand-index="'+Number(e.hand_index)+'"]'),from=zoneEl(side,'Main Deck');
  return {src:'/pvp/assets/ui/back-main.webp',front:side==='PLAYER'&&e.card_id?art(e.card_id):null,from:from?.querySelector('.zoneCard')||from,to};
}
function openingShardPart(e){
  const side=e.side==='AI'?'AI':'PLAYER',host=side==='PLAYER'?playerManaHost:aiManaHost,
    to=host?.querySelector('.mana-card[data-uid="'+CSS.escape(String(e.uid))+'"]'),from=zoneEl(side,'Shard Deck');
  return {src:'/pvp/assets/ui/back-shard.webp',from:from?.querySelector('.zoneCard')||from,to};
}
function revealOpeningHand(group){
  group.forEach(e=>glHiddenCommittedDrawSlots[e.side==='AI'?'AI':'PLAYER'].delete(Number(e.hand_index)));
  handRenderKey='';opponentHandRenderKey='';renderHand(st());renderOpponentHand(st());
}
function revealOpeningShards(group){
  group.forEach(e=>glOpeningHiddenShardUids.delete((e.side==='AI'?'AI':'PLAYER')+'|'+String(e.uid)));
  manaRenderKey='';renderMana();
}
function runOpeningHandGroups(events,manaEvents,serial=null,postHand=[],postMana=[]){
  const valid=()=>serial===null||(openingPresentationActive&&serial===pvpOpeningSerial);
  const groups=Array.from({length:6},(_,i)=>(events||[]).filter(e=>Number(e.group_index)===i));let gi=0;
  const next=()=>{if(!valid())return;if(gi>=groups.length){runOpeningShardGroups(manaEvents,serial,postHand,postMana);return}const group=groups[gi++];
    runPairMotions(group.map(openingHandPart),220,()=>{if(!valid())return;revealOpeningHand(group);requestAnimationFrame(()=>setTimeout(next,20))})
  };next();
}
function runOpeningShardGroups(events,serial=null,postHand=[],postMana=[]){
  const valid=()=>serial===null||(openingPresentationActive&&serial===pvpOpeningSerial);
  const groups=Array.from({length:3},(_,i)=>(events||[]).filter(e=>Number(e.group_index)===i));let gi=0;
  const finish=()=>{if(!valid())return;if(serial!==null)finishPvPOpeningPresentation(serial);else{glOpeningHiddenShardUids.clear();manaRenderKey='';renderMana();previousVisualState=visualStateOf(st());presentationPrimed=true;openingPresentationActive=false;E().beginFirstTurn?.(openingFirstSide);setTimeout(renderNow,0)}};
  const runPost=(i=0)=>{if(!valid())return;if(i<postHand.length){const group=[postHand[i]];runPairMotions(group.map(openingHandPart),360,()=>{if(!valid())return;revealOpeningHand(group);requestAnimationFrame(()=>setTimeout(()=>runPost(i+1),20))});return}
    const j=i-postHand.length;if(j<postMana.length){const group=[postMana[j]];runPairMotions(group.map(openingShardPart),360,()=>{if(!valid())return;revealOpeningShards(group);requestAnimationFrame(()=>setTimeout(()=>runPost(i+1),20))});return}
    requestAnimationFrame(()=>setTimeout(finish,180));
  };
  const next=()=>{if(!valid())return;if(gi>=groups.length){runPost();return}const group=groups[gi++];
    runPairMotions(group.map(openingShardPart),220,()=>{if(!valid())return;revealOpeningShards(group);requestAnimationFrame(()=>setTimeout(next,20))})
  };next();
}
function visualStateOf(s){
  const hero={};for(const side of ['PLAYER','AI']){hero[side]={};for(const lane of laneOrder){const canonical=sideHeroes(s,side)?.[lane],h=E()?.getBattleLayoutHero?.(side,lane,canonical)||canonical,held=h===canonical?deferredLegacyArtId(s,side,lane,h):null;hero[side][lane]={card_id:h?.card_id||'',image_id:held||heroImageId(h)||'',motion_key:h?.instance_id||held||heroImageId(h)||'',legacy:!!h?.legacy_mode,artwork_legacy:!!h?.legacy_mode&&!held,hp:Number(h?.hp||0),exp_cards:Array.isArray(h?.exp_cards)?h.exp_cards.slice():[],statuses:(h?.statuses||[]).map(x=>({name:String(getStatusName(x)||''),duration:Number(x?.duration??1)})).filter(x=>x.name)}}}
  return{turn:s.turn,round:Number(s.round||1),phase:s.phase,hero,discard:{PLAYER:(s.playerDiscard||[]).slice(),AI:(s.aiDiscard||[]).slice()},playerMana:(s.playerManaPoolCards||[]).map(x=>String(x.uid)),aiMana:(s.aiManaPoolCards||[]).map(x=>String(x.uid)),presentation:(s.presentationEvents||[]).map(x=>cloneLite(x)).filter(Boolean)};
}
function multisetAdded(before,after){const counts=new Map();(before||[]).forEach(id=>counts.set(String(id),(counts.get(String(id))||0)+1));const out=[];(after||[]).forEach(id=>{const k=String(id),n=counts.get(k)||0;if(n>0)counts.set(k,n-1);else out.push(id)});return out;}
function battlefieldPresentationBusy(){return glPresentationActive>0||Date.now()<glPresentationBusyUntil;}
// P49: measure the visible card in the existing PvP flight coordinate space.
// The rotated/scaled body is already inverted by uiRect; never apply it twice.
function pvpMeasuredPose(el,rect=uiRect(el)){
  if(!rect||rect.width<1||rect.height<1)return null;
  let angle=0;
  if(el?.nodeType===1){
    try{for(let n=el;n&&n.nodeType===1;n=n.parentElement){
      if(pvpLandscapeStage()&&n===document.body)break;
      const tr=getComputedStyle(n).transform;if(tr&&tr!=='none'){
        const m=new DOMMatrixReadOnly(tr);angle+=Math.atan2(m.b,m.a)*180/Math.PI;
      }
    }}catch(_){}
  }else if(Number.isFinite(rect.angle))angle=rect.angle;
  else if(rect.width>rect.height)angle=-90;
  const radians=angle*Math.PI/180,c=Math.abs(Math.cos(radians)),s=Math.abs(Math.sin(radians));
  const width=Math.max(1,Math.min(rect.width/Math.max(.001,c+1.4*s),rect.height/Math.max(.001,s+1.4*c))),height=width*1.4;
  return {left:rect.left+(rect.width-width)/2,top:rect.top+(rect.height-height)/2,width,height,angle};
}
function writePvpFlightPose(el,pose){
  el.style.left=pose.left+'px';el.style.top=pose.top+'px';el.style.width=pose.width+'px';el.style.height=pose.height+'px';el.style.transform='rotate('+pose.angle+'deg)';el.style.transformOrigin='center center';
}
function choiceMotionRect(el){return uiRect(el);}
function choiceMotionPose(el){
  const pose=pvpMeasuredPose(el);if(!pose)return null;
  return {x:pose.left+pose.width/2,y:pose.top+pose.height/2,width:pose.width,height:pose.height,angle:pose.angle};
}
function flyBetween(src,fromEl,toEl,duration=380,onFinish,playSound=true,ghost=false,frontSrc=null,rankExhausted=null,openingFlight=false){
  if(!src||!fromEl||!toEl)return false;const fr=pvpMeasuredPose(fromEl),tr=pvpMeasuredPose(toEl);if(!fr||!tr)return false;
  // Rank Up overlays the current Hero. In PvP's logical flight space the
  // body rotation is already removed on mobile; keep this pose from launch
  // to landing, while leaving ordinary Tribute/EXP/Draw flights unchanged.
  if(rankExhausted!=null)fr.angle=tr.angle=rankExhausted?-90:0;
  glPresentationActive++;glPresentationBusyUntil=Math.max(glPresentationBusyUntil,Date.now()+60);
  // Only the local player's DRAW has a front. A separate inner face allows
  // a physical 3D card flip without interrupting the outer flight transform.
  const faceReady=frontSrc?glPvpPreloadArtwork(frontSrc):null;
  const reveal=!!(frontSrc&&!ghost),flyer=reveal?document.createElement('span'):document.createElement('img');
  flyer.className='gl-flying-card'+(ghost?' gl-return-ghost':'')+(reveal?' gl-draw-flip-flight':'')+(openingFlight?' gl-opening-flight':'');
  const im=reveal?document.createElement('img'):flyer;
  im.src=src;im.alt='';if(reveal)flyer.appendChild(im);
  if(ghost)flyer.style.opacity='.55';writePvpFlightPose(flyer,fr);animationLayer.appendChild(flyer);
  if(playSound)E()?.playCardMotionSound?.();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{flyer.style.transition='left '+duration+'ms cubic-bezier(.2,.75,.2,1),top '+duration+'ms cubic-bezier(.2,.75,.2,1),opacity '+duration+'ms ease,width '+duration+'ms ease,height '+duration+'ms ease,transform '+duration+'ms ease';writePvpFlightPose(flyer,tr);flyer.style.opacity=ghost?'.42':'.88'}));
  if(reveal){
    const half=Math.max(35,Math.min(65,Math.round(duration*.17))),start=Math.max(25,Math.round(duration*.38));
    const launchedAt=performance.now();
    setTimeout(()=>{
      // Only flip a personally drawn face after its successful decode.
      // A slow/broken image keeps the back while the Hand loads safely.
      faceReady.then(ok=>{
        if(!ok||!flyer.isConnected||performance.now()-launchedAt>duration-2*half-16)return;
        im.style.transition='transform '+half+'ms ease-in';im.style.transform='rotateY(90deg)';
        setTimeout(()=>{
          if(!flyer.isConnected)return;
          im.src=frontSrc;im.style.transition='none';im.style.transform='rotateY(-90deg)';void im.offsetWidth;
          im.style.transition='transform '+half+'ms ease-out';im.style.transform='rotateY(0deg)';
        },half);
      });
    },start);
  }
  setTimeout(()=>{flyer.remove();glPresentationActive=Math.max(0,glPresentationActive-1);glPresentationBusyUntil=Math.max(glPresentationBusyUntil,Date.now()+60);if(typeof onFinish==='function')onFinish(true)},duration+20);return true;
}
function flyToHeroOrientation(src,fromEl,toEl,side,lane,duration=390,onFinish,playSound=true,rankExhausted=null){
  return flyBetween(src,fromEl,toEl,duration,onFinish,playSound,false,null,rankExhausted);
}
// The Hand flex fan expands when a Return EXP card is appended. Animate
// existing cards from their previous positions to the new layout so they do
// not snap sideways before the returned card arrives at its exact slot.
function snapshotHandPositions(side){
  const host=side==='AI'?oppHandTrack:playerHandTrack;
  return [...(host?.querySelectorAll(':scope > .hand-card')||[])].map(c=>{
    const r=uiRect(c);return r?{left:r.left,top:r.top,width:r.width,height:r.height}:null;
  });
}
function animateHandExpansion(side,before,duration=440){
  if(!Array.isArray(before)||!before.length)return;
  const host=side==='AI'?oppHandTrack:playerHandTrack,
    cards=[...(host?.querySelectorAll(':scope > .hand-card')||[])];
  cards.slice(0,before.length).forEach((c,i)=>{
    const prev=before[i],next=uiRect(c);if(!prev||!next)return;
    const dx=prev.left-next.left,dy=prev.top-next.top;
    if(Math.abs(dx)<.8&&Math.abs(dy)<.8)return;
    // The independent CSS translate property preserves the card's authored
    // rotate()/fan transform. Animating transform would cancel that rotation.
    try{c.animate([{translate:dx+'px '+dy+'px'},{translate:'0px 0px'}],
      {duration,easing:'cubic-bezier(.22,.72,.2,1)'}).finished.catch(()=>{});}catch{}
  });
}
function trialFlightKey(side,index){return (side==='AI'?'AI':'PLAYER')+'|'+Number(index);}
// The source popup is removed as soon as the Rank Up choice commits. Capture
// its exact screen rectangle first and reuse it as the animation origin.
function virtualFlightSource(rect){return {__glLogicalRect:true,getBoundingClientRect:()=>rect};}
// Shared by deferred Rank Up VFX and the manual popup-to-Hand flights.
function revealTrialReturnSlot(e){
  if(!e)return;
  const side=e.side==='AI'?'AI':'PLAYER',idx=Number(e.hand_index),host=side==='AI'?oppHandTrack:playerHandTrack;
  glHiddenCommittedDrawSlots[side].delete(idx);
  const slot=host?.querySelector('.hand-card[data-hand-index="'+idx+'"]');
  if(slot){
    // The committed slot was already laid out before the flight began. Just
    // reveal it; rebuilding the entire fan here caused a sideways snap.
    slot.classList.remove('gl-presentation-hidden');
  }else{
    // Defensive fallback if another mechanic replaced the Hand meanwhile.
    invalidateHandRender(side);renderHand(st());renderOpponentHand(st());
  }
}
// One animation frame, one timer, and one reveal for every returned EXP Card.
// Per-card flyBetween() callbacks were independently scheduled, and an unrelated
// 120ms render could rebuild Hand nodes between their completions. On busy
// machines this looked random (Rank II vs III and Player vs AI).
function runAtomicTrialReturnBatch(side,items,onComplete){
  side=side==='AI'?'AI':'PLAYER';
  const hand=side==='AI'?oppHandTrack:playerHandTrack;
  const epoch=glPresentationEpoch;
  const arrivals=(items||[]).filter(x=>Number.isInteger(Number(x.hand_index))&&Number(x.hand_index)>=0);
  let settled=false,timer=null,active=0,clones=[];
  const batch={cancel:()=>finish(true),complete:()=>finish(false)};glTrialReturnBatches.add(batch);
  const finish=(cancelled=false)=>{
    if(settled)return;settled=true;clearTimeout(timer);
    clones.forEach(x=>x.remove());glPresentationActive=Math.max(0,glPresentationActive-active);
    glTrialReturnBatches.delete(batch);
    if(cancelled||epoch!==glPresentationEpoch)return;
    // The Hand may have been re-rendered by the engine since launch; reveal
    // CURRENT slots, not stale DOM references captured at flight start.
    // Clear all locks BEFORE touching any DOM nodes, as a single transaction.
    arrivals.forEach(item=>{
      const idx=Number(item.hand_index);
      const token=String(glHiddenCommittedDrawSlots[side].get(idx)||'');
      if(token.startsWith('TRIAL-'))glHiddenCommittedDrawSlots[side].delete(idx);
      glTrialHandFlightKeys.delete(trialFlightKey(side,idx));
    });
    const cards=[...(hand?.querySelectorAll(':scope > .hand-card[data-hand-index]')||[])];
    cards.forEach(card=>{
      if(arrivals.some(item=>Number(item.hand_index)===Number(card.dataset.handIndex)) &&
         !glHiddenCommittedDrawSlots[side].has(Number(card.dataset.handIndex)))
        card.classList.remove('gl-presentation-hidden');
    });
    // Rebuild only if an expected destination was replaced during the motion.
    if(arrivals.some(item=>!cards.some(card=>Number(card.dataset.handIndex)===Number(item.hand_index)))){
      invalidateHandRender(side);if(side==='AI')renderOpponentHand(st());else renderHand(st());
    }
    if(side==='AI')syncOpponentHand();else syncPlayerHandToHeroCenter();
    glPresentationBusyUntil=Math.max(glPresentationBusyUntil,Date.now()+70);
    if(typeof onComplete==='function')onComplete();
  };
  if(!arrivals.length){finish();return batch}
  // A hidden tab may throttle requestAnimationFrame indefinitely. Keep the
  // gameplay state and Hand visibility consistent when visibility changes.
  if(document.hidden||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){
    requestAnimationFrame(()=>finish(false));
    setTimeout(()=>finish(false),45);return batch;
  }
  // Some Hand layouts change on the next render tick after Rank Up. Do not
  // start only 1 of 2/3 flights when one destination is briefly absent or
  // zero-sized: the incomplete batch was another intermittent failure mode.
  // Retry the COMPLETE geometry snapshot, never individual cards.
  let geometryAttempts=0;
  const startWhenReady=()=>{
    if(settled||epoch!==glPresentationEpoch)return;
    if(side==='AI')syncOpponentHand();else syncPlayerHandToHeroCenter();
    const movements=[],missing=[];
    for(const item of arrivals){
      const target=hand?.querySelector('.hand-card[data-hand-index="'+Number(item.hand_index)+'"]');
      const from=item.from,fr=pvpMeasuredPose(from),to=pvpMeasuredPose(target);
      if(!fr||!to||fr.width<1||fr.height<1||to.width<1||to.height<1){missing.push(item);continue;}
      movements.push({src:item.src||((side==='AI')?'/pvp/assets/ui/back-main.webp':art(item.card_id)),fr,to});
    }
    if(missing.length){
      // Recover the final Hand nodes if the periodic renderer replaced them.
      // Keep every committed return hidden throughout retries.
      if(++geometryAttempts<=6){
        if(geometryAttempts===2){invalidateHandRender(side);if(side==='AI')renderOpponentHand(st());else renderHand(st());}
        requestAnimationFrame(startWhenReady);return;
      }
      // If rendering truly cannot produce a destination, never strand an
      // invisible card or leave the game waiting on an animation callback.
      finish(false);return;
    }
    const duration=440,fragment=document.createDocumentFragment();
    movements.forEach(m=>{
      const im=document.createElement('img');im.className='gl-flying-card gl-trial-exp-flight';
      im.src=m.src;writePvpFlightPose(im,m.fr);fragment.appendChild(im);clones.push(im);
    });
    animationLayer.appendChild(fragment);active=clones.length;
    glPresentationActive+=active;glPresentationBusyUntil=Math.max(glPresentationBusyUntil,Date.now()+duration+70);
    E()?.playCardMotionSound?.();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(settled||epoch!==glPresentationEpoch)return;
      // A single requestAnimationFrame writes all destinations. No stagger.
      movements.forEach((m,i)=>{
        const im=clones[i];im.style.transition='left '+duration+'ms cubic-bezier(.2,.75,.2,1),top '+duration+'ms cubic-bezier(.2,.75,.2,1),opacity '+duration+'ms ease,width '+duration+'ms ease,height '+duration+'ms ease,transform '+duration+'ms ease';
        writePvpFlightPose(im,m.to);im.style.opacity='.76';
      });
      // Start the ONE completion timer only after the ONE animation frame
      // actually starts. Slow displays previously revealed too early.
      timer=setTimeout(()=>finish(false),duration+55);
    }));
  };
  requestAnimationFrame(startWhenReady);
  return batch;
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)for(const batch of [...glTrialReturnBatches])batch.complete();
});
function queueBattlefieldTributeMotion(p,lane){
  if(!p||p.type!=='tribute_target'||!p.card_id||!Number.isInteger(Number(p.hand_index))||!lane)return false;
  const from=playerHandTrack?.querySelector('.hand-card[data-hand-index="'+Number(p.hand_index)+'"] .hand-art'),to=heroCardEl('PLAYER',lane);
  return flyToHeroOrientation(art(p.card_id),from,to,'PLAYER',lane,430,null,true);
}
function queueBattlefieldSourceExpMotion(p,lane){
  if(!p||p.type!=='card_search_choice'||p.resolve_to!=='source_exp'||!lane)return false;
  const idx=selectedChoiceIndex(p);if(idx==null)return false;
  const cand=(p.candidates||[])[Number(idx)]||{},handIndex=Number(cand.hand_index),cardId=cand.card_id||cand.id||'';
  if(!cardId||!Number.isInteger(handIndex))return false;
  const from=playerHandTrack?.querySelector('.hand-card[data-hand-index="'+handIndex+'"] .hand-art'),to=heroCardEl('PLAYER',lane);
  return flyToHeroOrientation(art(cardId),from,to,'PLAYER',lane,430,null,true);
}
// Tribute is a two-step server action. Keep only a reference to the
// currently imported authoritative revision; no local state mutation.
function glTributeNet(){return window.GL_S0_PVP_NETWORK?.state;}
function glTributeReady(n){
  return !!(n?.connected&&n.role==='player'&&n.status==='started'&&!n.inflight&&
    n.lastImportedRevision===n.revision&&!window.GL_GAME_UI?.openingBusy?.()&&
    n.snapshot?.appState?.turn==='PLAYER'&&!n.snapshot.appState.gameOver&&!n.snapshot.appState.responseWindow);
}
function glTributeContext(){
  const n=glTributeNet();
  return n?{revision:n.revision,seat:n.seat,ws:n.ws,matchId:n.matchId}:null;
}
function glTributeSelectionCurrent(p,side,lane,context){
  const n=glTributeNet(),s=n?.snapshot?.appState,current=s?.pending;
  if(!n)return window.GL_APP_MODE!=='PVP'&&side==='PLAYER'&&(p?.legal_targets||[]).includes(lane);
  return glTributeReady(n)&&!!context&&context.revision===n.revision&&context.seat===n.seat&&
    context.ws===n.ws&&context.matchId===n.matchId&&side==='PLAYER'&&
    current?.type==='tribute_target'&&pendingOwner(current)==='PLAYER'&&
    current.card_id===p.card_id&&Number(current.hand_index)===Number(p.hand_index)&&
    s.playerHand?.[Number(current.hand_index)]===current.card_id&&
    (current.legal_targets||[]).includes(lane);
}
function beginCurrentTribute(index,cardId){
  const n=glTributeNet(),s=n?.snapshot?.appState;
  if(n&&(!glTributeReady(n)||s.pending||s.phase!=='Reform'||s.playerHand?.[index]!==cardId||
    !E()?.getHandModel?.()?.[index]?.canTribute))return false;
  if(!n&&window.GL_APP_MODE==='PVP')return false;
  return intent('beginTributeFromHand',[index]);
}
function runTributeLikeHeroAction(p,side,lane,context=glTributeContext()){
  if(side!=='PLAYER'||!lane)return false;
  if(p?.type==='tribute_target'){
    if(!glTributeSelectionCurrent(p,side,lane,context))return false;
    const result=intent('chooseHeroFromBoard',[side,lane]);
    if(glTributeNet()&&!result?.ok)return false;
    try{queueBattlefieldTributeMotion(p,lane)}catch{}
    return true;
  }
  if(directTributeHeroReady(p,side,lane)){
    queueBattlefieldSourceExpMotion(p,lane);
    intent('handleChoiceConfirm',[]);
    return true;
  }
  return false;
}
// COUNTERED and Racial Token notifications use one visual queue to avoid overlap.
// They are sourced only from committed presentation events, never from preview,
// pending choices, or an inferred drop in the token count.
function showNextPresentationNotice(){
  if(presentationNoticeActive||counterChainBanner.classList.contains('show')||!presentationNoticeQueue.length)return;
  const item=presentationNoticeQueue.shift();presentationNoticeActive=true;currentPresentationNotice=item;
  counterBanner.replaceChildren();
  const header=document.createElement('strong');header.textContent=item.title;
  const desc=document.createElement('small');desc.textContent=item.detail;
  if(item.kind==='card-art'&&Array.isArray(item.cardIds)&&item.cardIds.length){
    const gallery=document.createElement('div');gallery.className='gl-card-notice-gallery';
    for(const cardId of item.cardIds){
      const img=document.createElement('img');img.className='gl-public-card-art';img.draggable=false;
      img.src=art(cardId);img.alt=cv(cardId)?.name||'Card';img.title=img.alt;
      img.addEventListener('error',()=>{if(img.dataset.fallback==='1')return;img.dataset.fallback='1';img.src='/pvp/assets/ui/back-main.webp'});
      gallery.appendChild(img);
    }
    counterBanner.append(header,gallery,desc);
  }else if(item.kind==='counter'&&Array.isArray(item.cards)&&item.cards.length>=2){
    const row=document.createElement('div');row.className='gl-pvp-counter-chain-row';
    item.cards.forEach((card,index)=>{
      if(index){const separator=document.createElement('span');separator.className='gl-pvp-counter-chain-link';separator.textContent='→ COUNTER →';row.appendChild(separator)}
      const box=document.createElement('span');box.className='gl-pvp-counter-chain-card '+(card.side==='PLAYER'?'is-you':'is-opponent');
      box.textContent=String(card.name||'Card');row.appendChild(box);
    });
    counterBanner.append(header,row);
  }else counterBanner.append(header,desc);
  counterBanner.classList.toggle('is-racial',item.kind==='racial');
  counterBanner.classList.toggle('is-mana',item.kind==='mana');
  for(const kind of ['played','discard','damage','card-art'])counterBanner.classList.toggle('is-'+kind,item.kind===kind);
  counterBanner.style.setProperty('--gl-notice-duration',item.duration+'ms');
  counterBanner.classList.remove('show');void counterBanner.offsetWidth;counterBanner.classList.add('show');
  clearTimeout(counterBannerTimer);
  counterBannerTimer=setTimeout(()=>{
    counterBanner.classList.remove('show');presentationNoticeActive=false;currentPresentationNotice=null;
    showNextPresentationNotice();
  },item.duration);
}
function queuePresentationNotice(kind,title,detail,duration,cards=null){
  presentationNoticeQueue.push({kind,title,detail,duration,cards});
  showNextPresentationNotice();
}
// Public committed Search/Return pickup feedback for both seats; ordinary
// Draw and Opening Hands never enter this route.
function queuePvpPublicPickupNotice(events){
  if(window.GL_APP_MODE!=='PVP'||!presentationPrimed||openingPresentationActive)return;
  const picks=events.filter(e=>e?.type==='CARD_PUBLIC_PICKUP'&&['PLAYER','AI'].includes(e.side)&&
    (e.from_zone==='Main Deck'||e.from_zone==='Discard')&&e.card_id);
  for(let i=0;i<picks.length;){
    const first=picks[i],group=[first];let next=i+1;
    while(next<picks.length&&picks[next].side===first.side&&picks[next].source_card_id===first.source_card_id&&
      picks[next].from_zone===first.from_zone){group.push(picks[next]);next++}
    presentationNoticeQueue.push({kind:'card-art',title:first.side==='PLAYER'?'CARD ADDED TO HAND':'OPPONENT ADDED TO HAND',
      detail:first.from_zone==='Discard'?'RETURNED FROM DISCARD':'SEARCHED FROM MAIN DECK',
      cardIds:group.map(e=>e.card_id),duration:2700});
    i=next;
  }
  showNextPresentationNotice();
}
// PvP public Chain Result: reproduce donor artwork/layout, but only from the
// already-committed journal projected by the server for this recipient.
// Raw cardPlayedCancelTraces (which may carry private cards) are NOT sent.
function showCommittedCounterChain(evt,s){
  if(!evt||evt.type!=='CARD_NEGATED'||!evt.target_card_id)return;
  const own=[...(s?.playerPlayedEvents||[]).map(e=>({...e,side:'PLAYER'})),
             ...(s?.opponentPlayedEvents||[]).map(e=>({...e,side:'AI'}))]
    .filter(e=>e?.id&&e?.card_id);
  const root=own.filter(e=>e.card_id===evt.target_card_id&&e.side===evt.target_side).at(-1);
  const counter=own.filter(e=>e.card_id===evt.counter_card_id&&e.side===evt.counter_side).at(-1);
  const key=String(counter?.card_played_chain_id||root?.card_played_chain_id||'');
  let steps=key?own.filter(e=>e.card_played_chain_id===key):[];
  if(steps.length>1){
    steps.sort((a,b)=>Number(a.card_played_chain_step||0)-Number(b.card_played_chain_step||0)||Number(a.played_event_order||0)-Number(b.played_event_order||0));
    // No chain element can come from a concealed source, even if an earlier
    // response has an incomplete public journal.
    steps=steps.filter(e=>e.id&&e.card_id&&['PLAYER','AI'].includes(e.side));
  }
  if(steps.length<2){
    steps=[{card_id:evt.target_card_id,side:evt.target_side},
           {card_id:evt.counter_card_id,side:evt.counter_side}];
  }
  const title=document.createElement('div');title.className='gl-counter-chain-title';title.textContent='Chain Result';
  const row=document.createElement('div');row.className='gl-counter-chain-row';
  steps.forEach((step,index)=>{
    if(index){const arrow=document.createElement('span');arrow.className='gl-counter-chain-link';arrow.textContent='→';row.appendChild(arrow)}
    const box=document.createElement('div');box.className='gl-counter-chain-card '+(step.side==='PLAYER'?'is-player':'is-ai');
    const name=cv(step.card_id)?.name||String(step.card_id||'Card');box.title=name;box.setAttribute('aria-label',name);
    const image=document.createElement('img');image.className='gl-public-card-art';image.src=art(step.card_id);image.alt=name;image.draggable=false;
    box.appendChild(image);row.appendChild(box);
  });
  if(presentationNoticeActive){clearTimeout(counterBannerTimer);counterBanner.classList.remove('show');if(currentPresentationNotice)presentationNoticeQueue.unshift(currentPresentationNotice);currentPresentationNotice=null;presentationNoticeActive=false;}
  counterChainBanner.replaceChildren(title,row);
  counterChainBanner.classList.add('show');requestAnimationFrame(()=>{row.scrollLeft=row.scrollWidth});
  clearTimeout(counterChainHoldTimer);
  counterChainHoldTimer=setTimeout(()=>{counterChainBanner.classList.remove('show');showNextPresentationNotice();},evt.counter_side==='PLAYER'?1000:2000);
}
function showCommittedRacialBanner(evt){
  if(!evt||evt.type!=='RACIAL_TOKEN_USED'||Number(evt.token_cost||0)<=0)return;
  const by=evt.side==='PLAYER'?'You':(evt.side==='AI'?'AI':'Opponent'),
        ability=String(evt.ability_name||'Racial Trait'),count=Number(evt.token_cost);
  queuePresentationNotice('racial','RACIAL TRAIT!',by+' used '+ability+' · '+count+' Racial Coin'+(count===1?'':'s')+' spent.',pvpNoticeMs(2000));
}
function showNewCounterEvents(s){
  (s?.presentationEvents||[]).forEach(evt=>{
    if(!evt?.id)return;
    if(evt.type==='CARD_NEGATED'&&!seenCounterMessages.has(evt.id)){
      seenCounterMessages.add(evt.id);if(presentationPrimed)showCommittedCounterChain(evt,s);
    }else if(evt.type==='RACIAL_TOKEN_USED'&&!seenRacialMessages.has(evt.id)){
      seenRacialMessages.add(evt.id);if(presentationPrimed)showCommittedRacialBanner(evt);
    }
  });
}
function pvpTurnName(s){
  if(window.GL_APP_MODE!=='PVP')return s.turn==='PLAYER'?'YOUR TURN':'AI TURN';
  const identity=window.GL_PVP_IDENTITY||{};
  const raw=String((s.turn==='PLAYER'?identity.playerName:identity.opponentName)||
    (s.turn==='PLAYER'?'PLAYER 1':'PLAYER 2')).trim();
  // Name is already validated in the lobby, but never allow markup / layout abuse.
  const display=raw.replace(/[\u0000-\u001f\u007f]/g,'').slice(0,40).trim()||
    (s.turn==='PLAYER'?'PLAYER 1':'PLAYER 2');
  return display.toUpperCase()+(display.toUpperCase().endsWith('S')?"'":"'S")+' TURN';
}
function showTurnBannerFor(s){
  const key=String(s.turn)+'|'+Number(s.round||1);
  if(openingPresentationActive||!s.turn||lastTurnBannerKey===key)return;
  lastTurnBannerKey=key;
  const title=document.createElement('strong');title.textContent=pvpTurnName(s);
  const subtitle=document.createElement('small');subtitle.textContent='ROUND '+Number(s.round||1);
  turnBanner.replaceChildren(title,subtitle);
  turnBanner.classList.toggle('is-turn-player',s.turn==='PLAYER');
  turnBanner.classList.toggle('is-turn-opponent',s.turn!=='PLAYER');
  turnBanner.classList.remove('show');void turnBanner.offsetWidth;turnBanner.classList.add('show');
  clearTimeout(showTurnBannerFor.t);showTurnBannerFor.t=setTimeout(()=>turnBanner.classList.remove('show'),900);
}
/* RC36.8 Hotfix3 retained in RC38: public Area Attack damage / Status FX.
 * Keep all responses and server-authored legality untouched. Trigger all affected
 * positions together, only after the authoritative Response chain closes. */
let pvpPendingAttackVisual=null;
const pvpSeenCombatCommitIds=new Set();
function pvpAttackNewStatuses(before,after){
  const old=new Map((before||[]).map(x=>[String(x.name||''),Number(x.duration||0)]));
  const found=[];
  for(const x of after||[]){
    const name=String(x.name||'');
    if(!['Poison','Burn','Bleed','Freeze','Stun'].includes(name))continue;
    if(Number(x.duration||0)>(old.get(name)||0)&&!found.includes(name))found.push(name);
  }
  return found;
}
function pvpCommittedCombatBatches(cur) {
  const batches=[];
  for(const e of cur?.presentation||[]){
    if(e?.type!=='PVP_COMBAT_RESOLVED'||!e.id||pvpSeenCombatCommitIds.has(e.id))continue;
    pvpSeenCombatCommitIds.add(e.id);
    // Reconnect/spectator import may contain historical public commits.
    // Prime their IDs, but never replay the whole prior match on entry.
    if(!presentationPrimed)continue;
    const targets=(Array.isArray(e.targets)?e.targets:[]).filter(t=>
      ['PLAYER','AI'].includes(t?.side)&&['LEFT','CENTER','RIGHT'].includes(t?.lane)).map(t=>({
        side:t.side,lane:t.lane,damage:Math.max(0,Number(t.damage||0)),
        statuses:(Array.isArray(t.statuses)?t.statuses:[]).filter(x=>
          ['Poison','Burn','Bleed','Freeze','Stun'].includes(x))
      }));
    if(!targets.length)continue;
    batches.push({attack:{card_id:String(e.card_id||''),
      source_side:e.source_side,source_lane:e.source_lane,
      target_side:e.target_side,target_lane:e.target_lane,
      damage_type:e.damage_type,attack_type:e.attack_type},targets});
  }
  return batches;
}
function pvpAttackVisualPlan(s,cur,prev){
  if(window.GL_APP_MODE!=='PVP'||!s)return null;
  const committed=pvpCommittedCombatBatches(cur);
  if(committed.length){pvpPendingAttackVisual=null;return committed;}
  // Fallback for intermediate response states. In normal RC39 PvP the server
  // supplies PVP_COMBAT_RESOLVED and no visual result is guessed from diffs.
  const incoming=findActiveAttackWindow(s);
  if(incoming){
    const key=[incoming.card_id||'',incoming.source_side||'',incoming.source_lane||'',
      incoming.target_side||'',Number(s.round||0)].join('|');
    if(!pvpPendingAttackVisual||pvpPendingAttackVisual.key!==key)
      pvpPendingAttackVisual={key,baseline:prev||cur,attack:null,targets:new Set(),area:false};
    const plan=pvpPendingAttackVisual;
    plan.attack={card_id:String(incoming.card_id||''),source_side:incoming.source_side||'PLAYER',
      source_lane:incoming.source_lane||'CENTER',target_side:incoming.target_side||'AI',
      target_lane:incoming.target_lane||null,damage_type:incoming.damage_type||'Physical',
      attack_type:incoming.attack_type||''};
    const direct=Array.isArray(incoming.multi_sequence?.affected_lanes)?incoming.multi_sequence.affected_lanes:
      Array.isArray(incoming.affected_lanes)?incoming.affected_lanes:[];
    for(const lane of direct)if(['LEFT','CENTER','RIGHT'].includes(lane))plan.targets.add(lane);
    const area=!!incoming.multi_sequence||direct.length>1||/area|all opponents/i.test(String(plan.attack.attack_type));
    plan.area=plan.area||area;
    if(!direct.length&&area){
      const lanes=/all opponents/i.test(String(plan.attack.attack_type))?['LEFT','CENTER','RIGHT']:
        incoming.source_lane==='LEFT'?['LEFT','CENTER']:
        incoming.source_lane==='RIGHT'?['CENTER','RIGHT']:['LEFT','CENTER','RIGHT'];
      for(const lane of lanes)if(!cur.hero?.[plan.attack.target_side]?.[lane]?.legacy)plan.targets.add(lane);
    }
    if(!plan.targets.size&&['LEFT','CENTER','RIGHT'].includes(plan.attack.target_lane))
      plan.targets.add(plan.attack.target_lane);
    return null;
  }
  if(!pvpPendingAttackVisual)return null;
  // Some Area hits stop between targets for a compulsory Stoneblood/Legacy
  // or another mandatory choice. NEVER show partial Damage/Status during it.
  if(s.responseWindow||s.pending)return null;
  const tracked=pvpPendingAttackVisual;pvpPendingAttackVisual=null;
  if(!tracked.attack)return null;
  const targets=[...tracked.targets].map(lane=>{
    const before=tracked.baseline?.hero?.[tracked.attack.target_side]?.[lane];
    const after=cur.hero?.[tracked.attack.target_side]?.[lane];
    if(!before||!after)return null;
    return {side:tracked.attack.target_side,lane,
      damage:Math.max(0,Number(before.hp||0)-Number(after.hp||0)),
      statuses:pvpAttackNewStatuses(before.statuses,after.statuses)};
  }).filter(Boolean);
  const beforeEvents=new Set((tracked.baseline?.presentation||[]).map(x=>String(x?.id||'')));
  const negated=(cur.presentation||[]).some(e=>e?.type==='CARD_NEGATED'&&
    e.target_card_id===tracked.attack.card_id&&!beforeEvents.has(String(e.id||'')));
  if(negated&&targets.every(x=>!x.damage&&!x.statuses.length))return null;
  // When a server combat commit is present in this build, the client must not
  // also synthesize a second copy. The fallback is for connection edge cases.
  return targets.length?[{attack:tracked.attack,targets}]:null;
}
function pvpHeroVisualDuringArea(h,side,lane){
  const a=pvpPendingAttackVisual;
  if(!h||!a?.area||a.attack?.target_side!==side||!a.targets.has(lane))return h;
  const before=a.baseline?.hero?.[side]?.[lane];
  if(!before)return h;
  // DISPLAY ONLY. Response legality, HP and Status remain authoritative in s.
  // Freeze icons + displayed HP until the *last* affected Hero has responded.
  return {...h,hp:before.hp,statuses:before.statuses.map(x=>({...x}))};
}
function playPvpCombatVisualBatch(batch){
  if(!batch||window.GL_APP_MODE!=='PVP'||!batch.targets?.length)return false;
  let layer=document.getElementById('glBattleFeedbackLayer');
  if(!layer){layer=document.createElement('div');layer.id='glBattleFeedbackLayer';
    layer.className='gl-battle-feedback-layer';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);}
  const magic=/magical/i.test(String(batch.attack.damage_type||''));
  const src=magic?'/engine/assets/battle/M.Attack.webp':'/engine/assets/battle/P.Attack.webp';
  const cls=magic?'gl-battle-mattack':'gl-battle-pattack',created=[];
  let hpDamageVisuals=0;
  // No per-Hero stagger: all VFX, shakes, Status icons are appended immediately.
  for(const target of batch.targets){
    const tookDamage=Number(target.damage||0)>0;
    if(!tookDamage&&!(target.statuses||[]).length)continue;
    const hero=heroCardEl(target.side,target.lane);
    const anchor=hero?.closest('.gl-hero-physical-stack')||hero||uiLaneElement(target.side,target.lane);
    const box=uiRect(anchor);
    if(!box||box.width<1||box.height<1)continue;
    const clip=document.createElement('div');clip.className='gl-battle-vfx-clip';
    clip.style.left=box.left+'px';clip.style.top=box.top+'px';
    clip.style.width=box.width+'px';clip.style.height=box.height+'px';
    layer.appendChild(clip);created.push(clip);
    if(tookDamage){
      const vfx=document.createElement('img');vfx.className='gl-battle-vfx '+cls;
      vfx.src=src;vfx.draggable=false;vfx.style.width='72%';vfx.style.height='72%';
      vfx.style.left='14%';vfx.style.top='14%';clip.appendChild(vfx);hpDamageVisuals++;
    }
    const lane=uiLaneElement(target.side,target.lane);
    if(target.damage>0&&lane){lane.classList.remove('gl-battle-damage-card');void lane.offsetWidth;
      lane.classList.add('gl-battle-damage-card');setTimeout(()=>lane.classList.remove('gl-battle-damage-card'),550);}
    // RC7: no floating HP/damage numbers. HP bar and synchronized VFX convey impact.
    for(const status of target.statuses||[]){
      const corners=/^(Poison|Burn)$/.test(status)?['first','second']:['first'];
      for(const corner of corners){
        const icon=document.createElement('img');icon.className='gl-battle-vfx gl-battle-status-icon gl-battle-status-twin '+
          (corner==='second'?'gl-battle-heal--right':'gl-battle-heal--left');
        icon.src='/engine/assets/status-icons/Icon-'+status+'.png';icon.alt='';icon.draggable=false;
        icon.style.width='34%';icon.style.height='34%';
        const burn=status==='Burn';icon.style.left=corner==='second'?(burn?'9%':'60%'):(burn?'60%':'9%');
        icon.style.top=corner==='second'?'9%':'56%';clip.appendChild(icon);
      }
    }
  }
  if(!created.length)return false;
  // The VFX has its own short lifecycle; the +1s notice policy is reserved
  // for genuinely important information, not overlays on top of Hero cards.
  if(hpDamageVisuals)playPvpBattleSound(magic?'M.Atk.mp3':'P.Atk.mp3',.6);
  setTimeout(()=>created.forEach(x=>x.remove()),1050);
  return true;
}

// Render exactly the donor RC39 result toast once per server-committed loss.
// The authoritative event is projected ONLY to its affected player; ordinary
// Mana payments and uncommitted blind Mana picks never generate these notices.
// RC39 latest: reuse the established centered COUNTERED/RACIAL notice queue.
// The only input is the affected player's viewer-safe, committed result.
function describeResolvedManaShards(shards){
  const colors={Warrior:'Red',Mage:'Blue',Archer:'Green',Cleric:'White',Thief:'Yellow'};
  const counts=new Map();
  for(const sh of Array.isArray(shards)?shards:[]){
    const label=sh?.kind==='CLASS'?(colors[sh.class_name]||sh.class_name||'Color')+' Mana Shard':'Regular Mana Shard';
    counts.set(label,(counts.get(label)||0)+1);
  }
  const parts=[...counts].map(([label,count])=>count+' '+label+(count===1?'':'s'));
  return parts.length>2?parts.slice(0,-1).join(', ')+', and '+parts.at(-1):
    parts.length===2?parts.join(' and '):parts[0]||'';
}
function presentPvpManaLossNotice(event){
  const ownAbility=event?.source_side==='PLAYER'&&event?.loss_kind==='ABILITY_SPEND';
  if(window.GL_APP_MODE!=='PVP'||event?.type!=='MANA_LOSS_COMMITTED'||
      event.side!=='PLAYER'||(!ownAbility&&event.source_side!=='AI')||
      (Number(event.removed_count||0)<=0&&!Number(event.mana_debt_added||0)))return;
  const name=event.effect_card_id?cv(event.effect_card_id)?.name||event.effect_name:event.effect_name;
  const effect=String(name||'Mana Burn').trim();
  const count=Math.max(0,Math.min(12,Number(event.removed_count)||0));
  const label=describeResolvedManaShards(event.removed_shards)||count+' Mana Shard'+(count===1?'':'s');
  if(ownAbility){
    // Only the paying player sees their own resolved Class Ability cost.
    // No fake opponent action and no normal PAY MANA popup.
    queuePresentationNotice('mana','You used '+effect+'.','Spent '+label+'.',pvpNoticeMs(2000));
    return;
  }
  // A committed post-choice receipt: never infer a color from the source's
  // public Mana Pool order or show this detail to the selecting player.
  const sourceActions=st()?.pvpActionEventsBySide?.AI||[];
  const source=event.effect_action_id?sourceActions.find(x=>x.id===event.effect_action_id):null;
  const resource=(source?.mana_results||[]).find(x=>x.loss_event_id===event.id)||source?.mana_result;
  const gain=resource?.mode==='STEAL'?Math.max(0,Math.trunc(Number(resource.gained_count)||0)):0;
  const detail=(count?'Removed '+label+'.':'')+(event.mana_debt_added?' Mana Debt +'+Number(event.mana_debt_added)+'.':'')+(gain>0?' Gained '+gain+' Mana Shard'+(gain===1?'':'s')+'.':'');
  queuePresentationNotice('mana','Opponent used '+effect+'.',detail,pvpNoticeMs(2000));
}
function presentPvpManaLossAfterReveal(event){
  // Server authority has already committed the exact blind choice. Animate
  // its actual face(s) to the target's Shard Deck, then notify the TARGET.
  // This runs locally from the existing snapshot without a new request.
  if(window.GL_APP_MODE!=='PVP'||event?.side!=='PLAYER')return;
  const epoch=glPresentationEpoch;
  const show=()=>{if(epoch===glPresentationEpoch)presentPvpManaLossNotice(event);};
  if(event.source_side==='PLAYER'&&event.loss_kind==='ABILITY_SPEND'){
    // Paladin/Crusader cost is already resolved by the authoritative engine.
    // No opponent blind-selection flight is appropriate for a self payment.
    setTimeout(show,180);
    return;
  }
  if(event.source_side!=='AI')return;
  const shards=(Array.isArray(event.removed_shards)?event.removed_shards:[])
    .filter(x=>x&&['MANA','CLASS'].includes(x.kind)).slice(0,12);
  const source=playerManaHost?.querySelector('.mana-card')||playerManaHost;
  const target=zoneEl('PLAYER','Shard Deck')?.querySelector('.zoneCard')||zoneEl('PLAYER','Shard Deck');
  if(!shards.length||!source||!target){setTimeout(show,550);return;}
  // Multiple physical Shards can leave in one commit. Render at most four
  // simultaneous card flights for stable FPS; the exact full set is listed
  // by the subsequent notification, including repeated colors.
  const parts=shards.slice(0,4).map(sh=>({src:shardArt(sh),from:source,to:target}));
  runPairMotions(parts,450,()=>{if(epoch===glPresentationEpoch)setTimeout(show,180);});
}
// RC39 PvP public action ledger is already remapped into local PLAYER/AI
// coordinates by the authority. Never animate a hand card before its commit.
function pvpProjectedPlayedEvents(s){
  const journal=s?.pvpActionEventsBySide||{};
  return [...(journal.PLAYER||[]),...(journal.AI||[])].filter(e=>e?.id&&e.card_id)
    .sort(playedChronology);
}
// Server-published HP restoration is authoritative. Unlike a printed Item
// amount, this records the HP actually healed and avoids client-side guessing.
function pvpCommittedHealingTargets(s){
  const result=[];
  for(const event of pvpProjectedPlayedEvents(s)){
    for(const [i,heal] of (event.healing_by_hero||[]).entries()){
      const key=event.id+'|heal|'+i;
      if(pvpSeenHealingResultKeys.has(key))continue;
      pvpSeenHealingResultKeys.add(key);
      if(!presentationPrimed||Number(heal.healed||0)<=0||
        !['AI','PLAYER'].includes(heal.side)||!laneOrder.includes(heal.lane))continue;
      result.push({side:heal.side,lane:heal.lane});
    }
  }
  return result;
}
function playPvpHealingVisuals(targets){
  if(!targets?.length)return;
  let layer=document.getElementById('glBattleFeedbackLayer');
  if(!layer){layer=document.createElement('div');layer.id='glBattleFeedbackLayer';
    layer.className='gl-battle-feedback-layer';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);}
  let created=0;
  for(const target of targets){
    const hero=heroCardEl(target.side,target.lane);
    const anchor=hero?.closest('.gl-hero-physical-stack')||hero||uiLaneElement(target.side,target.lane);
    const box=uiRect(anchor);if(!box||box.width<1||box.height<1)continue;
    const clip=document.createElement('div');clip.className='gl-battle-vfx-clip';
    clip.style.left=box.left+'px';clip.style.top=box.top+'px';clip.style.width=box.width+'px';clip.style.height=box.height+'px';
    for(const corner of ['left','right']){
      const image=document.createElement('img');image.src='/engine/assets/battle/Heal.webp';image.alt='';image.draggable=false;
      image.className='gl-battle-vfx gl-battle-heal gl-battle-heal--'+corner;
      image.style.left=corner==='left'?'4%':'50%';image.style.top='34%';
      image.style.width='46%';image.style.height='58%';clip.appendChild(image);
    }
    layer.appendChild(clip);created++;
    setTimeout(()=>clip.remove(),1250);
  }
  if(created)playPvpBattleSound('Heal.mp3',.52);
}
function playPvpBattleSound(file,volume=.6){
  if(window.GL_APP_MODE!=='PVP'||E()?.getSoundEnabled?.()===false||typeof Audio!=='function')return false;
  try{const clip=new Audio('/engine/assets/audio/battle/'+file);clip.preload='auto';clip.volume=volume;
    const playing=clip.play();playing?.catch?.(()=>{});return true;}catch{return false;}
}
function presentPvpCommittedCardPlay(evt){
  if(window.GL_APP_MODE!=='PVP'||!evt?.card_id)return;
  const label=String(evt.label||'').toUpperCase();
  // These are bookkeeping/effect continuations, not a newly played Hand card.
  if(['TICK','RESOLVE','CANCELED','RANK UP','REPOSITION','RACIAL','ABILITY','LEGACY','TRIBUTE'].includes(label))return;
  const side=evt.source_side==='AI'?'AI':'PLAYER',fromHost=side==='AI'?oppHandTrack:playerHandTrack;
  const toHero=evt.source_lane?heroCardEl(side,evt.source_lane):null;
  const from=fromHost?.querySelector('.hand-card:last-child .hand-art')||
    fromHost?.querySelector('.hand-card:last-child')||fromHost;
  const destination=(label==='DEF'||label==='REACTION')?
    (toHero||activeStage):(activeStage?.querySelector('.active-card-visual')||toHero||activeStage);
  // The local player may already have an optimistic hand-to-Hero presentation;
  // remote actions and local Responses need this authoritative flight/audio.
  if((side==='AI'||['DEF','REACTION'].includes(label))&&!/-[HL]\d{3}$/.test(String(evt.card_id))){
    if(!flyBetween(art(evt.card_id),from,destination,430,null,true))E()?.playCardMotionSound?.();
  }
  // Active Card and Card Played already show the committed opponent action.
  // Do not queue a duplicate OPPONENT PLAYED overlay.
  // The played-card journal is not a resolved Defense result. Keep the
  // card flight above; resolved Block, Dodge, Invincible, Reflect, and
  // Negate visuals/audio come exclusively from the existing committed
  // pvpRc44FeedbackEvents queue. Redirect and canceled Defense must not
  // produce an extra shield or early/duplicate sound here.
}
function presentPvpOpponentDiscard(evt){
  if(window.GL_APP_MODE!=='PVP'||evt?.type!=='PVP_OPPONENT_DISCARD'||evt.side!=='PLAYER')return;
  const zone={HAND:'Hand',MAIN_DECK:'Main Deck',FIELD:'Field',EXP:'Hero EXP',UNKNOWN:'your cards'}[evt.origin]||'your cards';
  const ids=(Array.isArray(evt.card_ids)?evt.card_ids:[]).slice(0,40),names=ids.map(id=>cv(id)?.name||id);
  const count=Number(evt.count)||ids.length;
  const cause=evt.effect_card_id?(cv(evt.effect_card_id)?.name||evt.effect_card_id):'Opponent effect';
  const hero=evt.origin==='EXP'&&evt.target_hero_card_id?' ('+(cv(evt.target_hero_card_id)?.name||'Hero')+')':'';
  const detail=cause+' sent '+count+' card'+(count===1?'':'s')+' from '+zone+hero+' to Discard'+
    (names.length?': '+names.join(', '):'.');
  // Only this affected seat receives the detailed card names; the server did
  // not include these events in the opponent or spectator projection.
  queuePresentationNotice('discard','YOUR CARDS DISCARDED',detail,pvpNoticeMs(2000));
}
function buildPresentationPlan(s){
  showNewCounterEvents(s);
  const prev=previousVisualState;
  const plan={draws:[],publicPicks:[],returns:[],expReturns:[],shards:[],heroTransitions:[],moved:[],combatBatches:[],healTargets:[],manaLossNotices:[],playedActions:[],discardNotices:[]};
  for(const evt of pvpProjectedPlayedEvents(s)){
    if(seenPlayedActionEvents.has(evt.id))continue;
    seenPlayedActionEvents.add(evt.id);
    if(presentationPrimed)plan.playedActions.push(evt);
  }
  plan.combatBatches=[];plan.healTargets=[];plan.rc44Feedback=[];
  for(const event of s.pvpRc44FeedbackEvents||[]){
    if(!event?.id||rc44SeenFeedback.has(event.id))continue;
    // A committed Heal awaiting a mandatory Holy Rejuvenation choice is
    // not yet a playable presentation event. Do not consume its identity.
    // Subsequent snapshots finalize the SAME event; the game never waits.
    if(event.await_cleanse){if(presentationPrimed&&!openingPresentationActive&&!s.gameOver)break;continue;}
    rc44SeenFeedback.add(event.id);
    if(presentationPrimed&&!openingPresentationActive)plan.rc44Feedback.push(event);
  }
  while(rc44SeenFeedback.size>256)rc44SeenFeedback.delete(rc44SeenFeedback.values().next().value);
  for(let i=0;i<plan.rc44Feedback.length;i++){
    const event=plan.rc44Feedback[i],hit=event.feedback;
    if(hit?.kind==='attachment_discard'){queueBattlefieldAttachmentDiscard(hit);continue}
    if(hit?.kind==='attack'&&hit.area){
      const parallel=[hit];
      while(parallel.length<3){
        const next=plan.rc44Feedback[i+1]?.feedback;
        if(next?.kind!=='attack'||!next.area||next.card_id!==hit.card_id||next.source_side!==hit.source_side||
          parallel.some(e=>e.lane===next.lane))break;
        parallel.push(next);i++;
      }
      if(parallel.length>1){E()?.enqueuePvpCommittedFeedback?.({id:event.id,feedback:{kind:'group',parallel}});continue}
    }
    E()?.enqueuePvpCommittedFeedback?.(event);
  }
  const cur=visualStateOf(s);
  if(openingPresentationActive){
    (cur.presentation||[]).forEach(e=>{if(e?.id&&e.reason==='OPENING_HAND')seenPresentationEvents.add(e.id)});
    previousVisualState=cur;return plan;
  }
  // No Rank Up guessing from an old Hero snapshot: it misses the final Tribute
  // EXP when Tribute and Rank Up commit together. Consume the server's exact
  // immutable EXP stack and transaction identifier (RC39).
  (cur.presentation||[]).forEach(e=>{
    if(!e?.id||seenPresentationEvents.has(e.id))return;
    seenPresentationEvents.add(e.id);
    if(!presentationPrimed)return;
    if(e.type==='CARD_DRAWN')plan.draws.push(e);
    else if(e.type==='CARD_PUBLIC_PICKUP')plan.publicPicks.push(e);
    else if(e.type==='CARD_RETURNED_TO_DECK')plan.returns.push(e);
    else if(e.type==='TRIAL_EXP_RETURNED_TO_HAND')plan.expReturns.push(e);
    else if(e.type==='MANA_LOSS_COMMITTED'&&e.side==='PLAYER')plan.manaLossNotices.push(e);
    else if(e.type==='PVP_OPPONENT_DISCARD'&&e.side==='PLAYER'&&!seenDiscardNotifications.has(e.id)){
      seenDiscardNotifications.add(e.id);plan.discardNotices.push(e);
    }
    else if(e.type==='RANK_UP_COMMITTED'&&e.side&&e.lane&&e.to_card_id){
      plan.heroTransitions.push({side:e.side,lane:e.lane,id:e.to_card_id,
        fromId:e.from_card_id||'',kind:'rank',rankUpId:e.id,exhausted:typeof e.exhausted==='boolean'?e.exhausted:!!sideHeroes(s,e.side)?.[e.lane]?.exhausted,
        expCardIds:Array.isArray(e.exp_card_ids)?e.exp_card_ids.slice():[]});
    }
  });
  if(prev&&presentationPrimed){
    for(const side of ['PLAYER','AI']){
      const before=new Set(side==='PLAYER'?prev.playerMana:prev.aiMana),after=side==='PLAYER'?cur.playerMana:cur.aiMana;
      after.forEach(uid=>{if(!before.has(uid)){
        const key=side+'|'+String(uid);
        if(glExternallyPresentedShardUids.has(key))glExternallyPresentedShardUids.delete(key);
        else plan.shards.push({side,uid});
      }});
      const beforeById=new Map(),afterById=new Map();
      for(const lane of laneOrder){
        const a=prev.hero[side][lane],b=cur.hero[side][lane];
        if(a?.motion_key){const key=a.motion_key;beforeById.set(key,beforeById.has(key)?null:lane);}
        if(b?.motion_key){const key=b.motion_key;afterById.set(key,afterById.has(key)?null:lane);}
        if(b?.image_id&&a?.image_id!==b.image_id){
          const wasAlreadyOnField=laneOrder.some(prevLane=>prev.hero[side][prevLane]?.image_id===b.image_id);
          // Legacy arrival is not a Rank Up, so still infer this public move.
          if(b.artwork_legacy&&!a?.artwork_legacy&&!wasAlreadyOnField)plan.heroTransitions.push({side,lane,id:b.image_id,kind:'legacy'});
        }
      }
      if(!pvpSuppressSwapDiff)afterById.forEach((lane,id)=>{
        const from=beforeById.get(id),before=from&&prev.hero[side][from],after=lane&&cur.hero[side][lane];
        if(from&&lane&&from!==lane&&before?.image_id&&before.image_id===after?.image_id)plan.moved.push({side,from,lane,image_id:before.image_id});
      });
    }
  }
  // Prevent the newly returned Hand slots from flashing early. These flags
  // persist across waiting-for-selection snapshots until each flight lands.
  (plan.expReturns||[]).forEach(e=>{
    const side=e.side==='AI'?'AI':'PLAYER',idx=Number(e.hand_index);
    if(Number.isInteger(idx)&&idx>=0)glHiddenCommittedDrawSlots[side].set(idx,'TRIAL-EXP-'+e.id);
  });
  if(s.pending?.type==='trial_rankup_return_exp'){
    pvpDeferredRankTransitions.push(...plan.heroTransitions.filter(x=>x.kind==='rank'));
    pvpDeferredExpReturns.push(...plan.expReturns);
    plan.heroTransitions=plan.heroTransitions.filter(x=>x.kind!=='rank');
    plan.expReturns=[];
  }else{
    if(pvpDeferredRankTransitions.length)plan.heroTransitions.unshift(...pvpDeferredRankTransitions.splice(0));
    if(pvpDeferredExpReturns.length)plan.expReturns.unshift(...pvpDeferredExpReturns.splice(0));
  }
  (plan.draws||[]).forEach(e=>{
    const side=e.side==='AI'?'AI':'PLAYER',idx=Number(e.hand_index);
    if(Number.isInteger(idx)&&idx>=0)glHiddenCommittedDrawSlots[side].set(idx,String(e.id||side+'-'+idx));
  });
  previousVisualState=cur;pvpSuppressSwapDiff=false;if(!presentationPrimed)presentationPrimed=true;return plan;
}
function preparePresentationTargets(plan){

  (plan.shards||[]).forEach(x=>{const host=x.side==='PLAYER'?playerManaHost:aiManaHost;const el=host?.querySelector('.mana-card[data-uid="'+CSS.escape(String(x.uid))+'"]');if(el)el.classList.add('gl-presentation-deferred')});
  (plan.heroTransitions||[]).concat(pvpDeferredRankTransitions).filter(x=>x.kind==='rank').forEach(x=>{
    const hero=heroCardEl(x.side,x.lane),lane=uiLaneElement(x.side,x.lane),pack=hero?.closest('.gl-hero-physical-stack');
    hero?.classList.add('gl-presentation-hidden');lane?.classList.add('gl-rank-transitioning');
    if(pack&&x.fromId&&!pack.querySelector(':scope > .gl-rank-old-hero')){const old=document.createElement('img');old.className='gl-rank-old-hero';old.src=art(x.fromId);old.alt='Previous Hero Rank';old.draggable=false;pack.appendChild(old)}
  });
}
function runPresentationPlan(plan,s){
  showTurnBannerFor(s);
  (plan.playedActions||[]).forEach((evt,i)=>setTimeout(()=>presentPvpCommittedCardPlay(evt),i*120));
  for(const batch of plan.combatBatches||[])playPvpCombatVisualBatch(batch);
  playPvpHealingVisuals(plan.healTargets);
  for(const notice of plan.manaLossNotices||[])presentPvpManaLossAfterReveal(notice);
  for(const notice of plan.discardNotices||[])presentPvpOpponentDiscard(notice);
  queuePvpPublicPickupNotice(plan.publicPicks||[]);
  const draws=(plan.draws||[]).slice(),expReturns=(plan.expReturns||[]).slice(),returns=(plan.returns||[]).flatMap(e=>Array.from({length:Math.min(24,Math.max(0,Math.floor(Number(e.count)||0)))},()=>({side:e.side}))),shards=(plan.shards||[]).slice(),rankTransitions=(plan.heroTransitions||[]).filter(x=>x.kind==='rank'),legacyTransitions=(plan.heroTransitions||[]).filter(x=>x.kind==='legacy');
  // A completed server Draw must never remain invisible because its client
  // animation callback was throttled, detached, or skipped in a background tab.
  // Lock ownership is tied to the exact committed event ID and match epoch,
  // not just a Hand index (later draws can reuse the same index).
  if(draws.length){
    const epoch=glPresentationEpoch;
    const locks=draws.filter(e=>Number.isInteger(Number(e.hand_index))&&Number(e.hand_index)>=0).map(e=>({
      side:e.side==='AI'?'AI':'PLAYER',idx:Number(e.hand_index),token:String(e.id||(e.side==='AI'?'AI':'PLAYER')+'-'+e.hand_index)
    }));
    const recoveryMs=Math.min(14000,Math.max(2400,locks.length*600+950));
    setTimeout(()=>{
      if(epoch!==glPresentationEpoch)return;
      let released=false;
      for(const {side,idx,token} of locks){
        if(glHiddenCommittedDrawSlots[side].get(idx)!==token)continue;
        glHiddenCommittedDrawSlots[side].delete(idx);released=true;
      }
      if(!released)return;
      // Reveal only the CURRENT committed slots. This is presentation-only;
      // no extra Draw, network intent, or game-state update is performed.
      updateCommittedHandSlotVisibility('PLAYER');
      updateCommittedHandSlotVisibility('AI');
      handRenderKey='';opponentHandRenderKey='';
      console.warn('[PvP] Recovered committed Draw presentation after animation timeout.');
    },recoveryMs);
  }
  function runShardSequence(index){
    if(index>=shards.length)return;
    const x=shards[index],from=zoneEl(x.side,'Shard Deck'),host=x.side==='PLAYER'?playerManaHost:aiManaHost,to=host?.querySelector('.mana-card[data-uid="'+CSS.escape(String(x.uid))+'"]');
    if(to){to.classList.remove('gl-presentation-deferred');to.classList.add('gl-presentation-hidden');layoutManaPoolCards(host)}
    const done=()=>{if(to)to.classList.remove('gl-presentation-hidden');layoutManaPoolCards(host);requestAnimationFrame(()=>setTimeout(()=>runShardSequence(index+1),28))};
    if(!flyBetween('/pvp/assets/ui/back-shard.webp',from?.querySelector('.zoneCard')||from,to,390,done))done();
  }
  function runReturnSequence(index){
    if(index>=returns.length){runDrawSequence(0);return;}
    const side=returns[index].side==='AI'?'AI':'PLAYER';
    const from=zoneEl(side,'Discard Pile'),to=zoneEl(side,'Main Deck');
    const next=()=>requestAnimationFrame(()=>setTimeout(()=>runReturnSequence(index+1),22));
    // Main Deck card-back ghost only; zone movement was committed by the engine.
    if(!flyBetween('/pvp/assets/ui/back-main.webp',from,to,300,next,index===0,true))next();
  }
  function runDrawSequence(index){
    if(index>=draws.length){runShardSequence(0);return;}
    const e=draws[index],side=e.side==='AI'?'AI':'PLAYER',idx=Number(e.hand_index),from=zoneEl(side,'Main Deck'),hand=side==='PLAYER'?playerHandTrack:oppHandTrack,to=hand?.querySelector('.hand-card[data-hand-index="'+idx+'"]');
    const token=String(e.id||side+'-'+idx);
    // The watchdog may already have revealed this draw. A late animation must
    // not hide it again or touch a new card reusing this Hand index.
    if(to&&glHiddenCommittedDrawSlots[side].get(idx)===token)to.classList.add('gl-presentation-hidden');
    const done=()=>{
      // An old flight must never reveal a newer card placed at the same index.
      if(glHiddenCommittedDrawSlots[side].get(idx)===token)glHiddenCommittedDrawSlots[side].delete(idx);
      if(to&&!glHiddenCommittedDrawSlots[side].has(idx))to.classList.remove('gl-presentation-hidden');
      requestAnimationFrame(()=>setTimeout(()=>runDrawSequence(index+1),28));
    };
    if(!flyBetween('/pvp/assets/ui/back-main.webp',from?.querySelector('.zoneCard')||from,to,360,done,true,false,side==='PLAYER'&&e.card_id?art(e.card_id):null))done();
  }
  // For each committed Rank Up, return selected EXP and discard the rest
  // TOGETHER, then put the new Rank Hero onto the field. A repeated Skill ID
  // is matched to an event only once by its Rank Up transaction ID.
  function flightReturnedExp(events,from,onComplete){
    const valid=(events||[]).filter(e=>!e.id||!pvpPresentedExpReturnIds.has(e.id));
    if(!valid.length){onComplete();return;}
    const sides=[...new Set(valid.map(e=>e.side==='AI'?'AI':'PLAYER'))];
    let awaiting=sides.length;
    for(const side of sides){
      const batchEvents=valid.filter(e=>(e.side==='AI'?'AI':'PLAYER')===side);
      batchEvents.forEach(e=>{if(e.id)pvpPresentedExpReturnIds.add(e.id)});
      runAtomicTrialReturnBatch(side,batchEvents.map(e=>({
        side,hand_index:e.hand_index,card_id:e.card_id,from,
        src:side==='AI'?'/pvp/assets/ui/back-main.webp':art(e.card_id)
      })),()=>{if(--awaiting===0)onComplete()});
    }
  }
  function runStandaloneExpReturns(){
    if(!expReturns.length){runReturnSequence(0);return;}
    const e=expReturns.shift();
    const group=[e];
    for(let i=expReturns.length-1;i>=0;i--){
      if(expReturns[i].side===e.side&&expReturns[i].lane===e.lane){group.push(expReturns.splice(i,1)[0]);}
    }
    flightReturnedExp(group,heroCardEl(e.side,e.lane),runStandaloneExpReturns);
  }
  function runRankTransition(index){
    if(index>=rankTransitions.length){runStandaloneExpReturns();return;}
    const x=rankTransitions[index],hero=heroCardEl(x.side,x.lane),legacy=zoneEl(x.side,'Legacy Deck'),discard=zoneEl(x.side,'Discard Pile');
    const exp=(x.expCardIds||[]).filter(Boolean);
    const moves=exp.map(id=>{
      const i=expReturns.findIndex(e=>e.side===x.side&&e.lane===x.lane&&e.card_id===id&&
        (!x.rankUpId||!e.rank_up_id||e.rank_up_id===x.rankUpId));
      return {id,returned:i>=0?expReturns.splice(i,1)[0]:null};
    });
    const reveal=()=>{
      const lane=uiLaneElement(x.side,x.lane),pack=hero?.closest('.gl-hero-physical-stack');
      pack?.querySelector(':scope > .gl-rank-old-hero')?.remove();
      hero?.classList.remove('gl-presentation-hidden');lane?.classList.remove('gl-rank-transitioning');
      requestAnimationFrame(()=>setTimeout(()=>runRankTransition(index+1),36));
    };
    const bringRank=()=>{if(!flyToHeroOrientation(art(x.id),legacy?.querySelector('.zoneCard')||legacy,hero,x.side,x.lane,350,reveal,true,x.exhausted))reveal()};
    if(!moves.length){bringRank();return;}
    const returning=moves.filter(x=>x.returned).map(x=>x.returned);
    const discarded=moves.filter(x=>!x.returned);
    let pending=(returning.length?1:0)+discarded.length;
    if(!pending){bringRank();return;}
    const done=()=>{if(--pending===0)bringRank()};
    // One simultaneous batch, not a per-card stagger; Face-down for opponent.
    if(returning.length)flightReturnedExp(returning,hero,done);
    const dest=discard?.querySelector('.zoneCard')||discard;
    discarded.forEach((move,i)=>{
      if(!flyBetween(art(move.id),hero,dest,330,done,i===0))done();
    });
  }
  legacyTransitions.forEach((x,i)=>setTimeout(()=>{const from=zoneEl(x.side,'Legacy Deck'),to=heroCardEl(x.side,x.lane);flyBetween(art(x.id),from?.querySelector('.zoneCard')||from,to,430)},i*70));
  if(rankTransitions.length){
    const started=Date.now();
    const afterTribute=()=>{
      if(battlefieldPresentationBusy()&&Date.now()-started<2500){setTimeout(afterTribute,32);return;}
      runRankTransition(0);
    };
    afterTribute();
  }else runStandaloneExpReturns();
  E()?.flushBattleFeedback?.();
}
function responseOptionsForHand(rw,idx){
  const out=[];(rw?.options||[]).forEach((o,i)=>{if(o?.hand_index!=null&&Number(o.hand_index)===Number(idx))out.push(i)});return out;
}
// Source and protected recipient are two separate decisions for an allied
// Defense. For a team-wide Defense only the source is chosen: its target is
// ALL allied Heroes, never one arbitrarily selected Hero.
const RESPONSE_ALLIED_SOURCE_CARDS=new Set(['S0-CLE-009','S0-CLE-022','S0-CLE-025','S0-WAR-004']);
const RESPONSE_SINGLE_PROTECTED_CARDS=new Set(['S0-CLE-009','S0-WAR-004']);
function responseRouteFrame(s){
  const n=window.GL_S0_PVP_NETWORK?.state,rw=s?.responseWindow;
  if(!n?.connected||n.lastImportedRevision!==n.revision||n.role!=='player'||n.status!=='started'||n.inflight||s?.gameOver||rw?.response_owner!=='PLAYER')return null;
  return {revision:n.revision,seat:n.seat,ws:n.ws,token:String(rw.response_window_token||''),card:rw.card_id,target:rw.target_lane,kind:rw.kind,options:JSON.stringify(rw.options||[])};
}
function clearLocalResponseRoute(){uiResponseSourceChoice=null;responseRollbackSnapshot=null;}
function clearStaleResponseRoute(s){
  if(!uiResponseSourceChoice)return false;
  const a=uiResponseSourceChoice.frame,b=responseRouteFrame(s);
  if(!a||!b||Object.keys(a).some(k=>a[k]!==b[k])){clearLocalResponseRoute();return true;}
  return false;
}
// Drag and the existing PLAY button enter the same source-selection/payment route.
function beginDropResponse(index,cardId,side,lane,revision){
  const n=window.GL_S0_PVP_NETWORK?.state,s=st(),rw=s?.responseWindow,live=n?.snapshot?.appState;
  if(!responseRouteFrame(s)||uiResponseSourceChoice||n.revision!==revision||side!=='PLAYER'||
     !['incoming_attack','incoming_ability_damage'].includes(rw.kind)||rw.target_side!==side||rw.target_lane!==lane||
     (s.pending&&s.pending.type!=='response_window')||s.playerHand?.[index]!==cardId||
     live?.playerHand?.[index]!==cardId||live.responseWindow?.target_side!==side||live.responseWindow?.target_lane!==lane||
     live.responseWindow?.kind!==rw.kind||live.responseWindow?.card_id!==rw.card_id||
     live.responseWindow?.response_owner!=='PLAYER'||String(live.responseWindow?.response_window_token||'')!==String(rw.response_window_token||'')||
     JSON.stringify(live.responseWindow?.options||[])!==JSON.stringify(rw.options||[]))return false;
  const options=responseOptionsForHand(rw,index).filter(i=>rw.options[i].card_id===cardId);
  if(!options.length)return false;
  beginResponseFromHand(index,options);return true;
}
function beginDropEffectTribute(index,cardId,side,lane,revision,choiceIndex,token){
  const n=window.GL_S0_PVP_NETWORK?.state,s=st(),p=s?.pending,live=n?.snapshot?.appState?.pending;
  if(!n?.connected||n.role!=='player'||n.status!=='started'||n.inflight||n.revision!==revision||n.lastImportedRevision!==revision||s?.gameOver||s?.turn!=='PLAYER'||s.responseWindow||side!=='PLAYER'||
     live?.decision_side!=='PLAYER'||live.type!=='card_search_choice'||live.zone!=='hand'||live.source_card_id!=='S0-EVT-004'||live.resolve_to!=='source_exp'||live.multi_select||
     (live.host_side||live.source_side||live.side)!==side||(live.host_lane||live.source_lane)!==lane||String(live.commit_token||'')!==token||String(p?.commit_token||'')!==token||
     s.playerHand?.[index]!==cardId||n.snapshot.appState.playerHand?.[index]!==cardId||live.candidates?.[choiceIndex]?.hand_index!==index||live.candidates?.[choiceIndex]?.card_id!==cardId)return false;
  const selected=intent('selectCardSearchChoice',[choiceIndex]);
  if(!selected?.ok||!selected.local||n.revision!==revision||n.inflight)return false;
  const next=st()?.pending;
  if(!directTributeHeroReady(next,side,lane)||selectedChoiceIndex(next)!==choiceIndex||String(next.commit_token||'')!==token)return false;
  // The network adapter sends one atomic commit with exact candidate indices.
  const result=intent('handleChoiceConfirm',[]);
  if(result?.ok){try{queueBattlefieldSourceExpMotion(next,lane)}catch{}return true;}
  return false;
}
function responseChoiceLanes(s){
  const choice=uiResponseSourceChoice,rw=s?.responseWindow;
  if(!choice||rw?.response_owner!=='PLAYER')return new Map();
  const m=new Map();
  if(choice.stage==='protected'){
    const selected=rw.options?.[choice.selectedOptionIndex];
    if(selected && rw.target_lane && RESPONSE_SINGLE_PROTECTED_CARDS.has(selected.card_id))
      m.set(rw.target_lane,choice.selectedOptionIndex);
    return m;
  }
  choice.optionIndices.forEach(i=>{const o=rw.options?.[i];if(o?.source_lane)m.set(o.source_lane,i)});
  return m;
}
function selectResponseRouteHero(side,lane){
  const s=st();if(clearStaleResponseRoute(s)){renderNow();return;}
  const choice=uiResponseSourceChoice,rw=s?.responseWindow;
  if(!choice||side!=='PLAYER'||rw?.response_owner!=='PLAYER')return;
  const optionIndex=responseChoiceLanes(s).get(lane);
  if(optionIndex==null)return;
  const option=rw.options?.[optionIndex];if(!option)return;
  if(choice.stage==='protected'){
    // Keep the target fixed to the Hero actually being attacked. Response
    // routing must not give the player a way to protect an unrelated Hero.
    if(lane!==rw.target_lane)return;
    confirmResponseOption(optionIndex);return;
  }
  if(RESPONSE_SINGLE_PROTECTED_CARDS.has(option.card_id)){
    choice.stage='protected';choice.selectedOptionIndex=optionIndex;
    renderNow();return;
  }
  // Sacred Bulwark / Blessing of Divinity explicitly affect ALL your Heroes.
  // Choosing a single recipient here would change the printed card rules.
  confirmResponseOption(optionIndex);
}
// PvP pre-Response calculated damage disclosure: unlike printed card damage,
// server rw.damage already includes Arrow Barrage's Mana-spend formula and other
// modifiers. Keep the amount visible for the *entire* Response decision.
// Always present the single incoming Skill, not separate banners per Hero.
// Formula inputs are viewer-safe values published by the server. Printed 0 or
// nonprinted damage is never shown as a fake 0 -> X modifier transition.
function touchResponseWindowKey(s){
  const rw=s?.responseWindow;
  if(!rw||rw.response_owner!=='PLAYER'||s.gameOver)return '';
  return JSON.stringify([rw.response_window_token||rw.commit_token||rw.card_played_chain_id||'',rw.kind,rw.card_id,rw.ability_id,rw.source_side,rw.source_lane,rw.target_side,rw.target_lane,rw.damage,rw.card_played_chain_target_step,s.round,s.phase,rw.options||[]]);
}
function closeTouchResponse(){
  touchResponseKey='';touchResponseSignature='';responseFitKey='';touchResponseOverlay.classList.remove('open');
  document.body.classList.remove('gl-touch-response-active');
  document.querySelectorAll('.gl-combat-card.gl-response-duplicate').forEach(el=>el.classList.remove('gl-response-duplicate'));
}
function renderTouchResponse(s){
  const key=touchResponseWindowKey(s);
  // Payment, source selection, mandatory choices, Review, Lobby and other
  // existing dialogs own their own controls. Restore this view when their
  // original Response Window resumes, never create a new window.
  if(!key||lobbyIsOpen||uiResponseSourceChoice||phoneBlockingOverlay()||phoneSidebarOpen()||sidebar.classList.contains('history-open')||sidebar.classList.contains('battlelog-open')||
     (s.pending&&s.pending.type!=='response_window')||!primary.classList.contains('gl-pass')||primary.disabled){closeTouchResponse();return;}
  const rw=s.responseWindow;
  // A missing presentation row must never remove the only legal PASS control.
  const view=s.pvpResponsePresentation;
  const info=view&&view.card_id===rw.card_id?view:{card_id:rw.card_id,name:rw.ability_name||cv(rw.card_id)?.name||'Incoming action',effect:'Review the incoming card.',damage:Number.isFinite(s.pvpRc44IncomingDamage)&&['incoming_attack','incoming_ability_damage'].includes(rw.kind)?s.pvpRc44IncomingDamage:null,damage_type:rw.damage_type||''};
  const sig=JSON.stringify(info)+'|'+phonePrototype();
  if(key!==touchResponseKey||sig!==touchResponseSignature){
    touchResponseKey=key;touchResponseSignature=sig;
    const img=touchResponseOverlay.querySelector('img');img.alt=info.name||'Incoming card';img.hidden=!phonePrototype()||!info.card_id;if(!img.hidden)setPvpNoticeArtwork(img,info.card_id);
    touchResponseOverlay.querySelector('h2').textContent=info.name||'Incoming card';
    const damage=touchResponseOverlay.querySelector('.gl-touch-response-damage');
    damage.hidden=info.damage==null;damage.textContent=info.damage==null?'':(info.damage_summary||[info.damage,info.damage_type,'Damage'].filter(x=>x!==undefined&&x!==null&&x!=='').join(' '));
    const modifier=touchResponseOverlay.querySelector('.gl-touch-response-modifier');modifier.textContent=info.modifier||'';modifier.hidden=!info.modifier;
    const copy=touchResponseOverlay.querySelector('.gl-touch-response-effect');copy.textContent=info.effect||'';copy.hidden=!info.effect;copy.parentElement.scrollTop=0;

  }
  const rect=phonePrototype()?uiLayoutRect:uiRect;
  const field=rect(BF),phase=rect(BF.querySelector('.phase'));
  if(!field||!phase||field.width<=0||phase.top<=field.top){closeTouchResponse();return;}
  const touch=phonePrototype();
  const inset=touch?8:Math.min(60,Math.max(8,(phase.top-field.top)*.14));
  const band=Math.max(0,phase.top-field.top-inset-8);
  const screenW=touch?(uiLayoutRect(appRoot)?.width||uiViewportSize().width):uiViewportSize().width;
  const w=Math.max(1,Math.min(screenW*.50,screenW-16));
  touchResponseOverlay.style.removeProperty('--gl-touch-response-x');
  touchResponseOverlay.style.setProperty('--gl-touch-response-y',(field.top+inset)+'px');
  touchResponseOverlay.style.setProperty('--gl-touch-response-w',w+'px');
  touchResponseOverlay.style.setProperty('--gl-touch-response-h',band+'px');
  touchResponseOverlay.classList.add('open');document.body.classList.add('gl-touch-response-active');
  fitResponseNotification(w,band,sig+'|'+touch);
  // Hide only the duplicated incoming card face, not its underlying action or arrow.
  document.querySelectorAll('.gl-combat-card[data-response-card-id]').forEach(el=>el.classList.toggle('gl-response-duplicate',
    !!info.card_id&&el.dataset.responseCardId===info.card_id&&el.dataset.responseSourceSide===String(rw.source_side||'')&&
    (!rw.source_lane||el.dataset.responseSourceLane===String(rw.source_lane))));
}
let responseFitKey='';
function fitResponseNotification(width,height,signature){
  const copy=touchResponseOverlay.querySelector('.gl-touch-response-copy');
  const body=touchResponseOverlay.querySelector('.gl-touch-response-body');
  const content=touchResponseOverlay.querySelector('.gl-touch-response-content');
  if(!copy||!body||!content)return;
  const key=[width,height,signature,document.fonts?.status||''].join('|');
  if(responseFitKey===key)return;
  responseFitKey=key;
  // Resolve the CSS variable through a real computed font size, including clamp/calc.
  copy.style.removeProperty('--gl-response-fit-font');
  const base=parseFloat(getComputedStyle(copy).fontSize)||16;
  const rows=[...copy.children].filter(el=>!el.hidden);
  const fits=()=>{
    const lines=rows.reduce((sum,el)=>sum+Math.max(1,Math.round(el.getBoundingClientRect().width===0?0:el.offsetHeight/(parseFloat(getComputedStyle(el).lineHeight)||base))),0);
    return lines<=4&&body.offsetHeight<=height+1&&body.offsetWidth<=width+1&&copy.scrollWidth<=copy.clientWidth+1;
  };
  if(fits())return;
  // Only exceptionally long effects need a smaller size. Retain every word
  // rather than hiding the end of a sentence to meet a fixed line budget.
  let lo=4,hi=base;
  for(let i=0;i<12;i++){
    const mid=(lo+hi)/2;copy.style.setProperty('--gl-response-fit-font',mid+'px');
    if(fits())lo=mid;else hi=mid;
  }
  copy.style.setProperty('--gl-response-fit-font',Math.floor(lo*10)/10+'px');
}
function renderResponseRouteGuide(s){
  const choice=uiResponseSourceChoice,rw=s?.responseWindow;
  if(!choice||rw?.response_owner!=='PLAYER'){
    responseRouteGuide.classList.remove('open');responseRouteGuide.setAttribute('aria-hidden','true');return;
  }
  const opt=rw.options?.[choice.stage==='protected'?choice.selectedOptionIndex:choice.optionIndices[0]],id=opt?.card_id||'',name=cv(id)?.name||'Defense';
  let caption='SELECT HERO TO USE '+name.toUpperCase();
  if(choice.stage==='protected'){
    const lane=opt?.source_lane||'',hero=sideHeroes(s,'PLAYER')?.[lane];
    caption=(cv(heroImageId(hero))?.name||'Selected Hero')+' → SELECT ATTACKED HERO TO PROTECT';
  }else if(!RESPONSE_SINGLE_PROTECTED_CARDS.has(id))caption+=' — PROTECTS ALL ALLIES';
  responseRouteGuide.textContent=caption;
  const vp=uiViewportSize();responseRouteGuide.style.left=vp.width/2+'px';responseRouteGuide.style.maxWidth=Math.min(vp.width*.78,810)+'px';
  const fallback=document.getElementById('glRc36ConditionalAttack');
  const disclosure=touchResponseOverlay.classList.contains('open')?uiRect(touchResponseOverlay.querySelector('.gl-touch-response-copy')):fallback?.classList.contains('show')?uiRect(fallback):null;
  responseRouteGuide.style.top=Math.max(56,Math.min(115,vp.height*.11),disclosure?disclosure.bottom+8:0)+'px';
  responseRouteGuide.classList.add('open');responseRouteGuide.setAttribute('aria-hidden','false');
}
function beginResponseFromHand(handIndex,optionIndices){
  optionIndices=(optionIndices||[]).filter(i=>Number.isInteger(Number(i))).map(Number);
  if(!optionIndices.length)return;
  const s=st(),rw=s?.responseWindow,frame=responseRouteFrame(s);
  if(!frame)return;
  optionIndices=optionIndices.filter(i=>rw.options?.[i]?.hand_index!=null&&Number(rw.options[i].hand_index)===Number(handIndex)&&rw.options[i].card_id===s.playerHand?.[handIndex]);
  if(!optionIndices.length)return;
  responseRollbackSnapshot=B()?.getSnapshot?.()||null;
  const id=rw?.options?.[optionIndices[0]]?.card_id;
  if(rw?.response_owner==='PLAYER'&&rw.kind==='incoming_attack'&&RESPONSE_ALLIED_SOURCE_CARDS.has(id)){
    uiResponseSourceChoice={handIndex:Number(handIndex),optionIndices,stage:'source',selectedOptionIndex:null,frame};renderNow();return;
  }
  if(optionIndices.length===1){confirmResponseOption(optionIndices[0]);return}
  const lanes=optionIndices.map(i=>rw?.options?.[i]?.source_lane).filter(Boolean);
  if(new Set(lanes).size<=1){confirmResponseOption(optionIndices[0]);return}
  uiResponseSourceChoice={handIndex:Number(handIndex),optionIndices,stage:'source',selectedOptionIndex:null,frame};renderNow();
}
function isDefenseResponseArrowCard(cardId){
  const def=rawCardDef(cardId)||cv(cardId)||{},family=String(def.family||'').toLowerCase();
  const subtype=String(def.classification||def.action_category||def.card_subtype||def.subtype||'').toLowerCase();
  // Protection Items and Defense Skills are defensive Responses; unrelated
  // REACTION effects must keep their own targeting and connector logic.
  return (family==='skill' && subtype==='defense') || (family==='item' && subtype==='protection');
}
function protectedHeroFromResponse(rw){
  const atk=findAttackContextInWindow(rw)||rw;
  if(!atk?.target_side||!atk?.target_lane)return null;
  const h=sideHeroes(st(),atk.target_side)?.[atk.target_lane];
  return {target_side:atk.target_side,target_lane:atk.target_lane,
    target_hero_card_id:atk.target_hero_card_id||heroImageId(h)||null};
}
function confirmResponseOption(optionIndex){
  if(!responseRollbackSnapshot)responseRollbackSnapshot=B()?.getSnapshot?.()||null;
  const before=st(),rw=before?.responseWindow,opt=rw?.options?.[Number(optionIndex)];
  if(opt?.card_id&&isDefenseResponseArrowCard(opt.card_id)){
    const target=protectedHeroFromResponse(rw);
    if(target){const attack=findAttackContextInWindow(rw)||rw;transientDefenseConnector={card_id:opt.card_id,...target,response_token:String(attack.response_window_token||''),incoming_card_id:String(attack.card_id||''),source_side:attack.source_side,source_lane:attack.source_lane,sequence_index:attack.multi_sequence?.index??null,response_revision:window.GL_S0_PVP_NETWORK?.state?.revision};}
  }
  uiResponseSourceChoice=null;
  intent('selectAndConfirmResponse',[Number(optionIndex)]);
  // Once an engine Response choice has been confirmed, any payment cancellation is
  // authoritative through cancelResponsePaymentChoice(); the UI snapshot is no longer a rollback source.
  responseRollbackSnapshot=null;
}
function cancelResponsePrecommit(){
  uiResponseSourceChoice=null;transientDefenseConnector=null;
  const s=st();
  // Once the Response payment screen is open, cancellation is an authoritative
  // state-machine transition handled by the engine. Do not roll the whole match
  // back to a local UI snapshot: the original Response Window is stored in the
  // pending payment state and is restored without spending any costs.
  if(s?.pending?.type==='response_payment_choice'){
    responseRollbackSnapshot=null;
    intent('cancelResponsePaymentChoice',[]);
    return true;
  }
  // Snapshot rollback is retained only for the earlier UI-only source-choice
  // presentation path, before an engine Response payment pending state exists.
  if(responseRollbackSnapshot&&B()?.importSnapshot){
    B().importSnapshot(responseRollbackSnapshot,{skipImportAnimations:true});
    responseRollbackSnapshot=null;renderNow();return true;
  }
  return false;
}
function heroCombatHeld(side,lane,s){
  if(!combatChainStillActive(s))return false;
  return heldCombatCards.some(a=>a.side===side&&a.lane===lane&&!a.no_source);
}
function findAttackContextInWindow(rw){
  if(!rw)return null;
  if(rw.kind==='incoming_attack')return rw;
  if(rw.response_continuation){const x=findAttackContextInWindow(rw.response_continuation);if(x)return x}
  if(rw.original_attack_context){const x=findAttackContextInWindow(rw.original_attack_context);if(x)return x}
  return null;
}
function findActiveAttackWindow(s){
  let x=findAttackContextInWindow(s?.responseWindow);if(x)return x;
  const p=s?.pending;
  if(p?.type==='response_payment_choice')return findAttackContextInWindow(p.incoming_response_window);
  if(p?.after_stoneblood_response)return findAttackContextInWindow(p.after_stoneblood_response);
  return null;
}
const PRECOMMIT_PENDING_TYPES=new Set(['warp_scroll_selection','source_selection','target_selection','scouting_target_selection','scouting_exp_selection','exact_two_target_selection','double_casting_target_selection','mana_spend_choice','mana_shard_payment_choice','optional_magical_surge','status_removal_choice','tribute_target','racial_target_selection','hero_ability_target_selection','legacy_cost_selection','legacy_hero_target_selection','manual_reposition']);
function recentEventForCard(s,side,cardId){
  const list=side==='AI'?(s?.opponentPlayedEvents||s?.aiPlayedEvents||[]):(s?.playerPlayedEvents||[]);
  return list.find(e=>e&&e.card_id===cardId)||null;
}
function pendingActionInfo(s,p){
  if(!p||PRECOMMIT_PENDING_TYPES.has(p.type))return null;
  if(['hand_limit_discard','draw_replacement_choice','legacy_defeat_choice','response_window'].includes(p.type))return null;
  const id=p.card_id||p.response_option?.card_id||null;
  if(!id)return null;
  const side=p.source_side||p.host_side||p.side||p.decision_side||'PLAYER';
  const evt=recentEventForCard(s,side,id);
  const sourceCardId=p.source_card_id||p.response_option?.source_card_id||evt?.source_card_id||null;
  const fallbackLane=p.source_lane||p.host_lane||p.response_option?.source_lane||evt?.source_lane||null;
  const lane=currentLaneForSourceCard(s,side,sourceCardId,fallbackLane);
  const targetSide=p.target_side||evt?.target_side||null;
  const targetHeroId=p.target_hero_card_id||evt?.target_hero_card_id||null;
  const targetLane=currentLaneForTargetHero(s,targetSide,targetHeroId,p.target_lane||evt?.target_lane||null);
  return{card_id:id,side,lane,source_card_id:sourceCardId,target_side:targetSide,target_lane:targetLane,target_hero_card_id:targetHeroId,no_source:!lane};
}
function bindBattlefieldHandHover(card){
  if(!card||card.dataset.glHoverBound==='1')return;card.dataset.glHoverBound='1';
  let leaveTimer=0;
  card.addEventListener('pointerenter',e=>{
    if(!pvpMouseHoverEvent(e)||denseCursorHand(card))return;
    clearTimeout(leaveTimer);card.classList.add('is-hovered');syncExpButtonLock();
  });
  card.addEventListener('pointerleave',e=>{
    if(!pvpMouseHoverEvent(e)||denseCursorHand(card))return;
    clearTimeout(leaveTimer);leaveTimer=setTimeout(()=>{card.classList.remove('is-hovered');syncExpButtonLock()},170);syncExpButtonLock();
  });
  card.addEventListener('focusin',syncExpButtonLock);
  card.addEventListener('focusout',()=>setTimeout(syncExpButtonLock,0));
}

// F37: in a dense cursor Hand, the raised face can temporarily cover the
// exposed edge of its neighbor. Resolve hover from stable, untransformed
// layout slots while sweeping the resting artwork band. Above that band,
// and on real PLAY/TRIBUTE buttons, preserve actual hit targets. This is
// presentation only: no synthetic clicks or changes to card legality.
function clearDenseHandHover(){
  const active=playerHandTrack.querySelectorAll('.hand-card.is-hovered');
  active.forEach(card=>card.classList.remove('is-hovered'));
  if(battlefieldHoverSource&&playerHandTrack.contains(battlefieldHoverSource))hideBattlefieldHoverPreview();
  if(active.length)syncExpButtonLock();
}
function denseHandHoverCard(e){
  const target=e.target?.closest?.('.hand-card');
  if(!target||!playerHandTrack.contains(target))return null;
  if(e.target.closest('.card-actions'))return target;
  const cards=[...playerHandTrack.children].filter(c=>c.classList.contains('hand-card'));
  const first=cards[0],last=cards.at(-1);if(!first||!last)return null;
  const r=playerHandTrack.getBoundingClientRect(),scale=currentUiScale();
  const x=(e.clientX-r.left)/scale,y=(e.clientY-r.top)/scale;
  const restingTop=first.offsetTop+first.offsetHeight*.15;
  if(y>=restingTop&&x>=first.offsetLeft&&x<last.offsetLeft+last.offsetWidth){
    for(let i=cards.length-1;i>=0;i--)if(x>=cards[i].offsetLeft)return cards[i];
  }
  return target;
}
function routeDenseHandHover(e){
  if(e.buttons||!pvpMouseHoverEvent(e)||!denseCursorHand(playerHandTrack)||backgroundPreviewSuppressed(playerHandTrack))return;
  const card=denseHandHoverCard(e);
  if(!card||card.classList.contains('gl-presentation-hidden')||card.classList.contains('gl-draw-reservation-slot')){clearDenseHandHover();return;}
  const active=playerHandTrack.querySelector('.hand-card.is-hovered');
  if(active!==card){
    playerHandTrack.querySelectorAll('.hand-card.is-hovered').forEach(other=>{if(other!==card)other.classList.remove('is-hovered')});
    card.classList.add('is-hovered');syncExpButtonLock();
  }
  const img=card.querySelector('.hand-art');
  if(img&&battlefieldHoverSource!==img)showBattlefieldCardPreview(img,'hand',card);
}
playerHandTrack.addEventListener('pointermove',routeDenseHandHover);
playerHandTrack.addEventListener('pointerover',routeDenseHandHover);
playerHandTrack.addEventListener('pointerleave',e=>{if(pvpMouseHoverEvent(e)&&denseCursorHand(playerHandTrack))clearDenseHandHover()});

// Stage 1.5.9: calculate the fan from the actual number of visible slots on both sides.
// This removes the old nth-child edge mismatch when the Hand was shorter than the authored fan.
function applyHandFan(track,side){
  const cards=[...track.querySelectorAll('.hand-card')],n=cards.length,isPlayer=side==='PLAYER';
  cards.forEach(c=>{c.style.removeProperty('--fan-rot');c.style.removeProperty('--fan-lift');c.style.removeProperty('--opp-fan-rot');c.style.removeProperty('--opp-fan-lift')});
  if(!n)return;
  const center=(n-1)/2,max=Math.max(center,1),maxRot=n<=1?0:Math.min(3.6,1.15+(n-2)*.48),maxLift=n<=1?0:2.7;
  cards.forEach((c,i)=>{
    const t=center===0?0:(i-center)/max,rot=maxRot*t,lift=maxLift*Math.pow(Math.abs(t),1.55);
    if(isPlayer){c.style.setProperty('--fan-rot',rot.toFixed(2)+'deg');c.style.setProperty('--fan-lift',lift.toFixed(2)+'px');}
    else{c.style.setProperty('--opp-fan-rot',(-rot).toFixed(2)+'deg');c.style.setProperty('--opp-fan-lift',lift.toFixed(2)+'px');}
  });
}


function layoutBattlefieldHand(track,side){
  const hand=track.closest('.hand'),cards=[...track.querySelectorAll(':scope > .hand-card')];
  const player=side==='PLAYER',scale=currentUiScale();
  const hr=uiLayoutRect(hand),pool=uiLayoutRect(document.querySelector(player?'.player-mana-pool':'.opponent-mana-pool'));
  const identity=uiLayoutRect(document.querySelector(player?'.player-name.identity-card':'.hand-title.identity-card'));
  const tokens=uiLayoutRect(document.querySelector(player?'.player-right-rail .racial-row':'.opponent-left-rail .racial-row'));
  if(!hr||hr.width<1||!pool||!identity||!tokens)return;
  const unit=parseFloat(document.documentElement.style.getPropertyValue('--gl-field-scale'))||1;
  const inset=8*unit*scale;
  const left=Math.max(hr.left+inset, (player?pool.right:Math.max(identity.right,tokens.right))+inset);
  const right=Math.min(hr.right-inset, (player?Math.min(identity.left,tokens.left):pool.left)-inset);
  const span=Math.max(1,(right-left)/scale),n=cards.length;
  const normal=parseFloat(document.documentElement.style.getPropertyValue('--gl-normal-hand-w'))||108*1.32*.68;
  // Up to 45% edge overlap keeps a distinct clickable portion of every
  // card and its action-button column. Reserve fan/hover expansion on both
  // sides. The measured slot, not a fixed count threshold, governs shrinking.
  const minExposed=.55, edgeReserve=.14, fixedReserve=4*unit;
  const fitWidth=(span-fixedReserve)/(1+edgeReserve+Math.max(0,n-1)*minExposed);
  const width=Math.max(1,Math.min(normal,n?fitWidth:normal));
  const available=Math.max(1,span-fixedReserve-width*edgeReserve);
  const preferred=adaptiveStageActive()?4*unit:-5*unit;
  const spacing=n>1?Math.min(preferred,(available-n*width)/(n-1)):0;
  const set=(k,v)=>{if(track.style.getPropertyValue(k)!==v)track.style.setProperty(k,v)};
  set('--gl-hand-left',((left-hr.left)/scale).toFixed(3)+'px');set('--gl-hand-space',span.toFixed(3)+'px');
  set('--gl-fit-hand-w',width.toFixed(3)+'px');set('--gl-fit-hand-h',(width*7/5).toFixed(3)+'px');
  set('--gl-hand-spacing',spacing.toFixed(3)+'px');
  const dense=width<normal-.01||spacing < -width*.14;
  if(player&&!phonePrototype()&&track.classList.contains('gl-hand-dense')!==dense)clearDenseHandHover();
  track.classList.toggle('gl-hand-dense',dense);
}
function syncPlayerHandToHeroCenter(){layoutBattlefieldHand(playerHandTrack,'PLAYER')}
function syncOpponentHand(){layoutBattlefieldHand(oppHandTrack,'AI')}
function syncPlayerManaPoolToHeroLeft(){const field=document.querySelector('.player-field'),lane=uiLaneElement('PLAYER','LEFT'),pool=document.querySelector('.player-mana-pool');if(!field||!lane||!pool)return;const scale=currentUiScale(),fr=uiLayoutRect(field),lr=uiLayoutRect(lane),left=parseFloat(getComputedStyle(pool).left)||4,right=(lr.right-fr.left)/scale,w=Math.max(120,right-left);pool.style.setProperty('--player-mana-pool-w',w+'px');pool.style.width=w+'px';const op=document.querySelector('.opponent-mana-pool'),lockOpponent=centerChoiceModeFor(st())==='opponent-shard';if(op&&!lockOpponent)op.style.width=w+'px';renderMana();requestAnimationFrame(()=>{syncPlayerHandToHeroCenter();syncOpponentHand()})}
window.syncPlayerHandToHeroCenter=syncPlayerHandToHeroCenter;window.syncOpponentHand=syncOpponentHand;window.syncPlayerManaPoolToHeroLeft=syncPlayerManaPoolToHeroLeft;
function sortedShardPoolForDisplay(pool,side){
  // v6.90.4: preserve canonical Pool order exactly. New draws are appended by the
  // engine, so they now land naturally at the visual end instead of being re-sorted
  // by Shard kind. Center payment reuses this same stable order.
  return (pool||[]).slice();
}
function layoutManaPoolCards(host){
  if(!host)return;const cards=[...host.querySelectorAll(':scope > .mana-card')];if(!cards.length)return;
  const rootCss=getComputedStyle(document.documentElement);
  const ratio=parseFloat(rootCss.getPropertyValue('--hero-ratio'))||5/7;
  // F36: use the current unrotated Hero face, never a previous Shard's
  // fitted inline width. Overlap the fixed-size faces before considering
  // a fit fallback (only if a single card cannot fit the host).
  const base=parseFloat(rootCss.getPropertyValue('--hero-base-w-logical'))||108;
  const unit=parseFloat(rootCss.getPropertyValue('--gl-field-scale'))||1;
  const hero=document.querySelector('.hero-lane .hero-card');
  const heroW=(hero&&parseFloat(getComputedStyle(hero).width))||base*1.32;
  const measured=heroW*(Number(rootCss.getPropertyValue('--gl-mana-hero-ratio'))||.56);
  const hostCss=getComputedStyle(host);
  const hostWidth=host.clientWidth||parseFloat(hostCss.width);
  const hostHeight=host.clientHeight||parseFloat(hostCss.height);
  if(hostWidth<1||hostHeight<1)return;
  const start=Math.min(2*unit,Math.max(0,(hostWidth-1)/2));
  const inner=Math.max(1,hostWidth-2*start);
  const cw=Math.max(1,Math.min(measured,inner,hostHeight*ratio));
  const naturalStep=cw+5*unit;
  // One continuous Shard stack. Position sorting is handled by renderPool; layering follows
  // the visual stack direction only, never Shard type and never payment-selection state.
  // The last Shard must never extend beyond its Pool boundary, even at
  // nonstandard browser zoom. Overlap rather than overflowing when crowded.
  const step=cards.length<=1?0:Math.max(0,Math.min(naturalStep,(inner-cw)/(cards.length-1)));
  const isPlayer=host===playerManaHost||host.id==='manaCards';
  cards.forEach((c,i)=>{
    // Resize card's box, keeping click hitbox within Pool when needed.
    c.style.width=cw+'px';c.style.height=(cw/ratio)+'px';
    c.style.left=(isPlayer?(start+i*step):(Math.max(start,hostWidth-cw-start-i*step)))+'px';
    // Player: farther right = in front. Opponent: leftmost (latest visually added) = in front.
    // A selected/lifted Shard changes only Y; it must not jump above a Shard that is already
    // in front of it in the horizontal stack.
    const z=100+i;
    c.style.setProperty('z-index',String(z),'important');
  });
}


// S1-style browser-only draft: Season 0 rules still come from server pending
// shard_choices and are validated again by the authority at PAY.
function pvpManaInfo(s=st()){
  if(window.GL_APP_MODE==='PVP')return window.GL_PVP_MANA_DRAFT?.getInfo(s)||null;
  return E().getManaPlan?.()||null;
}
function pvpResponseDiscardIndices(p,s=st()){
  return p?.type==='response_payment_choice'&&window.GL_APP_MODE==='PVP'
    ?(pvpManaInfo(s)?.selected_indices||[]):(p?.selected_indices||[]);
}
function syncManaDraftHighlights(s=st()){
  const info=pvpManaInfo(s),chosen=new Set((info?.plan?.selected_shard_uids||[]).map(String));
  if(info?.surge?.selected&&info.surge.surge_mana_uid)chosen.add(String(info.surge.surge_mana_uid));
  playerManaHost?.querySelectorAll?.(':scope > .mana-card').forEach(el=>{
    el.classList.toggle('gl-selected',chosen.has(String(el.dataset.uid||'')));
  });
}
function renderBlindManaDraftOnly(){
  const s=st(),p=s?.pending;
  if(p?.type!=='opponent_mana_selection'||p.decision_side!=='PLAYER')return;
  const selected=new Set((p.selected_indices||[]).map(Number));
  centerChoiceStage.querySelectorAll('.gl-center-choice-card[data-choice-index]').forEach(card=>{
    const i=Number(card.dataset.choiceIndex);
    card.classList.toggle('is-selected',selected.has(i));
    card.setAttribute('aria-pressed',selected.has(i)?'true':'false');
  });
  const count=Math.min(Number(p.required_count||1),(p.candidates||[]).length);
  const status=centerChoiceStage.querySelector('.gl-center-choice-status');
  if(status)status.textContent=selected.size+' / '+count+' SELECTED';
  const confirm=centerChoiceStage.querySelector('.gl-center-choice-primary');
  if(confirm)confirm.disabled=selected.size!==count;
}
function renderManaDraftOnly(){
  const s=st();if(!s)return;
  // Do not render Hero art, Hands, sidebar, or attachments for a Mana tap.
  centerChoiceRenderSig='';renderCenterChoiceStage(s);syncManaDraftHighlights(s);
  if(s.pending?.type==='response_payment_choice'){
    // PAY readiness also applies to the small outside-the-center PAY button.
    const info=pvpManaInfo(s);payBtn.disabled=!info?.canPay;
  }
}
function renderPool(host,countEl,pool,side){
  const s=st(),p=s?.pending,plan=side==='PLAYER'?pvpManaInfo(s):null;
  const selected=new Set(),selectable=new Set();
  if(side==='PLAYER'&&p?.type==='mana_shard_payment_choice'&&plan){
    (plan.plan?.selected_shard_uids||plan.plan?.shards?.map(x=>x.uid)||p.selected_shard_uids||[]).forEach(x=>selected.add(String(x)));
    (pool||[]).forEach(sh=>selectable.add(String(sh.uid)));
  }
  if(side==='PLAYER'&&p?.type==='mana_spend_choice')(pool||[]).forEach(sh=>selected.add(String(sh.uid)));
  if(side==='PLAYER'&&p?.type==='response_payment_choice'&&Number(p.mana_cost||0)>0){
    (plan?.plan?.selected_shard_uids||p.selected_shard_uids||[]).forEach(uid=>selected.add(String(uid)));
    (pool||[]).forEach(sh=>selectable.add(String(sh.uid)));
  }
  const blindOpponent=false; // RC46 selection is face-up in the center; keep both pools public.
  const blindInCenter=blindOpponent&&centerChoiceModeFor(s)==='opponent-shard';
  const blindSelected=new Set((blindOpponent?p.selected_indices||[]:[]).map(Number));
  host.classList.toggle('gl-blind-shard-layout',!!blindOpponent&&!blindInCenter);
  const displayPool=(blindOpponent&&!blindInCenter)?
    (p.candidates||[]).map(c=>(pool||[]).find(sh=>String(sh?.uid)===String(c?.uid))).filter(Boolean):
    sortedShardPoolForDisplay(pool,side);
  const existing=new Map([...host.querySelectorAll(':scope > .mana-card')].map(el=>[String(el.dataset.uid||''),el]));
  const reused=new Set(),ordered=[];
  for(let i=0;i<displayPool.length;i++){
    const sh=displayPool[i],uid=String(sh?.uid||''),blindIdx=blindOpponent&&!blindInCenter?i:-1;
    const isBlindSelected=blindIdx>=0&&blindSelected.has(blindIdx);
    const openingHidden=glOpeningHiddenShardUids.has(side+'|'+uid);
    let wrap=existing.get(uid);
    if(!wrap||reused.has(wrap)){
      wrap=document.createElement('div');wrap.className='mana-card';wrap.dataset.uid=uid;
      const im=document.createElement('img');im.draggable=false;wrap.appendChild(im);
    }
    reused.add(wrap);ordered.push(wrap);
    const image=wrap.querySelector('img'),faceDown=blindOpponent;
    wrap.dataset.uid=uid;wrap.dataset.shardKind=sh?.kind||'';
    wrap.dataset.glBlind=faceDown?'1':'0';
    wrap.className='mana-card'+(selected.has(uid)||isBlindSelected?' gl-selected':'')+
      (selectable.has(uid)||blindIdx>=0?' gl-class-choice':'')+
      (sh?.kind==='CLASS'&&blindIdx<0?' gl-class-shard':'')+
      (openingHidden?' gl-presentation-hidden':'');
    const src=faceDown?'/pvp/assets/ui/back-shard.webp':shardArt(sh);
    if(image.getAttribute('src')!==src){
      if(battlefieldHoverSource===image)hideBattlefieldHoverPreview();
      image.setAttribute('src',src);
    }
    image.alt=faceDown?'Face-down opponent Shard':((sh.class_name||'Mana')+' Shard');
    if(!faceDown)bindBattlefieldPreview(image,side==='PLAYER'?'shard':'opponentShard',wrap);
    // On reused nodes, read the CURRENT pending type. Never retain a stale
    // closure from the previous server revision / payment continuation.
    wrap.onclick=()=>{
      const live=st()?.pending;
      if(!live)return;
      if(blindIdx>=0){
        if(live.type==='opponent_mana_selection'&&centerChoiceModeFor(st())!=='opponent-shard')
          intent('selectOpponentManaChoice',[blindIdx]);
      }else if(side==='PLAYER'&&selectable.has(uid)){
        if(live.type==='response_payment_choice')intent('toggleResponseManaShardChoice',[sh.uid]);
        else if(live.type==='mana_shard_payment_choice')intent('toggleManaShardPaymentChoice',[sh.uid]);
      }
    };
  }
  for(const old of existing.values())if(!reused.has(old)){
    if(battlefieldHoverSource===old.querySelector('img'))hideBattlefieldHoverPreview();
    old.remove();
  }
  // Moves only genuinely reordered nodes. Unchanged Shards never lose their
  // DOM identity, hover, paint cache or video-memory texture on a server tick.
  ordered.forEach((node,i)=>{if(host.children[i]!==node)host.insertBefore(node,host.children[i]||null)});
  const count=String((pool||[]).length);if(countEl.textContent!==count)countEl.textContent=count;
  requestAnimationFrame(()=>layoutManaPoolCards(host));
}

let glManaPoolResizeQueued=false;
function refreshManaPoolGeometry(){
  if(glManaPoolResizeQueued)return;
  glManaPoolResizeQueued=true;
  requestAnimationFrame(()=>{
    glManaPoolResizeQueued=false;
    const field=document.querySelector('.player-field'),lane=uiLaneElement('PLAYER','LEFT'),pool=document.querySelector('.player-mana-pool');
    if(field&&lane&&pool){
      const scale=currentUiScale(),fr=uiLayoutRect(field),lr=uiLayoutRect(lane),left=parseFloat(getComputedStyle(pool).left)||4;
      const w=Math.max(120,(lr.right-fr.left)/scale-left);
      if(Math.abs((parseFloat(pool.style.width)||0)-w)>0.75){
        pool.style.width=w+'px';pool.style.setProperty('--player-mana-pool-w',w+'px');
        const op=document.querySelector('.opponent-mana-pool');
        if(op&&centerChoiceModeFor(st())!=='opponent-shard')op.style.width=w+'px';
      }
    }
    layoutManaPoolCards(playerManaHost);layoutManaPoolCards(aiManaHost);
  });
}
let glManaPoolObserver;
function installManaPoolGeometryWatch(){
  if(glManaPoolObserver||typeof ResizeObserver!=='function')return;
  glManaPoolObserver=new ResizeObserver(refreshManaPoolGeometry);
  [playerManaHost,aiManaHost,document.querySelector('.player-mana-pool'),document.querySelector('.opponent-mana-pool'),document.querySelector('.player-field')].filter(Boolean).forEach(el=>glManaPoolObserver.observe(el));
}
window.addEventListener('resize',refreshManaPoolGeometry,{passive:true});
window.addEventListener('orientationchange',refreshManaPoolGeometry,{passive:true});
installManaPoolGeometryWatch();
// Opponent and own Mana Pools have independent render signatures. A new
// response/pending snapshot must never replace the unaffected Pool's nodes.
const manaSideRenderKeys={PLAYER:'',AI:''};
function renderMana(){
  const s=st();if(!s)return;
  const p=s.pending||{},hidden=[...glOpeningHiddenShardUids].sort();
  const key=JSON.stringify([s.playerManaPoolCards,s.aiManaPoolCards,p.type,p.selected_indices,
    p.selected_shard_uids,p.selected_class_uids,p.selected_mana_class_uids,p.target_side,hidden]);
  if(key===manaRenderKey)return;
  const force=manaRenderKey==='';manaRenderKey=key;
  const ownKey=JSON.stringify([s.playerManaPoolCards,p.type,p.selected_shard_uids,
    p.selected_class_uids,p.selected_mana_class_uids,hidden.filter(x=>x.startsWith('PLAYER|'))]);
  const opponentKey=JSON.stringify([s.aiManaPoolCards,p.type==='opponent_mana_selection'?p.type:'',
    p.type==='opponent_mana_selection'?p.target_side:'',p.type==='opponent_mana_selection'?p.selected_indices:[],
    hidden.filter(x=>x.startsWith('AI|'))]);
  if(force||ownKey!==manaSideRenderKeys.PLAYER){
    manaSideRenderKeys.PLAYER=ownKey;renderPool(playerManaHost,playerManaCount,s.playerManaPoolCards||[],'PLAYER');
  }
  if(force||opponentKey!==manaSideRenderKeys.AI){
    manaSideRenderKeys.AI=opponentKey;renderPool(aiManaHost,aiManaCount,s.aiManaPoolCards||[],'AI');
  }
}

// Discard decisions share Bard's full-size, focused card selector. The engine
// remains the sole authority for eligible candidates and cost commitment.
let responseDiscardStageApprovedKey='';
function responseDiscardStageKey(p){
  return JSON.stringify([p?.response_option?.card_id,p?.response_option?.hand_index,
    p?.response_option?.source_lane,p?.incoming_response_window?.response_window_token,
    p?.mana_cost,p?.required_discard_count,(p?.candidates||[]).map(c=>[c.card_id,c.hand_index]),
    pvpResponseDiscardIndices(p)]);
}
function isHandDiscardPending(p){
  return !!p&&(p.type==='legacy_cost_selection'||p.type==='hand_limit_discard'||
    (p.type==='response_payment_choice'&&Number(p.required_discard_count||0)>0)||
    (p.type==='card_search_choice'&&p.zone==='hand'&&
      ['discard_then_draw_three','gods_blessing_precommit'].includes(p.resolve_to)));
}
function centerChoiceModeFor(s){
  const p=s?.pending;
  if(p?.type!=='response_payment_choice')responseDiscardStageApprovedKey='';
  if(!p||pendingOwner(p)!=='PLAYER')return'';
  if(isHandDiscardPending(p)){
    if(p.type==='response_payment_choice'&&Number(p.mana_cost||0)>0&&responseDiscardStageApprovedKey===responseDiscardStageKey(p))return'pay';
    return'discard';
  }
  // RC39 donor: Rank Up and Scouting EXP are focused center-stage choices,
  // NOT the old generic TRIAL popup. The PvP adapter keeps clicks local.
  if(p.type==='trial_rankup_return_exp'||p.type==='scouting_exp_selection')return'discard';
  if(p.type==='legacy_defeat_choice')return'legacy';
  if(p.type==='saint_purify_choice')return'purify';
  if(p.type==='s0_bard_draw_choice')return'bard';
  if(p.type==='draw_replacement_choice')return'draw-replacement';
  if(p.type==='racial_stoneblood')return'stoneblood';
  if(p.type==='mana_shard_payment_choice'||(p.type==='response_payment_choice'&&Number(p.mana_cost||0)>0))return'pay';
  if(p.type==='opponent_mana_selection')return'opponent-shard';
  if(p.type==='opponent_hand_choice')return'opponent-hand';
  if(p.type==='magic_scope_reveal')return'magic-scope';
  return'';
}
let lastCenterChoiceBodyMode='';
function setCenterChoiceBodyMode(mode){
  const changed=mode!==lastCenterChoiceBodyMode;
  lastCenterChoiceBodyMode=mode;
  ['pay','opponent-shard','opponent-hand','magic-scope','bard','discard','purify','draw-replacement','stoneblood','legacy'].forEach(x=>document.body.classList.toggle('gl-center-'+x,mode===x));
  document.body.classList.toggle('gl-center-choice-active',!!mode);
  centerFocusBackdrop.classList.toggle('is-visible',!!mode);
  if(mode){
    hideBattlefieldHoverPreview();hideSidebarHoverPreview();
    // The game re-renders every 120ms. Clearing the modal preview here on
    // *every* render made RC25's hovered card flash and immediately vanish.
    if(changed){classChoiceHoverOwner=null;hideModalHoverPreview()}
    sharedBox?.classList.remove('previewing');preview?.removeAttribute('src');
  }else if(changed){classChoiceHoverOwner=null;hideModalHoverPreview()}
}
function centerChoiceOrigin(mode,p){
  if(mode==='discard'&&p?.type==='trial_rankup_return_exp')return heroCardEl(p.side||'PLAYER',p.lane);
  if(mode==='discard'&&p?.type==='scouting_exp_selection')return heroCardEl(p.target_side||'AI',p.target_lane);
  if(mode==='bard')return p?.selection_active?zoneEl('PLAYER','Main Deck'):heroCardEl('PLAYER',p?.source_lane);
  if(mode==='discard'||mode==='draw-replacement')return document.querySelector('.hand.bottom');
  if(mode==='legacy')return zoneEl(p?.side||'PLAYER','Legacy Deck');
  if(mode==='purify')return heroCardEl(p?.target_side||'PLAYER',p?.target_lane);
  if(mode==='stoneblood')return document.querySelector('.battlefield .player-heroes');
  if(mode==='pay')return document.querySelector('.player-mana-pool');
  if(mode==='opponent-shard')return p?.target_side==='PLAYER'?document.querySelector('.player-mana-pool'):document.querySelector('.opponent-mana-pool');
  if(mode==='opponent-hand'||mode==='magic-scope')return document.querySelector('.hand.top');
  return null;
}
function centerChoiceDestinationForZone(side,type){
  if(type==='Hand')return side==='PLAYER'?document.querySelector('.hand.bottom'):document.querySelector('.hand.top');
  if(type==='Shard Pool')return side==='PLAYER'?document.querySelector('.player-mana-pool'):document.querySelector('.opponent-mana-pool');
  return zoneEl(side,type);
}
function centerChoiceCardHtml({key,front,back,faceUp=false,selected=false,clickable=false,label='',idx=-1,uid=''}) {
  return '<button type="button" class="gl-center-choice-card'+(faceUp?' is-face-up':'')+(selected?' is-selected':'')+(clickable?' is-clickable':'')+'" data-choice-key="'+esc(key)+'" data-choice-index="'+idx+'" data-choice-uid="'+esc(uid)+'" '+(clickable?'':'tabindex="-1"')+' aria-label="'+esc(label||'Card')+'"><span class="gl-center-choice-flip"><span class="gl-center-choice-face gl-center-choice-back"><img src="'+esc(back||'/pvp/assets/ui/back-main.webp')+'" alt=""></span><span class="gl-center-choice-face gl-center-choice-front"><img src="'+esc(front||back||'/pvp/assets/ui/back-main.webp')+'" alt="'+esc(label||'Card')+'"></span></span></button>';
}
// P88: independent flight plane in the existing logical viewport coordinates.
// No network commit, ACK, card custody or legality depends on its lifetime.
const centerChoiceFlights=new Map();
let centerChoiceFlightLayer=null;
function releaseCenterChoiceFlight(card,record=centerChoiceFlights.get(card)){
  if(!record||centerChoiceFlights.get(card)!==record)return;
  centerChoiceFlights.delete(card);clearTimeout(record.timer);record.animation?.cancel();record.motion.remove();
  if(record.opacity)card.style.setProperty('opacity',record.opacity,record.priority);else card.style.removeProperty('opacity');
  if(!centerChoiceFlights.size){centerChoiceFlightLayer?.remove();centerChoiceFlightLayer=null;}
}
function clearCenterChoiceFlights(){for(const [card,record] of centerChoiceFlights)releaseCenterChoiceFlight(card,record);}
function animateCenterChoiceFlight(card,frames,options,{hold=false}={}){
  releaseCenterChoiceFlight(card);
  if(!card?.isConnected||!card.animate)return Promise.resolve();
  let record=null;
  try{
    const css=getComputedStyle(card),rect=uiRect(card),w=card.offsetWidth,h=card.offsetHeight;
    if(!rect?.width||!rect.height||!w||!h)return Promise.resolve();
    const tr=css.transform==='none'?new DOMMatrixReadOnly():new DOMMatrixReadOnly(css.transform);
    const motion=document.createElement('div'),copy=card.cloneNode(true);
    motion.className='gl-center-flight-motion';
    Object.assign(motion.style,{left:(rect.left+rect.width/2-tr.e-w/2)+'px',top:(rect.top+rect.height/2-tr.f-h/2)+'px',width:w+'px',height:h+'px'});
    for(const a of ['id','data-choice-key','data-choice-index','data-choice-uid'])copy.removeAttribute(a);
    copy.tabIndex=-1;copy.inert=true;copy.setAttribute('aria-hidden','true');
    for(const prop of ['filter','border-radius','background','border','padding','box-sizing','box-shadow'])copy.style.setProperty(prop,css.getPropertyValue(prop),'important');
    for(const [prop,value] of Object.entries({position:'absolute',inset:'0',margin:'0',width:w+'px',height:h+'px','min-width':'0','max-width':'none','min-height':'0','max-height':'none',transform:'none',transition:'none',opacity:'1','pointer-events':'none'}))copy.style.setProperty(prop,value,'important');
    const flip=card.querySelector('.gl-center-choice-flip'),copyFlip=copy.querySelector('.gl-center-choice-flip');
    if(flip&&copyFlip){copyFlip.style.transition='none';copyFlip.style.transform=getComputedStyle(flip).transform;}
    motion.appendChild(copy);
    if(!centerChoiceFlightLayer){centerChoiceFlightLayer=document.createElement('div');centerChoiceFlightLayer.className='gl-center-flight-layer';centerChoiceFlightLayer.setAttribute('aria-hidden','true');centerChoiceFlightLayer.inert=true;document.body.appendChild(centerChoiceFlightLayer);}
    centerChoiceFlightLayer.appendChild(motion);
    record={motion,animation:null,timer:null,opacity:card.style.getPropertyValue('opacity'),priority:card.style.getPropertyPriority('opacity')};
    centerChoiceFlights.set(card,record);card.style.setProperty('opacity','0','important');
    record.animation=motion.animate(frames,options);
    // A lost visual callback cannot retain an invisible original or stale face.
    record.timer=setTimeout(()=>releaseCenterChoiceFlight(card,record),Math.max(1000,Number(options.duration||0)+500));
    return record.animation.finished.then(()=>{if(!hold)releaseCenterChoiceFlight(card,record);},()=>releaseCenterChoiceFlight(card,record));
  }catch(_){if(record)releaseCenterChoiceFlight(card,record);return Promise.resolve();}
}
function animateCenterChoiceEntrance(origin,mode='',p=null){
  if(!origin)return;
  // Mana center modes are clone-only. Each center clone starts from the real card's
  // current Pool slot; the Pool container and its original cards never move/reflow.
  const fallback=choiceMotionRect(origin);if(!fallback)return;const fx=fallback.left+fallback.width/2,fy=fallback.top+fallback.height/2;
  centerChoiceStage.querySelectorAll('.gl-center-choice-card').forEach((card,i)=>{
    const r=choiceMotionRect(card),cx=r.left+r.width/2,cy=r.top+r.height/2,uid=card.dataset.choiceUid||'';
    let src=null;
    if((mode==='pay'||mode==='opponent-shard')&&uid){
      const side=mode==='pay'?'PLAYER':(p?.target_side||'AI');
      src=centerPoolCardTarget(side,uid);
    }
    const sr=choiceMotionPose(src||origin),cr=choiceMotionPose(card);
    const sx=sr?.x??fx,sy=sr?.y??fy,scale=sr?sr.width/Math.max(1,cr?.width||r.width):.58;
    const angle=(sr?.angle||0)-(cr?.angle||0);
    // Selected cards retain their existing CSS raised position throughout.
    const base=getComputedStyle(card).transform,rest=base==='none'?'translate(0,0)':base;
    animateCenterChoiceFlight(card,[{transform:`translate(${sx-cx}px,${sy-cy}px) rotate(${angle}deg) scale(${scale}) ${rest}`,opacity:.2},{transform:rest,opacity:1}],{duration:360+i*18,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
  });
}
function animateCenterChoiceFlip(cards,faceUp=true){
  const list=[...cards];if(!list.length)return Promise.resolve();
  list.forEach(c=>c.classList.toggle('is-face-up',faceUp));
  return new Promise(resolve=>setTimeout(resolve,360));
}
function animateCenterChoiceTo(card,target,duration=430){
  if(!card||!target)return Promise.resolve();
  const r=choiceMotionPose(card),tr=choiceMotionPose(target.querySelector?.('.zoneCard')||target.querySelector?.('img')||target);
  if(!r||!tr)return Promise.resolve();
  const base=getComputedStyle(card).transform,rest=base==='none'?'translate(0,0)':base;
  const dx=tr.x-r.x,dy=tr.y-r.y,scale=tr.width/Math.max(1,r.width),angle=tr.angle-r.angle;
  return animateCenterChoiceFlight(card,[{transform:rest,opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${angle}deg) scale(${scale}) ${rest}`,opacity:.12}],{duration,easing:'cubic-bezier(.25,.7,.2,1)',fill:'both'},{hold:true});
}
function animateCenterChoiceIntoDeck(card,target,duration=340){
  if(!card||!target)return Promise.resolve();
  const r=choiceMotionPose(card),tr=choiceMotionPose(target.querySelector?.('.zoneCard')||target.querySelector?.('img')||target);
  if(!r||!tr)return Promise.resolve();
  const endScale=tr.width/Math.max(1,r.width),dx=tr.x-r.x,dy=tr.y-r.y,angle=tr.angle-r.angle;
  const base=getComputedStyle(card).transform,rest=base==='none'?'translate(0,0)':base;
  const at=(t,scale)=>`translate(${dx*t}px,${dy*t}px) rotate(${angle*t}deg) scale(${scale}) ${rest}`;
  // Keep the Mana artwork visible until it actually reaches its deck card.
  const frames=[{offset:0,transform:rest,opacity:1},{offset:.78,transform:at(.82,1+(endScale-1)*.82),opacity:1},{offset:.94,transform:at(1,endScale),opacity:1},{offset:1,transform:at(1,endScale*.96),opacity:0}];
  return animateCenterChoiceFlight(card,frames,{duration,easing:'cubic-bezier(.2,.72,.18,1)',fill:'both'},{hold:true});
}
function centerPoolCardTarget(side,uid){
  const host=side==='PLAYER'?playerManaHost:aiManaHost;
  return [...(host?.querySelectorAll?.(':scope > .mana-card')||[])].find(c=>String(c.dataset.uid||'')===String(uid||''))||null;
}
function animateCenterChoiceShuffle(cards){
  const list=[...cards];if(list.length<2)return Promise.resolve();
  const mid=(list.length-1)/2;
  return Promise.all(list.map((c,i)=>animateCenterChoiceFlight(c,[
    {transform:'translateX(0) rotate(0deg)'},
    {transform:`translateX(${Math.round((mid-i)*18)}px) rotate(${i%2?3:-3}deg)`},
    {transform:`translateX(${Math.round((i-mid)*10)}px) rotate(${i%2?-2:2}deg)`},
    {transform:'translateX(0) rotate(0deg)'}
  ],{duration:360,easing:'ease-in-out',fill:'both'}))).then(()=>{});
}
async function animateCenterChoiceExit(selectedKeys,selectedTarget,otherTarget,{revealSelected=false,returnSide=''}={}){
  if(centerChoiceBusy)return false;centerChoiceBusy=true;centerChoiceStage.classList.add('is-busy');
  const cards=[...centerChoiceStage.querySelectorAll('.gl-center-choice-card')],selected=cards.filter(c=>selectedKeys.has(c.dataset.choiceKey));
  if(revealSelected)await animateCenterChoiceFlip(selected,true);
  centerChoiceStage.querySelector('.gl-center-choice-copy')?.classList.add('is-fading');
  centerChoiceStage.querySelector('.gl-center-choice-actions')?.classList.add('is-fading');
  await Promise.all(cards.map(c=>{
    if(selectedKeys.has(c.dataset.choiceKey))return animateCenterChoiceIntoDeck(c,selectedTarget);
    const spreadTarget=returnSide?centerPoolCardTarget(returnSide,c.dataset.choiceUid):null;
    return animateCenterChoiceTo(c,spreadTarget||otherTarget);
  }));
  return true;
}
// Nonblocking, clone-only motion. No changes to payment or blind selection.
function pvpTransientChoiceFlight(src,fromEl,targetEl,measured=null){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const from=measured?.from||pvpMeasuredPose(fromEl),to=measured?.to||pvpMeasuredPose(targetEl);if(!src||!from||!to)return;
  const visual=document.createElement('img');visual.className='gl-pvp-transient-choice-flight';visual.src=src;visual.alt='';visual.setAttribute('aria-hidden','true');
  visual.style.cssText='position:fixed;z-index:2147483500;pointer-events:none;object-fit:contain;will-change:left,top,width,height,transform,opacity;';
  writePvpFlightPose(visual,from);document.body.appendChild(visual);
  const frame=(p,opacity)=>({left:p.left+'px',top:p.top+'px',width:p.width+'px',height:p.height+'px',transform:'rotate('+p.angle+'deg)',opacity});
  const finish=()=>visual.remove();
  try{visual.animate([frame(from,1),frame(to,0)],{duration:340,easing:'ease-in',fill:'forwards'}).finished.then(finish,finish)}
  catch{setTimeout(finish,340)}
  setTimeout(finish,1000);
}
function playPvpManaVisualFlight(selectedUids,target){
  const dest=target?.querySelector?.('.zoneCard')||target;
  centerChoiceStage.querySelectorAll('.gl-center-choice-card').forEach(card=>{
    if(!selectedUids.has(String(card.dataset.choiceKey||'')))return;
    pvpTransientChoiceFlight(card.querySelector('.gl-center-choice-front img')?.src,card,dest);
  });
}
function playPvpBlindManaFlight(selectedKeys,target){
  const dest=target?.querySelector?.('.zoneCard')||target;
  centerChoiceStage.querySelectorAll('.gl-center-choice-card').forEach(card=>{
    if(!selectedKeys.has(String(card.dataset.choiceKey||'')))return;
    pvpTransientChoiceFlight('/pvp/assets/ui/back-shard.webp',card,dest);
  });
}
/* Direct action card geometry shared by all center modes and the optional
 * Swap action. Values are logical pixels on rotated touch stages, CSS pixels
 * on desktop. Collection grids/inspection and enlarged previews are separate. */
function directActionCardWidth(n,normalWidth,usableWidth,usableHeight,gap){
  if(!Number.isInteger(n)||n<1)return 0;
  return Math.max(0,Math.floor(Math.min(normalWidth,
    Math.max(0,usableWidth-(n-1)*gap)/n,Math.max(0,usableHeight)*5/7)*100)/100);
}
// Match the actual unrotated 5:7 Hero face, not its slot or exhausted bounding
// box. Map from the Battlefield's logical scale into this popup's own scale.
// A rotated mobile popup shares the field transform; a desktop portal does not.
function directActionNormalWidth(stage){
  const app=document.querySelector('.app');
  const hero=app?.querySelector('.gl-hero-physical-stack>.hero-card')||app?.querySelector('.hero-lane>.hero-card');
  const root=getComputedStyle(document.documentElement),mobile=adaptiveStageActive();
  const fallback=(parseFloat(root.getPropertyValue('--hero-base-w-logical'))||108)*(mobile?1.14:1.20);
  const css=hero?getComputedStyle(hero):null;
  const w=parseFloat(css?.width)||fallback,h=parseFloat(css?.height)||w*7/5;
  const face=Math.min(w,h*5/7);
  const scaleOf=el=>{try{const t=getComputedStyle(el).transform;if(t==='none')return 1;const m=new DOMMatrixReadOnly(t);return Math.hypot(m.a,m.b)||1}catch(_){return 1}};
  return face*(mobile ? .89 : 1)*scaleOf(app)/scaleOf(stage);
}
function fitDirectActionRow(stage,row,n,availableHeight,usableWidth=null){
  if(!stage||!row||!n||!stage.clientWidth||!stage.clientHeight)return;
  const normal=directActionNormalWidth(stage);
  const gap=n>12?4:8;
  const width=usableWidth==null?row.clientWidth-48:usableWidth;
  const height=Math.max(0,Math.min(stage.clientHeight-240,availableHeight));
  const size=directActionCardWidth(n,normal,width,height,gap);
  const px=Math.max(1,size)+'px';
  if(row.style.getPropertyValue('--gl-action-card-w')!==px)row.style.setProperty('--gl-action-card-w',px);
  if(row.style.getPropertyValue('--gl-action-gap')!==gap+'px')row.style.setProperty('--gl-action-gap',gap+'px');
}
function fitCenterActionCards(){
  if(!centerChoiceStage.classList.contains('open'))return;
  const row=centerChoiceStage.querySelector('.gl-center-choice-cards');
  const copy=centerChoiceStage.querySelector('.gl-center-choice-copy');
  const actions=centerChoiceStage.querySelector('.gl-center-choice-actions');
  const css=getComputedStyle(centerChoiceStage),a=getComputedStyle(actions);
  const num=(x)=>parseFloat(x)||0;
  const available=centerChoiceStage.clientHeight-num(css.paddingTop)-num(css.paddingBottom)
    -copy.offsetHeight-actions.offsetHeight-num(a.marginTop)-num(a.marginBottom)
    -2*num(css.rowGap)-56;
  fitDirectActionRow(centerChoiceStage,row,row.children.length,available);
}
function fitSwapActionCards(){
  if(!choiceOverlay.classList.contains('open')||!choiceOverlay.classList.contains('gl-choice-swap'))return;
  const row=choiceOverlay.querySelector('.gl-swap-choice-actions');if(!row)return;
  // The swap modal has its own frame, labels and buttons. Fit to the actual
  // slot width as well as the shared normal size and available portal height.
  const n=row.children.length;if(!n)return;
  const width=Math.max(0,row.clientWidth-8);
  const panel=choiceOverlay.querySelector('.choice-panel'),body=choiceOverlay.querySelector('.choice-body');
  const head=panel?.querySelector('.choice-head'),instruction=body?.querySelector('.choice-instruction');
  const num=(v)=>parseFloat(v)||0;
  const bodyCss=getComputedStyle(body),rowCss=getComputedStyle(row);
  const fixed=Math.max(0,...[...row.children].map(slot=>{
    const frame=slot.querySelector('.gl-swap-choice-frame');return slot.offsetHeight-(frame?.offsetHeight||0);
  }));
  const cap=Math.min(590,choiceOverlay.clientHeight*.88);
  const available=Math.max(60,cap-(head?.offsetHeight||0)-(instruction?.offsetHeight||0)-fixed-num(bodyCss.paddingTop)-num(bodyCss.paddingBottom)-num(rowCss.marginTop)-24);
  fitDirectActionRow(choiceOverlay,row,n,available,width);
}
function fitOpenDirectActionCards(){fitOutgoingNotice();fitCenterActionCards();fitSwapActionCards();}
window.addEventListener('resize',()=>requestAnimationFrame(fitOpenDirectActionCards),{passive:true});
window.addEventListener('orientationchange',()=>requestAnimationFrame(fitOpenDirectActionCards),{passive:true});
if(typeof ResizeObserver!=='undefined'){
  const actionGeometryObserver=new ResizeObserver(fitOpenDirectActionCards);
  [centerChoiceStage,centerChoiceStage.querySelector('.gl-center-choice-copy'),
    centerChoiceStage.querySelector('.gl-center-choice-actions'),choiceOverlay].forEach(el=>actionGeometryObserver.observe(el));
}
if(document.fonts?.ready)document.fonts.ready.then(fitOpenDirectActionCards);
function resetCenterChoiceVisualState(){
  clearCenterChoiceFlights();
  centerChoiceBusy=false;centerChoiceStage.classList.remove('is-busy');
  const copy=centerChoiceStage.querySelector('.gl-center-choice-copy'),actions=centerChoiceStage.querySelector('.gl-center-choice-actions');
  copy?.classList.remove('is-fading');actions?.classList.remove('is-fading');
  centerChoiceStage.querySelectorAll('.gl-center-choice-card').forEach(c=>{try{c.getAnimations?.().forEach(a=>a.cancel())}catch{}c.style.removeProperty('opacity');c.style.removeProperty('transform')});
}
function closeCenterChoiceStage(){
  renderOutgoingNotice(null);
  classChoiceHoverOwner=null;
  if(modalHoverPreview.classList.contains('open'))hideModalHoverPreview();
  centerChoiceKey='';centerChoiceRenderSig='';centerChoiceMagicRevealed=false;resetCenterChoiceVisualState();
  centerChoiceStage.className='gl-center-choice-stage';centerChoiceStage.setAttribute('aria-hidden','true');
  centerChoiceStage.querySelector('.gl-center-choice-cards').innerHTML='';centerChoiceStage.querySelector('.gl-center-choice-actions').innerHTML='';
  setCenterChoiceBodyMode('');
}
function renderStonebloodConfirmation(s,p){
  const panel=centerChoiceStage.querySelector('.gl-stoneblood-panel');
  const id=String(p.source_hero_card_id||s.playerHeroes?.[p.source_lane]?.card_id||'');
  const n=window.GL_S0_PVP_NETWORK?.state,revision=n?.revision,ws=n?.ws,seat=n?.seat;
  const identity='stoneblood|'+JSON.stringify([revision,seat,s.round,s.turn,s.phase,p]);
  if(centerChoiceKey===identity&&centerChoiceRenderSig===identity)return;
  centerChoiceKey=identity;centerChoiceRenderSig=identity;resetCenterChoiceVisualState();
  const trait=E()?.getHeroActions?.('PLAYER',p.source_lane)?.components?.racialTrait;
  const def=rawCardDef(id)?.racial_ability;
  const printed=trait?.name==='Stoneblood'?trait.text:def?.name==='Stoneblood'?def.text:'';
  panel.querySelector('h2').textContent='Stoneblood';
  panel.querySelector('.gl-phone-ability-kind').textContent='Racial Trait';
  panel.querySelector('.gl-phone-ability-description').textContent=compactAbilityDescription(printed||'When this Hero would be defeated, you may spend 1 Racial Coin. If you do, this Hero remains on the field with 30 HP.');
  panel.querySelector('.gl-phone-ability-question').textContent='Activate Stoneblood?';
  const image=panel.querySelector('img');image.alt=cv(id)?.name||'Hero card';image.hidden=!id;if(id)setPvpNoticeArtwork(image,id);
  const no=panel.querySelector('.gl-phone-ability-no'),yes=panel.querySelector('.gl-phone-ability-yes');
  no.disabled=yes.disabled=false;
  const choose=use=>{
    const live=st();
    const net=window.GL_S0_PVP_NETWORK?.state;
    if(!net?.connected||net.role!=='player'||net.status!=='started'||net.inflight||net.lastImportedRevision!==revision||net.revision!==revision||net.ws!==ws||net.seat!==seat||centerChoiceBusy||!live||live.pending?.type!=='racial_stoneblood'||pendingOwner(live.pending)!=='PLAYER'||
       'stoneblood|'+JSON.stringify([revision,seat,live.round,live.turn,live.phase,live.pending])!==identity)return;
    centerChoiceBusy=true;no.disabled=yes.disabled=true;
    const result=intent('resolveStonebloodChoice',[use]);
    if(result?.ok===false){centerChoiceBusy=false;centerChoiceRenderSig='';}
  };
  no.onclick=()=>choose(false);yes.onclick=()=>choose(true);
  no.focus({preventScroll:true});
}
function renderOutgoingNotice(view){
  const box=centerChoiceStage.querySelector('.gl-outgoing-notice');if(!box)return;
  box.hidden=!view;centerChoiceStage.classList.toggle('gl-has-outgoing-notice',!!view);
  if(!view)return;
  for(const [selector,value] of [['h2',view.name],['.gl-outgoing-damage',view.damage_summary],['.gl-outgoing-modifier',view.modifier],['.gl-outgoing-effect',view.effect]]){
    const row=box.querySelector(selector);row.textContent=value||'';row.hidden=!value;
  }
  box.dataset.fitKey='';fitOutgoingNotice();
}
function fitOutgoingNotice(){
  const box=centerChoiceStage.querySelector('.gl-outgoing-notice');if(!box||box.hidden||!centerChoiceStage.clientWidth)return;
  const width=Math.max(1,centerChoiceStage.clientWidth*.5),key=[width,centerChoiceStage.clientHeight,box.textContent,document.fonts?.status].join('|');
  if(box.dataset.fitKey===key)return;box.dataset.fitKey=key;
  box.style.maxWidth=width+'px';box.style.removeProperty('--gl-outgoing-fit-font');
  const base=parseFloat(getComputedStyle(box).fontSize)||16,rows=[...box.children].filter(x=>!x.hidden);
  const fits=()=>rows.reduce((n,r)=>n+Math.max(1,Math.round(r.offsetHeight/(parseFloat(getComputedStyle(r).lineHeight)||base))),0)<=4&&box.scrollWidth<=box.clientWidth+1;
  if(!fits()){let lo=5,hi=base;for(let i=0;i<12;i++){let m=(lo+hi)/2;box.style.setProperty('--gl-outgoing-fit-font',m+'px');if(fits())lo=m;else hi=m;}box.style.setProperty('--gl-outgoing-fit-font',Math.floor(lo*10)/10+'px');}
}
function renderCenterChoiceStage(s){
  const p=s?.pending,mode=centerChoiceModeFor(s);
  // Generic card-search/Legacy modals own the shared hover preview while the
  // center-choice stage is idle. Closing an already-closed center stage every
  // 120ms used to erase Replenish/Legacy hover even with the pointer stationary.
  if(!mode){
    glPaymentProjectionCache=null;
    if(centerChoiceKey||lastCenterChoiceBodyMode||centerChoiceStage.classList.contains('open'))closeCenterChoiceStage();
    return;
  }
  setCenterChoiceBodyMode(mode);
  centerChoiceStage.className='gl-center-choice-stage open gl-center-mode-'+mode+(centerChoiceBusy?' is-busy':'');
  // All center-stage pending choices are direct card actions. The Deck/Discard
  // collection grids remain separate and do not receive this sizing contract.
  centerChoiceStage.dataset.glActionPopup='1';
  centerChoiceStage.setAttribute('aria-hidden','false');
  const title=centerChoiceStage.querySelector('.gl-center-choice-title'),helper=centerChoiceStage.querySelector('.gl-center-choice-helper'),status=centerChoiceStage.querySelector('.gl-center-choice-status'),cardsHost=centerChoiceStage.querySelector('.gl-center-choice-cards'),actions=centerChoiceStage.querySelector('.gl-center-choice-actions');
  if(mode==='stoneblood'){renderOutgoingNotice(null);closePhoneAbilityConfirmation();renderStonebloodConfirmation(s,p);return;}
  let outgoing=null,identity='',sig='',cards=[],selectedKeys=new Set(),clickableKeys=new Set(),titleText='',helperText='',statusText='',selectedTarget=null,otherTarget=null;
  const makeBtn=(text,cls,disabled,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.disabled=!!disabled;b.onclick=fn;actions.appendChild(b);return b};

  if(mode==='legacy'){
    const candidates=p.candidates||[],selected=selectedChoiceIndex(p),side=p.side||'PLAYER';
    const defeatedName=cv(p.defeated_card_id)?.name||'Hero';
    identity='legacy-defeat|'+String(p.choice_id||'')+'|'+side+'|'+String(p.lane||'')+'|'+candidates.map(c=>typeof c==='string'?c:(c.card_id||c.id||'')).join('|');
    sig=identity+'|'+String(selected)+'|'+String(!!p.committing);
    titleText='CHOOSE LEGACY CARD';
    helperText=defeatedName+' was defeated. Choose a matching Base Class Legacy.';
    statusText=(selected==null?0:1)+' / 1 SELECTED';
    cards=candidates.map((raw,i)=>{const id=typeof raw==='string'?raw:(raw.card_id||raw.id);
      return{key:String(i),idx:i,card_id:id,front:art(id),back:'/pvp/assets/ui/back-legacy.webp',faceUp:true,selected:i===selected,clickable:!p.committing,label:cv(id)?.name||id};});
    selectedTarget=heroCardEl(side,p.lane);otherTarget=zoneEl(side,'Legacy Deck');
  }else if(mode==='purify'){
    const choices=p.status_choices||[],selected=p.selected_status_choice==null?-1:Number(p.selected_status_choice);
    identity='purify|'+String(p.target_side||'PLAYER')+'|'+String(p.target_lane||'')+'|'+String(p.source_card_id||'')+'|'+choices.map(x=>String(x.status_index)+':'+String(x.label)).join('|');
    sig=identity+'|'+String(selected);
    titleText='HOLY REJUVENATION — REMOVE STATUS';
    helperText='Healing resolved. Choose the negative Status to remove from '+String(p.target_lane||'the healed Hero')+'.';
    statusText=selected>=0?'1 / 1 SELECTED':'0 / 1 SELECTED';
    cards=choices.map((x,i)=>{
      const statusName=String(x.label||'Status').trim().split(/\s+/)[0];
      return {key:String(i),idx:i,front:purifyStatusArt(statusName),back:purifyStatusArt(statusName),faceUp:true,selected:i===selected,clickable:true,label:String(x.label||'Status')};
    });
    otherTarget=heroCardEl(p.target_side||'PLAYER',p.target_lane);
  }else if(mode==='bard'){
    const active=!!p.selection_active,ids=active?(p.revealed_ids||[]):[],chosen=new Set((p.selected_indices||[]).map(Number));
    const isNote=id=>['S0-ARC-026','S0-CLE-026','S0-CLE-027'].includes(id);
    const topCount=Number(p.max_count||3),heroId=s.playerHeroes?.[p.source_lane]?.card_id;
    identity='bard-top|'+p.source_lane+'|'+topCount+'|'+String(active)+'|'+ids.join('|');
    sig=identity+'|'+[...chosen].sort().join(',');
    titleText=String(p.ability_name||(topCount===5?'ORCHESTRAL CRESCENDO':'PROLONGED SYMPHONY')).toUpperCase();
    helperText=active?'Choose any Zol, Lun, or Vae cards to discard. All other cards go to bottom of the deck in original order.':'Activate to look at the top '+topCount+' cards of your Main Deck?';
    statusText=active?chosen.size+' SELECTED FOR DISCARD · '+(ids.length-chosen.size)+' TO BOTTOM':'OPTIONAL CLASS ABILITY';
    // Until YES is accepted, only the public ability Hero can be displayed.
    cards=active?ids.map((id,i)=>({key:String(i),idx:i,card_id:id,front:art(id),back:'/pvp/assets/ui/back-main.webp',faceUp:true,selected:chosen.has(i),clickable:isNote(id),label:cv(id)?.name||id})):
      heroId?[{key:'hero',idx:-1,card_id:heroId,front:art(heroId),back:'/pvp/assets/ui/back-legacy.webp',faceUp:true,selected:false,clickable:false,label:cv(heroId)?.name||'Hero'}]:[];
    selectedTarget=centerChoiceDestinationForZone('PLAYER','Discard Pile');otherTarget=centerChoiceDestinationForZone('PLAYER','Main Deck');
  }else if(mode==='discard'){
    const response=p.type==='response_payment_choice';
    const legacy=p.type==='legacy_cost_selection';
    const cleanup=p.type==='hand_limit_discard';
    const search=p.type==='card_search_choice';
    const expReturn=p.type==='trial_rankup_return_exp';
    const scouting=p.type==='scouting_exp_selection';
    const available=scouting?(p.exp_choices||[]):expReturn?(p.candidates||[]):legacy?(p.cost_candidates||[]):response?(p.candidates||[]):
      search?(p.candidates||[]):(s.playerHand||[]).map((card_id,hand_index)=>({card_id,hand_index}));
    const chosen=scouting?(p.selected_exp_choices||[]):expReturn?(p.selected_indices||[]):legacy?(p.selected_cost_indices||[]):response?pvpResponseDiscardIndices(p,s):
      cleanup?(p.selected||[]):(p.multi_select?(p.selected_indices||[]):
      p.selected_index==null?[]:[Number(p.selected_index)]);
    const selected=new Set(chosen.map(Number));
    const required=scouting?Math.min(2,available.length):expReturn?Math.min(Number(p.quota||0),available.length):legacy?Number(p.required_cost||1):response?Number(p.required_discard_count||1):
      cleanup?Number(p.required||1):Number(p.required_count||1);
    const responseCard=response?cv(p.response_option?.card_id):null;
    const sourceCard=legacy?cv(p.card_id):search?cv(p.source_card_id):null;
    const name=(responseCard||sourceCard)?.name||'Card';
    identity='discard|'+p.type+'|'+String(p.resolve_to||'')+'|'+name+'|'+
      available.map(c=>String(c.hand_index??c.index??c.discard_index??c.exp_index??'')+':'+c.card_id).join('|')+'|'+required;
    sig=identity+'|'+[...selected].sort((a,b)=>a-b).join(',');
    titleText=scouting?'SCOUTING — DISCARD OPPONENT EXP':expReturn?'RANK '+(Number(p.rank)===2?'II':'III')+' — RETURN EXP':cleanup?'HAND LIMIT — DISCARD':(legacy?'LEGACY COST — '+name.toUpperCase():
      response?name.toUpperCase()+' — DISCARD COST':name.toUpperCase()+' — CHOOSE DISCARD');
    helperText=scouting?'Select exactly '+required+' normal Skill EXP Card(s) from opponent '+String(p.target_lane||'')+'. Ultimate EXP cannot be discarded.':
      expReturn?'Select exactly '+required+' normal EXP Skill Card'+(required===1?'':'s')+' to return to Hand. Confirm unlocks only after all required cards are selected. Remaining EXP goes to Discard. Return is NOT Draw.':
      cleanup?'Discard exactly '+required+' card(s) to meet the Hand limit.':
      legacy?'Select '+(Number(p.min_cost||required)===required?'exactly '+required:('1 to '+required))+' eligible Skill card(s) to pay the Legacy Ability cost.':
      response?'Select '+required+' other Hand card(s) as the Response cost. No cost is spent before confirmation.':
      'Choose the required Hand card to discard.';
    statusText=selected.size+' / '+required+' SELECTED';
    cards=available.map((c,i)=>({key:String(i),idx:i,card_id:c.card_id,front:art(c.card_id),
      back:'/pvp/assets/ui/back-main.webp',faceUp:true,selected:selected.has(i),clickable:true,
      label:cv(c.card_id)?.name||c.card_id}));
    selectedTarget=centerChoiceDestinationForZone(scouting?(p.target_side||'AI'):'PLAYER',expReturn?'Hand':'Discard Pile');
    otherTarget=scouting?heroCardEl(p.target_side||'AI',p.target_lane):centerChoiceDestinationForZone('PLAYER',expReturn?'Discard Pile':'Hand');
  }else if(mode==='draw-replacement'){
    const id=String(p.drawn_card_id||'');
    identity='draw-replacement|'+String(p.source_lane||'')+'|'+String(p.abilityId||'')+'|'+id+'|'+String(p.hand_index);
    sig=identity;
    titleText=String(p.abilityName||'DRAW REVIEW').toUpperCase();
    helperText='Review the card you just drew. Choose to keep it or put it at the bottom of the Main Deck and redraw.';
    statusText='1 CARD DRAWN';
    cards=id?[{key:id,front:art(id),back:'/pvp/assets/ui/back-main.webp',faceUp:true,selected:false,clickable:false,label:cv(id)?.name||id}]:[];
    selectedTarget=centerChoiceDestinationForZone('PLAYER','Main Deck');
    otherTarget=centerChoiceDestinationForZone('PLAYER','Hand');
  }else if(mode==='pay'){
    const responsePay=p.type==='response_payment_choice',info=pvpManaInfo(s),plan=info?.plan||{},rawPool=info?.pool||s.playerManaPoolCards||[],pool=sortedShardPoolForDisplay(rawPool,'PLAYER'),spentUids=new Set((plan.selected_shard_uids||plan.shards?.map(x=>x.uid)||p.selected_shard_uids||[]).map(String)),cardId=responsePay?p.response_option?.card_id:p.card_id,cost=Number(responsePay?p.mana_cost:p.cost||0),discardNeed=Number(responsePay?p.required_discard_count||0:0),discardHave=Number(responsePay?pvpResponseDiscardIndices(p,s).length:0);
    identity='pay|'+(responsePay?'response':'normal')+'|'+pool.map(x=>x.uid).join('|')+'|'+String(cardId||'')+'|'+cost+'|'+String(p.action?.source_lane||p.response_option?.source_lane||'')+'|'+String(s.playerHeroes?.[p.action?.source_lane]?.card_id||'');
    sig=identity+'|'+[...spentUids].join(',')+'|'+discardHave+'/'+discardNeed+'|'+String(p.use_magical_surge||false)+'|'+String(info?.surge?.available||false)+'|'+String(info?.surge?.reason||'')+'|'+String(info?.surge?.selected&&info.surge.surge_mana_uid||'');
    // Preview local draft only. PAY remains the existing authoritative intent.
    if(info?.plan?.ok){
      const net=window.GL_S0_PVP_NETWORK?.state;
      const key=JSON.stringify([glPresentationEpoch,net?.revision,net?.seat,net?.role,net?.connected,net?.status,s.round,s.turn,s.phase,identity,p.choice_id,p.commit_token,info.plan.selected_shard_uids,!!info.surge?.selected,info.surge?.surge_mana_uid]);
      if(glPaymentProjectionCache?.key===key&&glPaymentProjectionCache.socket===net?.ws)outgoing=glPaymentProjectionCache.view;
      else{
        try{outgoing=E()?.getPvpCalculatedPaymentPresentation?.({selected_shard_uids:info.plan.selected_shard_uids,use_magical_surge:!!info.surge?.selected,selected_surge_mana_uid:info.surge?.surge_mana_uid})||null;}catch(err){console.warn('[PvP] Payment projection unavailable',err);}
        glPaymentProjectionCache={key,socket:net?.ws,view:outgoing};
      }
    }else glPaymentProjectionCache=null;
    if(outgoing?.damage_summary)outgoing={...outgoing,damage_summary:outgoing.damage_summary+(responsePay?'':' (before Response)')};
    sig+='|'+JSON.stringify(outgoing);
    titleText='PAY MANA';helperText=responsePay&&discardNeed>0?'Select the additional Hand cost, then confirm exact Mana.':'Class Mana can also be selected.';const surge=info?.surge,extra=surge?.selected&&surge?.surge_mana_uid?Number(surge.cost||1):0;statusText='MANA '+(Number(plan.value||0)+extra)+' / '+(cost+extra)+(extra?' (+'+extra+' '+surge.name+')':'');
    if(info?.surge?.selected&&info.surge.surge_mana_uid)spentUids.add(String(info.surge.surge_mana_uid));
    cards=pool.map((sh,i)=>({key:String(sh.uid),uid:String(sh.uid),idx:i,front:shardArt(sh),back:'/pvp/assets/ui/back-shard.webp',faceUp:true,selected:spentUids.has(String(sh.uid)),clickable:true,label:(sh.class_name?sh.class_name+' Mana':'Mana')}));
    spentUids.forEach(x=>selectedKeys.add(String(x)));pool.forEach(x=>clickableKeys.add(String(x.uid)));
    selectedTarget=centerChoiceDestinationForZone('PLAYER','Shard Deck');otherTarget=centerChoiceDestinationForZone('PLAYER','Shard Pool');
  }else if(mode==='opponent-shard'){
    const target=p.target_side||'AI',pool=target==='PLAYER'?(s.playerManaPoolCards||[]):s.aiManaPoolCards||[],selectedIdx=new Set((p.selected_indices||[]).map(Number)),required=Math.min(Number(p.required_count||1),(p.candidates||[]).length);
    identity='opp-shard|'+target+'|'+(p.candidates||[]).map(x=>x.uid).join('|')+'|'+required;
    sig=identity+'|'+[...selectedIdx].join(',');
    titleText='DISCARD MANA';helperText='Choose your Mana to return to your Mana Deck.';statusText=selectedIdx.size+' / '+required+' SELECTED';
    cards=(p.candidates||[]).map((c,i)=>{const sh=pool.find(x=>String(x.uid)===String(c.uid))||c;const key=String(c.uid||i);if(selectedIdx.has(i))selectedKeys.add(key);return{key,uid:key,idx:i,front:shardArt(sh),back:'/pvp/assets/ui/back-shard.webp',faceUp:true,selected:selectedIdx.has(i),clickable:true,label:String(sh.class_name||'Color')+' Mana Shard'}});
    selectedTarget=centerChoiceDestinationForZone(target,'Shard Deck');otherTarget=centerChoiceDestinationForZone(target,'Shard Pool');
  }else if(mode==='opponent-hand'){
    const target=p.opponent_side||'AI',sel=p.selected_index!=null&&Number.isInteger(Number(p.selected_index))&&Number(p.selected_index)>=0?Number(p.selected_index):null,revealed=!!p.reveal_cards;
    identity='opp-hand|'+target+'|'+(p.candidates||[]).map(x=>x.card_id+':'+x.hand_index).join('|')+'|'+String(p.resolve_to||'');
    sig=identity+'|'+String(sel)+'|'+String(revealed);
    titleText=p.resolve_to==='opponent_deck'?'CHOOSE OPPONENT CARD':'CHOOSE A CARD TO DISCARD';helperText=revealed?'Cards are revealed by the current effect.':'Choose one face-down card.';statusText=(sel==null?0:1)+' / 1 SELECTED';
    cards=(p.candidates||[]).map((c,i)=>{const key=String(i);if(sel===i)selectedKeys.add(key);return{key,idx:i,front:art(c.card_id),back:'/pvp/assets/ui/back-main.webp',faceUp:revealed,selected:sel===i,clickable:true,label:revealed?(cv(c.card_id)?.name||'Opponent card'):'Face-down opponent card'}});
    selectedTarget=p.resolve_to==='opponent_deck'?centerChoiceDestinationForZone(target,'Main Deck'):centerChoiceDestinationForZone(target,'Discard Pile');otherTarget=centerChoiceDestinationForZone(target,'Hand');
  }else{
    const ids=p.revealed_cards||[];
    identity='magic-scope|'+ids.join('|')+'|'+String(p.commit_token||'');
    sig=identity+'|'+String(centerChoiceMagicRevealed);
    titleText='OPPONENT HAND REVEALED';helperText='Review the revealed cards, then close.';statusText=ids.length+' CARDS';
    cards=ids.map((id,i)=>({key:String(i),idx:i,front:art(id),back:'/pvp/assets/ui/back-main.webp',faceUp:centerChoiceMagicRevealed,selected:false,clickable:false,label:cv(id)?.name||id}));
    otherTarget=centerChoiceDestinationForZone('AI','Hand');
  }

  identity+='|'+JSON.stringify([glPresentationEpoch,s.round,s.turn,s.phase,p.choice_id||'',p.commit_token||'']);
  sig=identity+'|'+sig;
  const newSession=centerChoiceKey!==identity;if(newSession){classChoiceHoverOwner=null;hideModalHoverPreview();centerChoiceKey=identity;centerChoiceRenderSig='';resetCenterChoiceVisualState();if(mode==='magic-scope')centerChoiceMagicRevealed=false}
  sig=mode==='magic-scope'?identity+'|'+String(centerChoiceMagicRevealed):sig;
  if(centerChoiceRenderSig===sig){if(outgoing)fitOutgoingNotice();return;}
  renderOutgoingNotice(outgoing);
  const restoreCenter=!newSession&&phonePrototype()&&modalHoverPreview.classList.contains('open')&&pvpModalPreviewSource?.closest?.('.gl-center-choice-card')&&cardsHost.contains(pvpModalPreviewSource)?{key:pvpModalPreviewSource.dataset.choiceKey,art:pvpModalPreviewSource.querySelector('.gl-center-choice-front img')?.getAttribute('src'),side:modalPreviewSide}:null;
  if(restoreCenter)hideModalHoverPreview();
  centerChoiceRenderSig=sig;title.parentElement?.classList.remove('is-fading');actions.classList.remove('is-fading');centerChoiceStage.classList.toggle('is-busy',!!centerChoiceBusy);title.textContent=titleText;helper.textContent=helperText;status.textContent=statusText;
  // The PAY MANA buttons are rebuilt when a Surge toggle/payment changes.
  // Do not leave a tooltip anchored to a now-detached button/wrapper.
  if(heroActionTipOwner&&actions.contains(heroActionTipOwner))closeHeroActionTip();
  clearCenterChoiceFlights();cardsHost.innerHTML='';actions.innerHTML='';
  cardsHost.style.setProperty('--gl-choice-count',String(Math.max(1,cards.length)));
  cardsHost.innerHTML=cards.map(centerChoiceCardHtml).join('');
  // Payment and blind Shard choices never open artwork previews. Other face-up
  // direct choices may be inspected; their existing click handler remains draft-only.
  if(!['pay','opponent-shard'].includes(mode))cardsHost.querySelectorAll('.gl-center-choice-card').forEach((card,i)=>{
    const front=card.querySelector('.gl-center-choice-front img');
    if(!front||(!cards[i]?.faceUp&&mode!=='magic-scope'))return;
    const show=(side=null)=>{
      if(!card.classList.contains('is-face-up')||card.classList.contains('is-concealed')||!card.isConnected||backgroundPreviewSuppressed(card))return;
      classChoiceHoverOwner=card;if(pvpModalPreviewSource!==card)modalPreviewSide=null;pvpModalPreviewSource=card;if(side)modalPreviewSide=side;
      promoteTemporaryCardPreview(modalHoverPreview);
      modalHoverPreview.classList.remove('is-context-hero');
      modalHoverImg.src=front.currentSrc||front.src;
      placeClassChoiceHoverPreview(card);
      modalHoverPreview.classList.add('open');modalHoverPreview.setAttribute('aria-hidden','false');
    };
    card.__glShowChoicePreview=show;
    card.dataset.glFacePreview='1';
    bindPvpDraftCardTap(card,show);
  });
  if(mode==='opponent-hand'&&p.reveal_cards){
    cardsHost.querySelectorAll('.gl-center-choice-card').forEach((c,i)=>{const id=p.candidates?.[i]?.card_id,front=c.querySelector('.gl-center-choice-front img');if(front&&id)bindContextualModalPreview(front,id)});
  }

  if(restoreCenter)queueMicrotask(()=>{if(centerChoiceKey!==identity||centerChoiceRenderSig!==sig)return;const c=[...cardsHost.querySelectorAll('.gl-center-choice-card')].find(x=>x.dataset.choiceKey===restoreCenter.key&&x.querySelector('.gl-center-choice-front img')?.getAttribute('src')===restoreCenter.art);c?.__glShowChoicePreview?.(restoreCenter.side);});
  if(mode==='legacy'){
    cardsHost.querySelectorAll('.gl-center-choice-card').forEach((c,i)=>{
      const id=cards[i]?.card_id;if(id)bindClassChoiceHoverPreview(c,id);
      c.onclick=()=>{if(!centerChoiceBusy&&!p.committing)intent('selectLegacyDefeatChoice',[i]);};
    });
    const selected=selectedChoiceIndex(p);
    makeBtn('CONFIRM LEGACY','gl-center-choice-primary',!!p.committing||selected==null||!cards[selected],async()=>{
      if(centerChoiceBusy)return;
      const live=st()?.pending;
      if(live?.type!=='legacy_defeat_choice'||live.choice_id!==p.choice_id||selectedChoiceIndex(live)!==selected)return;
      centerChoiceBusy=true;centerChoiceStage.classList.add('is-busy');
      centerChoiceStage.querySelector('.gl-center-choice-copy')?.classList.add('is-fading');
      centerChoiceStage.querySelector('.gl-center-choice-actions')?.classList.add('is-fading');
      const committed=intent('handleChoiceConfirm',[]);
      if(committed?.ok){
        void Promise.all([...cardsHost.querySelectorAll('.gl-center-choice-card')].map((card,i)=>
          animateCenterChoiceTo(card,i===selected?selectedTarget:otherTarget,i===selected?320:260))).catch(()=>{});
        return;
      }
      resetCenterChoiceVisualState();centerChoiceRenderSig='';renderCenterChoiceStage(st());
    });
  }else if(mode==='purify'){
    cardsHost.querySelectorAll('.gl-center-choice-card').forEach((c,i)=>{
      const status=p.status_choices?.[i];
      const caption=document.createElement('span');caption.className='gl-purify-status-caption';
      caption.textContent=String(status?.label||'Status');c.appendChild(caption);
      c.title=String(status?.detail||status?.label||'Remove status');
      c.onclick=()=>{if(!centerChoiceBusy)intent('selectSaintPurifyChoice',[i])};
    });
    makeBtn('REMOVE SELECTED STATUS','gl-center-choice-primary',p.selected_status_choice==null||!(p.status_choices||[])[Number(p.selected_status_choice)],()=>{
      // The bridge exposes the authoritative confirm dispatcher, not the
      // internal commitSaintPurifyChoice helper.
      if(!centerChoiceBusy)intent('handleChoiceConfirm',[]);
    });
  }else if(mode==='bard'){
    cardsHost.querySelectorAll('.gl-center-choice-card').forEach((c,i)=>{
      const entry=cards[i],id=entry?.card_id;if(id)bindClassChoiceHoverPreview(c,id);
      c.onclick=p.selection_active&&entry?.clickable?()=>{if(!centerChoiceBusy)intent('toggleS0BardDrawIndex',[Number(c.dataset.choiceIndex)])}:null;
      if(p.selection_active){const tag=document.createElement('span');tag.className='gl-bard-note-caption';tag.textContent=entry?.selected?'DISCARD':'BOTTOM';c.appendChild(tag);}
    });
    if(!p.selection_active){
      makeBtn('NO','gl-center-choice-cancel',false,()=>{if(!centerChoiceBusy)intent('cancelAndSkipBardDrawChoice',[])});
      makeBtn('YES','gl-center-choice-primary',false,()=>{if(!centerChoiceBusy)intent('activateS0BardDrawChoice',[])});
    }else{
      makeBtn('CONFIRM','gl-center-choice-primary',false,()=>{
        if(centerChoiceBusy)return;
        const live=st()?.pending;
        if(live?.type!==p.type||live.choice_id!==p.choice_id||!live.selection_active||pendingOwner(live)!=='PLAYER')return;
        const keys=new Set((live.selected_indices||[]).map(String));
        // Capture only faces already revealed to this viewer. No opponent
        // deck/hand identities are consulted; animation never gates commit.
        const flights=[...cardsHost.querySelectorAll('.gl-center-choice-card')].map(card=>{
          const selected=keys.has(card.dataset.choiceKey);
          const dest=(selected?selectedTarget:otherTarget);
          return {card,dest,src:card.querySelector('.gl-center-choice-front img')?.src,
            measured:{from:pvpMeasuredPose(card),to:pvpMeasuredPose(dest?.querySelector('.zoneCard')||dest)}};
        });
        const epoch=glPresentationEpoch;
        const result=intent('commitS0BardDrawChoice',[false]);
        if(!result?.ok||epoch!==glPresentationEpoch)return;
        const net=window.GL_S0_PVP_NETWORK?.state,actionId=net?.inflightActionId;
        if(!actionId)return;
        if(centerChoiceKey===identity){
          centerChoiceBusy=true;centerChoiceStage.classList.add('is-busy');
        }
        // Do not reveal a destination or play a success flight for a rejected
        // action. Reuse the existing authoritative ACK, never change transport.
        const cleanup=()=>{
          clearTimeout(timer);
          window.removeEventListener('gl-pvp-committed-ack',accepted);
          window.removeEventListener('gl-pvp-intent-error',cleanup);
          window.removeEventListener('gl-pvp-local-choice-reset',cleanup);
        };
        const accepted=e=>{
          if(String(e.detail?.clientActionId)!==String(actionId))return;
          cleanup();
          if(!e.detail?.ok||epoch!==glPresentationEpoch)return;
          for(const f of flights){
            if(f.card.isConnected)f.card.style.opacity='0';
            pvpTransientChoiceFlight(f.src,f.card,f.dest,f.measured);
          }
        };
        const timer=setTimeout(cleanup,15000);
        window.addEventListener('gl-pvp-committed-ack',accepted);
        window.addEventListener('gl-pvp-intent-error',cleanup);
        window.addEventListener('gl-pvp-local-choice-reset',cleanup);
      });
    }
  }else if(mode==='discard'){
    cardsHost.querySelectorAll('.gl-center-choice-card').forEach((c,i)=>{
      const id=cards[i]?.card_id;if(id)bindClassChoiceHoverPreview(c,id);
      c.onclick=()=>{
        if(centerChoiceBusy)return;
        if(p.type==='scouting_exp_selection')intent('selectScoutingExpChoice',[i]);
        else if(p.type==='trial_rankup_return_exp')intent('trialSelectRankUpReturn',[i]);
        else if(p.type==='legacy_cost_selection')intent('selectLegacyCostChoice',[i]);
        else if(p.type==='hand_limit_discard')intent('toggleDiscardIndex',[i]);
        else if(p.type==='response_payment_choice')intent('selectResponsePaymentChoice',[i]);
        else intent('selectCardSearchChoice',[i]);
      };
    });
    const legacy=p.type==='legacy_cost_selection',cleanup=p.type==='hand_limit_discard',response=p.type==='response_payment_choice',expReturn=p.type==='trial_rankup_return_exp',scouting=p.type==='scouting_exp_selection';
    const selectedCount=scouting?(p.selected_exp_choices||[]).length:expReturn?(p.selected_indices||[]).length:legacy?(p.selected_cost_indices||[]).length:cleanup?(p.selected||[]).length:
      response?pvpResponseDiscardIndices(p,s).length:p.multi_select?(p.selected_indices||[]).length:
      p.selected_index==null?0:1;
    const need=scouting?Math.min(2,(p.exp_choices||[]).length):expReturn?Math.min(Number(p.quota||0),(p.candidates||[]).length):legacy?Number(p.required_cost||1):cleanup?Number(p.required||1):
      response?Number(p.required_discard_count||1):Number(p.required_count||1);
    const canCancel=legacy||response||(p.type==='card_search_choice'&&p.resolve_to==='gods_blessing_precommit');
    if(canCancel)makeBtn('CANCEL','gl-center-choice-cancel',false,()=>{
      if(centerChoiceBusy)return;
      if(response){responseDiscardStageApprovedKey='';responseRollbackSnapshot=null;intent('cancelResponsePaymentChoice',[])}
      else intent('cancelPendingAction',[]);
    });
    const needsMana=response&&Number(p.mana_cost||0)>0;
    makeBtn(scouting?'DISCARD '+selectedCount+' / '+need+' EXP':expReturn?'RETURN '+selectedCount+' / '+need+' EXP':needsMana?'CONTINUE TO MANA':(cleanup?'DISCARD SELECTED':'DISCARD & CONFIRM'),
      'gl-center-choice-primary',legacy?(selectedCount<Number(p.min_cost||need)||selectedCount>need):selectedCount!==need,async()=>{
        if(centerChoiceBusy)return;
        if(needsMana){
          // Do not discard or spend anything before the final PAY. The selected
          // additional cost stays in the authoritative pending payment.
          responseDiscardStageApprovedKey=responseDiscardStageKey(p);
          renderCenterChoiceStage(st());
          return;
        }
        if(expReturn||scouting){
          // Selection lives only in the local PvP draft. Never fly EXP toward
          // a pre-commit location: the authoritative Rank Up transaction
          // supplies exact destinations/animation AFTER the server ACK.
          intent('handleChoiceConfirm',[]);
          return;
        }
        const keys=new Set(cards.filter(c=>c.selected).map(c=>c.key));
        if(response){
          const result=intent('commitResponsePaymentChoice',[]);
          if(result?.ok)playPvpManaVisualFlight(keys,selectedTarget);
          return;
        }
        const committed=intent('handleChoiceConfirm',[]);
        if(committed?.ok)void animateCenterChoiceExit(keys,selectedTarget,otherTarget).catch(()=>{});
      });
  }else if(mode==='draw-replacement'){
    // The displayed card is not a choice target. Only the two decision buttons are interactive.
    makeBtn('KEEP CARD','gl-center-choice-cancel',false,()=>{if(!centerChoiceBusy)intent('commitDrawReplacementChoice',[false])});
    makeBtn('RETURN & REDRAW','gl-center-choice-primary',false,async()=>{
      if(centerChoiceBusy)return;
      const current=cardsHost.querySelector('.gl-center-choice-card');
      centerChoiceBusy=true;centerChoiceStage.classList.add('is-busy');
      const committed=intent('commitDrawReplacementChoice',[true]);
      if(committed?.ok&&current)void animateCenterChoiceIntoDeck(current,selectedTarget).catch(()=>{});
      if(!committed?.ok)resetCenterChoiceVisualState();
    });
  }else if(mode==='pay'){
    const responsePay=p.type==='response_payment_choice',localInfo=pvpManaInfo(s),discardReady=!responsePay||pvpResponseDiscardIndices(p,s).length===Number(p.required_discard_count||0),planReady=!!localInfo?.plan?.ok;
    cardsHost.querySelectorAll('.gl-center-choice-card.is-clickable').forEach(c=>c.onclick=()=>{if(centerChoiceBusy)return;intent(responsePay?'toggleResponseManaShardChoice':'toggleManaShardPaymentChoice',[c.dataset.choiceUid])});
    if(responsePay&&Number(p.required_discard_count||0)>0){
      makeBtn('BACK TO DISCARD','gl-center-choice-cancel',false,()=>{
        if(centerChoiceBusy)return;
        responseDiscardStageApprovedKey='';
        renderCenterChoiceStage(st());
      });
    }
    makeBtn('CANCEL','gl-center-choice-cancel',false,()=>{
      if(centerChoiceBusy)return;
      if(responsePay){responseDiscardStageApprovedKey='';responseRollbackSnapshot=null;intent('cancelResponsePaymentChoice',[]);}
      else intent('cancelPendingAction',[]);
    });
    if(!responsePay){
      const surge=pvpManaInfo(s)?.surge;
      if(surge){
        const label=String(surge.name||'MANA SURGE').toUpperCase()+' ('+(surge.bonus?'+'+surge.bonus+' / ':'')+'BURN '+Number(surge.burn||0)+')';
        const reason=surge.available?'Spend '+surge.cost+' additional Mana for '+(surge.bonus?'+'+surge.bonus+' Magical damage and ':'')+'MANA BURN '+Number(surge.burn||0)+' on hit.':(surge.reason||'Unavailable for this Attack.');
        const surgeBtn=makeBtn(label,'gl-center-choice-surge'+(surge.selected?' is-selected':''),!surge.available,()=>{if(!centerChoiceBusy)intent('toggleManaPaymentSurgeChoice',[])});
        surgeBtn.setAttribute('aria-pressed',surge.selected?'true':'false');
        surgeBtn.setAttribute('aria-label',label+'. '+reason);
        // Match the existing gold-on-dark Hero action tooltip rather than the
        // browser's unstyleable white native `title` tooltip. The wrapper owns
        // hover so the disabled button can still explain its unavailable state.
        const wrapper=document.createElement('span');wrapper.className='gl-center-surge-wrap';
        wrapper.setAttribute('aria-label',label+'. '+reason);
        surgeBtn.before(wrapper);wrapper.appendChild(surgeBtn);
        bindHeroActionTip(wrapper,{label,tooltip:reason});
        // Enabled buttons receive keyboard focus; disabled ones cannot, so the
        // wrapper itself must be keyboard reachable when Surge is unavailable.
        surgeBtn.setAttribute('aria-describedby','glHeroActionTip');
        if(surgeBtn.disabled){wrapper.tabIndex=0;wrapper.setAttribute('role','button');wrapper.setAttribute('aria-disabled','true')}
        else{
          surgeBtn.addEventListener('focus',()=>showHeroActionTip(wrapper,label,reason));
          surgeBtn.addEventListener('blur',()=>closeHeroActionTip(wrapper));
        }
      }
    }
    makeBtn('PAY','gl-center-choice-primary',!(planReady&&discardReady),()=>{
      if(centerChoiceBusy)return;
      const live=pvpManaInfo(st())||{},keys=new Set((live.plan?.selected_shard_uids||[]).map(String));
      if(live.surge?.selected&&live.surge.surge_mana_uid)keys.add(String(live.surge.surge_mana_uid));
      // Dispatch the authoritative PAY BEFORE starting visual animation. The
      // browser cannot hold the server transaction hostage if animation stalls.
      const result=intent(responsePay?'commitResponsePaymentChoice':'commitManaShardPaymentChoice',[]);
      if(!result?.ok)return;
      centerChoiceBusy=true;centerChoiceStage.classList.add('is-busy');
      playPvpManaVisualFlight(keys,selectedTarget);
    });
  }else if(mode==='opponent-shard'){
    cardsHost.querySelectorAll('.gl-center-choice-card').forEach(c=>c.onclick=()=>{if(!centerChoiceBusy)intent('selectOpponentManaChoice',[Number(c.dataset.choiceIndex)])});
    const required=Math.min(Number(p.required_count||1),(p.candidates||[]).length),ready=(p.selected_indices||[]).length===required;
    makeBtn('CONFIRM','gl-center-choice-primary',!ready,()=>{
      if(centerChoiceBusy)return;
      // One server-side atomic transaction. In-flight/old-revision selections
      // cannot fire a second commit while animation is playing.
      const live=st()?.pending;
      if(live?.type!=='opponent_mana_selection')return;
      const keys=new Set((live.selected_indices||[]).map(i=>String(live.candidates?.[Number(i)]?.uid??i)));
      const result=intent('commitOpponentManaSelection',[]);
      if(!result?.ok)return;
      centerChoiceBusy=true;centerChoiceStage.classList.add('is-busy');
      // The losing seat already sees its own Color faces. The clone-only
      // flight is presentation; the canonical pool updates only on ACK.
      playPvpManaVisualFlight(keys,selectedTarget);
    });
  }else if(mode==='opponent-hand'){
    cardsHost.querySelectorAll('.gl-center-choice-card').forEach(c=>c.onclick=()=>{if(!centerChoiceBusy)intent('selectOpponentHandChoice',[Number(c.dataset.choiceIndex)])});
    const ready=p.selected_index!=null&&Number.isInteger(Number(p.selected_index))&&Number(p.selected_index)>=0;
    makeBtn('CONFIRM','gl-center-choice-primary',!ready,()=>{
      if(centerChoiceBusy)return;const key=String(Number(p.selected_index)),keys=new Set([key]);
      const committed=intent('commitOpponentHandChoice',[]);
      if(committed?.ok)void animateCenterChoiceExit(keys,selectedTarget,otherTarget,{revealSelected:!p.reveal_cards}).catch(()=>{});
    });
  }else{
    cardsHost.querySelectorAll('.gl-center-choice-card').forEach((c,i)=>{const id=(p.revealed_cards||[])[i];const front=c.querySelector('.gl-center-choice-front img');if(front)bindContextualModalPreview(front,id)});
    makeBtn('CLOSE','gl-center-choice-primary',false,()=>{
      if(centerChoiceBusy)return;const committed=intent('handleChoiceConfirm',[]);
      if(!committed?.ok)return;centerChoiceBusy=true;centerChoiceStage.classList.add('is-busy');
      const all=[...cardsHost.querySelectorAll('.gl-center-choice-card')];
      void (async()=>{await animateCenterChoiceFlip(all,false);await animateCenterChoiceShuffle(all);
        await Promise.all(all.map(c=>animateCenterChoiceTo(c,otherTarget)));})().catch(()=>{});
    });
  }

  fitCenterActionCards();
  if(newSession){
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      animateCenterChoiceEntrance(centerChoiceOrigin(mode,p),mode,p);
      if(mode==='magic-scope')setTimeout(()=>{if(centerChoiceKey!==identity||centerChoiceBusy)return;centerChoiceMagicRevealed=true;[...cardsHost.querySelectorAll('.gl-center-choice-card')].forEach(c=>c.classList.add('is-face-up'));centerChoiceRenderSig=identity+'|true'},420);
    }));
  }else if(mode==='magic-scope'&&centerChoiceMagicRevealed){cardsHost.querySelectorAll('.gl-center-choice-card').forEach(c=>c.classList.add('is-face-up'))}
}
function ensureHeroPhysicalStack(laneEl,hc){
  let pack=laneEl.querySelector(':scope > .gl-hero-physical-stack');
  if(!pack){
    pack=document.createElement('div');pack.className='gl-hero-physical-stack hero-card-physical-stack is-ready';laneEl.appendChild(pack);
  }
  if(hc.parentElement!==pack)pack.appendChild(hc);
  return pack;
}
function renderExpStack(pack,h,exhaustedVisual){
  pack.querySelector(':scope > .gl-exp-stack')?.remove();
  const cards=Array.isArray(h?.exp_cards)?h.exp_cards.slice(0,4):[];
  if(!cards.length)return;
  const wrap=document.createElement('div');
  wrap.className='gl-exp-stack hero-exp-stack';
  for(let i=0;i<4;i++){
    const id=cards[i]||'';
    const slot=document.createElement('span');slot.className='gl-exp-slot hero-exp-slot'+(id?'':' is-empty');
    if(id){
      const c=E().cardView(id);
      slot.dataset.expValue=c?.isUltimate?'200':'100';
      slot.title=(c?.name||id)+' · '+slot.dataset.expValue+' EXP';
    }
    wrap.appendChild(slot);
  }
  pack.appendChild(wrap);
  // CSS continuously tracks the same 5:7 artwork for Ready and Exhausted.
  // No stored pixel measurement can become stale on resize or rotation.
}
// EXP is public under a Hero, but the raised Player Hand can overlap the
// small lower-left counter. The counter is a real disabled button while ANY
// Hand card is elevated by hover/focus, preventing accidental battlefield taps.
let expInspectorLocation=null,expInspectorReturnFocus=null,expInspectorSignature='';
function playerHandIsRaised(){
  return !!playerHandTrack?.querySelector('.hand-card:hover,.hand-card.is-hovered,.hand-card.hand-hover-active,.hand-card:focus-within');
}
function syncExpButtonLock(){
  const locked=playerHandIsRaised();
  document.querySelectorAll('.hero-lane > button.gl-hero-exp-indicator').forEach(button=>{
    button.disabled=locked;
    button.setAttribute('aria-disabled',locked?'true':'false');
    button.title=locked?'Move away from the raised Hand card to inspect EXP.':(button.dataset.glExpTitle||'View EXP Cards');
  });
}
function closeExpInspector(){
  // Legacy Deck and EXP Inspector share the contextual hover layer.
  // Always dismiss it before opening Card Review or returning to the board.
  hideModalHoverPreview();
  const restore=expInspectorReturnFocus,loc=expInspectorLocation;
  expInspectorLocation=null;expInspectorReturnFocus=null;expInspectorSignature='';
  expInspectorOverlay.classList.remove('open');
  const button=loc?uiLaneElement(loc.side,loc.lane)?.querySelector(':scope > button.gl-hero-exp-indicator'):null;
  const candidate=button?.isConnected?button:restore;
  if(candidate?.isConnected&&typeof candidate.focus==='function')candidate.focus({preventScroll:true});
}
function fitTouchExpInspector(){
  if(!phonePrototype()||!expInspectorOverlay.classList.contains('open'))return;
  const host=expInspectorOverlay.querySelector('.gl-exp-inspector-list'),tiles=[...host.querySelectorAll('.gl-exp-inspector-card')];
  if(!tiles.length||host.clientHeight<1)return;
  const css=getComputedStyle(host),n=v=>parseFloat(v)||0;
  const usable=host.clientHeight-n(css.paddingTop)-n(css.paddingBottom);
  const chrome=Math.max(...tiles.map(tile=>Math.max(0,tile.offsetHeight-(tile.querySelector('img')?.offsetHeight||0))));
  // One complete row where feasible; extra cards remain scrollable. A short
  // display scrolls the list, not the fixed heading/footer or CLOSE control.
  const cap=Math.max(48,Math.floor(usable-chrome-8));
  const value=cap+'px';if(host.style.getPropertyValue('--gl-exp-art-cap')!==value)host.style.setProperty('--gl-exp-art-cap',value);
}

function renderExpInspector(){
  const loc=expInspectorLocation;if(!loc)return;
  expInspectorOverlay.querySelector('.gl-exp-inspector-foot').textContent=isPvpMobilePreviewStage()?'Hold to enlarge; tap for full Card Review.':'Hover to enlarge; click for full Card Review.';
  const h=sideHeroes(st(),loc.side)?.[loc.lane];
  if(!h||h.legacy_mode){closeExpInspector();return;}
  const ids=Array.isArray(h.exp_cards)?h.exp_cards.slice():[],total=Math.max(0,Math.floor(Number(h.exp_total)||0));
  const data=ids.map(id=>({id:String(id),view:cv(id)}));
  const sig=JSON.stringify([loc.side,loc.lane,heroImageId(h),total,ids]);
  if(sig===expInspectorSignature)return;expInspectorSignature=sig;requestAnimationFrame(fitTouchExpInspector);
  const heroName=cv(heroImageId(h))?.name||heroImageId(h)||'Hero';
  expInspectorOverlay.querySelector('#glExpInspectorTitle').textContent=(loc.side==='PLAYER'?'YOUR':'OPPONENT')+' '+loc.lane+' - '+heroName;
  const attachedTotal=data.reduce((sum,x)=>sum+(x.view?.isUltimate?200:100),0);
  const retained=Math.max(0,total-attachedTotal);
  const summary=expInspectorOverlay.querySelector('.gl-exp-inspector-summary');summary.replaceChildren();
  for(const [label,value] of [['TOTAL EXP',total],['ATTACHED CARDS',data.length],['ATTACHED EXP',attachedTotal],['RETAINED EXP',retained]]){
    const cell=document.createElement('div'),labelEl=document.createElement('span'),valueEl=document.createElement('strong');
    labelEl.textContent=label;valueEl.textContent=String(value);cell.append(labelEl,valueEl);summary.appendChild(cell);
  }
  const host=expInspectorOverlay.querySelector('.gl-exp-inspector-list');host.replaceChildren();
  if(!data.length){const empty=document.createElement('p');empty.className='gl-exp-inspector-empty';empty.textContent='No EXP Cards are currently attached to this Hero.';host.appendChild(empty);return;}
  data.forEach(({id,view},index)=>{
    const ultimate=!!view?.isUltimate,card=document.createElement('button');card.type='button';card.className='gl-exp-inspector-card';
    card.dataset.expCardId=id;card.dataset.expIndex=String(index);
    const img=document.createElement('img');img.src=art(id);img.alt=view?.name||id;img.draggable=false;
    const name=document.createElement('strong');name.textContent=view?.name||id;
    const sub=document.createElement('span');sub.textContent=(ultimate?'ULTIMATE - 200 EXP (cannot return)':'SKILL - 100 EXP');
    card.append(img,name,sub);card.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();closeExpInspector();openCardReview(id)});
    host.appendChild(card);
    // Exactly the Legacy Deck contextual enlarge behavior, reused rather than a new zoom UI.
    bindChoicePreview(img,id,'contextual');
  });
}
function openExpInspector(side,lane){
  if(playerHandIsRaised())return false;
  const hero=sideHeroes(st(),side)?.[lane];if(!hero||hero.legacy_mode)return false;
  hideModalHoverPreview();
  expInspectorReturnFocus=document.activeElement;expInspectorLocation={side,lane};expInspectorSignature='';
  renderExpInspector();expInspectorOverlay.classList.add('open');requestAnimationFrame(fitTouchExpInspector);
  expInspectorOverlay.querySelector('.gl-exp-inspector-close')?.focus({preventScroll:true});
  return true;
}
expInspectorOverlay.querySelector('.gl-exp-inspector-close').addEventListener('click',closeExpInspector);
expInspectorOverlay.addEventListener('click',e=>{if(e.target===expInspectorOverlay)closeExpInspector()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expInspectorOverlay.classList.contains('open')){e.stopPropagation();closeExpInspector()}});

// Track newly exhausted Heroes across lane changes. Only their presentation waits.
const visualExhaust=new Map();
function showExhaust(side,h,s){
  if(!h)return false;
  const key=side+'|'+(h.instance_id||h.card_id);
  if(h._gl_revive_orientation_owned){visualExhaust.set(key,!!h.exhausted);return !!h.exhausted;}
  if(!h.exhausted){visualExhaust.set(key,false);return false}
  if(visualExhaust.get(key)===false&&!s.preGame){
    if(s.responseWindow||s.pending?.incoming_response_window||
       ['optional_swap','optional_target_swap','response_payment_choice','status_removal_choice','saint_purify_choice'].includes(s.pending?.type)||
       battlefieldPresentationBusy()||E()?.isEffectMotionBusy?.())return false;
  }
  visualExhaust.set(key,true);return true;
}
function renderHero(side,lane,h,s){
  const laneEl=uiLaneElement(side,lane),hc=heroCardEl(side,lane);if(!laneEl||!hc)return;
  laneEl.classList.add('hero-panel');laneEl.dataset.side=side;laneEl.dataset.lane=lane;hc.classList.add('hero-main');
  const castingColors=castingTargetColors(s,side,lane);
  const selfHostAttachment=activeSelfHostAttachment(s,h,side,lane);
  laneEl.classList.toggle('gl-self-attachment-active',!!selfHostAttachment);
  if(selfHostAttachment)laneEl.dataset.glSelfAttachment=selfHostAttachment.card_id;
  else delete laneEl.dataset.glSelfAttachment;
  laneEl.classList.toggle('gl-casting-target',castingColors.length>0);
  laneEl.classList.toggle('gl-casting-multi',castingColors.length>1);
  if(castingColors.length){
    laneEl.dataset.glCastingHue=castingColors[0];
    laneEl.style.setProperty('--gl-casting-hue-a',castingColors[0]);
    laneEl.style.setProperty('--gl-casting-hue-b',castingColors[1]||castingColors[0]);
  }else{
    delete laneEl.dataset.glCastingHue;
    laneEl.style.removeProperty('--gl-casting-hue-a');
    laneEl.style.removeProperty('--gl-casting-hue-b');
  }
  const pack=ensureHeroPhysicalStack(laneEl,hc);pack.classList.add('hero-card-anchor');
  // A canceled/interrupted Rank Up animation must never leave a stale lane
  // transition class behind and conceal the attacked Hero's HP overlay.
  if(laneEl.classList.contains('gl-rank-transitioning') &&
     !pack.querySelector(':scope > .gl-rank-old-hero') &&
     !hc.classList.contains('gl-presentation-hidden'))
    laneEl.classList.remove('gl-rank-transitioning');
  const layoutHero=E()?.getBattleLayoutHero?.(side,lane,h)||h;
  const visualHero=E()?.getBattlePresentationHero?.(side,lane,h)||h;
  const layoutHeld=layoutHero!==h;
  // A lane displaying a previously committed physical Hero must not send a
  // click for a different canonical Hero. This is a bounded local visual hold,
  // never a gameplay/Response/ACK gate; server state continues independently.
  laneEl.inert=layoutHeld;laneEl.classList.toggle('gl-layout-feedback-held',layoutHeld);
  const heldArtworkId=layoutHeld?null:deferredLegacyArtId(s,side,lane,h),holdArtwork=!!heldArtworkId;
  const id=heldArtworkId||heroImageId(visualHero),v=cv(id);let img=hc.querySelector(':scope > img');if(!img){img=document.createElement('img');hc.prepend(img)}
  if(id&&!laneEl.classList.contains('gl-legacy-peek'))glPvpStableHeroArtwork(img,art(id),visualHero?.legacy_mode&&!holdArtwork?'/pvp/assets/ui/back-legacy.webp':'/pvp/assets/ui/back-main.webp');img.alt=v?.name||'Hero';img.classList.add('heroImg');bindBattlefieldPreview(img,'hero',hc);
  // HP/state UI belongs to the lane overlay and never rotates with the physical Hero package.
  // Legacy is not a Hero and has no HP. Match the VS AI renderer: never show an HP bar / 0/0 in Legacy Mode.
  hc.querySelector(':scope > .hp')?.remove();
  const legacyMode=!!h?.legacy_mode;
  hc.classList.toggle('gl-revive-return-hidden',!!visualHero?._gl_revive_return);
  pack.classList.toggle('gl-revive-canvas-owned',!!visualHero?._gl_revive_canvas_owned);
  laneEl.classList.toggle('gl-legacy-slot',legacyMode);
  const legacyInfo=laneEl.querySelector(':scope > .gl-legacy-under-hero');
  const under=legacyMode&&!holdArtwork?(h?.defeated_hero_snapshot?.card_id||h?.original_hero_card_id):null;
  if(!under||legacyInfo?.dataset.glUnder!==under){
    if(legacyInfo){if(laneEl.classList.contains('gl-legacy-peek')){laneEl.classList.remove('gl-legacy-peek');if(id)glPvpStableHeroArtwork(img,art(id),visualHero?.legacy_mode&&!holdArtwork?'/pvp/assets/ui/back-legacy.webp':'/pvp/assets/ui/back-main.webp');}legacyInfo.remove();}
    if(under){
      const info=document.createElement('button');info.dataset.glUnder=under;info.type='button';info.className='gl-legacy-under-hero';info.textContent='!';
      info.title='Hover to view Hero under this Legacy';info.setAttribute('aria-label','Hover to view Hero under this Legacy');
      const showUnder=()=>{if(!info.isConnected||phonePrototype())return;laneEl.classList.add('gl-legacy-peek');glPvpStableHeroArtwork(img,art(under),'/pvp/assets/ui/back-legacy.webp');img.alt=cv(under)?.name||'Hero under Legacy'};
      const restoreLegacy=()=>{if(!laneEl.classList.contains('gl-legacy-peek'))return;laneEl.classList.remove('gl-legacy-peek');const current=info.dataset.glLegacyId;glPvpStableHeroArtwork(img,art(current),'/pvp/assets/ui/back-legacy.webp');img.alt=cv(current)?.name||'Legacy'};
      info.addEventListener('mouseenter',showUnder);info.addEventListener('mouseleave',restoreLegacy);info.addEventListener('focus',showUnder);info.addEventListener('blur',restoreLegacy);
      info.onclick=e=>{e.preventDefault();e.stopPropagation()};
      registerPvpMobileCardHold(info,()=>{
        if(!info.isConnected||phoneSidebarOpen()||phoneBlockingOverlay())return;
        promoteTemporaryCardPreview(battlefieldHoverPreview);battlefieldHoverSource=img;
        battlefieldHoverImg.src=art(under);placeBattlefieldHoverPreview('hero',hc);
        battlefieldHoverPreview.classList.add('open','is-hero');battlefieldHoverPreview.setAttribute('aria-hidden','false');
      });
      laneEl.appendChild(info);
    }
  }
  const currentLegacyInfo=laneEl.querySelector(':scope > .gl-legacy-under-hero');
  if(currentLegacyInfo)currentLegacyInfo.dataset.glLegacyId=id;
  if(laneEl.classList.contains('gl-legacy-peek')&&under){glPvpStableHeroArtwork(img,art(under),'/pvp/assets/ui/back-legacy.webp');img.alt=cv(under)?.name||'Hero under Legacy';}

  let hp=laneEl.querySelector(':scope > .gl-hp-overlay');
  if(holdArtwork||visualHero?.legacy_mode){ if(hp)hp.remove(); hp=null; }
  else{
    if(!hp){hp=document.createElement('span');hp.className='gl-hp-overlay';laneEl.appendChild(hp)}
    const hpNow=Math.max(0,Number(visualHero?.hp||0)),hpMax=Math.max(0,Number(visualHero?.maxHp||visualHero?.hp||0)),hpPct=hpMax>0?Math.max(0,Math.min(100,(hpNow/hpMax)*100)):0;
    hp.classList.toggle('is-warning',hpPct>40&&hpPct<=60);hp.classList.toggle('is-low',hpPct<=40);
    hp.style.setProperty('--hp-ratio',String(hpPct/100));
    const hpLabel=Math.round(hpNow)+'/'+Math.round(hpMax);
    if(!hp.querySelector('.gl-hp-track'))hp.innerHTML='<span class="gl-hp-text"></span><span class="gl-hp-track"><span class="gl-hp-fill"></span></span>';hp.querySelector('.gl-hp-text').textContent=hpLabel;
    if(phonePrototype())hp.setAttribute('aria-label','HP '+hpLabel);
    bindPhoneHeroInfoHold(hp,()=>({title:'HP',description:Math.round(hpNow)+' / '+Math.round(hpMax)+' HP remaining.'}));
  }
  // v2.13: the existing lower-left EXP label becomes a public EXP inspector
  // button. Keep the same location and hide it for 0 EXP or Legacy, as before.
  let expBadge=laneEl.querySelector(':scope > .gl-hero-exp-indicator');
  const expTotal=Math.max(0,Math.floor(Number(h?.exp_total||0)));
  if(legacyMode||expTotal===0){if(expBadge)expBadge.remove();}
  else{
    if(!expBadge||expBadge.tagName!=='BUTTON'){
      expBadge?.remove();expBadge=document.createElement('button');expBadge.type='button';
      expBadge.className='gl-hero-exp-indicator';laneEl.appendChild(expBadge);
    }
    const label=expTotal+' EXP';
    if(expBadge.textContent!==label)expBadge.textContent=label;
    expBadge.setAttribute('aria-label','View '+label+' cards for '+(cv(heroImageId(h))?.name||'Hero'));
    expBadge.setAttribute('aria-haspopup','dialog');expBadge.setAttribute('aria-controls','glExpInspectorDialog');
    const rank=Number(h?.rank||1),goal=rank<=1?300:(rank===2?700:null);
    expBadge.dataset.glExpTitle=(goal===null?label+' (Rank III)':label+' / '+goal+' to next Rank')+' - click to view EXP Cards';
    expBadge.onclick=e=>{e.preventDefault();e.stopPropagation();if(!playerHandIsRaised())openExpInspector(side,lane)};
    expBadge.disabled=playerHandIsRaised();
    expBadge.setAttribute('aria-disabled',expBadge.disabled?'true':'false');
    expBadge.title=expBadge.disabled?'Move away from the raised Hand card to inspect EXP.':expBadge.dataset.glExpTitle;
    bindPhoneHeroInfoHold(expBadge,()=>({title:'EXP',description:expBadge.dataset.glExpTitle}));
  }
  // Draw This Turn moved into the existing Hero-information ! tooltip in Stage 1.5.10.
  laneEl.querySelector(':scope > .gl-draw-this-turn')?.remove();
  laneEl.classList.remove('gl-selectable','gl-selected','gl-invalid');
  const p=s.pending,engineSelectable=heroSelectable(p,side,lane),selected=heroSelected(p,side,lane),responseLanes=responseChoiceLanes(s);
  const responseSelectable=side==='PLAYER'&&responseLanes.has(lane),selectable=engineSelectable||responseSelectable;
  const routeChoice=uiResponseSourceChoice,routeSource=routeChoice?.stage==='protected'&&s?.responseWindow?.options?.[routeChoice.selectedOptionIndex]?.source_lane;
  const routeSelected=side==='PLAYER'&&routeSource===lane;
  if(selectable)laneEl.classList.add('gl-selectable');if(selected||routeSelected)laneEl.classList.add('gl-selected');
  if(p&&pendingOwner(p)==='PLAYER'&&!selectable&&!selected&&['warp_scroll_selection','source_selection','target_selection','tribute_target','racial_target_selection','hero_ability_target_selection','legacy_hero_target_selection','exact_two_target_selection','double_casting_target_selection','scouting_target_selection'].includes(p.type))laneEl.classList.add('gl-invalid');
  let heroSingleAction=null;
  if(responseSelectable)heroSingleAction=()=>selectResponseRouteHero(side,lane);
  else if(directTributeHeroReady(p,side,lane))heroSingleAction=()=>runTributeLikeHeroAction(p,side,lane);
  else if(engineSelectable&&p?.type==='tribute_target'){const context=glTributeContext();heroSingleAction=()=>runTributeLikeHeroAction(p,side,lane,context)}
  else if(engineSelectable)heroSingleAction=()=>intent('chooseHeroFromBoard',[side,lane]);
  hc.onclick=heroSingleAction?e=>{e.preventDefault();e.stopPropagation();if(e.detail>1){clearTimeout(hc._glSingleClickTimer);hc._glSingleClickTimer=null;return}clearTimeout(hc._glSingleClickTimer);hc._glSingleClickTimer=setTimeout(()=>{hc._glSingleClickTimer=null;heroSingleAction()},210)}:null;
  // RC36.8 gameplay-interaction sync: the full LEGAL Hero lane accepts a
  // Response source click, including its HP/EXP/status overlays. An exhausted
  // Crusader/Paladin remains a legal Defense source when the engine offers it.
  // The engine's response options remain the only legality authority; the
  // existing single-target / team-wide Defense routing is not changed.
  const tributePanelAction=(engineSelectable&&p?.type==='tribute_target')||directTributeHeroReady(p,side,lane);
  const responsePanelAction=responseSelectable?()=>selectResponseRouteHero(side,lane):null;
  const tributeContext=p?.type==='tribute_target'?glTributeContext():null;
  const tributeClickAction=tributePanelAction?()=>runTributeLikeHeroAction(p,side,lane,tributeContext):null;
  // RC36.8 Hotfix3: legal Single Target / Source selection works by clicking
  // the entire highlighted lane, even when the art/HP badge is small.
  const legalHeroPanelAction=engineSelectable?()=>intent('chooseHeroFromBoard',[side,lane]):null;
  const panelClickAction=responsePanelAction||tributeClickAction||legalHeroPanelAction;
  laneEl.onclick=panelClickAction?e=>{
    // Card art handles its own single/double clicks; interactive controls
    // keep their existing behavior. Decorative overlays route to the lane.
    if(e.target.closest('.hero-card,.attachment-card,.gl-legacy-under-hero,.gl-hero-actions,button,a,[role="button"]'))return;
    e.preventDefault();e.stopPropagation();panelClickAction();
  }:null;
  if(id)hc.dataset.glReviewId=id;else delete hc.dataset.glReviewId;hc.ondblclick=e=>{e.preventDefault();e.stopPropagation();clearTimeout(hc._glSingleClickTimer);hc._glSingleClickTimer=null;openCardReview(id)};
  img.draggable=false;
  const exhaustedVisual=showExhaust(side,visualHero,s),delayExhaust=!!visualHero?.exhausted&&!exhaustedVisual;
  pack.classList.toggle('is-exhausted',exhaustedVisual);
  pack.classList.toggle('is-ready',!exhaustedVisual);
  renderExpStack(pack,visualHero,exhaustedVisual);
  renderAttachments(laneEl,visualHero,side,lane,s);renderStatuses(laneEl,['status_removal_choice','saint_purify_choice'].includes(s?.pending?.type)?sideHeroes(s,side)?.[lane]:visualHero,s,side,lane,delayExhaust);renderHeroActions(laneEl,side,lane,s);
}
function targetSelectionLanes(p){
  // Runtime is the sole authority for Area of Attack / Range / special targeting.
  // Never cache or reinterpret legal lanes in the UI adapter.
  return Array.isArray(p?.legal_targets)?p.legal_targets:[];
}
function heroSelectable(p,side,lane){
  if(!p||pendingOwner(p)!=='PLAYER')return false;
  if(p.type==='warp_scroll_selection')return side==='PLAYER'&&(p.legal_targets||[]).includes(lane);
  if(p.type==='source_selection')return side==='PLAYER'&&(p.legal_sources||[]).includes(lane);
  if(p.type==='target_selection')
    return side===(p.target_side||'AI')&&targetSelectionLanes(p).includes(lane);
  if(p.type==='scouting_target_selection'||p.type==='double_casting_target_selection'||p.type==='racial_target_selection'||p.type==='hero_ability_target_selection'||p.type==='legacy_hero_target_selection')
    return side===(p.target_side||'AI')&&(p.legal_targets||[]).includes(lane);
  if(p.type==='tribute_target')return side==='PLAYER'&&(p.legal_targets||[]).includes(lane);
  if(directTributeHeroReady(p,side,lane))return true;
  if(p.type==='exact_two_target_selection')return side===p.target_side&&(p.legal_targets||[]).includes(lane);
  return false;
}
function heroSelected(p,side,lane){if(!p)return false;if(side===p.source_side&&lane===p.source_lane)return true;if((p.selected_target_lanes||[]).includes(lane)&&side===p.target_side)return true;return false}
function attachmentCounterValue(h,id,side,lane,slot,s){
  const first=(obj,keys,allowZero=true)=>{if(!obj)return null;for(const k of keys){if(obj[k]==null)continue;const n=Number(obj[k]);if(Number.isFinite(n)&&(allowZero?n>=0:n>0))return n}return null};
  const attached=h?.attachments?.[slot];
  const activeTimed=(s?.activeAttachments||[]).find(a=>a&&a.card_id===id&&a.side===side&&Number(a.slot)===Number(slot)&&(a.lane===lane||!a.lane));
  if(activeTimed&&activeTimed.counter_mode!=='progress'&&Number.isFinite(Number(activeTimed.remaining_count))&&activeTimed.remaining_count!=null){
    const cap=Number(activeTimed.initial_count??activeTimed.original_count??activeTimed.duration_total??0);
    if(cap>0)return Math.max(0,Math.min(6,cap-Number(activeTimed.remaining_count)));
  }
  let v=first(attached,['counters','remaining_count','remaining_turns','turns_remaining','duration','remaining'],true);if(v!=null)return Math.min(6,v);
  const casting=(s?.pendingCastings||[]).find(x=>x&&x.card_id===id&&x.side===side&&Number(x.attachmentSlot)===Number(slot)&&((x.original_source_lane||x.source_lane)===lane||x.source_hero_card_id===h?.card_id||x.source_instance_id===h?.instance_id));
  v=first(casting,['counters','remaining_count','remaining_turns','turns_remaining','duration','remaining'],true);if(v!=null)return Math.min(6,v);
  const active=(s?.activeAttachments||[]).find(a=>a&&a.card_id===id&&a.side===side&&Number(a.slot)===Number(slot)&&(a.lane===lane||!a.lane));
  v=first(active,['counters','remaining_count','remaining_turns','turns_remaining','duration','remaining'],true);if(v!=null)return Math.min(6,v);
  const status=(h?.statuses||[]).find(x=>x&&(x.card_id===id||x.source_card_id===id||x.source===id||(Array.isArray(x.sources)&&x.sources.includes(id))));
  v=first(status,['counters','remaining_count','remaining_turns','turns_remaining','duration','remaining'],false);return v==null?0:Math.min(6,v);
}
function fitRuneforgedReleaseButton(actions,laneEl,slot){
  if(!actions)return;
  const button=actions.firstElementChild,hero=laneEl.querySelector('.hero-card');
  if(!button||!hero)return;
  actions.style.left=actions.dataset.baseLeft+'px';actions.style.top=actions.dataset.baseTop+'px';
  const b=uiLayoutRect(button),h=uiLayoutRect(hero),l=uiLayoutRect(laneEl),scale=currentUiScale();
  if(!b?.width||!h?.width||!l?.width)return;
  const gap=3*scale;
  const overlap=(r,q)=>r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top;
  if(!overlap(b,h))return;
  const sideX=slot===0?h.left-b.right-gap:h.right-b.left+gap;
  const candidates=[{x:sideX,y:0},{x:0,y:h.top-b.bottom-gap},{x:0,y:h.bottom-b.top+gap}];
  function score(c){
    const r={left:b.left+c.x,right:b.right+c.x,top:b.top+c.y,bottom:b.bottom+c.y};
    const overflow=Math.max(0,l.left-r.left)+Math.max(0,r.right-l.right)+Math.max(0,l.top-r.top)+Math.max(0,r.bottom-l.bottom);
    return overflow*8+Math.hypot(c.x,c.y)+(overlap(r,h)?100000:0);
  }
  candidates.sort((a,b)=>score(a)-score(b));
  const c=candidates[0];actions.style.left=(Number(actions.dataset.baseLeft)+c.x/scale)+'px';actions.style.top=(Number(actions.dataset.baseTop)+c.y/scale)+'px';
}
function renderAttachments(laneEl,h,side,lane,s){
  const at=(h?.attachments||[]).slice(0,2);
  const needed=new Map();
  at.forEach((entry,slot)=>{const id=typeof entry==='string'?entry:entry?.card_id;if(id)needed.set(String(slot),String(id))});
  laneEl.querySelectorAll(':scope > .gl-runeforged-actions').forEach(node=>{if(!needed.has(node.dataset.slot)||needed.get(node.dataset.slot)!==node.dataset.cardId)node.remove()});
  // Keep unchanged elements connected: no image decode/flicker or lost hover.
  laneEl.querySelectorAll(':scope > .attachment-card').forEach(node=>{
    if(needed.get(node.dataset.glAttachmentSlot)!==node.dataset.glCardId)node.remove();
  });
  at.forEach((entry,slot)=>{
    const id=typeof entry==='string'?entry:entry?.card_id;if(!id)return;
    const key=String(slot),v=cv(id);
    let d=Array.from(laneEl.querySelectorAll(':scope > .attachment-card')).find(node=>node.dataset.glAttachmentSlot===key&&node.dataset.glCardId===id);
    if(!d){
      d=document.createElement('div');d.className='attachment-card '+(slot===0?'left':'right');
      d.dataset.glCardId=id;d.dataset.glAttachmentSide=side;d.dataset.glAttachmentLane=lane;d.dataset.glAttachmentSlot=key;
      const im=document.createElement('img');im.alt=v?.name||'Attachment';
      if(!window.GL_PVP_ARTWORK?.bind?.(im,{cardId:String(id),src:art(id),priority:'attachment'}))im.src=art(id);
      d.appendChild(im);
      laneEl.appendChild(d);bindBattlefieldPreview(im,'attachment',d);
    }
    const casting=castingForAttachment(s,h,id,side,lane,slot);
    d.classList.toggle('gl-casting-active',!!casting);
    if(casting)d.dataset.glCastingHue=castingAttachmentColor(s,casting);
    else delete d.dataset.glCastingHue;
    d.classList.toggle('gl-self-attachment-active',activeSelfHostAttachment(s,h,side,lane)?.card_id===id);
    const counter=attachmentCounterValue(h,id,side,lane,slot,s);
    const timed=(s?.activeAttachments||[]).some(a=>a&&a.card_id===id&&a.side===side&&Number(a.slot)===slot&&(a.lane===lane||!a.lane)&&a.counter_mode!=='progress'&&Number(a.initial_count)>0&&a.remaining_count!=null);
    let badge=d.querySelector(':scope > .attachment-turn');
    if(counter>0||timed||!!casting){
      if(!badge){badge=document.createElement('span');badge.className='attachment-turn';d.appendChild(badge)}
      const label=(v?.name||'Attachment')+' counter '+counter;
      if(badge.textContent!==String(counter))badge.textContent=String(counter);
      if(badge.getAttribute('aria-label')!==label)badge.setAttribute('aria-label',label);
      bindPhoneHeroInfoHold(badge,()=>({title:v?.name||'Attachment',description:(casting?'Casting counter: ':'Attachment counter: ')+counter+'. '+(rawCardDef(id)?.effect_text||(rawCardDef(id)?.printed?.rows||[]).map(row=>row?.text||'').filter(Boolean).join(' ')||'Tap the attached card to read its effect.')}));
    }else badge?.remove();
    const release=side==='PLAYER'&&pvpRuneforgedReleaseInfo(s,lane,slot); 
    // Keep the attachment under the physical Hero as before. Its button is
    // a sibling in the lane's control layer, so exhausted Hero rotation cannot hide it.
    let actions=laneEl.querySelector(':scope > .gl-runeforged-actions[data-slot="'+slot+'"]');
    if(release&&!actions){actions=document.createElement('div');actions.className='card-actions gl-runeforged-actions';actions.dataset.slot=String(slot);actions.dataset.cardId=id;const button=document.createElement('button');button.type='button';button.className='play';button.textContent='RELEASE';button.setAttribute('aria-label','Release '+(v?.name||id));button.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation()});button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openPvpRuneforgedRelease(button,lane,slot);});actions.appendChild(button);laneEl.appendChild(actions);}
    if(release&&actions){actions.dataset.baseLeft=String(d.offsetLeft+d.offsetWidth/2);actions.dataset.baseTop=String(d.offsetTop-4);fitRuneforgedReleaseButton(actions,laneEl,slot);}
    else actions?.remove();
  });
}
// Mobile status info is a read-only tap portal, independent of the lane's
// periodic DOM rebuild. The status-removal selection still owns its tap.
const mobileStatusTip=document.createElement('div');mobileStatusTip.className='gl-mobile-status-tip';mobileStatusTip.setAttribute('role','tooltip');document.body.appendChild(mobileStatusTip);
let mobileStatusTipKey=null;
function closeMobileStatusTip(){mobileStatusTipKey=null;mobileStatusTip.classList.remove('open')}
function updateMobileStatusTip(){
  if(!mobileStatusTipKey)return;
  if(!pvpLandscapeStage()||document.querySelector('.gl-lobby-overlay.open,.gl-card-review-overlay.open,.gl-played-detail-overlay.open,.gl-exp-inspector-overlay.open,.gl-result-overlay.open')||
     (document.querySelector('.gl-vsai-choice-overlay.open,.gl-center-choice-stage.open')&&!(mobileStatusTipKey.fromHold&&['status_removal_choice','saint_purify_choice'].includes(st()?.pending?.type)))||document.querySelector('.sidebar.history-open,.sidebar.battlelog-open'))return closeMobileStatusTip();
  const {side,lane,name}=mobileStatusTipKey,host=uiLaneElement(side,lane),button=[...(host?.querySelectorAll('.gl-status-stack button')||[])].find(b=>b.getAttribute('aria-label')===name);
  if(!button||(button.classList.contains('gl-clickable')&&!mobileStatusTipKey.fromHold))return closeMobileStatusTip();
  const tip=button.parentElement.querySelector('.gl-indicator-tooltip');if(!tip)return closeMobileStatusTip();
  const sig=tip.innerHTML;if(mobileStatusTip.dataset.sig!==sig){mobileStatusTip.dataset.sig=sig;mobileStatusTip.innerHTML=sig;const duration=button.querySelector('small')?.textContent;if(duration)mobileStatusTip.querySelector('strong').textContent=name+' — '+duration+' '+(duration==='1'?'TURN':'TURNS');}
  const rect=uiLayoutRect(button),w=mobileStatusTip.offsetWidth,h=mobileStatusTip.offsetHeight;
  const rw=parseFloat(document.documentElement.style.getPropertyValue('--gl-stage-logical-w'))||1600,rh=parseFloat(document.documentElement.style.getPropertyValue('--gl-stage-logical-h'))||747;
  if(!rect)return closeMobileStatusTip();
  let x=rect.right+10;if(x+w>rw-8)x=rect.left-w-10;
  mobileStatusTip.style.setProperty('--gl-status-tip-x',Math.max(8,Math.min(rw-w-8,x))+'px');
  mobileStatusTip.style.setProperty('--gl-status-tip-y',Math.max(8,Math.min(rh-h-8,rect.top+(rect.height-h)/2))+'px');
}
document.addEventListener('pointerdown',e=>{if(mobileStatusTipKey&&!e.target.closest('.gl-status-stack button'))closeMobileStatusTip()},true);
function holdMobileStatusTip(button){
  if(!phonePrototype()||!button?.isConnected)return;
  const lane=button.closest('.hero-lane');if(!lane)return;
  closeHeroActionTip();
  mobileStatusTipKey={side:lane.dataset.side,lane:lane.dataset.lane,name:button.getAttribute('aria-label'),fromHold:true};
  mobileStatusTip.classList.add('open');updateMobileStatusTip();
}
document.addEventListener('click',e=>{
  if(!pvpLandscapeStage())return;
  const button=e.target.closest?.('.gl-status-stack button');if(!button||button.classList.contains('gl-clickable'))return;
  const lane=button.closest('.hero-lane');if(!lane)return;
  e.preventDefault();e.stopImmediatePropagation();
  const key={side:lane.dataset.side,lane:lane.dataset.lane,name:button.getAttribute('aria-label')};
  if(mobileStatusTipKey&&['side','lane','name'].every(k=>key[k]===mobileStatusTipKey[k]))return closeMobileStatusTip();
  mobileStatusTipKey=key;mobileStatusTip.classList.add('open');updateMobileStatusTip();
},true);
window.addEventListener('resize',()=>requestAnimationFrame(updateMobileStatusTip),{passive:true});
function renderStatuses(laneEl,h,s,side,lane,delayExhaust){
  // Only status-targeting choices can change clickability of a status icon.
  // Ordinary Response, Mana and network ACK snapshots must not recreate images.
  const statusChoice=['status_removal_choice','saint_purify_choice'].includes(s?.pending?.type)
    ?{type:s.pending.type,target_lane:s.pending.target_lane,target_side:s.pending.target_side,
      status_choices:s.pending.status_choices||null}:null;
  const statusSig=JSON.stringify([h?.statuses||[],h?.exhausted,h?.exhaust_reason,h?.casting,
    heroHasDrawReplacementCounter(h),s?.cardsDrawnThisTurn?.[side],delayExhaust,statusChoice]);
  if(laneEl.dataset.glStatusSig===statusSig && (laneEl.querySelector('.gl-status-stack') ||
    (!(h?.statuses||[]).length&&!h?.exhausted&&!h?.casting&&!heroHasDrawReplacementCounter(h))))return;
  laneEl.dataset.glStatusSig=statusSig;
  laneEl.querySelector('.gl-status-stack')?.remove();
  const statuses=h?.statuses||[],negative=statuses.map((x,idx)=>({x,idx,name:getStatusName(x)})).filter(o=>negativeStatusName(o.name));
  const info=[];
  if(h?.exhausted&&!delayExhaust)info.push(h?.exhaust_reason?('Exhausted — '+String(h.exhaust_reason)):'Exhausted');
  if(h?.casting)info.push('Casting');
  if(heroHasDrawReplacementCounter(h))info.push('Draw This Turn: '+Math.max(0,Number(s?.cardsDrawnThisTurn?.[side]||0)));
  statuses.forEach(stt=>{const n=getStatusName(stt);if(n&&!negativeStatusName(n)&&!/^(Ready|Exhausted)$/i.test(n)){const detail=phonePrototype()?E().getStatusDetail(stt):'';info.push(detail&&detail!==n?n+' — '+detail:n)}});
  if(!negative.length&&!info.length)return;
  const wrap=document.createElement('div');wrap.className='gl-status-stack';
  if(info.length){
    const inf=document.createElement('div');inf.className='gl-info-indicator';
    const b=document.createElement('button');b.type='button';b.textContent='!';b.setAttribute('aria-label','Hero information');
    const tip=document.createElement('div');tip.className='gl-indicator-tooltip';tip.innerHTML='<strong>Hero Information</strong>'+info.map(x=>'<span>'+esc(x)+'</span>').join('');
    if(phonePrototype())window.GL_MOBILE_PREVIEW_HOLD?.bind(b,()=>holdMobileStatusTip(b));
    inf.append(b,tip);wrap.appendChild(inf);
  }
  negative.forEach(({x:stt,idx,name})=>{
    const holder=document.createElement('div');holder.className='gl-negative-status';
    const b=document.createElement('button');b.type='button';b.className='gl-status';b.setAttribute('aria-label',name);
    {
      const im=document.createElement('img');im.src=statusIcon(name);im.alt=name;b.appendChild(im);
    }
    const dur=Number(stt?.duration||0);if(dur>0){const sm=document.createElement('small');sm.textContent=dur;b.appendChild(sm)}
    const tip=document.createElement('div');tip.className='gl-indicator-tooltip';tip.innerHTML='<strong>'+esc(name+(dur>0?' '+dur:''))+'</strong><span>'+esc(E().getStatusDetail(stt)||name)+'</span>';
    const p=s.pending;
    if(p?.target_lane===lane&&p?.target_side===side){
      if(p.type==='status_removal_choice'){
        b.classList.add('gl-clickable');b.onclick=()=>{intent('selectAndConfirmStatusRemovalChoice',[idx])};
      }else if(p.type==='saint_purify_choice'){
        const choiceIndex=(p.status_choices||[]).findIndex(x=>Number(x.status_index)===idx);
        if(choiceIndex>=0){b.classList.add('gl-clickable');b.onclick=()=>{intent('selectAndConfirmSaintPurifyChoice',[choiceIndex])}}
      }
    }
    if(phonePrototype())window.GL_MOBILE_PREVIEW_HOLD?.bind(b,()=>holdMobileStatusTip(b));
    holder.append(b,tip);wrap.appendChild(holder);
  });
  laneEl.appendChild(wrap);
}
// Tooltip text for Hero-side actions comes from the current S0 DEV45 consumer
// print, not a second manually maintained gameplay rule table. The tooltip is
// detached from the Hero lane so no overflow or render polling can clip it.
const heroActionTip=document.createElement('div');
heroActionTip.className='gl-hero-action-tip';heroActionTip.id='glHeroActionTip';
heroActionTip.setAttribute('role','tooltip');heroActionTip.setAttribute('aria-hidden','true');
document.body.appendChild(heroActionTip);
let heroActionTipOwner=null;
function heroActionHelp(kind,hero,action,responseOption){
  const def=rawCardDef(hero?.card_id||heroImageId(hero)),
    src=kind==='racial'?def?.racial_ability:kind==='class'?def?.class_ability:null;
  if(src?.text){
    const text=String(src.text).trim();
    // Dragon Scale's numerical BLOCK is printed as a badge, not in its text.
    const badge=Number(src.printedBlockBadge);
    return kind==='racial'&&src.name==='Dragon Scale'&&Number.isFinite(badge)&&badge!==0
      ?text+' (BLOCK '+Math.abs(badge)+' damage.)':text;
  }
  if(kind==='racial'&&action?.text)return String(action.text).trim();
  if(kind==='legacy'){
    const legacy=rawCardDef(heroImageId(hero)||hero?.card_id)||def;
    const row=(legacy?.printed?.rows||[]).find(r=>String(r?.label||'').toUpperCase()==='LEGACY_ABILITY');
    if(row?.text)return String(row.text).trim();
  }
  if(kind==='response'&&responseOption?.card_id){
    const cardDef=rawCardDef(responseOption.card_id);
    const racial=cardDef?.racial_ability;
    if(responseOption.racial_ability&&racial?.text){
      const badge=Number(racial.printedBlockBadge),detail=String(racial.text).trim();
      return racial.name==='Dragon Scale'&&Number.isFinite(badge)&&badge!==0
        ?detail+' (BLOCK '+Math.abs(badge)+' damage.)':detail;
    }
    const rows=cardDef?.printed?.rows||[];
    if(rows.length===1&&rows[0]?.text)return String(rows[0].text).trim();
    if(cardDef?.effect_text)return String(cardDef.effect_text).trim();
  }
  return '';
}
function closeHeroActionTip(owner){
  if(owner&&heroActionTipOwner!==owner)return;
  heroActionTipOwner=null;heroActionTip.classList.remove('open');
  heroActionTip.setAttribute('aria-hidden','true');
}
function positionHeroActionTip(button){
  if(!button?.isConnected)return closeHeroActionTip();
  const b=uiRect(button),t=uiRect(heroActionTip),gap=10;
  let left=b.left-t.width-gap;
  if(left<8)left=b.right+gap;
  const viewport=uiViewportSize();
  if(left+t.width>viewport.width-8)left=Math.max(8,viewport.width-t.width-8);
  const top=Math.max(8,Math.min(b.top+(b.height-t.height)/2,viewport.height-t.height-8));
  heroActionTip.style.left=Math.round(left)+'px';
  heroActionTip.style.top=Math.round(top)+'px';
}
function showHeroActionTip(button,title,description){
  if(!description)return;
  heroActionTipOwner=button;
  heroActionTip.replaceChildren();
  const strong=document.createElement('strong');strong.textContent=title;
  const text=document.createElement('span');text.textContent=description;
  heroActionTip.append(strong,text);
  heroActionTip.classList.add('open');heroActionTip.setAttribute('aria-hidden','false');
  positionHeroActionTip(button);
}
function bindPhoneHeroInfoHold(element,describe){
  if(!phonePrototype()||!element)return;
  registerPvpMobileCardHold(element,()=>{
    if(!element.isConnected||phoneSidebarOpen()||phoneBlockingOverlay()&&!element.closest('.gl-center-choice-stage'))return;
    const info=describe();if(!info?.description)return;closeMobileStatusTip();showHeroActionTip(element,info.title,info.description);
  });
}
function bindHeroActionTip(button,action){
  if(!action.tooltip)return;
  button.setAttribute('aria-describedby','glHeroActionTip');
  bindPhoneHeroInfoHold(button,()=>({title:action.label,description:action.tooltip}));
  button.addEventListener('mouseenter',()=>showHeroActionTip(button,action.label,action.tooltip));
  button.addEventListener('mousemove',()=>{if(heroActionTipOwner===button)positionHeroActionTip(button)});
  button.addEventListener('mouseleave',()=>{if(!phonePrototype()||!window.GL_MOBILE_PREVIEW_HOLD?.recentTouch?.())closeHeroActionTip(button)});
  button.addEventListener('focus',()=>showHeroActionTip(button,action.label,action.tooltip));
  button.addEventListener('blur',()=>{if(!phonePrototype()||!window.GL_MOBILE_PREVIEW_HOLD?.recentTouch?.())closeHeroActionTip(button)});
}
// RC22: fit text inside the original Hero-side one-line button footprint.
// The button column occupies only the already-reserved space to the right of
// the Hero artwork. Short labels stay at the normal CSS font/auto width.
const GL_S0_HERO_ACTION_ICON_DIR='/assets/ui/hero-actions/';
const GL_S0_RACIAL_ICONS={beastman:'Racial Beastman Button.png',dragonborn:'Racial Dragonborn Button.png',dwarf:'Racial Dwarf Button.png',elf:'Racial Elf Button.png',halfling:'Racial Halfling Button.png',human:'Racial Human Button.png'};
function heroActionIconSrc(kind,hero){
  if(kind==='class')return GL_S0_HERO_ACTION_ICON_DIR+'Support Button.png';
  if(kind==='legacy')return GL_S0_HERO_ACTION_ICON_DIR+'Racial Legacy Button.png';
  if(kind!=='racial')return '';
  const def=rawCardDef(hero?.card_id||heroImageId(hero));
  const race=String(def?.race||def?.identity?.race||'').toLowerCase().trim();
  const icon=GL_S0_RACIAL_ICONS[race];
  return icon?GL_S0_HERO_ACTION_ICON_DIR+icon:'';
}
function fitHeroActionFonts(host){
  if(!host?.isConnected)return;
  const width=uiLayoutRect(host).width;
  if(!width||host.dataset.glFittedWidth===String(Math.round(width*10)/10))return;
  host.dataset.glFittedWidth=String(Math.round(width*10)/10);
  const canvas=fitHeroActionFonts._canvas||(fitHeroActionFonts._canvas=document.createElement('canvas'));
  const ctx=canvas.getContext('2d');if(!ctx)return;
  host.querySelectorAll('.gl-hero-action:not(.gl-hero-action-icon)').forEach(b=>{
    b.classList.remove('gl-action-font-fitted');
    b.style.removeProperty('--gl-action-font-size');
    const st=getComputedStyle(b),base=(window.innerWidth<=820?8:8.75);
    const padding=(parseFloat(st.paddingLeft)||0)+(parseFloat(st.paddingRight)||0);
    const borders=(parseFloat(st.borderLeftWidth)||0)+(parseFloat(st.borderRightWidth)||0);
    const available=Math.max(1,width-padding-borders-1.5);
    ctx.font=st.fontWeight+' '+base+'px '+st.fontFamily;
    const label=b.textContent||'';
    const spacing=parseFloat(st.letterSpacing)||0;
    const natural=ctx.measureText(label).width+Math.max(0,label.length-1)*spacing;
    if(natural>available){
      const fitted=Math.min(base,Math.max(2.5,base*available/natural*.91));
      b.classList.add('gl-action-font-fitted');
      b.style.setProperty('--gl-action-font-size',fitted.toFixed(2)+'px');
    }
  });
}
function renderHeroActions(laneEl,side,lane,s){
  laneEl.classList.remove('gl-class-ability-ready','gl-racial-trait-ready');
  if(side!=='PLAYER'){laneEl.querySelector(':scope > .gl-hero-actions')?.remove();return;}
  const p=s.pending,rw=s.responseWindow,hero=sideHeroes(s,side)?.[lane],glowKey=heroContextGlowKey(hero);
  const items=[];let classReady=false,racialReady=false;

  // Response abilities that live on a Hero use the same top-right Hero action area as VS AI.
  // Glow is only approved for Aurex / Finnian when their Racial response is actually legal now.
  if(rw?.response_owner==='PLAYER'){
    (rw.options||[]).forEach((o,i)=>{
      if(o&&o.hand_index==null&&o.source_lane===lane){
        const isRacial=!!o.racial_ability;
        const label=isRacial?(heroRacialAbilityName(hero)||String(o.label||'').split(' — ')[0]||'RACIAL TRAIT'):(o.label||cv(o.card_id)?.name||o.response_kind||'RESPONSE');
        if(isRacial&&(glowKey==='AUREX'||glowKey==='FINNIAN'))racialReady=true;
        items.push({kind:isRacial?'racial':null,responseReady:true,key:'response:'+String(rw.response_window_token||rw.card_id||'')+':'+i+':'+String(o.card_id||'')+':'+lane,label,tooltip:heroActionHelp('response',hero,null,o)||'Use this response for the incoming Attack.',fn:()=>{responseRollbackSnapshot=B()?.getSnapshot?.()||null;confirmResponseOption(i)}});
      }
    });
  }

  if(pendingOwner(p)==='PLAYER'&&p?.source_side==='PLAYER'&&p?.type!=='s0_bard_draw_choice'&&p?.source_lane===lane){
    if(p.type==='optional_magical_surge'){
      classReady=glowKey==='LUCIEN';const ability=heroClassAbilityName(hero)||(String(rawCardDef(hero?.card_id)?.identity?.class||'').toLowerCase()==='arcane duelist'?'Arcane Surge':'Mana Surge');
      items.push({kind:'class',key:'magical-surge:use',label:ability||'MANA SURGE',tooltip:heroActionHelp('class',hero)||'Spend 1 additional Mana Shard to increase this Magical Attack damage.',fn:()=>intent('commitMagicalSurgeChoice',[true])},{key:'magical-surge:skip',label:'SKIP',tooltip:'Continue without activating this Surge ability.',fn:()=>intent('commitMagicalSurgeChoice',[false])});
    }else if(p.type==='draw_replacement_choice'){
      // RC21: the mandatory draw-review decision lives solely in the center stage.
      // No duplicate inline redraw / SKIP buttons on the Hero during this decision.
    }else if(p.type==='racial_stoneblood'){
      // The defeated Hero's Stoneblood decision lives exclusively in the center stage.
    }else if(p.type==='s0_bard_draw_choice'){
      // Private top-deck choice is handled only by the center stage.
    }
  }

  if(!rw&&!s.pending&&s.turn==='PLAYER'){
    const a=E().getHeroActions(side,lane)||{};
    // Active abilities may still have their normal buttons, but owning one never turns the box on.
    (a.racialAbilities||[]).forEach(x=>items.push({kind:'racial',key:'racial:'+String(x.abilityId||x.label||x.name||''),label:x.label||x.name||heroRacialAbilityName(hero)||'RACIAL TRAIT',tooltip:heroActionHelp('racial',hero,x),fn:()=>intent('beginActivatedRacialAbility',[side,lane,x.abilityId])}));
    (a.classAbilities||[]).forEach(x=>items.push({kind:'class',key:'class:'+String(x.abilityId||x.label||x.name||''),label:x.label||x.name||heroClassAbilityName(hero)||'CLASS SKILL',tooltip:heroActionHelp('class',hero,x),fn:()=>intent('beginActivatedHeroAbility',[side,lane,x.abilityId])}));
    (a.legacyAbilities||[]).forEach(x=>items.push({kind:'legacy',key:'legacy:'+String(x.abilityId||x.label||x.name||''),label:x.label||x.name||'LEGACY',tooltip:heroActionHelp('legacy',hero,x),fn:()=>intent('beginActivatedLegacyAbility',[side,lane,x.abilityId])}));
  }
  laneEl.classList.toggle('gl-class-ability-ready',classReady);
  laneEl.classList.toggle('gl-racial-trait-ready',racialReady);
  const existing=laneEl.querySelector(':scope > .gl-hero-actions');
  if(!items.length){if(existing){if(existing.contains(heroActionTipOwner))closeHeroActionTip();existing.remove();}return;}
  const sig=JSON.stringify(items.map(x=>[x.key,x.label,x.kind||'',x.tooltip||'',!!x.disabled,!!x.responseReady,heroActionIconSrc(x.kind,hero)]));
  // Polling must not recreate a pressed button before its click event fires.
  if(existing?.dataset.glSig===sig){fitHeroActionFonts(existing);return;}
  if(existing){if(existing.contains(heroActionTipOwner))closeHeroActionTip();existing.remove();}
  const w=document.createElement('div');w.className='gl-hero-actions';w.dataset.glSig=sig;
  items.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='gl-hero-action'+(x.responseReady?' gl-response-ready':'');const icon=heroActionIconSrc(x.kind,hero);if(icon){b.classList.add('gl-hero-action-icon');b.setAttribute('aria-label',x.label);const img=document.createElement('img');img.src=icon;img.alt='';img.className='gl-hero-action-image';img.draggable=false;b.appendChild(img)}else b.textContent=x.label;b.disabled=!!x.disabled;bindHeroActionTip(b,x);
    if(!icon&&String(x.label||'').length>14)b.classList.add('gl-long-action-name');
    b.onclick=e=>{e.preventDefault();e.stopPropagation();closeHeroActionTip(b);if(x.kind==='racial'||x.kind==='class')openPhoneAbilityConfirmation(b,x,hero,lane);else x.fn()};if(phonePrototype()&&b.disabled&&x.tooltip){const holder=document.createElement('span');holder.className='gl-phone-disabled-help';holder.appendChild(b);bindPhoneHeroInfoHold(holder,()=>({title:x.label,description:x.tooltip}));w.appendChild(holder)}else w.appendChild(b)});
  laneEl.appendChild(w);fitHeroActionFonts(w);
}

function currentActiveSource(s){
  const p=s.pending,r=s.responseWindow;
  if(p?.type==='response_payment_choice'){
    const o=p.response_option||{},rw=p.incoming_response_window||{};
    return{side:p.side||rw.target_side||'PLAYER',lane:o.source_lane||rw.target_lane||null};
  }
  if(r)return{side:r.source_side,lane:r.source_lane};
  if(p?.source_side&&p?.source_lane && !['manual_reposition','source_selection','target_selection','tribute_target'].includes(p.type))
    return{side:p.source_side,lane:p.source_lane};
  return null;
}
function chainActions(s){
  const out=[];
  function walk(rw){
    if(!rw)return;
    if(rw.response_continuation)walk(rw.response_continuation);
    else if(rw.action)out.push(normalizeAction(rw.action,rw.card_id));
    else if(rw.card_id)out.push(normalizeAction(rw,rw.card_id));
    if(rw.kind==='incoming_card'&&rw.card_id&&!rw.action&&!out.some(a=>a.card_id===rw.card_id&&a.side===rw.source_side&&a.lane===rw.source_lane))
      out.push(normalizeAction(rw,rw.card_id));
  }
  walk(s.responseWindow);
  const p=s.pending;
  if(p?.type==='response_payment_choice'&&p.response_option){
    const rw=p.incoming_response_window||{},o=p.response_option;
    {const responseSide=p.side||rw.target_side||'PLAYER',responseLane=o.source_lane||rw.target_lane||null,responseHero=responseLane?sideHeroes(s,responseSide)?.[responseLane]:null,isChainMail=o.card_id==='S0-ITM-016';out.push({card_id:o.card_id,side:responseSide,lane:isChainMail?null:responseLane,source_card_id:isChainMail?null:(o.source_card_id||heroImageId(responseHero)||null),target_side:responseSide,target_lane:responseLane,no_source:true});}
  }
  if(p?.type==='racial_stoneblood'&&p.after_stoneblood_response?.action){
    out.push(normalizeAction(p.after_stoneblood_response.action,p.after_stoneblood_response.action.card_id));
  }
  if(['optional_swap','optional_target_swap'].includes(p?.type)&&p.card_id){
    out.push({card_id:p.card_id,side:p.source_side||'PLAYER',lane:p.source_lane||null,target_side:p.target_side||null,target_lane:p.target_lane||null,no_source:!p.source_lane});
  }
  const pendingAction=pendingActionInfo(s,p);
  if(pendingAction)out.push(pendingAction);
  return dedupeActions(out);
}
function normalizeAction(a,id){return{card_id:id||a.card_id,side:a.source_side||a.side||'AI',lane:a.source_lane||null,source_card_id:a.source_card_id||null,target_side:a.target_side||null,target_lane:a.target_lane||null,target_hero_card_id:a.target_hero_card_id||a.action?.target_hero_card_id||null,target_lanes:Array.isArray(a.target_lanes)?a.target_lanes.slice():null,no_source:!a.source_lane}}
function dedupeActions(a){const seen=new Set();return a.filter(x=>{const k=[x.card_id,x.side,x.lane,x.target_side,x.target_lane].join('|');if(seen.has(k))return false;seen.add(k);return true})}
function combatChainStillActive(s){
  const p=s?.pending;
  return !!(s?.responseWindow || ['response_payment_choice','optional_swap','optional_target_swap','racial_stoneblood','double_casting_target_selection','exact_two_target_selection'].includes(p?.type) || pendingActionInfo(s,p));
}
function renderCombatStacks(s){
  document.querySelectorAll('.gl-combat-stack').forEach(x=>x.remove());
  const now=chainActions(s).map(a=>resolveActionSourceLane(s,a));
  if(combatChainStillActive(s)){
    const merged=heldCombatCards.map(a=>resolveActionSourceLane(s,a));
    now.forEach(a=>{
      // One logical action only. Target changes/redirects update the same action instead of cloning it.
      const idx=merged.findIndex(x=>x.card_id===a.card_id&&x.side===a.side&&x.lane===a.lane);
      if(idx>=0)merged[idx]={...merged[idx],...a};else merged.push(a);
    });
    heldCombatCards=merged;
  }else heldCombatCards=now.slice();
  const chain=heldCombatCards.slice(),groups={};
  if(phonePrototype()){if(!combatChainStillActive(s))heldCombatCards=[];lastChainKey=JSON.stringify(chain);return chain;}
  chain.forEach(a=>{
    // v6.82: Item/Event visual source is the sidebar Active Card, not a Hero duplicate.
    const family=String(rawCardDef(a.card_id)?.family||cv(a.card_id)?.family||'').toLowerCase();if(family==='item'||family==='event')return;
    // A played card is rendered exactly once on the battlefield.
    // If it has a Hero source (Skill/Attack/Scouting/etc.), keep the card above that source Hero.
    // The target is represented only by the connector line + arrow; never clone the card at the line end.
    // Source-less targeted Item/Event cards anchor to their Hero target. Cards with neither source nor target
    // remain only in Active Card.
    let anchorSide=null,anchorLane=null;
    if(a.lane&&!a.no_source){anchorSide=a.side;anchorLane=a.lane;}
    else if(a.target_side&&a.target_lane){anchorSide=a.target_side;anchorLane=a.target_lane;}
    if(!anchorSide||!anchorLane)return;
    const k=anchorSide+'|'+anchorLane;(groups[k]??=[]).push(a);
  });
  Object.entries(groups).forEach(([k,arr])=>{
    const [side,lane]=k.split('|'),host=uiLaneElement(side,lane);if(!host)return;
    const stack=document.createElement('div');stack.className='gl-combat-stack';
    arr.forEach((a,i)=>{
      const v=cv(a.card_id);if(!v)return;
      const c=document.createElement('div');c.className='gl-combat-card';c.dataset.responseCardId=a.card_id;c.dataset.responseSourceSide=a.side||'';c.dataset.responseSourceLane=a.lane||'';c.style.setProperty('--gl-stack-y',(i*13)+'px');c.style.setProperty('--gl-stack-i',String(i));
      const im=document.createElement('img');im.src=art(a.card_id);im.alt=v.name;c.appendChild(im);c.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();openCardReview(a.card_id)});stack.appendChild(c);bindPreview(im);
    });
    host.appendChild(stack);
  });
  if(!combatChainStillActive(s))heldCombatCards=[];
  lastChainKey=JSON.stringify(chain);return chain;
}
function itemEventArrowContexts(a){
  if(!a?.card_id)return[];
  const raw=rawCardDef(a.card_id)||{},family=String(raw.family||cv(a.card_id)?.family||'').toLowerCase();
  if(family!=='item'&&family!=='event')return[];
  // History records sometimes carry an attacker's lane for a resolved defensive
  // Response; never interpret that as the defended Hero's visual target.
  if(isDefenseResponseArrowCard(a.card_id))return[];
  if((cv(a.card_id)?.name||'').trim().toLowerCase()==='flashpowder bomb')return[];
  // Designer-approved RC20 zone arrows. Explicit IDs prevent incidental words
  // like 'discard' from creating unrelated or duplicated connector targets.
  // Begin Anew intentionally has no arrow (both Hand and Main Deck are involved).
  if(a.card_id==='S0-EVT-001')return[];
  const rc20Zones={
    'S0-EVT-002':{zone:'Main Deck'},          // Market Bargain
    'S0-EVT-008':{zone:'Racial Tokens'},      // Forged Alliance
    'S0-EVT-010':{zone:'Discard Pile'},       // Deja Vu
    'S0-ITM-006':{zone:'Hand',opponent:true},  // Magic Scope
    'S0-ITM-009':{zone:'Main Deck'},          // Crystal Ball
    'S0-ITM-018':{zone:'Main Deck'}           // Magic Compass
  };
  const named=rc20Zones[a.card_id];
  if(named){
    const fromSide=a.side==='AI'?'AI':'PLAYER';
    return [{source_kind:'active-card',target_kind:'zone',target_side:named.opponent?(fromSide==='PLAYER'?'AI':'PLAYER'):fromSide,target_zone:named.zone,card_id:a.card_id}];
  }
  const lanes=(a.target_lanes&&a.target_lanes.length)?a.target_lanes:(a.target_lane?[a.target_lane]:[]);
  if(a.target_side&&(lanes.length||a.target_hero_card_id))return (lanes.length?lanes:[null]).filter(x=>x||a.target_hero_card_id).map(target_lane=>({source_kind:'active-card',target_kind:'hero',target_side:a.target_side,target_lane,target_hero_card_id:a.target_hero_card_id&&lanes.length<=1?a.target_hero_card_id:null,card_id:a.card_id}));
  // Prefer canonical target metadata over effect prose. This prevents cards such as
  // Scouting (whose text says "discard" but whose target is a Hero EXP stack) from
  // being misread as a Discard Pile destination.
  const rawTarget=String(raw?.resolver?.raw_target_type||raw?.runtime_resolver?.raw_target_type||'').toLowerCase();
  // Only structured explicit targets are visual targets. Words such as
  // 'discard' in Flashpowder Bomb describe an outcome, not an arrow endpoint.
  const targetText=rawTarget;
  if(/hero/.test(rawTarget))return[];
  let zone='';
  if(/shard pool|mana pool/.test(targetText))zone='Shard Pool';
  else if(/self deck|your deck|owner deck|\bdeck\b/.test(targetText)&&!/shard deck|legacy deck/.test(targetText))zone='Main Deck';
  if(!zone)return[];
  return[{source_kind:'active-card',target_kind:'zone',target_side:a.side||'PLAYER',target_zone:zone,card_id:a.card_id}];
}
function targetElementForContext(ctx){
  if(ctx?.target_kind==='zone'){
    if(ctx.target_zone==='Shard Pool')return ctx.target_side==='AI'?document.querySelector('.opponent-mana-pool'):document.querySelector('.player-mana-pool');
    if(ctx.target_zone==='Racial Tokens')return document.querySelector(ctx.target_side==='AI'?'.opponent-left-rail .racial-row':'.player-right-rail .racial-row');
    if(ctx.target_zone==='Hand')return document.querySelector(ctx.target_side==='AI'?'.hand.top .hand-track':'.hand.bottom .hand-track');
    return zoneEl(ctx.target_side,ctx.target_zone);
  }
  const side=ctx?.target_side,lane=currentLaneForTargetHero(st(),side,ctx?.target_hero_card_id,ctx?.target_lane);
  if(!lane)return null;
  return heroCardEl(side,lane)?.parentElement||heroCardEl(side,lane);
}
function sourceElementForContext(ctx){
  if(ctx?.source_kind==='active-card')return activeStage?.querySelector('.active-card-visual')||null;
  return heroCardEl(ctx?.source_side,ctx?.source_lane)?.parentElement||heroCardEl(ctx?.source_side,ctx?.source_lane);
}
function touchHeroArrowContext(s,frame){
 if(!frame)return [];const {source_side,source_lane,target_side,target_lane}=frame;
 if(!['PLAYER','AI'].includes(source_side)||!['PLAYER','AI'].includes(target_side)||source_side===target_side||!laneOrder.includes(source_lane)||!laneOrder.includes(target_lane))return [];
 const src=sideHeroes(s,source_side)?.[source_lane],tar=sideHeroes(s,target_side)?.[target_lane];
 if(!src||!tar||src.legacy_mode||tar.legacy_mode)return [];
 return [{source_side,source_lane,target_side,target_lane}];
}
function touchAttackFrame(rw,depth=0){if(!rw||depth>6)return null;if(rw.kind==='incoming_attack'||rw.kind==='incoming_ability_damage')return rw;return touchAttackFrame(rw.response_continuation,depth+1)||touchAttackFrame(rw.original_attack_context,depth+1);}
function touchTargetContexts(s){
 const p=s?.pending,rw=s?.responseWindow;
 for(const f of [p?.incoming_response_window,rw,p?.after_stoneblood_response,s?.pvpPublicAttackContext]){const attack=touchAttackFrame(f);if(attack&&attack.source_side&&attack.source_lane&&attack.target_side&&attack.target_lane)return touchHeroArrowContext(s,attack);}
 let original=rw||p?.incoming_response_window||p?.after_stoneblood_response;
 for(let i=0;i<6&&original&&(original.response_continuation||original.original_attack_context);i++)original=original.response_continuation||original.original_attack_context;
 if(original){if(original.kind==='incoming_card'&&!isDefenseResponseArrowCard(original.card_id))return touchHeroArrowContext(s,original.public_card_target?{...original.public_card_target,source_side:original.source_side,source_lane:original.source_lane}:original.action);return [];}
 const pa=pendingActionInfo(s,p);if(!pa||isDefenseResponseArrowCard(pa.card_id))return [];
 const lanes=pa.target_lanes?.length?pa.target_lanes:[pa.target_lane];return lanes.flatMap(lane=>touchHeroArrowContext(s,{source_side:pa.side,source_lane:pa.lane,target_side:pa.target_side,target_lane:lane}));
}
function activeTargetContexts(s,chain){
  if(phonePrototype())return touchTargetContexts(s);
  const p=s?.pending;
  if(transientDefenseConnector){
    const live=p?.type==='response_payment_choice'?p.incoming_response_window:s?.responseWindow;
    const current=findAttackContextInWindow(live),c=transientDefenseConnector;
    // Area frames may have no token in the engine. Match the public attack,
    // source, current Hero and sequence index as well as the token when present.
    if(current&&(p?.type==='response_payment_choice'||live?.kind!=='incoming_attack'||window.GL_S0_PVP_NETWORK?.state?.revision===c.response_revision)&&current.target_side===c.target_side&&current.target_lane===c.target_lane&&
       String(current.response_window_token||'')===c.response_token&&String(current.card_id||'')===c.incoming_card_id&&
       current.source_side===c.source_side&&current.source_lane===c.source_lane&&
       (current.multi_sequence?.index??null)===c.sequence_index)
      return[{source_kind:'active-card',target_kind:'hero',target_side:c.target_side,target_lane:c.target_lane,target_hero_card_id:c.target_hero_card_id||null,card_id:c.card_id}];
    transientDefenseConnector=null;
  }
  // Pre-commit Mana selection is still the acting player's decision. Do not show a source->target
  // connector until payment is committed and the opponent actually owns a Response/decision window.
  if(['mana_shard_payment_choice','mana_spend_choice'].includes(p?.type)&&!s?.responseWindow)return[];
  const rw=s?.responseWindow;
  if(rw?.card_id){
    const rwFamily=String(rawCardDef(rw.card_id)?.family||cv(rw.card_id)?.family||'').toLowerCase();
    if(rwFamily==='item'||rwFamily==='event'){
      // Response Window target_side points to the RESPONDER, not the Item
      // recipient. Both seats must resolve the same real target in their own
      // PLAYER/AI coordinate systems; never infer a facing enemy Hero.
      const rwAction=normalizeAction(rw.action||rw,rw.card_id);
      const declared=rw.public_card_target||rw.action||null;
      rwAction.target_side=declared?.target_side||null;
      rwAction.target_lane=declared?.target_lane||null;
      rwAction.target_hero_card_id=declared?.target_hero_card_id||null;
      rwAction.target_lanes=Array.isArray(declared?.target_lanes)?declared.target_lanes.slice():null;
      const rwContexts=itemEventArrowContexts(rwAction);
      if(rwContexts.length)return rwContexts;
      // A Protection Item protects the targeted defender, never the opposing
      // front Hero merely because an Attack remains underneath this Response.
      if(isDefenseResponseArrowCard(rw.card_id)){
        const protectedHero=protectedHeroFromResponse(rw.original_attack_context||rw.response_continuation||rw);
        return protectedHero?[{source_kind:'active-card',target_kind:'hero',...protectedHero,card_id:rw.card_id}]:[];
      }
      // Do not borrow the underlying Attack's enemy target for an Item/Event
      // with no explicit legal target. An absent arrow beats a WRONG arrow.
      return [];
    }
  }
  // A committed Defense Item is visualized from its Active Card to the
  // protected Hero once. Do not also paint a second arrow to the attacker.
  if(p?.type==='response_payment_choice'&&isDefenseResponseArrowCard(p.response_option?.card_id)){
    const defended=protectedHeroFromResponse(p.incoming_response_window||s?.responseWindow);
    if(defended)return [{source_kind:'active-card',target_kind:'hero',...defended,card_id:p.response_option.card_id}];
  }
  // While choosing an allied Defense destination, show the real chosen
  // casting Hero -> attacked ally route (instead of the incoming enemy arrow).
  if(uiResponseSourceChoice?.stage==='protected'&&rw?.response_owner==='PLAYER'){
    const opt=rw.options?.[uiResponseSourceChoice.selectedOptionIndex];
    if(opt?.source_lane&&rw.target_lane)return [{source_side:'PLAYER',source_lane:opt.source_lane,target_side:'PLAYER',target_lane:rw.target_lane}];
  }
  const visibleAttack=findActiveAttackWindow(s);
  const attack=visibleAttack?.source_lane&&visibleAttack?.target_side?visibleAttack:s?.pvpPublicAttackContext;
  if(attack?.source_lane&&attack?.target_side){
    // Area / multi-target Attacks are resolved by the authoritative runtime one Hero at a time.
    // Follow the *current* response frame instead of drawing the whole queued affected_lanes list,
    // otherwise the player cannot tell which Hero a Defense/Response currently protects.
    if(attack.target_lane&&(attack.kind==='incoming_attack'||attack.multi_sequence)){
      return[{source_side:attack.source_side,source_lane:attack.source_lane,target_side:attack.target_side,target_lane:attack.target_lane}];
    }
    const multi=(attack.affected_lanes&&attack.affected_lanes.length?attack.affected_lanes:[]).filter(Boolean);
    const lanes=multi.length?multi:(attack.target_lane?[attack.target_lane]:[]);
    if(lanes.length)return lanes.map(target_lane=>({source_side:attack.source_side,source_lane:attack.source_lane,target_side:attack.target_side,target_lane}));
  }
  if(p?.type==='exact_two_target_selection'&&p.source_side&&p.source_lane&&p.target_side&&(p.selected_target_lanes||[]).length){
    return (p.selected_target_lanes||[]).map(target_lane=>({source_side:p.source_side,source_lane:p.source_lane,target_side:p.target_side,target_lane}));
  }
  const candidates=[...(chain||[])].map(a=>resolveActionSourceLane(s,a)).reverse();
  // Begin Anew affects both Hand and Main Deck: never infer a one-sided arrow.
  if(candidates[0]?.card_id==='S0-EVT-001')return[];
  const activeCardContexts=itemEventArrowContexts(candidates[0]);if(activeCardContexts.length)return activeCardContexts;
  const candidateFamily=String(rawCardDef(candidates[0]?.card_id)?.family||cv(candidates[0]?.card_id)?.family||'').toLowerCase();
  if(candidateFamily==='item'||candidateFamily==='event')return[];
  const targeted=candidates.find(a=>a?.lane&&a?.target_side&&(a?.target_lane||a?.target_hero_card_id||(a?.target_lanes||[]).length));
  if(targeted){
    const lanes=(targeted.target_lanes&&targeted.target_lanes.length)?targeted.target_lanes:(targeted.target_lane?[targeted.target_lane]:[]);
    return lanes.map(target_lane=>({source_side:targeted.side,source_lane:targeted.lane,target_side:targeted.target_side,target_lane,target_hero_card_id:targeted.target_hero_card_id||null}));
  }
  const pa=pendingActionInfo(s,p),paActiveCardContexts=itemEventArrowContexts(pa);if(paActiveCardContexts.length)return paActiveCardContexts;
  if(pa?.lane&&pa?.target_side&&(pa?.target_lane||(pa?.target_lanes||[]).length)){
    const lanes=(pa.target_lanes&&pa.target_lanes.length)?pa.target_lanes:[pa.target_lane];
    return lanes.filter(Boolean).map(target_lane=>({source_side:pa.side,source_lane:pa.lane,target_side:pa.target_side,target_lane,target_hero_card_id:pa.target_hero_card_id||null}));
  }
  // If an Item/Event has just resolved, briefly preserve its Active Card -> target connector.
  // This covers fast AI actions (notably Scouting) whose pending selection can disappear before the UI paint.
  const recent=latestResolvedActionThisPhase(s);
  if(recent?.card_id){
    const recentAction=normalizeAction(recent,recent.card_id),recentContexts=itemEventArrowContexts(recentAction);
    if(recentContexts.length){
      const key=String(recent.id||recent.timestamp||'')+'|'+recent.card_id+'|'+String(recent.target_side||'')+'|'+String(recent.target_lane||'');
      if(key!==transientConnectorKey){transientConnectorKey=key;transientConnectorUntil=performance.now()+900}
      if(performance.now()<transientConnectorUntil)return recentContexts;
    }
  }
  return [];
}
function renderAttackLine(s,chain){
  svg.querySelectorAll(':scope > path').forEach(x=>x.remove());
  const contexts=activeTargetContexts(s,chain);if(!contexts.length)return;
  const vp=uiViewportSize();svg.setAttribute('viewBox','0 0 '+vp.width+' '+vp.height);
  const seen=new Set();
  contexts.forEach(ctx=>{
    const key=[ctx.source_kind||'hero',ctx.source_side||'',ctx.source_lane||'',ctx.target_kind||'hero',ctx.target_side||'',ctx.target_hero_card_id||ctx.target_lane||'',ctx.target_zone||''].join('|');if(seen.has(key))return;seen.add(key);
    const src=sourceElementForContext(ctx),tar=targetElementForContext(ctx);
    if(!src||!tar)return;
    const from=uiRect(src),to=uiRect(tar);
    if(from.width<1||to.width<1)return;
    const x1=from.left+from.width/2,y1=from.top+from.height/2,x2=to.left+to.width/2,y2=to.top+to.height/2,dx=x2-x1,dy=y2-y1,dist=Math.sqrt(dx*dx+dy*dy)||1;
    const a=Math.min(from.width,from.height)*.28,b=Math.min(to.width,to.height)*.28;
    const sx=x1+dx/dist*a,sy=y1+dy/dist*a,ex=x2-dx/dist*b,ey=y2-dy/dist*b,lift=Math.max(16,Math.min(70,dist*.12));
    const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('class','gl-pending-attack-line is-looping');line.setAttribute('marker-end','url(#glVsaiAttackArrow)');line.setAttribute('d',`M ${sx} ${sy} Q ${(sx+ex)/2} ${(sy+ey)/2-lift} ${ex} ${ey}`);svg.appendChild(line);
  });
}
function updateCommittedHandSlotVisibility(side){
  const host=side==='AI'?oppHandTrack:playerHandTrack,hidden=glHiddenCommittedDrawSlots[side];
  host?.querySelectorAll(':scope > .hand-card[data-hand-index]').forEach(el=>{
    if(el.classList.contains('gl-draw-reservation-slot'))return;
    el.classList.toggle('gl-presentation-hidden',hidden.has(Number(el.dataset.handIndex)));
  });
}
function renderHand(s){
  updateCommittedHandSlotVisibility('PLAYER');
  const model=E().getHandModel(),rw=s.responseWindow,p=s.pending,responseMap=new Map();
  if(rw?.response_owner==='PLAYER')(rw.options||[]).forEach((o,i)=>{if(o.hand_index!=null&&Number.isInteger(Number(o.hand_index))){const k=Number(o.hand_index);if(!responseMap.has(k))responseMap.set(k,[]);responseMap.get(k).push(i)}});
  const responseNeedsDiscard=p?.type==='response_payment_choice'&&Number(p.required_discard_count||0)>0;
  const discardSet=new Set(),discardMode=p&&(['hand_limit_discard','legacy_cost_selection'].includes(p.type)||responseNeedsDiscard)&&pendingOwner(p)==='PLAYER';
  if(discardMode){
    if(p.type==='hand_limit_discard')(s.playerHand||[]).forEach((_,i)=>discardSet.add(i));
    if(p.type==='response_payment_choice')(p.candidates||[]).forEach(x=>discardSet.add(Number(x.hand_index)));
    if(p.type==='legacy_cost_selection')(p.cost_candidates||[]).forEach(x=>discardSet.add(Number(x.hand_index??x.index)));
  }
  const bardSelection=p?.type==='s0_bard_draw_choice'&&pendingOwner(p)==='PLAYER'&&p.selection_active===true;
  const bardSelected=new Set();
  const directChoice=isDirectHandCardSearch(p)&&pendingOwner(p)==='PLAYER';
  const directCandidates=new Map();
  if(directChoice)(p.candidates||[]).forEach((x,i)=>directCandidates.set(Number(x.hand_index),i));
  const directSelected=selectedChoiceIndex(p);
  const pendingDraws=glPendingDrawReservations.PLAYER||[],hiddenDrawKey=[...glHiddenCommittedDrawSlots.PLAYER.keys()].sort((a,b)=>a-b).join(',');
  const signature=(s.playerHand||[]).map((id,idx)=>{
    const m=model[idx]||{},r=(responseMap.get(idx)||[]).join(','),d=discardSet.has(idx)?1:0,dc=directCandidates.has(idx)?directCandidates.get(idx):'';
    const ds=(discardSelectionState(p,idx).selected||bardSelected.has(idx))?1:0;
    const manaOnlyBlock=!m.canPlay&&Array.isArray(m.playReasons)&&m.playReasons.length>0&&m.playReasons.every(reason=>/not enough mana/i.test(String(reason||'')));
    return [id,m.canPlay?1:0,manaOnlyBlock?1:0,m.canTribute?1:0,r,d,dc,directSelected===dc?1:0,ds,glHiddenCommittedDrawSlots.PLAYER.has(idx)?'H':''].join(':');
  }).join('|')+'#'+String(p?.type||'')+'#'+String(p?.resolve_to||'')+'#BARD:'+String(bardSelection)+'#'+String(rw?.response_window_token||rw?.card_id||'')+'#'+String(rw?.target_lane||'')+'#'+JSON.stringify(rw?.options||[])+'#'+String(uiResponseSourceChoice?.handIndex??'')+'#'+String(uiResponseSourceChoice?.stage||'')+'#'+String(uiResponseSourceChoice?.selectedOptionIndex??'')+'#'+JSON.stringify(p?.selected_indices||p?.selected_cost_indices||p?.selected||[])+'#HD:'+hiddenDrawKey+'#PR:'+pendingDraws.map(x=>x.id).join(',');
  if(signature===handRenderKey)return;handRenderKey=signature;
  // Reconcile by index + card ID: a pending/Response update changes PLAY buttons,
  // not the actual card artwork. Keep its IMG and preview/hover bindings alive.
  const previousHandCards=new Map();
  playerHandTrack.querySelectorAll(':scope > .hand-card[data-gl-hand-card-id]').forEach(card=>{
    previousHandCards.set(card.dataset.handIndex+'|'+card.dataset.glHandCardId,card);
  });
  const desiredHandCards=[];
  (s.playerHand||[]).forEach((id,idx)=>{
    const v=cv(id),m=model[idx]||{},existing=previousHandCards.get(idx+'|'+String(id));
    const card=existing||document.createElement('div');
    const hovered=existing&&(card.classList.contains('is-hovered')||card.classList.contains('hand-hover-active'));
    card.className='hand-card';
    if(hovered)card.classList.add('is-hovered');
    card.dataset.index=idx;card.dataset.handIndex=idx;card.dataset.glHandCardId=String(id);
    if(glHiddenCommittedDrawSlots.PLAYER.has(idx))card.classList.add('gl-presentation-hidden');
    const discardSel=discardSelectionState(p,idx);if(discardSel.selected&&!bardSelection)card.classList.add('is-selected','gl-discard-selected');
    const actions=card.querySelector(':scope > .card-actions')||document.createElement('div');
    actions.className='card-actions';actions.replaceChildren();let actionCount=0;
    if(rw?.response_owner==='PLAYER'){
      const opts=responseMap.get(idx)||[];
      if(opts.length){addAction(actions,'PLAY','play',()=>beginResponseFromHand(idx,opts));actionCount++}
    }else if(isHandDiscardPending(p)&&pendingOwner(p)==='PLAYER'){
      // Unified center-stage discard owns this Hand. No hidden double-click costs.
    }else if(bardSelection){
      // Center-stage card choice is authoritative; the underlying Hand is deliberately inert.
    }else if(directChoice&&directCandidates.has(idx)){
      const choiceIndex=directCandidates.get(idx);
      if(p.resolve_to==='source_exp'){
        addAction(actions,'TRIBUTE','tribute',()=>intent('selectCardSearchChoice',[choiceIndex]));actionCount++;
        if(directSelected===choiceIndex)card.classList.add('is-selected');
      }else if(p.resolve_to==='discard_then_draw_three'){
        addAction(actions,'DISCARD','discard',()=>{intent('selectAndConfirmCardSearchChoice',[choiceIndex])});actionCount++;
      }
    }else if(discardMode&&discardSet.has(idx)){
      addAction(actions,discardSel.selected?'CANCEL':'DISCARD',discardSel.selected?'cancel':'discard',()=>handleDiscardClick(p,idx));actionCount++;
    }else if(!s.pending&&!s.responseWindow&&s.turn==='PLAYER'){
      const manaOnlyBlock=!m.canPlay&&Array.isArray(m.playReasons)&&m.playReasons.length>0&&m.playReasons.every(reason=>/not enough mana/i.test(String(reason||'')));
      if(m.canPlay){addAction(actions,'PLAY','play',()=>intent('beginPlayFromHand',[idx]));actionCount++}
      else if(manaOnlyBlock){addAction(actions,'PLAY','play gl-mana-disabled',()=>{}, {disabled:true,reason:'Not enough Mana'});actionCount++}
      if(m.canTribute){addAction(actions,'TRIBUTE','tribute',()=>beginCurrentTribute(idx,id));actionCount++}
    }
    if(actionCount)card.classList.add('gl-has-action');
    if(!existing){
      card.appendChild(actions);const im=document.createElement('img');im.className='hand-art';
      glBindPlayerHandArtwork(card,im,id);im.alt=v?.name||'Card';im.draggable=false;
      card.appendChild(im);bindBattlefieldPreview(im,'hand',card);bindBattlefieldHandHover(card);
    }
    card.dataset.glReviewId=id;card.ondblclick=e=>{e.preventDefault();e.stopPropagation();openCardReview(id)};
    glPvpGuardHandFace(card,card.querySelector(':scope > .hand-art'),String(id));
    desiredHandCards.push(card);
  });
  pendingDraws.forEach((r,i)=>{
    const idx=(s.playerHand||[]).length+i,drawId=String(r.id||'');
    let slot=Array.from(playerHandTrack.querySelectorAll(':scope > .gl-draw-reservation-slot')).find(el=>el.dataset.drawReservationId===drawId);
    if(!slot){
      slot=document.createElement('div');slot.className='hand-card gl-draw-reservation-slot gl-presentation-hidden';
      slot.dataset.drawReservationId=drawId;
      const im=document.createElement('img');im.className='hand-art';im.src='/pvp/assets/ui/back-main.webp';im.alt='Incoming card';slot.appendChild(im);
    }
    slot.dataset.handIndex=idx;desiredHandCards.push(slot);
  });
  // Only insert/move nodes when the real Hand order changes. No empty-frame
  // intermediate DOM, even during ACK / Response / reconnect refreshes.
  desiredHandCards.forEach((node,i)=>{
    if(playerHandTrack.children[i]!==node)playerHandTrack.insertBefore(node,playerHandTrack.children[i]||null);
  });
  const kept=new Set(desiredHandCards);
  Array.from(playerHandTrack.children).forEach(node=>{if(!kept.has(node))node.remove()});
  applyHandFan(playerHandTrack,'PLAYER');
  requestAnimationFrame(syncPlayerHandToHeroCenter);
}
function addAction(host,label,cls,fn,options={}){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;if(options.reason)b.dataset.reason=String(options.reason);if(options.disabled)b.disabled=true;b.onclick=e=>{e.stopPropagation();if(b.disabled)return;fn()};host.appendChild(b);return b}
function handleDiscardClick(p,handIndex){
  if(p.type==='hand_limit_discard'){
    intent('toggleDiscardIndex',[handIndex]);
    // The authoritative snapshot will show CONFIRM. Do not queue a second
    // command against the previous revision.
    return;
  }
  if(p.type==='response_payment_choice'){
    const ci=(p.candidates||[]).findIndex(x=>Number(x.hand_index)===Number(handIndex));
    if(ci>=0){
      intent('selectResponsePaymentChoice',[ci]);
      // Extra discard is drafted locally. PAY is a single server transaction.
    }
    return;
  }
  if(p.type==='legacy_cost_selection'){
    const ci=(p.cost_candidates||[]).findIndex(x=>Number(x.hand_index??x.index)===Number(handIndex));
    if(ci>=0){
      intent('selectLegacyCostChoice',[ci]);
      // Wait for the server-authored confirmation stage.
    }
  }
}
function renderOpponentHand(s){
  updateCommittedHandSlotVisibility('AI');
  const p=s.pending,choice=p?.type==='opponent_hand_choice'&&pendingOwner(p)==='PLAYER',scopeReveal=p?.type==='magic_scope_reveal'&&pendingOwner(p)==='PLAYER',reveal=choice?!!p.reveal_cards:scopeReveal;
  const pendingDraws=glPendingDrawReservations.AI||[],hiddenDrawKey=[...glHiddenCommittedDrawSlots.AI.keys()].sort((a,b)=>a-b).join(',');
  const key=JSON.stringify([s.aiHand||[],p?.type,choice?(p.candidates||[]):null,scopeReveal?(p.revealed_cards||[]):null,reveal,hiddenDrawKey,pendingDraws.map(x=>x.id)]);
  if(key===opponentHandRenderKey)return;opponentHandRenderKey=key;
  document.querySelector('.gl-magic-scope-done')?.remove();
  if(!choice&&!scopeReveal){
    const wanted=[],previous=Array.from(oppHandTrack.children);
    (s.aiHand||[]).forEach((_,i)=>{
      let card=previous[i];
      if(!card||card.dataset.glOpponentHidden!=='1'||card.classList.contains('gl-draw-reservation-slot')){
        card=document.createElement('div');card.className='hand-card';card.dataset.glOpponentHidden='1';
        const im=document.createElement('img');im.className='hand-art';im.src='/pvp/assets/ui/back-main.webp';card.appendChild(im);
      }
      card.dataset.handIndex=i;
      card.classList.toggle('gl-presentation-hidden',glHiddenCommittedDrawSlots.AI.has(i));
      wanted.push(card);
    });
    pendingDraws.forEach((r,i)=>{
      const idx=(s.aiHand||[]).length+i,drawId=String(r.id||'');
      let card=previous.find(el=>el.dataset.drawReservationId===drawId);
      if(!card){card=document.createElement('div');card.className='hand-card gl-draw-reservation-slot gl-presentation-hidden';
        card.dataset.drawReservationId=drawId;
        const im=document.createElement('img');im.className='hand-art';im.src='/pvp/assets/ui/back-main.webp';im.alt='Incoming card';card.appendChild(im)}
      card.dataset.handIndex=idx;wanted.push(card);
    });
    wanted.forEach((node,i)=>{if(oppHandTrack.children[i]!==node)oppHandTrack.insertBefore(node,oppHandTrack.children[i]||null)});
    const kept=new Set(wanted);Array.from(oppHandTrack.children).forEach(node=>{if(!kept.has(node))node.remove()});
    applyHandFan(oppHandTrack,'AI');requestAnimationFrame(syncOpponentHand);return;
  }
  // Only deliberate opponent Hand reveal and blind-choice modes rebuild here.
  oppHandTrack.innerHTML='';
  if(choice){
    (p.candidates||[]).forEach((x,i)=>{const card=document.createElement('div');card.className='hand-card';card.dataset.handIndex=i;const im=document.createElement('img');im.className='hand-art';im.src=reveal?art(x.card_id):'/pvp/assets/ui/back-main.webp';card.appendChild(im);card.style.cursor='pointer';card.onclick=e=>{if(e.detail>1)return;intent('selectOpponentHandChoice',[i])};if(reveal)card.ondblclick=e=>{e.preventDefault();e.stopPropagation();openCardReview(x.card_id)};oppHandTrack.appendChild(card);if(reveal)bindPreview(im)});
  }else if(scopeReveal){
    (p.revealed_cards||[]).forEach((id,i)=>{const card=document.createElement('div');card.className='hand-card';card.dataset.handIndex=i;const im=document.createElement('img');im.className='hand-art';im.src=art(id);card.appendChild(im);card.ondblclick=e=>{e.preventDefault();e.stopPropagation();openCardReview(id)};oppHandTrack.appendChild(card);bindPreview(im)});
  }else{
    (s.aiHand||[]).forEach((_,i)=>{const card=document.createElement('div');card.className='hand-card';card.dataset.handIndex=i;if(glHiddenCommittedDrawSlots.AI.has(i))card.classList.add('gl-presentation-hidden');const im=document.createElement('img');im.className='hand-art';im.src='/pvp/assets/ui/back-main.webp';card.appendChild(im);oppHandTrack.appendChild(card)});
    pendingDraws.forEach((r,i)=>{const idx=(s.aiHand||[]).length+i,slot=document.createElement('div');slot.className='hand-card gl-draw-reservation-slot gl-presentation-hidden';slot.dataset.handIndex=idx;slot.dataset.drawReservationId=String(r.id||'');const im=document.createElement('img');im.className='hand-art';im.src='/pvp/assets/ui/back-main.webp';im.alt='Incoming card';slot.appendChild(im);oppHandTrack.appendChild(slot)});
  }
  applyHandFan(oppHandTrack,'AI');
  requestAnimationFrame(syncOpponentHand);
}
function renderPhase(s){
  if(phaseActionWidthMobile!==pvpLandscapeStage())lockPrimaryActionWidth();
  const labels=[...document.querySelectorAll('.phase-label')];labels.forEach(x=>x.classList.toggle('active',x.textContent.trim().toUpperCase().startsWith(phaseName(s.phase).toUpperCase())));
  const activeLabel=labels.find(x=>x.classList.contains('active'))||labels[0],phaseIndicatorKey=String(s.turn||'')+'|'+Number(s.round||1)+'|'+String(s.phase||''),phaseChanged=!!lastPhaseIndicatorKey&&phaseIndicatorKey!==lastPhaseIndicatorKey;lastPhaseIndicatorKey=phaseIndicatorKey;
  requestAnimationFrame(()=>placePhaseIndicator(activeLabel,phaseChanged));
  const turn=document.querySelector('.phase-turn .turn');if(turn){const round=document.createElement('small');round.textContent='TURN '+Number(s.round||1);turn.replaceChildren(document.createTextNode(pvpTurnName(s)),round);turn.classList.toggle('is-turn-player',s.turn==='PLAYER');turn.classList.toggle('is-turn-opponent',s.turn!=='PLAYER');}
  const responseOwned=s.responseWindow?.response_owner==='PLAYER',p=s.pending;
  let mode='',label='REPOSITION';
  if(uiResponseSourceChoice){mode='cancel-response-source';label='CANCEL'}
  else if(pendingOwner(p)==='PLAYER'&&p?.type==='response_payment_choice'){mode='cancel-response-payment';label='CANCEL'}
  else if(responseOwned&&(!p||p.type==='response_window')){mode='pass';label='PASS'}
  else if(isPrecommitCancelable(s)){mode='cancel';label='CANCEL'}
  else{
    const pairs=E().getRepositionPairs()||[];
    if(s.turn==='PLAYER'&&(s.phase==='Deploy'||s.phase==='Reform')&&!s.pending&&!s.responseWindow&&pairs.length){mode='reposition';label='REPOSITION'}
  }
  const responsePassKey=responseOwned?JSON.stringify([s.responseWindow.response_window_token||'',s.responseWindow.kind,s.responseWindow.card_id,s.responseWindow.source_side,s.responseWindow.source_lane,s.responseWindow.target_side,s.responseWindow.target_lane,s.responseWindow.multi_sequence_index??null,s.round]):'';
  if(!responsePassKey){responsePassWindowKey='';responsePassWindowStartedAt=0;}
  else if(responsePassKey!==responsePassWindowKey){responsePassWindowKey=responsePassKey;responsePassWindowStartedAt=Date.now();}
  const overduePass=mode==='pass'&&responsePassWindowStartedAt>0&&(Date.now()-responsePassWindowStartedAt)>=30000;
  primary.className='phase-action'+(mode==='pass'?' gl-pass':mode.startsWith('cancel')?' gl-cancel':mode?'':' gl-hidden')+(overduePass?' gl-response-pass-attention':'');primary.textContent=label;primary.disabled=!mode;
  primary.title=overduePass?'Response is waiting — select PASS or play a Response.':'';
  const passFrame=mode==='pass'?responseRouteFrame(s):null;
  primary.onclick=()=>{
    if(mode==='pass'){const now=responseRouteFrame(st());if(!passFrame||!now||Object.keys(passFrame).some(k=>passFrame[k]!==now[k])||phoneBlockingOverlay())return;responseRollbackSnapshot=null;uiResponseSourceChoice=null;intent('responsePassNoStuck',[])}
    else if(mode==='cancel-response-source'){uiResponseSourceChoice=null;responseRollbackSnapshot=null;renderNow()}
    else if(mode==='cancel-response-payment'){if(!cancelResponsePrecommit())intent('cancelPendingAction',[])}
    else if(mode==='cancel'){intent('cancelPendingAction',[])}
    else if(mode==='reposition')intent('openManualRepositionChoice',[]);
  };
  const mandatory=(s.pvpLocalRuneforgedReleaseActions||[]).filter(x=>x.mandatory===true),names=mandatory.map(x=>(cv(x.card_id)?.name||x.card_id)+' ('+x.time+' '+(x.card_id==='S0-ARC-021'?'draw':x.unit)+(x.time===1?'':'s')+')'),hint=names.length?'You must release '+(names.length===1?names[0]:names.slice(0,-1).join(', ')+' and '+names.at(-1))+' first.':'';
  if(hint){nextBtn.dataset.releaseRequired=hint;nextBtn.title=hint;nextBtn.setAttribute('aria-label','NEXT PHASE. '+hint);}else{delete nextBtn.dataset.releaseRequired;nextBtn.removeAttribute('title');nextBtn.removeAttribute('aria-label');}
  const blocked=!!hint||s.turn!=='PLAYER'||!!s.pending||!!s.responseWindow||!!uiResponseSourceChoice||s.gameOver||s.phase==='Draw';nextBtn.disabled=blocked;nextBtn.textContent=s.phase==='End'?'END TURN':'NEXT PHASE';nextBtn.onclick=()=>intent('advancePhase',[]);renderSwap(s);
}
function renderSwap(s){
  const p=s.pending,descriptors=[];
  if(p&&pendingOwner(p)==='PLAYER'){
    if(p.type==='manual_reposition'){
      const pairs=p.pairs||p.swap_pairs||E().getRepositionPairs()||[];
      pairs.forEach(pair=>{let a,b;if(Array.isArray(pair)){[a,b]=pair}else{const parts=String(pair).split(/[-–—<>|/ ]+/).filter(x=>laneOrder.includes(x));[a,b]=parts}if(a&&b)descriptors.push({kind:'manual',side:'PLAYER',a,b});});
    } // Card-effect optional Swaps use the foreground decision popup.
  }
  const sig=JSON.stringify(descriptors);
  if(sig!==swapRenderKey){
    swapRenderKey=sig;swapLayer.innerHTML='';
    descriptors.forEach((d,i)=>{
      const btn=document.createElement('button');btn.type='button';btn.className='gl-swap-button';btn.setAttribute('aria-label','Swap '+d.a+' with '+d.b);btn.title='Swap '+d.a+' with '+d.b;btn.dataset.swapIndex=String(i);
      const im=document.createElement('img');im.src='/engine/assets/lobby/Swap.webp';im.alt='Swap';btn.appendChild(im);
      btn.onclick=()=>intent('performManualReposition',[d.a+'|'+d.b]);
      swapLayer.appendChild(btn);
    });
  }
  // Recalculate geometry every render/resize, but keep the actual button nodes stable.
  const br=uiLayoutRect(BF);
  descriptors.forEach((d,i)=>{
    const btn=swapLayer.querySelector('[data-swap-index="'+i+'"]'),ae=uiLaneElement(d.side,d.a),be=uiLaneElement(d.side,d.b);if(!btn||!ae||!be)return;
    const ar=uiLayoutRect(ae),rr=uiLayoutRect(be);
    // Ordinary Reposition stays centered between adjacent lanes.
    const px=(ar.left+ar.width/2+rr.left+rr.width/2)/2;
    const py=(ar.top+ar.height/2+rr.top+rr.height/2)/2;
    btn.style.left=((px-br.left)/currentUiScale())+'px';
    btn.style.top=((py-br.top)/currentUiScale())+'px';
  });
}
function responsePaymentReady(s,p){
  const selectedDiscard=pvpResponseDiscardIndices(p,s).length,requiredDiscard=Number(p?.required_discard_count||0);
  if(selectedDiscard!==requiredDiscard)return false;
  return !!pvpManaInfo(s)?.canPay;
}
function renderPay(s){
  const p=s.pending;
  const show=pendingOwner(p)==='PLAYER'&&['mana_shard_payment_choice','mana_spend_choice','response_payment_choice'].includes(p?.type)&&Number(p?.mana_cost??p?.selected_mana??1)>0;
  payBtn.classList.toggle('is-visible',!!show);
  if(!show)return;
  const pool=document.querySelector('.player-mana-pool'),br=uiLayoutRect(BF),pr=uiLayoutRect(pool);
  payBtn.style.left=((pr.right-br.left)/currentUiScale()+8)+'px';
  payBtn.style.top=((pr.top+pr.height/2-br.top)/currentUiScale()-13)+'px';
  let ready=true;
  if(p.type==='mana_shard_payment_choice')ready=!!pvpManaInfo(s)?.canPay;
  else if(p.type==='response_payment_choice')ready=responsePaymentReady(s,p);
  payBtn.disabled=!ready;
  payBtn.title=ready?'Pay selected Mana':'Select a valid Mana payment first';
  payBtn.onclick=()=>{
    if(payBtn.disabled)return;
    if(p.type==='mana_shard_payment_choice')intent('commitManaShardPaymentChoice',[]);
    else if(p.type==='response_payment_choice')intent('commitResponsePaymentChoice',[]);
    else intent('handleChoiceConfirm',[]);
  };
}
function renderDeckActions(){document.querySelectorAll('.gl-deck-actions').forEach(x=>x.remove());}
function currentPhaseStamp(s){return [s?.turn||'',Number(s?.round||1),s?.phase||''].join('|')}
function latestResolvedActionThisPhase(s){
  const stamp=currentPhaseStamp(s);
  return allEvents(s).reverse().find(e=>[e.turn||'',Number(e.round||1),e.phase||''].join('|')===stamp&&e.card_id)||null;
}
function renderSidebar(s,chain){
  turnBox.innerHTML=`<h3 class="gold">${s.turn==='PLAYER'?'Your Turn':(window.GL_APP_MODE==='PVP'?'Opponent Turn':'AI Turn')}</h3><div class="tiny">Round ${Number(s.round||1)} · ${s.turn==='PLAYER'?'Player':(window.GL_APP_MODE==='PVP'?'Opponent':'AI')}<br>Phase: ${esc(phaseName(s.phase))}<br>Mana ${Number(s.mana||0)} / 12 · Regen +${Number(s.manaRegen||0)}<br>${window.GL_APP_MODE==='PVP'?'Opponent Mana':'AI Mana'} ${Number(s.aiMana||0)} / 12 · Regen +${Number(s.aiManaRegen||0)}</div>`;
  const phaseStamp=currentPhaseStamp(s);
  if(activeCardPhaseStamp!==phaseStamp){activeCardPhaseStamp=phaseStamp;activeCardHold=null}
  const live=topActive(s,chain);
  if(live?.card_id)activeCardHold={card_id:live.card_id,side:live.side||'PLAYER'};
  else{
    const evt=latestResolvedActionThisPhase(s);
    if(evt?.card_id)activeCardHold={card_id:evt.card_id,side:evt.side||'PLAYER'};
  }
  const active=live||activeCardHold,activeKey=active?[active.card_id,active.side].join('|'):'empty';
  if(activeStage.dataset.activeKey!==activeKey){
    hideSidebarHoverPreview();activeStage.dataset.activeKey=activeKey;activeStage.innerHTML='';
    if(active?.card_id){const v=cv(active.card_id),d=document.createElement('div');d.className='active-card-visual';const im=document.createElement('img');im.src=art(active.card_id);im.alt=v?.name||'Active card';d.appendChild(im);const owner=document.createElement('span');owner.className='active-owner';owner.textContent=active.side==='PLAYER'?'YOU':'OPPONENT';d.appendChild(owner);activeStage.appendChild(d);bindSidebarPreview(im)}
    else activeStage.innerHTML='<div class="gl-active-empty">No active card</div>';
  }
  renderHistory(s,chain);renderLog(s);
}
function topActive(s,chain){
  const p=s.pending,r=s.responseWindow;
  if(p?.type==='response_payment_choice'&&p.response_option)return{card_id:p.response_option.card_id,side:p.side||p.incoming_response_window?.target_side||'PLAYER'};
  if(r?.card_id)return{card_id:r.card_id,side:r.source_side||'AI'};
  const pa=pendingActionInfo(s,p);if(pa)return pa;
  return chain[chain.length-1]||null;
}
// RC33: card history uses actual recorded play order; timestamps alone can tie.
function playedChronology(a,b){
  const x=Number(a.played_event_order||0),y=Number(b.played_event_order||0);
  if(x>0&&y>0&&x!==y)return x-y;
  const dt=Number(a.timestamp||0)-Number(b.timestamp||0);
  if(dt)return dt;
  // Older saves lack an explicit sequence; use a stable fallback.
  if(x!==y)return x-y;
  return String(a.id||'').localeCompare(String(b.id||''));
}
function pvpDiscardHistoryEvents(s){
  if(window.GL_APP_MODE!=='PVP')return [];
  const result=[],parents=[...(s.playerPlayedEvents||[]),...(s.opponentPlayedEvents||[])];
  // A server-committed private notice is the only authority for revealing
  // opponent-discarded Hand/Deck card identities to their affected owner.
  for(const note of s.presentationEvents||[]){
    if(note.type!=='PVP_OPPONENT_DISCARD'||note.side!=='PLAYER'||
       !['HAND','MAIN_DECK','EXP','FIELD'].includes(note.origin)||
       !note.effect_card_id)continue;
    const parent=parents.find(e=>e.id===note.effect_action_id),cards=Array.isArray(note.card_ids)?note.card_ids:[];
    cards.slice(0,40).forEach((id,index)=>{
      if(!/^S0-[A-Z0-9]+-[A-Z0-9]+$/.test(id))return;
      result.push({id:note.id+':'+index,side:'PLAYER',card_id:id,label:'DISCARDED',
        title:cv(id)?.name||id,card_movement_only:true,discard_origin:note.origin,
        discard_hero_card_id:note.target_hero_card_id||null,
        source_effect_card_id:note.effect_card_id||null,
        source_action_id:parent?.id||null,source_action_side:parent?'AI':null,
        timestamp:Number(parent?.timestamp||note.timestamp||0)+.001+index*.00001,
        played_event_order:Number(parent?.played_event_order||note.played_event_order||0)+.001+index*.00001});
    });
  }
  // Optional own-cost discards (e.g. Calculated Plan) are visible only if
  // their actor's Hand was the recipient's Hand and the server disclosed IDs.
  for(const event of s.playerPlayedEvents||[]){
    for(const [n,move] of (event.card_movements||[]).entries()){
      if(move.from!=='Hand'||move.to!=='Discard')continue;
      for(const [index,id] of (move.card_ids||[]).entries()){
        // The played card's ordinary final destination is NOT a second
        // DISCARDED action. Another physical copy with the same card ID is
        // conservatively omitted unless the engine provides stronger custody.
        if(!/^S0-[A-Z0-9]+-[A-Z0-9]+$/.test(id)||id===event.card_id)continue;
        result.push({id:'OWN-DISCARD:'+event.id+':'+n+':'+index,side:'PLAYER',card_id:id,
          label:'DISCARDED',title:cv(id)?.name||id,card_movement_only:true,
          discard_origin:'HAND',source_effect_card_id:event.card_id,
          source_action_id:event.id,source_action_side:'PLAYER',
          timestamp:Number(event.timestamp||0)+.001+index*.00001,
          played_event_order:Number(event.played_event_order||0)+.001+index*.00001});
      }
    }
  }
  return result;
}
function allEvents(s){
  const a=[];(s.playerPlayedEvents||[]).forEach(e=>a.push({...e,side:'PLAYER'}));
  (s.opponentPlayedEvents||[]).forEach(e=>a.push({...e,side:'AI'}));
  a.push(...pvpDiscardHistoryEvents(s));
  return a.sort(playedChronology);
}
function renderHistory(s,chain){
  // Committed DEF/DODGE/REACTION remain in history even when the original
  // Attack or another copy of the same card is still on the battlefield.
  const events=allEvents(s).filter(e=>e.card_id);
  const byId=new Map(resolvedHistory.map(e=>[e.id||[e.side,e.card_id,e.timestamp].join('|'),e]));
  for(const e of events){
    const key=e.id||[e.side,e.card_id,e.timestamp].join('|'),old=byId.get(key);
    if(old)Object.assign(old,e);
    else{resolvedHistory.push(e);byId.set(key,e);}
  }
  resolvedHistory.sort(playedChronology);
  if(resolvedHistory.length>260)resolvedHistory.splice(0,resolvedHistory.length-260);
  historyKnown=new Set(resolvedHistory.map(e=>e.id||[e.side,e.card_id,e.timestamp].join('|')));
  const perspective=pvpPlayedPerspective();
  const draw=(host,arr,slots=0)=>{
    const sig=JSON.stringify(perspective)+'|'+JSON.stringify(arr.map(e=>[e.id||'',e.side||'',e.card_id||'',Number(e.timestamp||0),e.resolution_state||'',e.result_lines||[],e.damage_summary||null,e.healing_by_hero||[],e.status_by_hero||[],e.effect_results||[],e.card_movements||[],e.mana_results||[],e.mana_result||null,e.card_movement_only||false,e.card_played_chain_id||'']))+'|slots:'+String(slots);
    if(host.dataset.glHistorySig===sig)return false;hideSidebarHoverPreview();host.dataset.glHistorySig=sig;host.innerHTML='';
    arr.forEach(e=>{const v=cv(e.card_id);if(!v)return;const d=document.createElement('button');d.type='button';d.className='played-card gl-played-clickable';d.title='View Card Played detail';const im=document.createElement('img');im.src=art(e.card_id);im.alt=v.name;im.draggable=false;d.appendChild(im);const badge=document.createElement('span');badge.className='gl-played-result-badge gl-played-owner-badge '+(e.side==='PLAYER'?'is-you':'is-opponent');const owner=perspective[e.side];badge.textContent=owner?.short||'';badge.title=owner?.label||'';d.title=(owner?.label||'')+' · '+v.name;d.setAttribute('aria-label',d.title);d.appendChild(badge);
      if(e.card_movement_only){const tag=document.createElement('span');tag.className='gl-played-discarded-tag';tag.textContent='DISCARDED';d.appendChild(tag);d.classList.add('gl-played-discarded-tile');}
      d.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();hideSidebarHoverPreview();openPlayedDetail(e.side,e.id)});host.appendChild(d);bindSidebarPreview(im)});
    if(slots){for(let i=host.children.length;i<slots;i++){const ph=document.createElement('div');ph.className='played-card gl-played-placeholder';host.appendChild(ph)}}
    return true;
  };
  // Card Played runs newest-first: the latest resolved card always occupies the top-left slot.
  // The Battle Log intentionally keeps its separate oldest-to-newest, newest-at-bottom layout.
  const newestFirst=resolvedHistory.slice().reverse();
  const capacity=playedCardCapacity();playedGrid.dataset.glPlayedRows=String(capacity/3);
  const changed=draw(playedGrid,newestFirst.slice(0,capacity),capacity)|draw(historyGrid,newestFirst,false);
  if(changed||playedGrid.dataset.glFitWidth!==String(playedGrid.clientWidth)){playedGrid.dataset.glFitWidth=String(playedGrid.clientWidth);requestAnimationFrame(fitPlayedCards);}
}

function renderLog(s){
  // Polling occurs every 120ms. Recreating identical log lines reset a
  // scrolling player's position; only touch DOM when the actual log changes.
  const lines=Array.isArray(s.log)?s.log:[];
  const signature=JSON.stringify(lines);
  if(battleLogPanel.dataset.glLogSignature===signature)return;
  const prevTop=battleLogPanel.scrollTop;
  const wasAtEnd=battleLogPanel.scrollHeight-battleLogPanel.clientHeight-prevTop<20;
  battleLogPanel.querySelectorAll('.logline').forEach(x=>x.remove());
  // Engine logs are newest-first; render oldest-first without touching engine state.
  lines.slice().reverse().forEach(line=>{const d=document.createElement('div');d.className='logline';d.textContent=line;battleLogPanel.appendChild(d)});
  battleLogPanel.dataset.glLogSignature=signature;
  battleLogPanel.scrollTop=wasAtEnd?battleLogPanel.scrollHeight:prevTop;
}
function choiceCardTile(id,idx,selected,selectHandler,previewMode='contextual'){
  const v=cv(id),article=document.createElement('article');article.className='card-search-choice'+(selected?' selected':'');
  const previewBtn=document.createElement('button');previewBtn.type='button';previewBtn.className='discard-preview';
  const im=document.createElement('img');im.src=v?.thumb||art(id);im.alt=(v?.name||id)+' thumbnail';previewBtn.appendChild(im);
  const name=document.createElement('span');name.textContent=v?.name||id;previewBtn.appendChild(name);bindChoicePreview(im,id,previewMode);
  const select=document.createElement('button');select.type='button';select.className='discard-select';select.textContent=selected?'Selected':'Select';select.onclick=selectHandler;
  article.dataset.glChoicePreviewIndex=String(idx);article.dataset.glChoicePreviewCard=id;
  registerPvpMobileCardHold(im,()=>im.__glShowChoicePreview?.(),()=>{if(article.isConnected&&phonePreviewSourceVisible(im)){im.__glShowChoicePreview?.();selectHandler();}return true;},pvpChoiceGestureScope);
  article.append(previewBtn,select);return article;
}
// RC41 F15 -- compact two-row Card Search / Return-to-Hand display.
// Source zones and move destinations come from the committed engine decision,
// not card names; Replenish/CONDITION (which do NOT return chosen cards to Hand)
// keep their existing modal presentation.
function isReturnToHandSearch(p){
  if(!p||p.type!=='card_search_choice'||pendingOwner(p)!=='PLAYER')return false;
  const zone=candidateSourceZone(p);
  return (zone==='deck'||zone==='discard')&&
    !['replenish_to_deck','restock_to_deck','s0_condition_precommit','s0_response_condition_precommit'].includes(String(p.resolve_to||''));
}
let glHandSearchSessionKey='';
// Track a stable mobile popup session so selection updates never reset scrolling.
let glPvpMobileListScrollSession='';
let glSwapNoticeSeen=0,glSwapNoticeGameRef='';
function returnToHandSearchSessionKey(s,p){
  if(!p)return '';
  return JSON.stringify({
    epoch:glPresentationEpoch,round:s?.round||0,turn:s?.turn||'',phase:s?.phase||'',
    zone:candidateSourceZone(p),source:p.source_card_id||'',
    token:p.choice_id||p.commit_token||'',resolve_to:p.resolve_to||'',
    title:p.title||'',instruction:p.instruction||'',
    candidates:(p.candidates||[]).map(c=>typeof c==='string'?c:
      [c.card_id||'',c.deck_index??c.discard_index??c.hand_index??-1])
  });
}
let handSpotlightFrame=0,handSpotlightSignature='',lastCollectionHandTop=NaN;
function resetReturnToHandSearchDisplay(){
  glHandSearchSessionKey='';glPvpMobileListScrollSession='';
  choiceOverlay.classList.remove('gl-choice-to-hand');
  document.body.classList.remove('gl-choice-to-hand-active');
  if(handSpotlightFrame)cancelAnimationFrame(handSpotlightFrame);
  handSpotlightFrame=0;handSpotlightSignature='';lastCollectionHandTop=NaN;
  choiceHandWindow.querySelector('.gl-hand-mask-cards').replaceChildren();
}
function handSearchArtwork(){
  return [...playerHandTrack.querySelectorAll(':scope > .hand-card:not(.gl-presentation-hidden):not(.gl-draw-reservation-slot) > .hand-art')].filter(im=>im.offsetWidth>0&&im.offsetHeight>0);
}
function collectionRestingHandTop(sceneH){
  const mobile=pvpLandscapeStage(),scale=mobile?1:currentUiScale();
  const track=uiRect(playerHandTrack);
  if(!track)return sceneH;
  let artTop=sceneH;
  for(const im of handSearchArtwork()){
    const card=im.parentElement,style=getComputedStyle(card);
    const w=card.offsetWidth,h=card.offsetHeight;
    const angle=(parseFloat(style.getPropertyValue('--fan-rot'))||0)*Math.PI/180;
    const lift=(parseFloat(style.getPropertyValue('--fan-lift'))||0)+h*.15;
    const sin=Math.sin(angle),cos=Math.cos(angle);
    // Resting transform: translateY(15% + fan lift), then rotate about
    // the bottom-center of the Hand slot. Image and slot are 5:7 faces.
    const x=im.offsetLeft,y=im.offsetTop,iw=im.offsetWidth,ih=im.offsetHeight;
    const ys=[x,x+iw].flatMap(px=>[y,y+ih].map(py=>h+lift+(px-w/2)*sin+(py-h)*cos));
    artTop=Math.min(artTop,track.top+(card.offsetTop+Math.min(...ys))*scale);
  }
  return Math.max(0,Math.min(sceneH,Math.floor(artTop-(artTop<sceneH?10:0))));
}
function positionReturnToHandSearch(){
  if(!choiceOverlay.classList.contains('gl-choice-to-hand'))return;
  const mobile=pvpLandscapeStage(),style=getComputedStyle(document.documentElement);
  const sceneW=mobile?(parseFloat(style.getPropertyValue('--gl-stage-logical-w'))||1600):Math.max(1,window.innerWidth||1);
  const sceneH=mobile?(parseFloat(style.getPropertyValue('--gl-stage-logical-h'))||747):Math.max(1,window.innerHeight||1);
  const scale=mobile?1:currentUiScale(),artwork=handSearchArtwork(),rects=artwork.map(im=>mobile?uiRect(im):uiRect(im));
  const left=rects.length?Math.max(0,Math.floor(Math.min(...rects.map(r=>r.left))-12)):0;
  const right=rects.length?Math.min(sceneW,Math.ceil(Math.max(...rects.map(r=>r.right))+12)):0;
  const artTop=rects.length?Math.min(...rects.map(r=>r.top)):sceneH;
  const top=rects.length?Math.max(0,Math.min(sceneH,Math.floor(artTop-10))):sceneH;
  const put=(key,value)=>{const v=Math.round(value)+'px';if(choiceOverlay.style.getPropertyValue(key)!==v)choiceOverlay.style.setProperty(key,v)};
  put('--gl-choice-hand-x',left);put('--gl-choice-hand-y',top);
  put('--gl-choice-hand-w',Math.max(0,right-left));put('--gl-choice-hand-right',right);
  put('--gl-choice-panel-cap',Math.max(1,collectionRestingHandTop(sceneH)-14));
  const group=choiceHandWindow.querySelector('.gl-hand-mask-cards');
  // Recover the card's affine transform in overlay coordinates. Overlapping
  // black shapes form a union in the luminance mask, including fan rotation.
  const shapes=artwork.map((im,i)=>{
    const r=rects[i],w=im.offsetWidth,h=im.offsetHeight;
    const transform=getComputedStyle(im.parentElement).transform;
    const m=new DOMMatrixReadOnly(transform==='none'?undefined:transform);
    const a=m.a*scale,b=m.b*scale,c=m.c*scale,d=m.d*scale;
    const xs=[0,a*w,c*h,a*w+c*h],ys=[0,b*w,d*h,b*w+d*h];
    const x=r.left-Math.min(...xs),y=r.top-Math.min(...ys);
    return [w,h,parseFloat(getComputedStyle(im).borderTopLeftRadius)||0,a,b,c,d,x,y].map(v=>Math.round(v*1000)/1000);
  });
  const sig=JSON.stringify([sceneW,sceneH,shapes]);
  if(sig!==handSpotlightSignature){
    handSpotlightSignature=sig;choiceHandWindow.setAttribute('viewBox',`0 0 ${sceneW} ${sceneH}`);
    const mask=choiceHandWindow.querySelector('mask');mask.setAttribute('x','0');mask.setAttribute('y','0');mask.setAttribute('width',sceneW);mask.setAttribute('height',sceneH);
    group.replaceChildren(...shapes.map(([w,h,r,a,b,c,d,x,y])=>{const el=document.createElementNS(handMaskNS,'rect');el.setAttribute('width',w);el.setAttribute('height',h);el.setAttribute('rx',r);el.setAttribute('transform',`matrix(${a} ${b} ${c} ${d} ${x} ${y})`);return el}));
  }
}
function watchHandSpotlight(){
  if(handSpotlightFrame)return;
  const tick=()=>{
    handSpotlightFrame=0;
    if(!choiceOverlay.classList.contains('open')||!choiceOverlay.classList.contains('gl-choice-to-hand'))return;
    positionReturnToHandSearch();
    // The mask follows the live Hand; geometry uses its resting edge. The
    // dedicated return-to-Hand layout does not need a collection refit here.
    handSpotlightFrame=requestAnimationFrame(tick);
  };
  handSpotlightFrame=requestAnimationFrame(tick);
}
// Collection geometry is distinct from direct action rows. Preserve the
// existing compact tile appearance, and measure the real header/footer and
// row overhead (names/buttons) before allocating two complete rows.
function fitCollectionPopup(){
  if(!choiceOverlay.classList.contains('open')||!choiceOverlay.classList.contains('gl-collection-popup'))return;
  const panel=choiceOverlay.querySelector('.choice-panel'),body=panel.querySelector('.choice-body'),grid=body.querySelector('.choice-grid');
  if(!grid||!grid.children.length)return;
  const root=document.documentElement, mobile=adaptiveStageActive(),style=getComputedStyle(root);
  const W=mobile?parseFloat(style.getPropertyValue('--gl-stage-logical-w')):window.innerWidth;
  const H=mobile?parseFloat(style.getPropertyValue('--gl-stage-logical-h')):window.innerHeight;
  if(!(W>0&&H>0))return;
  const scrollBefore=grid.scrollTop;
  const px=v=>parseFloat(v)||0;
  const set=(el,k,v)=>el.style.setProperty(k,v,'important');
  const top=Math.min(14,Math.max(6,Math.round(H*.02)));
  const handTop=choiceOverlay.classList.contains('gl-choice-to-hand')?collectionRestingHandTop(H):H;
  const bottom=Math.min(H-top,handTop-8);
  const maxH=Math.max(1,bottom-top);
  const bs=getComputedStyle(body), intro=body.querySelector('.choice-instruction');
  const pad=px(bs.paddingLeft)+px(bs.paddingRight)+4, gap=8;
  // F86: measure each fit from a known layout, not from the last fitted
  // width, scroll cap or centered offset. In particular, a selection rebuild
  // and a viewport resize must not feed a previous fit back into measurement.
  const measureBudget=()=>{
    const shell=panel.querySelector('.choice-head').offsetHeight+panel.querySelector('.choice-foot').offsetHeight+px(bs.paddingTop)+px(bs.paddingBottom)+2;
    const introH=intro?intro.offsetHeight+px(getComputedStyle(intro).marginTop)+px(getComputedStyle(intro).marginBottom):0;
    set(body,'max-height',Math.max(1,maxH-shell+px(bs.paddingTop)+px(bs.paddingBottom))+'px');
    return Math.max(1,maxH-shell-introH);
  };
  // Reserve a side preview gutter on wide screens. On narrow screens the
  // preview may be smaller, but never make the grid artificially wide.
  const gutter=Math.min(mobile?180:245,Math.floor(W*.17));
  const maxGridW=Math.max(1,W-2*top-pad-2*gutter-12);
  const first=grid.firstElementChild;
  const normal=mobile?Math.min(138,Math.max(96,(document.querySelector(".hero-card img.heroImg")?.offsetWidth||123)*.92+12)):96;
  const normalCols=Math.max(1,Math.floor((maxGridW+gap)/(normal+gap)));
  // UI28 RC44 v5: all Desktop collection popups reserve exactly eight
  // columns, regardless of viewport width or how many choices exist. On a
  // smaller desktop, reduce TILE width, NOT the number of columns. Tablet and
  // mobile retain their viewport-driven adaptive columns and touch behavior.
  const baseCols=mobile?Math.max(1,Math.min(8,normalCols)):8;
  const availableRows=grid.children.length>baseCols?2:1;
  // Grid includes a small scrollbar gutter. Derive a hard width limit BEFORE
  // measuring the visible rows so even 8 columns fit on compact Desktops.
  const widthCap=Math.floor((maxGridW-(baseCols-1)*gap-10)/baseCols);
  // Measure actual tile chrome; a name and Select button are part of a row.
  set(panel,'min-width','0');set(panel,'max-width',Math.max(1,W-2*top)+'px');
  set(panel,'max-height',maxH+'px');set(panel,'height','auto');set(panel,'transform','none');
  set(choiceOverlay,'align-items','flex-start');set(choiceOverlay,'padding-top',top+'px');set(choiceOverlay,'padding-bottom','0px');
  const measureW=baseCols*Math.max(18,Math.min(normal,widthCap))+(baseCols-1)*gap+10;
  set(panel,'width',Math.min(W-2*top,measureW+pad)+'px');
  set(body,'max-height','none');set(grid,'max-height','none');set(grid,'width',measureW+'px');set(grid,'max-width','100%');
  set(grid,'grid-template-columns',`repeat(1,${normal}px)`);set(grid,'grid-auto-columns',normal+'px');
  let maxGridH=measureBudget();
  set(first,'width',normal+'px');set(first,'min-width','0');set(first,'max-width','none');
  const im=first.querySelector('img');
  const chrome=Math.max(12,first.offsetHeight-(im?.offsetHeight||0));
  const artInset=Math.max(0,first.offsetWidth-(im?.offsetWidth||first.offsetWidth));
  const fitWidth=Math.floor((maxGridH-(availableRows-1)*gap-availableRows*chrome)/availableRows/1.4+artInset);
  let tile=Math.max(18,Math.min(normal,fitWidth,maxGridW,widthCap));
  let cols=mobile?Math.max(1,Math.min(baseCols,Math.floor((maxGridW+gap)/(tile+gap)))):8;
  if(grid.children.length<=cols){tile=Math.max(18,Math.min(normal,widthCap,Math.floor((maxGridH-chrome)/1.4+artInset)));}
  set(first,'width','100%');
  let rows=[],realGridBudget=0;
  // Wrapped headings/instructions and fractional layout may change after the
  // real panel width is applied. Re-measure the second row and reduce the
  // tile just enough to guarantee two complete rows when needed and feasible.
  for(let attempt=0;attempt<8;attempt++){
    cols=mobile?Math.max(1,Math.min(baseCols,Math.floor((maxGridW+gap)/(tile+gap)))):8;
    const gridW=cols*tile+(cols-1)*gap+10;
    // UI28 owner correction: 8-column width is reserved capacity, NOT a
    // centering rule. Always place choices in their original order starting
    // at the upper-left cell, then fill left-to-right and top-to-bottom.
    // Clear stale offsets from older popup layouts on every responsive fit.
    [...grid.children].forEach(el=>{for(const prop of ['grid-column-start','left','position'])el.style.removeProperty(prop)});
    set(panel,'width',Math.min(W-2*top,gridW+pad)+'px');
    set(grid,'grid-template-columns',`repeat(${cols},${tile}px)`);set(grid,'grid-auto-columns',tile+'px');
    set(grid,'width',gridW+'px');set(grid,'max-width','100%');
    maxGridH=measureBudget();set(grid,'max-height',maxGridH+'px');
    realGridBudget=Math.max(1,Math.min(maxGridH,grid.clientHeight));rows=[];
    const children=[...grid.children];
    for(let i=0;i<children.length;i+=cols){const row=children.slice(i,i+cols);rows.push(Math.max(...row.map(el=>el.offsetTop+el.offsetHeight))-first.offsetTop);}
    const checkedRow=mobile?Math.min(2,rows.length)-1:1;
    if(checkedRow<0||(!mobile&&rows.length<2)||rows[checkedRow]<=realGridBudget+1||tile<=24||attempt===7)break;
    tile=Math.max(24,tile-Math.max(1,Math.ceil((rows[checkedRow]-realGridBudget+3)/(1.4*(checkedRow+1)))));
  }
  // UI28 RC44 v4: a collection never expands to a third VISIBLE row.
  // 1..columns => one row, columns+1..N => two rows; all later cards scroll
  // inside the grid. Derive the cap from the measured rows (including tile
  // names and Select buttons), not an estimated artwork-only height.
  // If a short viewport cannot fit two complete rows, viewport clipping and
  // scrolling take priority over forcing the panel onto the Hand.
  const visibleRowCount=Math.min(2,rows.length);
  const targetRowHeight=visibleRowCount?rows[visibleRowCount-1]:0;
  set(grid,'max-height',Math.max(1,Math.min(maxGridH,Math.ceil(targetRowHeight+1)))+'px');
  const panelH=panel.offsetHeight;
  // RC44 v10: all collection heights (one or two rows) share the same
  // vertical center of the SAFE band above Hand. Two-row popups no longer
  // stick to the screen's top edge. Keep the measured Hand clearance and
  // capped two-row internal scroll rather than translating the panel.
  const centeredTop=Math.max(top,Math.floor((top+bottom-panelH)/2));
  set(choiceOverlay,'padding-top',centeredTop+'px');
  grid.scrollTop=scrollBefore;
  lastCollectionHandTop=handTop;
  choiceOverlay.dataset.collectionColumns=String(cols);
}
function resetCollectionPopup(){
  lastCollectionHandTop=NaN;
  choiceOverlay.classList.remove('gl-collection-popup');delete choiceOverlay.dataset.collectionColumns;
  for(const k of ['align-items','padding-top','padding-bottom'])choiceOverlay.style.removeProperty(k);
  const panel=choiceOverlay.querySelector('.choice-panel'),body=panel.querySelector('.choice-body');
  for(const k of ['width','min-width','max-width','height','max-height','transform'])panel.style.removeProperty(k);
  body.style.removeProperty('max-height');
  body.querySelectorAll('.choice-grid > *').forEach(el=>{for(const prop of ['grid-column-start','left','position'])el.style.removeProperty(prop)});
}
window.addEventListener('resize',()=>requestAnimationFrame(fitCollectionPopup),{passive:true});

function limitReturnToHandSearchRows(){
  if(!choiceOverlay.classList.contains('gl-choice-to-hand'))return;
  const body=choiceOverlay.querySelector('.choice-body'),grid=body?.querySelector('.card-search-choice-grid');
  const first=grid?.querySelector('.card-search-choice');if(!first)return;
  const intro=body.querySelector('.choice-instruction'),introStyle=intro?getComputedStyle(intro):null;
  const bs=getComputedStyle(body),gs=getComputedStyle(grid);
  const px=x=>parseFloat(x)||0;
  // Exactly the instruction and two complete rows; only the grid scrolls.
  const introH=intro?intro.offsetHeight+px(introStyle?.marginTop)+px(introStyle?.marginBottom):0;
  const gridRows=2*first.offsetHeight+px(gs.rowGap);
  const twoRows=gridRows+introH+px(bs.paddingTop)+px(bs.paddingBottom)+2;
  choiceOverlay.style.setProperty('--gl-choice-grid-two-row-cap',Math.ceil(gridRows)+'px');
  choiceOverlay.style.setProperty('--gl-choice-two-row-cap',Math.ceil(twoRows)+'px');
}
window.addEventListener('resize',()=>{if(choiceOverlay.classList.contains('gl-choice-to-hand')){positionReturnToHandSearch();requestAnimationFrame(limitReturnToHandSearchRows)}},{passive:true});
window.addEventListener('orientationchange',()=>setTimeout(()=>{positionReturnToHandSearch();limitReturnToHandSearchRows()},70),{passive:true});
let optionalSwapModalSocket=null;
function renderAllowedModal(s){
  const p=s.pending,allowed=['card_search_choice','legacy_card_choice','crystal_ball_reorder','optional_swap','optional_target_swap'];
  if(!p||!allowed.includes(p.type)||pendingOwner(p)!=='PLAYER'||isDirectHandCardSearch(p)||isHandDiscardPending(p)){
    resetReturnToHandSearchDisplay();
    if(!p&&inspectState){renderInspectModal();return}
    resetCollectionPopup();
    // The generic modal is polled every 120 ms but DOES NOT own the preview
    // for any active center-choice card (including End Phase Hand Limit).
    // Closing the center choice, a pointerleave or a genuine session change
    // still clears the preview through the center-choice lifecycle.
    const centerPreviewOwnedByCenterChoice=!!centerChoiceModeFor(s)&&
      classChoiceHoverOwner?.isConnected&&centerChoiceStage.contains(classChoiceHoverOwner);
    const expPreviewOwnedByInspector=expInspectorOverlay.classList.contains('open');
    if(!centerPreviewOwnedByCenterChoice&&!expPreviewOwnedByInspector)hideModalHoverPreview();
    if(p)inspectState=null;
    choiceOverlay.classList.remove('open','gl-choice-main-deck-preview','gl-choice-swap');activeModalType='';modalRenderKey='';return;
  }
  const swapChoice=p.type==='optional_swap'||p.type==='optional_target_swap',isTargetSwap=p.type==='optional_target_swap';
  const swapNet=swapChoice?window.GL_S0_PVP_NETWORK?.state:null,swapRevision=swapNet?.revision,swapSeat=swapNet?.seat,swapSocket=swapNet?.ws;
  const swapIdentity=swapChoice?JSON.stringify([s.round,s.turn,s.phase,p]):'';
  if(swapChoice&&optionalSwapModalSocket!==swapSocket){optionalSwapModalSocket=swapSocket;modalRenderKey='';}
  const swapSide=isTargetSwap?p.target_side:p.source_side;
  const candidateZone=candidateSourceZone(p),swapHeroSig=swapChoice?
    laneOrder.map(l=>{const h=sideHeroes(s,swapSide)?.[l];return [l,heroImageId(h)||'',Number(h?.hp||0),!!h?.legacy_mode,(h?.statuses||[]).map(x=>[x.name,x.duration])];}):null,
    modalSig=JSON.stringify({epoch:glPresentationEpoch,round:s.round,turn:s.turn,phase:s.phase,type:p.type,choice_id:p.choice_id||'',commit_token:p.commit_token||'',title:p.title||'',candidates:(p.candidates||[]).map(x=>typeof x==='string'?x:[x.card_id||x.id||'',x.deck_index??x.discard_index??x.hand_index??x.exp_index??null]),selected_index:selectedChoiceIndex(p),selected_indices:p.selected_indices||[],selected_order:p.selected_order||[],exp_choices:(p.exp_choices||[]).map(x=>[x.card_id,x.exp_index]),selected_exp_choices:p.selected_exp_choices||[],required_count:p.required_count||p.required_choices||p.max_count||p.quota||0,multi_select:!!p.multi_select,committing:!!p.committing,confirm_text:p.confirm_text||'',candidate_zone:candidateZone,resolve_to:p.resolve_to||'',swap_lane:(isTargetSwap?p.target_lane:p.source_lane)||'',swap_options:p.swap_options||[],swap_card:p.card_id||'',swap_hero_state:swapHeroSig,swap_identity:swapIdentity,swap_revision:swapRevision,swap_seat:swapSeat});
  activeModalType=p.type;choiceOverlay.classList.add('open');
  const handSearch=isReturnToHandSearch(p);
  const collection=!handSearch&&!swapChoice&&['card_search_choice','legacy_card_choice','crystal_ball_reorder'].includes(p.type);
  if(collection)choiceOverlay.classList.add('gl-collection-popup');else resetCollectionPopup();
  // WebSocket snapshots deserialize a NEW pending object after every Select.
  // F18 donor's p===previous test would always reset scroll in multiplayer.
  const searchSessionKey=handSearch?returnToHandSearchSessionKey(s,p):'';
  const sameSearchSession=!!searchSessionKey&&searchSessionKey===glHandSearchSessionKey;
  const gridBefore=choiceOverlay.querySelector('.gl-choice-body .card-search-choice-grid');
  const scrollBefore=handSearch&&searchSessionKey===glHandSearchSessionKey&&gridBefore?
    Math.max(0,gridBefore.scrollTop):0;
  glHandSearchSessionKey=searchSessionKey;
  choiceOverlay.classList.toggle('gl-choice-swap',swapChoice);
  choiceOverlay.classList.toggle('gl-choice-to-hand',handSearch);
  document.body.classList.toggle('gl-choice-to-hand-active',handSearch);
  if(handSearch){positionReturnToHandSearch();watchHandSpotlight();}
  // Multi-card choices re-render after selection; preserve the scroll position
  // of the same pending decision across authoritative WebSocket snapshots.
  // PvP snapshots are fresh objects, so object identity cannot identify a session.
  const mobileListSession=(collection||document.documentElement.classList.contains('gl-pvp-mobile-gameplay'))
    &&!handSearch&&!swapChoice
    ?JSON.stringify([glPresentationEpoch,s?.round||0,s?.turn||'',s?.phase||'',p.type,
      p.choice_id||'',p.source_card_id||'',p.commit_token||'',p.title||'',candidateZone,
      (p.candidates||[]).map(x=>typeof x==='string'?x:[x.card_id||x.id||'',x.deck_index??x.discard_index??x.hand_index??x.exp_index??null])]):'';
  const priorListBody=choiceOverlay.querySelector('.gl-choice-body');
  const listScrollY=mobileListSession&&mobileListSession===glPvpMobileListScrollSession
    ?(collection?(priorListBody?.querySelector('.choice-grid')?.scrollTop||0):(priorListBody?.scrollTop||0)):0;
  const sameListSession=!!mobileListSession&&mobileListSession===glPvpMobileListScrollSession;
  const previewTile=pvpModalPreviewSource?.closest?.('.card-search-choice');
  const restoreList=(sameSearchSession||sameListSession)&&phonePrototype()&&modalHoverPreview.classList.contains('open')&&previewTile&&priorListBody?.contains(previewTile)?{idx:previewTile.dataset.glChoicePreviewIndex,id:previewTile.dataset.glChoicePreviewCard,side:modalPreviewSide}:null;
  glPvpMobileListScrollSession=mobileListSession;
  // Polling renders used to destroy/recreate the modal buttons every 120 ms, which could eat
  // ordinary mouse clicks. Rebuild only when the choice state actually changes.
  if(modalRenderKey===modalSig)return;
  hideModalHoverPreview();
  modalRenderKey=modalSig;
  const title=choiceOverlay.querySelector('.gl-choice-title'),body=choiceOverlay.querySelector('.gl-choice-body'),confirm=choiceOverlay.querySelector('.gl-choice-confirm');
  // CONDITION is chosen before paying Mana. Keep a visible CANCEL inside the
  // foreground modal so the existing authoritative pre-commit rollback is usable.
  // Do not offer it for mandatory/post-commit choices that cannot be rolled back.
  const cancel=choiceOverlay.querySelector('.gl-choice-cancel');
  if(cancel){
    const cancellableCondition=p.type==='card_search_choice'&&
      ['s0_condition_precommit','gods_blessing_precommit','s0_response_condition_precommit'].includes(p.resolve_to);
    cancel.hidden=!cancellableCondition;
    cancel.onclick=cancellableCondition?()=>intent('cancelPendingAction',[]):null;
  }
  // Optional source and target Swaps share the server-owned Direct Action Popup.
  if(swapChoice){
    choiceOverlay.classList.remove('gl-choice-main-deck-preview');
    const from=isTargetSwap?p.target_lane:p.source_lane,heroes=sideHeroes(s,swapSide)||{};
    const available=new Set(Array.isArray(p.swap_options)?p.swap_options:(p.swap_lane?[p.swap_lane]:[]));
    let destinations=laneOrder.filter(l=>l!==from);
    if(from==='LEFT'&&available.size===1&&available.has('CENTER'))destinations=['LEFT','CENTER'];
    if(from==='RIGHT'&&available.size===1&&available.has('CENTER'))destinations=['CENTER','RIGHT'];
    if(from==='RIGHT'&&available.size===1&&available.has('LEFT'))destinations=['LEFT','RIGHT'];
    if(from==='LEFT'&&available.size===1&&available.has('RIGHT'))destinations=['LEFT','RIGHT'];
    title.textContent=isTargetSwap?'Soul Blast Shot — Choose Opponent Swap':'Swap — Choose Position';
    body.replaceChildren();body.classList.remove('gl-choice-body-main-deck');
    const desc=document.createElement('p');desc.className='choice-instruction';
    desc.textContent=(cv(p.card_id)?.name||'This card')+(isTargetSwap?': choose an adjacent opponent Hero or Legacy to Swap with the struck Hero, or SKIP.':': choose a legal Hero or Legacy to Swap with, or SKIP.');
    const row=document.createElement('div');row.className='gl-swap-choice-actions';
    function chooseSwap(lane,isSkip){
      const n=window.GL_S0_PVP_NETWORK?.state,live=st();
      if(!n?.connected||n.role!=='player'||n.status!=='started'||n.inflight||n.revision!==swapRevision||n.lastImportedRevision!==swapRevision||n.ws!==swapSocket||n.seat!==swapSeat||!live||live.gameOver||pendingOwner(live.pending)!=='PLAYER'||JSON.stringify([live.round,live.turn,live.phase,live.pending])!==swapIdentity||(!isSkip&&!available.has(lane)))return;
      intent(isTargetSwap?'performOptionalTargetSwapDecision':'performOptionalSwapDecision',[isSkip?(isTargetSwap?null:false):lane]);
    }
    function swapSlot(lane,isSource){
      const box=document.createElement('div');box.className='gl-swap-choice-slot';
      const actual=isSource?from:lane,h=heroes[actual],id=heroImageId(h);
      const permitted=isSource||available.has(lane);
      if(!permitted)box.classList.add('is-disabled');
      if(isSource)box.classList.add('is-source');
      if(!isSource&&lane===from)box.classList.add('is-self-position');
      const role=document.createElement('div');role.className='gl-swap-choice-role';
      role.textContent=isSource?(isTargetSwap?'HIT OPPONENT · ':'YOUR HERO · ')+from:lane;
      const frame=document.createElement('div');frame.className='gl-swap-choice-frame';
      if(!isSource&&lane===from){
        const back=document.createElement('img');back.src='/pvp/assets/ui/back-legacy.webp';
        back.alt='Legacy Deck card back — current '+lane+' position cannot be selected';back.loading='eager';frame.appendChild(back);frame.classList.add('is-legacy-back');
      }else if(id){
        const img=document.createElement('img');img.src=window.GL_PVP_ARTWORK?.thumb?.(id)||art(id);
        img.alt=(cv(id)?.name||id)+' at '+actual;frame.appendChild(img);
        window.GL_PVP_ARTWORK?.bind?.(img,{cardId:id,src:art(id),priority:'public'});
      }else{frame.classList.add('is-empty');const blank=document.createElement('span');blank.textContent='—';frame.appendChild(blank);}
      const name=document.createElement('div');name.className='gl-swap-choice-name';
      const selfSlot=!isSource&&lane===from;
      const status=!isSource&&!permitted&&h?(h.statuses||[]).filter(x=>Number(x?.duration??1)>0).map(getStatusName):[];
      const reason=status.some(x=>String(x).toLowerCase()==='freeze')?'Freeze':status.some(x=>String(x).toLowerCase()==='stun')?'Stun':'';
      name.textContent=selfSlot?'Current position':(reason?reason+' · ':'')+(id?(cv(id)?.name||id):(isSource?'Your Hero':'Unavailable'));
      const button=document.createElement('button');button.type='button';
      button.className='gl-swap-choice-button'+(isSource?' gl-swap-choice-skip':'');
      button.textContent=isSource?'SKIP':'SWAP TO '+lane;
      button.disabled=!permitted;button.title=permitted?(isSource?'Do not Swap':'Swap with the Hero or Legacy in '+lane):'This position is not a legal Swap destination.';button.setAttribute('aria-label',button.textContent);
      if(permitted)button.onclick=()=>chooseSwap(lane,isSource);
      box.append(role,frame,name,button);return box;
    }
    row.appendChild(swapSlot(destinations[0]||'LEFT',false));
    row.appendChild(swapSlot(from,true));
    row.appendChild(swapSlot(destinations[1]||'RIGHT',false));
    body.append(desc,row);
    if(cancel){cancel.hidden=true;cancel.onclick=null;}
    confirm.hidden=true;confirm.disabled=true;
    fitSwapActionCards();
    return;
  }
  confirm.hidden=false;
  const choicePreviewMode=choicePreviewModeFromCandidateZone(p),mainDeckPreview=choicePreviewMode==='fixed';
  choiceOverlay.classList.toggle('gl-choice-main-deck-preview',mainDeckPreview);
  title.textContent=p.title||({card_search_choice:'Choose Card',legacy_defeat_choice:'Choose Legacy',legacy_card_choice:'Legacy Choice',crystal_ball_reorder:'Crystal Ball — Reorder Top Deck',trial_rankup_return_exp:'TRIAL · Rank '+(Number(p.rank)===2?'II':'III')+' Return EXP',scouting_exp_selection:'TRIAL · Scouting Choose EXP'}[p.type]);
  body.innerHTML='';body.classList.remove('gl-choice-body-main-deck');
  // v6.90.7: Main Deck preview is the v6.88 floating preview OUTSIDE the popup.
  // Do not reserve an internal preview column. The popup keeps all seven card columns.
  const listHost=body;
  const instruction=document.createElement('p');instruction.className='choice-instruction';
  if(p.type==='trial_rankup_return_exp')instruction.textContent='Choose exactly '+Math.min(Number(p.quota||0),(p.candidates||[]).length)+' normal EXP Skill Cards to return to Hand. Ultimate EXP and unselected cards remain in Discard. This is NOT a Draw; Mana Regen +1 is already applied.';
  else if(p.type==='scouting_exp_selection')instruction.textContent='Scouting was paid and committed. Choose exactly '+Math.min(2,(p.exp_choices||[]).length)+' normal opponent Skill EXP Card(s) to discard. Ultimate EXP is excluded.';
  else if(p.type==='legacy_defeat_choice')instruction.textContent=(cv(p.defeated_card_id)?.name||'Hero')+' was defeated. Choose which Legacy card will replace this Hero.';
  else if(p.type==='card_search_choice')instruction.textContent=p.instruction||'Select the required card choice.';
  else if(p.type==='legacy_card_choice')instruction.textContent='Choose exactly '+Number(p.required_choices||1)+' card(s).';
  else instruction.textContent='Reorder the revealed top cards. The first card shown will be the next card drawn.';
  listHost.appendChild(instruction);
  const grid=document.createElement('div');grid.className='choice-grid '+(p.type==='crystal_ball_reorder'?'reorder-choice-grid':'card-search-choice-grid');listHost.appendChild(grid);
  if(p.type==='trial_rankup_return_exp'){
    const selected=new Set((p.selected_indices||[]).map(Number)),required=Math.min(Number(p.quota||0),(p.candidates||[]).length);
    (p.candidates||[]).forEach((x,i)=>grid.appendChild(choiceCardTile(x.card_id,i,selected.has(i),()=>intent('trialSelectRankUpReturn',[i]),'contextual')));
    confirm.textContent='Return '+selected.size+' / '+required+' EXP Card'+(selected.size===1?'':'s');confirm.disabled=selected.size!==required;
  }else if(p.type==='scouting_exp_selection'){
    const selected=new Set(p.selected_exp_choices||[]),choices=p.exp_choices||[],need=Math.min(2,choices.length);
    choices.forEach((x,i)=>grid.appendChild(choiceCardTile(x.card_id,i,selected.has(i),()=>intent('selectScoutingExpChoice',[i]),'contextual')));
    confirm.textContent='Discard '+selected.size+' / '+need+' EXP';confirm.disabled=!need||selected.size!==need;
  }else if(p.type==='legacy_defeat_choice'){
    (p.candidates||[]).forEach((raw,i)=>{const id=typeof raw==='string'?raw:(raw.card_id||raw.id);grid.appendChild(choiceCardTile(id,i,selectedChoiceIndex(p)===i,()=>intent('selectLegacyDefeatChoice',[i]),'contextual'))});
    const legacySelected=selectedChoiceIndex(p);confirm.textContent=p.committing?'Entering Legacy Mode…':'Enter Legacy Mode';confirm.disabled=!!p.committing||legacySelected==null||!(p.candidates||[])[legacySelected];
  }else if(p.type==='card_search_choice'){
    const req=p.multi_select?Math.min(Number(p.required_count||p.max_count||1),(p.candidates||[]).length):1;
    (p.candidates||[]).forEach((raw,i)=>{const id=typeof raw==='string'?raw:raw.card_id,sel=p.multi_select?(p.selected_indices||[]).includes(i):selectedChoiceIndex(p)===i;grid.appendChild(choiceCardTile(id,i,sel,()=>intent('selectCardSearchChoice',[i]),choicePreviewMode))});
    const count=p.multi_select?(p.selected_indices||[]).length:(typeof p.selected_index==='number'?1:0);confirm.textContent=p.confirm_text||'Add Selected';confirm.disabled=count<req;
  }else if(p.type==='legacy_card_choice'){
    const req=Number(p.required_choices||1);
    (p.candidates||[]).forEach((raw,i)=>{const id=typeof raw==='string'?raw:raw.card_id,sel=(p.selected_indices||[]).includes(i)||selectedChoiceIndex(p)===i;grid.appendChild(choiceCardTile(id,i,sel,()=>intent('selectLegacyCardChoice',[i]),choicePreviewMode))});
    confirm.textContent='Confirm Legacy Choice';confirm.disabled=(p.selected_indices||[]).length!==req && !(req===1&&typeof p.selected_index==='number');
  }else{
    (p.selected_order||[]).forEach((raw,i)=>{const id=typeof raw==='string'?raw:raw.card_id,v=cv(id),article=document.createElement('article');article.className='discard-choice';
      const pb=document.createElement('button');pb.type='button';pb.className='discard-preview';const im=document.createElement('img');im.src=v?.thumb||art(id);im.alt=(v?.name||id)+' thumbnail';pb.appendChild(im);const sp=document.createElement('span');sp.textContent='#'+(i+1)+' '+(v?.name||id);pb.appendChild(sp);bindChoicePreview(im,id,'fixed');
      const buttons=document.createElement('div');buttons.className='choice-footer-buttons';
      const up=document.createElement('button');up.type='button';up.textContent='Up';up.disabled=i===0;up.onclick=()=>intent('moveCrystalBallOrder',[i+':up']);
      const down=document.createElement('button');down.type='button';down.textContent='Down';down.disabled=i===(p.selected_order||[]).length-1;down.onclick=()=>intent('moveCrystalBallOrder',[i+':down']);
      buttons.append(up,down);article.append(pb,buttons);grid.appendChild(article);
    });confirm.textContent='Confirm Order';confirm.disabled=false;
  }
  confirm.onclick=()=>intent('handleChoiceConfirm',[]);
  if(restoreList){const tile=[...grid.querySelectorAll('.card-search-choice')].find(x=>x.dataset.glChoicePreviewIndex===restoreList.idx&&x.dataset.glChoicePreviewCard===restoreList.id);tile?.querySelector('img')?.__glShowChoicePreview?.(restoreList.side);}
  if(collection){fitCollectionPopup();requestAnimationFrame(fitCollectionPopup);}
  if(mobileListSession){
    const scrollOwner=collection?grid:body;
    scrollOwner.scrollTop=listScrollY;
    requestAnimationFrame(()=>{
      if(glPvpMobileListScrollSession===mobileListSession&&scrollOwner.isConnected)
        scrollOwner.scrollTop=listScrollY;
    });
  }
  if(handSearch){
    limitReturnToHandSearchRows();
    grid.scrollTop=scrollBefore;
    requestAnimationFrame(()=>{
      if(glHandSearchSessionKey===searchSessionKey&&grid.isConnected&&choiceOverlay.classList.contains('gl-choice-to-hand'))
        grid.scrollTop=scrollBefore;
    });
  }
}
function autoSpecialChoices(s){
  // RC46 mandatory Color decisions are created only by the authority when a choice is meaningful.
}
function renderRacialTokens(s){
  for(const [side,sel] of [['PLAYER','.player-right-rail .racial-row'],['AI','.opponent-left-rail .racial-row']]){
    const row=document.querySelector(sel);if(!row)continue;
    window.glS0RacialFaces(s,side).forEach((face,i)=>{
      let im=row.children[i];if(!im){im=document.createElement('img');im.className='racial-token';row.appendChild(im)}
      if(im.getAttribute('src')!==face.src)im.src=face.src;
      im.alt=face.label;
    });
  }
}
function renderRegenCounter(side,value,debt){
  const zone=zoneEl(side,'Shard Deck');if(!zone)return;
  let badge=zone.querySelector(':scope > .gl-regen-counter');
  if(!badge){badge=document.createElement('span');badge.className='gl-regen-counter';zone.appendChild(badge)}
  // Production battlefield: the +N symbol identifies Mana Regen. Keep its
  // full accessible name while removing the cramped visible REGEN label.
  let amount=badge.querySelector('.gl-regen-value');
  if(!amount||badge.children.length!==1){badge.replaceChildren();amount=document.createElement('strong');amount.className='gl-regen-value';badge.appendChild(amount)}
  const v=Number(value),n=Number.isFinite(v)?Math.max(1,Math.min(6,Math.trunc(v))):1;
  amount.textContent='+'+n;
  badge.title='Mana Regen +'+n;badge.setAttribute('aria-label','Mana Regen +'+n);
  let debtBadge=zone.querySelector(':scope > .gl-mana-debt');
  if(Number(debt)>0){if(!debtBadge){debtBadge=document.createElement('span');debtBadge.className='gl-mana-debt';zone.appendChild(debtBadge)}debtBadge.textContent='D '+Number(debt);debtBadge.title='Mana Debt '+Number(debt);debtBadge.setAttribute('aria-label','Mana Debt '+Number(debt));}else debtBadge?.remove();
}
function renderRails(s){
  configureStaticZones();
  const playerZones=document.querySelectorAll('.player-field .zone'),oppZones=document.querySelectorAll('.opponent-field .zone');
  if(playerZones[0])playerZones[0].querySelector('.count').textContent=(s.playerLegacy||[]).length;
  if(playerZones[1])playerZones[1].querySelector('.count').textContent=(s.playerManaDeck||[]).length;
  if(document.querySelector('.player-right-rail .zone:nth-child(1) .count'))document.querySelector('.player-right-rail .zone:nth-child(1) .count').textContent=(s.playerDiscard||[]).length;
  if(document.querySelector('.player-right-rail .zone:nth-child(2) .count'))document.querySelector('.player-right-rail .zone:nth-child(2) .count').textContent=(s.playerDeck||[]).length;
  if(oppZones[0])oppZones[0].querySelector('.count').textContent=(s.aiDeck||[]).length;
  if(oppZones[1])oppZones[1].querySelector('.count').textContent=(s.aiDiscard||[]).length;
  if(document.querySelector('.opponent-right-rail .zone:nth-child(1) .count'))document.querySelector('.opponent-right-rail .zone:nth-child(1) .count').textContent=(s.aiManaDeck||[]).length;
  if(document.querySelector('.opponent-right-rail .zone:nth-child(2) .count'))document.querySelector('.opponent-right-rail .zone:nth-child(2) .count').textContent=(s.aiLegacy||[]).length;
  const setTop=(selector,arr,back,{emptyBlank=false}={})=>{const zone=document.querySelector(selector),im=zone?.querySelector('img.zoneCard, img');if(!im)return;const id=arr?.[arr.length-1];if(!id&&emptyBlank){im.removeAttribute('src');im.style.visibility='hidden';zone?.classList.add('gl-empty-discard');return}im.style.visibility='';zone?.classList.remove('gl-empty-discard');im.src=id?art(id):back;};
  setTop('.player-right-rail .zone:nth-child(1)',s.playerDiscard,'/pvp/assets/ui/back-main.webp',{emptyBlank:true});
  setTop('.opponent-left-rail .zone:nth-child(3)',s.aiDiscard,'/pvp/assets/ui/back-main.webp',{emptyBlank:true});
  renderRegenCounter('PLAYER',s.manaRegen,s.manaDebt);renderRegenCounter('AI',s.aiManaRegen,s.aiManaDebt);renderRacialTokens(s);
}
function repairBlockingStateIfNeeded(s){
  const p=s?.pending,rw=s?.responseWindow;
  const orphanResponse=p?.type==='response_window'&&!rw;
  const ownerlessResponse=!!(rw&&!rw.response_owner&&rw.target_side);
  const missingResponsePending=!!(rw&&!p);
  if(!orphanResponse&&!ownerlessResponse&&!missingResponsePending)return false;
  const rv=E()?.intent?.('repairOrphanBlockingState',[]);
  return !!rv?.ok;
}
function returnToLobbyAfterResult(){
  if(window.GL_APP_MODE==='PVP'){
    // The whole room must reset once, on the authoritative server, so both
    // players land together in setup without a stale Game Result in one tab.
    if(!window.GL_PVP_HOST?.returnToLobby?.()){
      flash('Could not reach the server. Automatic return is still scheduled.');
      return;
    }
    resultOverlay.classList.remove('open');return;
  }
  resultOverlay.classList.remove('open');
  try{window.location.reload()}catch{location.href=location.href}
}
function refreshPostMatchCountdown(){
  const display=resultOverlay.querySelector('#glResultReturnCountdown');
  if(!display||window.GL_APP_MODE!=='PVP')return;
  const end=Number(window.GL_PVP_POSTMATCH_EXPIRES_AT||0);
  if(!end){display.textContent='Returning to Lobby automatically after the match.';return}
  const secs=Math.max(0,Math.ceil((end-Date.now())/1000));
  display.textContent='Returning to Lobby in '+String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');
}
function syncMatchActionButton(s){
  if(!matchActionBtn)return;
  const finished=!!s?.gameOver;
  if(matchActionBtn.dataset.gameFinished===(finished?'yes':'no'))return;
  matchActionBtn.dataset.gameFinished=finished?'yes':'no';
  matchActionBtn.textContent=finished?'Match Result':'Surrender';
  matchActionBtn.classList.toggle('danger',!finished);
  matchActionBtn.classList.toggle('match-result-action',finished);
  matchActionBtn.setAttribute('aria-label',finished?'Open Match Result':'Surrender this match');
}
function openGameResult(){
  const s=st();
  if(!s?.gameOver||lobbyIsOpen)return;
  showGameResult(s);
  if(resultShown)resultOverlay.classList.add('open');
}
function showGameResult(s){
  if(!s?.gameOver||resultShown)return;
  // Local playback only: the server has already committed the result.
  if(window.GL_APP_MODE==='PVP'&&E()?.isBattleFeedbackBusy?.())return;
  resultShown=true;stopMatchTimer();
  const spectator=window.GL_APP_MODE==='PVP'&&window.GL_PVP_LOCAL_ROLE==='spectator';
  const ownership=spectator?pvpPlayedPerspective():null;
  const winner=ownership?.[s.winner]?.label||(s.winner==='PLAYER'?'YOU':(s.winner==='AI'?(window.GL_APP_MODE==='PVP'?'OPPONENT':'LOCAL AI'):String(s.winner||'UNKNOWN')));
  const rawReason=String(s.gameEndReason||'Game ended.');
  const reason=window.GL_APP_MODE==='PVP'?rawReason.replace(/\b(PLAYER|AI)\b/g,side=>ownership?.[side]?.label||(side==='PLAYER'?'You':'Opponent')):rawReason;
  const phase=phaseName(s.phase)||'Unknown';
  const body=resultOverlay.querySelector('.gl-result-body');
  resultOverlay.querySelector('#glResultTitle').textContent='Game Result';
  body.innerHTML='<div class="gl-result-summary"><section class="gl-result-winner"><span>Winner</span><strong>'+esc(winner)+'</strong></section><section class="gl-result-reason"><span>Reason</span><strong>'+esc(reason)+'</strong></section><section class="gl-result-round"><span>Round</span><strong>'+Number(s.round||1)+'</strong><small>'+esc((ownership?.[s.turn]?.label||(s.turn==='PLAYER'?'Player':s.turn==='AI'?(window.GL_APP_MODE==='PVP'?'Opponent':'Local AI'):String(s.turn||'')))+' · '+phase+' Phase')+'</small></section></div><div class="gl-result-actions"><div class="gl-result-buttons"><button type="button" class="gl-result-close">CLOSE</button><button type="button" class="gl-result-back">BACK TO LOBBY</button></div><small>Reopen this popup anytime using Match Result.</small><small id="glResultReturnCountdown" role="timer" style="display:block;margin-top:7px;color:#ffdc78"></small></div>';
  body.querySelector('.gl-result-close').onclick=()=>resultOverlay.classList.remove('open');
  body.querySelector('.gl-result-back').onclick=returnToLobbyAfterResult;
  resultOverlay.classList.add('open');refreshPostMatchCountdown();
}
let glFreezeWindowSeen='';
function queuePvpSwapNotices(s){
  if(window.GL_APP_MODE!=='PVP'||!s)return;
  const session=String(window.GL_S0_PVP_NETWORK?.state?.matchId||s.matchId||'current');
  if(session!==glSwapNoticeGameRef){glSwapNoticeGameRef=session;glSwapNoticeSeen=0;}
  for(const notice of s.cardSwapNotices||[]){
    const seq=Number(notice?.sequence||0);
    if(!seq||seq<=glSwapNoticeSeen)continue;
    glSwapNoticeSeen=seq;
    if(notice.side!=='PLAYER'||!presentationPrimed||openingPresentationActive)continue;
    const cardTitle=cv(notice.card_id)?.name||'Card Effect';
    if(notice.kind==='completed')presentationNoticeQueue.push({kind:'swap-completed',
      title:cardTitle.toUpperCase(),detail:'Your Hero was forced to swap from '+notice.from_lane+' to '+notice.to_lane+'.',duration:2600});
    else if(notice.kind==='canceled')presentationNoticeQueue.push({kind:'swap-canceled',
      title:'SWAP CANCELED',detail:cardTitle+': '+String(notice.reason||'No legal Swap is available.'),duration:2600});
  }
  showNextPresentationNotice();
}
function renderStatusReminder(s){
  if(!s||s.gameOver)return;
  const rw=s.responseWindow;
  const freezeKey=rw?.kind==='incoming_attack'?(String(rw.response_window_token||rw.commit_token||rw.card_id||'')+'|'+rw.target_side+'|'+rw.target_lane+'|'+rw.source_side+'|'+rw.source_lane+'|'+s.round):'';
  if(freezeKey&&freezeKey!==glFreezeWindowSeen){
    glFreezeWindowSeen=freezeKey;
    const h=sideHeroes(s,rw.target_side)?.[rw.target_lane];
    if((h?.statuses||[]).some(x=>getStatusName(x)==='Freeze'&&Number(x.duration??1)>0))
      E().queueFreezeHint?.(rw.target_side,rw.target_lane);
  }
}
// Swap flights use projected public identity and the established PvP logical
// coordinate system; the authoritative lanes/Heroes are never changed here.
const activePvpSwapFlights=new Set();
let pvpSuppressSwapDiff=false;
function clearPvpSwapFlights(){for(const batch of [...activePvpSwapFlights])batch.cancel();}
function capturePvpSwapFlights(moves){
  if(!moves?.length||!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){if(moves?.length)clearPvpSwapFlights();return [];}
  // A second authoritative move can arrive before the first visual lands.
  // Cancel its local clones, never keep a stale face over a new board.
  clearPvpSwapFlights();
  const batches=[];
  for(const side of ['PLAYER','AI']){
    const sideMoves=moves.filter(m=>m.side===side);if(!sideMoves.length)continue;
    const lanes=[...new Set(sideMoves.flatMap(m=>[m.from,m.lane]))];
    const nodes=new Map(lanes.map(l=>[l,{lane:uiLaneElement(side,l),card:heroCardEl(side,l)}]));
    for(const v of nodes.values()){v.img=v.card?.querySelector('img.heroImg');v.pose=pvpMeasuredPose(v.img||v.card);}
    const flights=sideMoves.map(m=>{
      const src=nodes.get(m.from),dst=nodes.get(m.lane);
      if(!src?.img?.naturalWidth||src.card.dataset.glReviewId!==m.image_id||!src.pose||!dst?.pose)return null;
      return {m,src,dst,faceSrc:src.img.currentSrc||src.img.src,filter:getComputedStyle(src.card).filter};
    });
    if(flights.some(x=>!x))continue;
    const batch={nodes,flights,clones:[],timer:null,done:false};
    batch.cancel=()=>{
      if(batch.done)return;batch.done=true;clearTimeout(batch.timer);
      activePvpSwapFlights.delete(batch);
      for(const clone of batch.clones){clone.anim?.cancel();clone.el.remove();}
      for(const n of nodes.values()){n.lane?.classList.remove('gl-swap-moving');n.img?.classList.remove('gl-swap-held');n.card?.querySelector('img.heroImg')?.classList.remove('gl-swap-held');}
    };
    for(const n of nodes.values()){n.lane?.classList.add('gl-swap-moving');n.img?.classList.add('gl-swap-held');}
    activePvpSwapFlights.add(batch);batches.push(batch);
  }
  return batches;
}
function launchPvpSwapFlights(batches){
  for(const batch of batches){
    let remaining=batch.flights.length;
    const finish=()=>{if(batch.done)return;batch.cancel();requestPvpRender();};
    for(const {src,dst,faceSrc,filter} of batch.flights){
      const a=src.pose,b=dst.pose;
      const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
      const distance=Math.hypot(dx,dy);if(distance<1){if(--remaining===0)finish();continue;}
      const endAngle=dst.card.closest('.gl-hero-physical-stack')?.classList.contains('is-exhausted')?-90:0;
      const dAngle=((endAngle-a.angle+540)%360)-180;
      const bend=Math.min(a.width,a.height)*.32/distance;
      const face=document.createElement('img');face.className='gl-flying-card gl-swap-face';face.src=faceSrc;face.alt='';face.draggable=false;
      writePvpFlightPose(face,a);face.style.filter=filter;animationLayer.append(face);
      const frames=Array.from({length:41},(_,i)=>{
        const t=i/40,u=t*t*(3-2*t),arc=Math.sin(Math.PI*u)*bend;
        return {transform:'translate('+(dx*u+dy*arc)+'px,'+(dy*u-dx*arc)+'px) rotate('+(a.angle+dAngle*u)+'deg)'};
      });
      const anim=face.animate(frames,{duration:420,fill:'both'});
      batch.clones.push({el:face,anim});
      anim.onfinish=()=>{if(--remaining===0)finish();};
      anim.oncancel=()=>{if(!batch.done)finish();};
    }
    if(!batch.done){batch.timer=setTimeout(finish,550);glPresentationBusyUntil=Math.max(glPresentationBusyUntil,Date.now()+420);}
  }
}
window.addEventListener('resize',clearPvpSwapFlights,{passive:true});
window.addEventListener('orientationchange',clearPvpSwapFlights,{passive:true});
function renderNow(){
  const s=st();if(!s)return;
  const localDecision=pendingOwner(s.pending)==='PLAYER'?s.pending:null,localResponse=s.responseWindow?.response_owner==='PLAYER'?s.responseWindow:null;
  const sidebarDecision=JSON.stringify([!!s.gameOver,localDecision?.type,localDecision?.choice_id,localDecision?.commit_token,localResponse?.kind,localResponse?.response_window_token,localResponse?.target_lane]);
  if(phoneSidebarOpen()&&sidebarDecision!==phoneSidebarDecisionKey&&(s.gameOver||localDecision||localResponse))setPhoneSidebar(false);phoneSidebarDecisionKey=sidebarDecision;
  if(battlefieldHoverSource&&!phonePreviewSourceVisible(battlefieldHoverSource))hideBattlefieldHoverPreview();
  if(pvpModalPreviewSource&&!phonePreviewSourceVisible(pvpModalPreviewSource))hideModalHoverPreview();
  else if(phonePrototype()&&pvpModalPreviewSource&&modalHoverPreview.classList.contains('open'))placeMobilePopupPreview(pvpModalPreviewSource,modalPreviewSide);
  clearStaleResponseRoute(s);
  window.GL_TOUCH_DRAG_DIAGNOSTICS?.sync?.();
  // Only normalize objectively inconsistent Response state. Mandatory gameplay choices are never force-cleared.
  if(repairBlockingStateIfNeeded(s)){setTimeout(renderNow,0);return;}
  const presentationPlan=buildPresentationPlan(s);
  if(uiResponseSourceChoice&&s.responseWindow?.response_owner!=='PLAYER')uiResponseSourceChoice=null;
  if(responseRollbackSnapshot&&s.pending?.type!=='response_payment_choice'&&!uiResponseSourceChoice&&s.responseWindow?.response_owner!=='PLAYER')responseRollbackSnapshot=null;
  autoSpecialChoices(s);glPvpWarmVisibleArtwork(s);const chain=renderCombatStacks(s);
  const swapBatches=capturePvpSwapFlights(presentationPlan.moved);
  for(const side of ['PLAYER','AI'])for(const lane of laneOrder)renderHero(side,lane,pvpHeroVisualDuringArea(sideHeroes(s,side)?.[lane],side,lane),s);
  launchPvpSwapFlights(swapBatches);
  if(heroActionTipOwner&&!heroActionTipOwner.isConnected)closeHeroActionTip();
  renderHand(s);renderOpponentHand(s);syncExpButtonLock();renderExpInspector();renderMana();renderCenterChoiceStage(s);renderPhase(s);renderPay(s);renderInteractionFocus(s);renderResponseRouteGuide(s);renderDeckActions(s);renderSidebar(s,chain);renderAttackLine(s,chain);renderAllowedModal(s);renderRails(s);syncSoundButton();syncMatchActionButton(s);preparePresentationTargets(presentationPlan);showGameResult(s);renderStatusReminder(s);updateMobileStatusTip();queuePvpSwapNotices(s);if(phoneAbilityConfirmation&&!phoneAbilityStillCurrent(s))closePhoneAbilityConfirmation();renderTouchResponse(s);
  requestAnimationFrame(()=>{syncPlayerManaPoolToHeroLeft();syncPlayerHandToHeroCenter();syncOpponentHand();syncPlayerNameBox();layoutManaPoolCards(playerManaHost);layoutManaPoolCards(aiManaHost);runPresentationPlan(presentationPlan,s);E()?.flushBattleFeedback?.()});
}
function clearAuthoredDummyState(){
  document.querySelectorAll('.hand-track').forEach(x=>x.innerHTML='');
  document.querySelectorAll('.hero-lane').forEach(lane=>{lane.querySelectorAll('.hero-card').forEach(x=>x.innerHTML='');lane.querySelectorAll('.attachment-card,.trait,.gl-combat-stack,.gl-status-stack,.gl-hero-actions,.gl-hp-overlay').forEach(x=>x.remove())});
  document.querySelectorAll('.mana-cards').forEach(x=>x.innerHTML='');
  document.querySelector('.played')?.replaceChildren();
  document.querySelector('.history-grid')?.replaceChildren();
  document.querySelector('.active-card-visual')?.replaceChildren();
  document.querySelectorAll('.battlelog-panel .logline').forEach(x=>x.remove());
  if(battleLogPanel)delete battleLogPanel.dataset.glLogSignature;
  const feedback=document.getElementById('actionFeedback');if(feedback)feedback.textContent='';
}
function invalidateHandRender(side){if(side==='AI')opponentHandRenderKey='';else handRenderKey='';}
function markReservedDrawEventHandled(reservation){
  const snap=st(),events=snap?.presentationEvents||[];
  for(let i=events.length-1;i>=0;i--){const e=events[i];if(e?.type==='CARD_DRAWN'&&e.side===reservation.side&&Number(e.hand_index)===Number(reservation.hand_index)&&String(e.card_id)===String(reservation.card_id)){if(e.id)seenPresentationEvents.add(e.id);break}}
}
function queueBattlefieldReservedDraw(reservation,commit){
  if(!reservation||typeof commit!=='function')return false;
  const side=reservation.side==='AI'?'AI':'PLAYER',list=glPendingDrawReservations[side];list.push(reservation);invalidateHandRender(side);renderNow();
  const run=()=>new Promise(resolve=>{requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const from=zoneEl(side,'Main Deck'),hand=side==='PLAYER'?playerHandTrack:oppHandTrack,to=hand?.querySelector('.gl-draw-reservation-slot[data-draw-reservation-id="'+CSS.escape(String(reservation.id||''))+'"]');
    const finish=()=>{try{commit()}finally{markReservedDrawEventHandled(reservation);const at=list.findIndex(x=>String(x.id)===String(reservation.id));if(at>=0)list.splice(at,1);invalidateHandRender(side);renderNow();resolve()}};
    if(!flyBetween('/pvp/assets/ui/back-main.webp',from?.querySelector('.zoneCard')||from,to,360,finish,true,false,side==='PLAYER'&&reservation.card_id?art(reservation.card_id):null))finish();
  }))});
  glExternalDrawSequence=glExternalDrawSequence.then(run,run);return true;
}
function queueBattlefieldReservedManaDraw(reservation,commit){
  if(!reservation||typeof commit!=='function')return false;
  const side=reservation.side==='AI'?'AI':'PLAYER',host=side==='PLAYER'?playerManaHost:aiManaHost;
  if(!host)return false;
  const run=()=>new Promise(resolve=>{
    renderNow();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const placeholder=document.createElement('div');
      placeholder.className='mana-card gl-mana-draw-reservation-slot gl-presentation-hidden';
      placeholder.dataset.manaDrawReservationId=String(reservation.id||'');
      const image=document.createElement('img');image.src='/pvp/assets/ui/back-shard.webp';image.alt='Incoming Shard';placeholder.appendChild(image);host.appendChild(placeholder);layoutManaPoolCards(host);
      requestAnimationFrame(()=>{
        const from=zoneEl(side,'Shard Deck'),finish=()=>{let committed=false;try{const result=commit();committed=!!result;if(committed&&reservation.uid)glExternallyPresentedShardUids.add(side+'|'+String(reservation.uid));}finally{placeholder.remove();manaRenderKey='';renderNow();resolve()}};
        if(!flyBetween('/pvp/assets/ui/back-shard.webp',from?.querySelector('.zoneCard')||from,placeholder,390,finish))finish();
      });
    }));
  });
  glExternalManaDrawSequence=glExternalManaDrawSequence.then(run,run);return true;
}
function queueReviveLegacyReturn(side,lane,cardId,onFinish){
  const epoch=glPresentationEpoch,from=heroCardEl(side,lane),to=zoneEl(side,'Legacy Deck');
  const done=()=>{if(epoch===glPresentationEpoch&&typeof onFinish==='function')onFinish();};
  return flyBetween(art(cardId),from?.querySelector('.heroImg')||from,to?.querySelector('.zoneCard')||to,470,done,true);
}
// Attachment discard is committed by the engine BEFORE this is invoked.
// Capture the current visible Attachment slot and show a lightweight flight
// to that owner's Discard. Gameplay never waits for this presentation.
let glLastAttachmentDiscardSoundAt=-Infinity;
function queueBattlefieldAttachmentDiscard({side,lane,slot,card_id:id}={}){
  if(!id||!['PLAYER','AI'].includes(side)||!laneOrder.includes(lane)||!Number.isInteger(slot)||slot<0||slot>1)return false;
  const host=uiLaneElement(side,lane);
  const from=[...(host?.querySelectorAll(':scope > .attachment-card')||[])].find(el=>
    el.dataset.glAttachmentSlot===String(slot)&&el.dataset.glCardId===id);
  const pile=zoneEl(side,'Discard Pile');
  const to=pile?.querySelector('img.zoneCard, img')||pile;
  if(!from||!to||!uiRect(from)?.width||!uiRect(to)?.width)return false;
  if(battlefieldHoverSource&&from.contains(battlefieldHoverSource))hideBattlefieldHoverPreview();
  // If both Attachment slots expire in one transaction, one Card Sound is
  // enough, while both flight visuals may run simultaneously. Sound starts
  // together with the visual (not on arrival at the Discard).
  const now=performance.now();
  const sound=now-glLastAttachmentDiscardSoundAt>=100;
  if(sound)glLastAttachmentDiscardSoundAt=now;
  return flyBetween(art(id),from,to,390,null,sound);
}

window.GL_GAME_PRESENTATION={queueReservedMainDeckDraw:queueBattlefieldReservedDraw,queueReservedManaDraw:queueBattlefieldReservedManaDraw,queueReviveLegacyReturn,queueAttachmentDiscard:queueBattlefieldAttachmentDiscard,isBusy:battlefieldPresentationBusy};

function initPvpTouchCardReview(){
  let press=null,last=null,blockedUntil=0,lastTouchAt=0;
  const selector='.hero-card[data-gl-review-id],.hand-card[data-gl-review-id],.attachment-card[data-gl-card-id]';
  const net=()=>window.GL_S0_PVP_NETWORK?.state;
  function face(target){
    if(!target?.closest||target.closest('button,a,[role="button"],.card-actions,[inert],.gl-presentation-hidden'))return null;
    const el=target.closest(selector),n=net(),s=st();
    if(!el||(!BF.contains(el)&&!playerHandTrack.contains(el))||!s||!n?.connected||n.inflight||n.status!=='started'||n.revision!==n.lastImportedRevision||s.pending||s.responseWindow||cardReviewOverlay.classList.contains('open')||document.querySelector('.gl-touch-action-popup.open'))return null;
    const id=el.dataset.glReviewId||el.dataset.glCardId,lane=el.closest('.hero-lane');
    if(!id||!cv(id))return null;
    if(el.classList.contains('hand-card')&&(n.role!=='player'||!playerHandTrack.contains(el)||String(s.playerHand?.[Number(el.dataset.handIndex)])!==String(id)))return null;
    const key=[glPresentationEpoch,n.seat,n.role,n.revision,lane?.dataset.side||el.dataset.glAttachmentSide||'',lane?.dataset.lane||el.dataset.glAttachmentLane||'',el.dataset.handIndex||'',el.dataset.glAttachmentSlot||'',id].join('|');
    return {el,id,key,ws:n.ws};
  }
  function reset(){press=null;last=null;blockedUntil=0;}
  function down(target,x,y,pointer){lastTouchAt=Date.now();const f=face(target);if(press&&press.pointer!==pointer){reset();return;}press=f?{...f,x,y,pointer,at:Date.now()}:null;if(!f)last=null;}
  function move(x,y){if(press&&Math.hypot(x-press.x,y-press.y)>12){press=null;last=null;}}
  function up(target,x,y,pointer,event){const a=press;press=null;if(!a||a.pointer!==pointer||Date.now()-a.at>350||Math.hypot(x-a.x,y-a.y)>12){last=null;return;}const f=face(target);if(!f||f.key!==a.key||f.ws!==a.ws){last=null;return;}const now=Date.now();if(last&&last.key===a.key&&last.ws===a.ws&&now-last.at<=450&&Math.hypot(x-last.x,y-last.y)<=30){clearTimeout(a.el._glSingleClickTimer);clearTimeout(last.el._glSingleClickTimer);clearTimeout(f.el._glSingleClickTimer);last=null;blockedUntil=now+550;event.preventDefault();event.stopImmediatePropagation();hideBattlefieldHoverPreview();openCardReview(a.id);}else last={...a,x,y,at:now};}
  if(window.PointerEvent){document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')down(e.target,e.clientX,e.clientY,e.pointerId);else if(e.pointerType==='mouse'){lastTouchAt=0;blockedUntil=0;}},true);document.addEventListener('pointermove',e=>{if(press?.pointer===e.pointerId)move(e.clientX,e.clientY);},true);document.addEventListener('pointerup',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')up(e.target,e.clientX,e.clientY,e.pointerId,e);},true);document.addEventListener('pointercancel',reset,true);}
  else{document.addEventListener('touchstart',e=>{if(e.touches.length!==1){reset();return;}const t=e.changedTouches[0];down(e.target,t.clientX,t.clientY,t.identifier);},true);document.addEventListener('touchmove',e=>{const t=e.changedTouches[0];if(t)move(t.clientX,t.clientY);},true);document.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(t)up(e.target,t.clientX,t.clientY,t.identifier,e);},{capture:true,passive:false});document.addEventListener('touchcancel',reset,true);}
  window.addEventListener('gl-pvp-local-choice-reset',reset);window.addEventListener('blur',reset);
  for(const event of ['click','dblclick'])document.addEventListener(event,e=>{if(e.target?.closest?.(selector)&&(Date.now()<blockedUntil||(event==='dblclick'&&(e.sourceCapabilities?.firesTouchEvents||Date.now()-lastTouchAt<800)))){e.preventDefault();e.stopImmediatePropagation();}},true);
}
function initStableBattlefieldReviewGestures(){
  if(!BF||BF.dataset.glStableReviewBound==='1')return;BF.dataset.glStableReviewBound='1';
  // Attachment nodes are recreated by the polling renderer, so native dblclick can miss them.
  // Count stable delegated pointer-downs while Hero/combat cards keep their normal dblclick handler.
  BF.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.pointerType==='pen'||(e.button!=null&&e.button!==0))return;
    if(e.target?.closest?.('button,a,[role=button],.card-actions')){glAttachmentLastPress={key:'',at:0};return;}
    const card=e.target?.closest?.('.attachment-card[data-gl-card-id]');
    if(!card||!BF.contains(card)){glAttachmentLastPress={key:'',at:0};return}
    const id=card.dataset.glCardId;if(!id)return;
    const key=[card.dataset.glAttachmentSide||'',card.dataset.glAttachmentLane||'',card.dataset.glAttachmentSlot||'',id].join('|'),now=performance.now();
    if(glAttachmentLastPress.key===key&&now-glAttachmentLastPress.at<=650){
      e.preventDefault();e.stopPropagation();glAttachmentLastPress={key:'',at:0};openCardReview(id);return;
    }
    glAttachmentLastPress={key,at:now};
  },true);
}



function initPvpMobilePreviewDismiss(){
  if(document.documentElement.dataset.glPvpPreviewOutsideBound==='1')return;
  document.documentElement.dataset.glPvpPreviewOutsideBound='1';
  let previewPointer=null;
  document.addEventListener('pointermove',e=>{if(previewPointer?.id===e.pointerId&&Math.hypot(e.clientX-previewPointer.x,e.clientY-previewPointer.y)>=12){hideBattlefieldHoverPreview();hideSidebarHoverPreview();hideModalHoverPreview();previewPointer=null;}},true);
  for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>{if(previewPointer?.id===e.pointerId)previewPointer=null;},true);
  document.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='touch'&&event.pointerType!=='pen')return;
    const target=event.target;previewPointer={id:event.pointerId,x:event.clientX,y:event.clientY};if(heroActionTipOwner&&!heroActionTipOwner.contains(target))closeHeroActionTip();
    const previewSources=[battlefieldHoverSource,pvpSidebarPreviewSource,pvpModalPreviewSource,classChoiceHoverOwner];
    const ownsTarget=src=>!!src&&(src===target||src.contains?.(target)||
      src.closest?.('.hand-card,.hero-card,.attachment-card,.gl-center-choice-card,.gl-inspect-card,.card-search-choice')?.contains?.(target));
    const touchesCurrentSource=previewSources.some(ownsTarget);
    const touchesPreview=!!target?.closest?.('.gl-battlefield-hover-preview,.gl-sidebar-hover-preview,.gl-modal-hover-preview,#hoverCardZoom');
    if(touchesPreview&&isPvpMobilePreviewStage()){
      // An opened preview is a dismiss control on touch, not a gameplay card.
      event.preventDefault();event.stopImmediatePropagation();
      hideBattlefieldHoverPreview();hideSidebarHoverPreview();hideModalHoverPreview();
      const legacy=document.getElementById('hoverCardZoom');if(legacy)legacy.hidden=true;
      return;
    }
    if(!touchesCurrentSource&&!touchesPreview){
      if(battlefieldHoverPreview.classList.contains('open'))hideBattlefieldHoverPreview();
      if(sidebarHoverPreview.classList.contains('open'))hideSidebarHoverPreview();
      if(modalHoverPreview.classList.contains('open'))hideModalHoverPreview();
      // Engine's legacy zoom has a separate portal. When a touch lands away
      // from an active card, dismiss its transient image, not any gameplay.
      const legacy=document.getElementById('hoverCardZoom');
      const legacyImg=document.getElementById('hoverCardZoomImage');
      if(legacy&&!legacy.hidden){
        const sourceImg=target?.closest?.('.hand-card,.hero-card,.attachment-card,.gl-inspect-card,.card-search-choice')?.querySelector?.('img');
        if(!sourceImg||!legacyImg||sourceImg.currentSrc!==legacyImg.currentSrc)legacy.hidden=true;
      }
    }
  },true);
}
function initSidebarControls(){document.getElementById('fullHistoryBtn').onclick=()=>{hideSidebarHoverPreview();sidebar.classList.add('history-open');sidebar.classList.remove('battlelog-open')};document.getElementById('historyClose').onclick=()=>{hideSidebarHoverPreview();sidebar.classList.remove('history-open')};document.getElementById('battleLogBtn').onclick=()=>{hideSidebarHoverPreview();sidebar.classList.add('battlelog-open');sidebar.classList.remove('history-open');requestAnimationFrame(()=>{battleLogPanel.scrollTop=battleLogPanel.scrollHeight})};document.getElementById('battleLogClose').onclick=()=>{hideSidebarHoverPreview();sidebar.classList.remove('battlelog-open')};initSoundSettings();matchActionBtn.onclick=()=>{const s=st();if(s?.gameOver){openGameResult();return}if(!lobbyIsOpen&&confirm('Surrender this match?'))intent('executeConfirmedSurrender',[])};syncMatchActionButton(st());syncSoundButton();}
let pvpRenderQueued=false;
function requestPvpRender(){
  if(window.GL_APP_MODE!=='PVP'){renderNow();return;}
  if(pvpRenderQueued)return;
  pvpRenderQueued=true;requestAnimationFrame(()=>{pvpRenderQueued=false;renderNow();window.GL_PVP_TOUCH_SYNC?.()});
}
function boot(){if(!E()||!B()){setTimeout(boot,50);return}B().setExternalHumanUi?.(true);E().setExternalHumanUi?.(true);B().setRenderSuppressed(true);document.getElementById('glPendingAttackDirectionLayer')?.remove();clearAuthoredDummyState();configureStaticZones();initStableBattlefieldReviewGestures();initPvpTouchCardReview();initPvpMobilePreviewDismiss();initSidebarControls();initPhoneSidebar();initAbilityControls();lockPrimaryActionWidth();if(window.GL_APP_MODE==='PVP'){lobbyIsOpen=false;lobbyOverlay.classList.remove('open');appRoot?.classList.remove('gl-lobby-hidden');}else renderLobby();updateMatchTimer();setInterval(()=>{updateMatchTimer();if(primary.classList.contains('gl-pass')&&responsePassWindowStartedAt&&Date.now()-responsePassWindowStartedAt>=30000){primary.classList.add('gl-response-pass-attention');primary.title='Response is waiting — select PASS or play a Response.';}},250);if(window.GL_APP_MODE==='PVP')setInterval(refreshPostMatchCountdown,1000);if(window.GL_APP_MODE!=='PVP')setInterval(()=>{if(!lobbyIsOpen)renderNow()},120);window.addEventListener('resize',()=>requestAnimationFrame(()=>{if(lobbyIsOpen)return;syncPlayerManaPoolToHeroLeft();syncPlayerHandToHeroCenter();syncOpponentHand();syncPlayerNameBox();layoutManaPoolCards(playerManaHost);layoutManaPoolCards(aiManaHost);fitTouchExpInspector();placePhaseIndicator(document.querySelector('.phase-label.active'),false);renderAttackLine(st(),chainActions(st()));renderTouchResponse(st())}),{passive:true});window.GL_GAME_UI={render:requestPvpRender,chooseDropTributeHero:runTributeLikeHeroAction,beginDropResponse,beginDropEffectTribute,responseRouteBusy:()=>!!uiResponseSourceChoice,resetRc44FeedbackHistory,renderLocalChoiceDraft:()=>renderCenterChoiceStage(st()),renderManaDraft:renderManaDraftOnly,renderBlindManaDraft:renderBlindManaDraftOnly,manaModalVisible:()=>centerChoiceStage.classList.contains('open')&&centerChoiceStage.classList.contains('gl-center-mode-pay'),state:st,intent,playPvPOpening:beginPvPOpeningPresentation,openingBusy:()=>{if(window.GL_APP_MODE==='PVP'&&openingPresentationActive&&pvpOpeningStartedAt&&Date.now()-pvpOpeningStartedAt>12000)finishPvPOpeningPresentation(pvpOpeningSerial,true);return openingPresentationActive},openLobby:()=>{lobbyIsOpen=true;renderLobby()},closeInspect:closeInspectModal};window.addEventListener('gl-pvp-intent-error',()=>{clearLocalResponseRoute();transientDefenseConnector=null;resetCenterChoiceVisualState();requestPvpRender()});window.addEventListener('gl-pvp-local-choice-reset',()=>{clearLocalResponseRoute();transientDefenseConnector=null;requestPvpRender()});}
boot();
})();
