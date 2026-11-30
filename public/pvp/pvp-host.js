(()=>{
'use strict';
const BUILD_META=window.GL_PVP_BUILD_META||{};
const VERSION=String(BUILD_META.versionLabel||'Grandis Legacy PvP');
const BUILD_ID=String(BUILD_META.buildId||'MISSING_BUILD_META');
const CFG=window.GL_PVP_CONFIG||{};
const STORE={name:'grandis_legacy_pvp_s0_v380_name',deck:'grandis_legacy_pvp_s0_v380_deck',custom:'grandis_legacy_pvp_s0_v380_custom_deck',customName:'grandis_legacy_pvp_s0_v380_custom_deck_name'};
const STORE_PREV={name:'grandis_legacy_pvp_v380_name',deck:null};
// Connection identity is tab-scoped. Player 1 and Player 2 must be able to use two tabs
// on the same origin without sharing one localStorage client id / seat token and kicking
// each other into an endless reconnect loop. sessionStorage survives reload in one tab.
const SESSION={client:'grandis_legacy_pvp_v3801_tab_client_id',seat:'grandis_legacy_pvp_v3801_tab_seat_token',role:'grandis_legacy_pvp_v3801_tab_role',preparedDeck:'grandis_legacy_pvp_rc44_prepared_deck'};
const state={ws:null,connected:false,snapshot:null,name:'',role:'player',deckKey:'',customDeck:null,customDeckName:'',formation:null,rank:1,clientId:'',seatToken:'',reconnectDelay:1200,reconnectTimer:null,connectionError:'',sessionInvalid:false,intentSeq:0,lastImportedRevision:-1,lastImportedStatus:'',lastCoinChoiceKey:'',lastOpeningKey:'',openingAssetKey:'',openingAssetPromise:null,fatalBuildMismatch:false,listeners:new Set(),pingTimer:null,pingSentAt:0,rttMs:null,peerConnections:new Map(),idleNotice:''};
const INTENT_BATCH_LIMIT=2;

// Stage 2: keep the lobby-owned WebSocket alive throughout coin, opening,
// gameplay and match result. The same-origin battlefield iframe owns ONLY
// rendering and input; all packets pass through this existing connection.
const BATTLE_CHANNEL='gl-pvp-battle-transport-v1';
const BATTLE_PACKET_TYPES=new Set(['runtime-intent','runtime-intent-batch','surrender-match','resync','ping','activity','choose-coin-flip','choose-turn-order','coin-presented','confirm-coin-flip','return-to-lobby']);
let battleFrame=null,battleReady=false,battleFailureTimer=null,battleFrameWarm=false;
let battleWarmScheduled=false;
// Read-only timing diagnostics (DevTools or ?pvpPerf=1). No gameplay protocol.
const startupPerf={startClickAt:0,coinSnapshotMs:null,frameCreatedAt:0,battleReadyMs:null,prewarmed:false};
window.GL_PVP_STARTUP_PERF=startupPerf;
const perfNow=()=>globalThis.performance?.now?.()||Date.now();
function reportStartupPerf(label,elapsed){
  if(new URLSearchParams(location.search).has('pvpPerf'))console.debug('[PvP startup]',label,Math.round(elapsed*10)/10+'ms');
}
function clearBattleFailure(){
  clearTimeout(battleFailureTimer);battleFailureTimer=null;
  document.getElementById('glPvpBattleRecovery')?.remove();
}
function offerBattleRecovery(frame){
  if(frame!==battleFrame||battleReady||document.getElementById('glPvpBattleRecovery'))return;
  const bar=document.createElement('div');bar.id='glPvpBattleRecovery';
  bar.style.cssText='position:fixed;z-index:2147483600;left:50%;top:12px;transform:translateX(-50%);max-width:92vw;padding:12px 16px;border:1px solid #e4bd57;border-radius:8px;background:#081624;color:#ffe19a;font:600 13px sans-serif;';
  const message=document.createElement('span');message.textContent='Battlefield loading is taking longer than expected. ';
  const button=document.createElement('button');button.type='button';button.textContent='OPEN DIRECTLY';
  button.style.cssText='padding:6px 9px;background:#e6bb57;color:#061422;border:0;border-radius:5px;font-weight:bold;cursor:pointer;';
  button.onclick=()=>location.assign((String(location.pathname||'').startsWith('/pvp/')?'/pvp/battle/':'/battle/')+(new URLSearchParams(location.search).has('pvpPerf')?'?pvpPerf=1':''));
  bar.appendChild(message);bar.appendChild(button);document.body.appendChild(bar);
}

function toBattle(message){
  if(!battleReady||!battleFrame?.contentWindow)return;
  battleFrame.contentWindow.postMessage({channel:BATTLE_CHANNEL,kind:'server',message},location.origin);
}
function setBattleTransportOnline(connected){toBattle({type:'bridge-transport',connected:!!connected})}
function revealBattleFrame(){
  if(!battleFrame)return;
  if(battleFrameWarm){
    // The browser has already parsed the RC38 battlefield during READY idle.
    battleFrame.style.visibility='visible';
    battleFrame.style.pointerEvents='auto';
    battleFrame.inert=false;
    battleFrameWarm=false;
  }
  // Recovery timer counts ACTIVE load only, never time spent in the lobby.
  if(!battleReady&&!battleFailureTimer)
    battleFailureTimer=setTimeout(()=>offerBattleRecovery(battleFrame),25000);
}
function ensureBattleFrame({warm=false}={}){
  if(battleFrame){if(!warm)revealBattleFrame();return;}
  const frame=document.createElement('iframe');frame.id='glPvpBattleStage';frame.title='Grandis Legacy PvP Battlefield';
  frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:#071522;z-index:2147483000;display:block;';
  // A hidden same-origin iframe PRELOADS/parses the actual battlefield before
  // START MATCH, but it must neither cover the lobby nor accept input.
  battleFrameWarm=!!warm;
  if(warm){frame.style.visibility='hidden';frame.style.pointerEvents='none';frame.inert=true;}
  startupPerf.prewarmed=!!warm;
  startupPerf.frameCreatedAt=perfNow();
  // No other-origin content or cross-window socket control is permitted.
  frame.src=(String(location.pathname||'').startsWith('/pvp/')?'/pvp/battle/':'/battle/')+'?embedded=1&ui=20261201-p24'+(new URLSearchParams(location.search).has('pvpPerf')?'&pvpPerf=1':'');
  battleReady=false;battleFrame=frame;document.body.appendChild(frame);
  if(!warm)revealBattleFrame();
}
function removeBattleFrame(){
  clearBattleFailure();
  const previous=battleFrame;battleFrame=null;battleReady=false;battleFrameWarm=false;
  if(previous)previous.remove();
}
window.addEventListener('message',event=>{
  if(event.origin!==location.origin||!battleFrame||event.source!==battleFrame.contentWindow)return;
  const packet=event.data;
  if(!packet||packet.channel!==BATTLE_CHANNEL)return;
  if(packet.kind==='ready'){
    clearBattleFailure();battleReady=true;
    startupPerf.battleReadyMs=Math.round(perfNow()-startupPerf.frameCreatedAt);
    if(startupPerf.startClickAt)reportStartupPerf('START click to battlefield ready',perfNow()-startupPerf.startClickAt);
    setBattleTransportOnline(state.connected);
    if(state.snapshot)toBattle({...state.snapshot,type:'snapshot',forceImport:true});
  }else if(packet.kind==='send'){
    const msg=packet.message;
    if(!msg||typeof msg!=='object'||Array.isArray(msg)||!BATTLE_PACKET_TYPES.has(msg.type)||msg.clientBuildId!==BUILD_ID)return;
    // The authoritative server still validates role, seat, revision and intent.
    if(!send(msg.type,msg))setBattleTransportOnline(false);
  }
});

const ACTION_NONCE=(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
let intentChannel=null;
// PvP is a shared human-vs-human board. Keep the donor runtime in its native shared-board mode
// so browser-side timers/AI-only branches never compete with server authority.
window.GL_PVP_SHARED_BOARD_ACTIVE=true;
window.GL_PVP_LOCAL_ROLE='player';
const $=id=>document.getElementById(id),clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeName=v=>String(v||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,25);
function stored(key){try{return (STORE[key]&&localStorage.getItem(STORE[key]))||(STORE_PREV[key]&&localStorage.getItem(STORE_PREV[key]))||''}catch{return''}}
function persist(key,value){try{if(!STORE[key])return;if(value==null||value==='')localStorage.removeItem(STORE[key]);else localStorage.setItem(STORE[key],String(value))}catch{}}
function sessionStored(key){try{return sessionStorage.getItem(SESSION[key])||''}catch{return''}}
function persistSession(key,value){try{if(value==null||value==='')sessionStorage.removeItem(SESSION[key]);else sessionStorage.setItem(SESSION[key],String(value))}catch{}}
function newClientId(){return 'c_'+Math.random().toString(36).slice(2)+Date.now().toString(36)}
function makeClientId(){let x=sessionStored('client');if(x)return x;x=newClientId();persistSession('client',x);return x}
function forkConnectionIdentity(){state.clientId=newClientId();state.seatToken='';state.sessionInvalid=false;persistSession('client',state.clientId);persistSession('seat','')}
function clearReconnectTimer(){if(state.reconnectTimer){clearTimeout(state.reconnectTimer);state.reconnectTimer=null}}
function scheduleReconnect(delay=state.reconnectDelay){if(state.fatalBuildMismatch||state.sessionInvalid)return;clearReconnectTimer();state.reconnectTimer=setTimeout(()=>{state.reconnectTimer=null;connect(false)},Math.max(50,Number(delay)||1200));state.reconnectDelay=Math.min(10000,Math.round(state.reconnectDelay*1.6))}
function bridge(){return window.GL_LOCAL_AI_BRIDGE||null}
function nativeEngine(){return window.GL_GAME_ENGINE||null}
function presentation(){return window.GL_V6914_PVP_PRESENTATION||null}
function starters(){return window.GL_ACTIVE_STARTER_DECKS||{}}
function optionKeys(){return Object.keys(starters())}
function starterDeck(k){return starters()?.[k]?.deck||null}
function local(){return state.snapshot?.local||null}
function match(){return state.snapshot?.match||null}
function opponent(){const me=local();return (state.snapshot?.players||[]).find(p=>p.seat&&Number(p.seat)!==Number(me?.seat))||null}
function normalizeS0LobbyDeck(raw){
  if(!raw?.deck||typeof raw.deck!=='object')return raw;
  const src=raw.deck,packages=Array.isArray(src.legacy_packages)?src.legacy_packages:[];
  const expanded=[];
  packages.forEach((p,i)=>{
    const pkg='S0-CUSTOM-'+i,name=(p.hero_rank_ids||[]).map(cardName).find(Boolean)||'Custom Hero';
    (p.hero_rank_ids||[]).forEach(card_id=>expanded.push({card_id,card_name:cardName(card_id),card_type:'Hero',package_id:pkg,package_name:name}));
    if(p.legacy_card_id)expanded.push({card_id:p.legacy_card_id,card_name:cardName(p.legacy_card_id),card_type:'Legacy',package_id:pkg,package_name:name});
  });
  return {...raw,main_deck:src.main_deck||[],mana_deck:src.shard_deck||[],legacy_deck_expanded:expanded,legacy_deck_count:expanded.length,
    default_formation:raw.default_formation||{LEFT:packages[0]?.hero_rank_ids?.[0],CENTER:packages[1]?.hero_rank_ids?.[0],RIGHT:packages[2]?.hero_rank_ids?.[0]}};
}
function currentDeck(){return state.customDeck?normalizeS0LobbyDeck(state.customDeck):starterDeck(state.deckKey)||null}
function validateImportedSeason0Deck(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid Season 0 deck file.');
  if(raw.season&&String(raw.season).toUpperCase()!=='S0')throw Error('Only Season 0 decks can be imported.');
  const d=normalizeS0LobbyDeck(raw),entries=[...(d?.main_deck||[]),...(d?.legacy_deck_expanded||[])];
  if(!entries.length||entries.some(x=>!String(x?.card_id||'').startsWith('S0-')))throw Error('Deck contains non-Season 0 cards.');
  if((d.main_deck||[]).reduce((sum,x)=>sum+(Number(x?.quantity)||0),0)!==50)throw Error('Season 0 Main Deck must contain 50 cards.');
  if(!formationValid(d,d.default_formation))throw Error('Season 0 deck has no valid three-Hero formation.');
  return d;
}

function baseFormation(deck=currentDeck()){const f=deck?.default_formation||{};return{LEFT:String(f.LEFT||''),CENTER:String(f.CENTER||''),RIGHT:String(f.RIGHT||'')}}
function formationValid(deck,f){const lanes=['LEFT','CENTER','RIGHT'],a=lanes.map(l=>String((deck?.default_formation||{})[l]||'')).sort(),b=lanes.map(l=>String(f?.[l]||'')).sort();return a.every(Boolean)&&b.every(Boolean)&&new Set(b).size===3&&a.join('|')===b.join('|')}
function currentFormation(){const d=currentDeck();return state.formation&&formationValid(d,state.formation)?clone(state.formation):baseFormation(d)}
function cardDef(id){const c=window.GL_DB166_REVIEW_CARDS?.[String(id)];return c?{card_id:c.id,name:c.name,family:c.family,rank_numeric:c.rankNumeric||c.rank||0,classification:c.classification,card_type:c.family}:null}
function cardName(id){const c=cardDef(id);return c?.name||c?.card_name||id||'Unknown'}
function localCardArt(id){const raw=String(id||'').trim();return typeof window.GL_PVP_CARD_ART_URL==='function'?window.GL_PVP_CARD_ART_URL(raw):(/^S0-[A-Z0-9-]+$/.test(raw)?('/card-art/'+encodeURIComponent(raw)+'.webp'):'')}
function cardSrc(id){return localCardArt(id)}
const imagePreloadCache=new Map();
const lobbyImageQueue=[];
let activeLobbyImages=0;
function drainLobbyImages(){
  const cap=isConstrainedMobile()?2:4;
  while(activeLobbyImages<cap&&lobbyImageQueue.length){
    const row=lobbyImageQueue.shift();
    if(!imagePreloadCache.has(row.src)){row.resolve(false);continue;}
    activeLobbyImages++;
    const im=new Image();im.decoding='async';let settled=false;
    const finish=ok=>{
      if(settled)return;settled=true;
      clearTimeout(timer);im.onload=null;im.onerror=null;
      activeLobbyImages--;imagePreloadCache.delete(row.src);row.resolve(!!ok);
      drainLobbyImages();
    };
    const timer=setTimeout(()=>finish(false),6500);
    im.onload=()=>Promise.resolve(typeof im.decode==='function'?im.decode():null)
      .then(()=>finish(im.naturalWidth>0),()=>finish(false));
    im.onerror=()=>finish(false);
    im.src=row.src;
    if(im.complete&&im.naturalWidth>0)im.onload();
  }
}
function preloadImage(src){
  src=String(src||'');if(!src||typeof Image==='undefined')return Promise.resolve(false);
  const previous=imagePreloadCache.get(src);if(previous)return previous;
  let resolve;const job=new Promise(r=>resolve=r);
  imagePreloadCache.set(src,job);lobbyImageQueue.push({src,resolve});drainLobbyImages();
  return job;
}
function preloadImages(urls){return Promise.allSettled([...new Set((urls||[]).filter(Boolean).map(String))].map(preloadImage))}
function deckAssetUrls(deck){const ids=new Set();(deck?.legacy_deck_expanded||[]).filter(x=>String(x.card_type||'').toLowerCase()==='hero').forEach(x=>x?.card_id&&ids.add(String(x.card_id)));return [...ids].map(localCardArt)}
function visibleBoardAssetUrls(snap){const s=snap?.match?.board?.appState||snap?.appState||null;if(!s)return[];const ids=new Set(),walk=v=>{if(typeof v==='string'){if(/^S0-[A-Z0-9-]+$/i.test(v)&&v!=='__GL_HIDDEN_CARD__')ids.add(v);return}if(Array.isArray(v)){v.forEach(walk);return}if(v&&typeof v==='object')Object.values(v).forEach(walk)};for(const k of ['playerHand','playerDiscard','aiDiscard','playerHeroes','aiHeroes','activeAttachments','presentationEvents'])walk(s[k]);return [...ids].map(localCardArt)}
function preloadDeckAssets(deck){return preloadImages([...deckAssetUrls(deck),'assets/ui/back-main.webp','assets/ui/back-legacy.webp','assets/ui/back-shard.webp'])}
const BATTLE_VFX_ASSETS=['/engine/assets/battle/P.Attack.png','/engine/assets/battle/M.Attack.png','/engine/assets/battle/P.Defense.png','/engine/assets/battle/M.Defense.png','/engine/assets/battle/Heal.png','/engine/assets/battle/Blade.png'];
const BATTLE_AUDIO_ASSETS=['/pvp/engine/assets/audio/battle/P.Atk.mp3','/engine/assets/audio/battle/M.Atk.mp3','/pvp/engine/assets/audio/battle/P.Def.mp3','/engine/assets/audio/battle/M.Def.mp3','/engine/assets/audio/battle/Dodge.mp3','/engine/assets/audio/battle/Heal.mp3'];
const battleAudioPrime=new Map();
const earlyBattleEventIds=new Set();
window.GL_PVP_EARLY_BATTLE_EVENT_IDS=earlyBattleEventIds;
function primeBattleAssets(){
  preloadImages(BATTLE_VFX_ASSETS);
  // The browser fetches audio only upon the first authorized feedback event.
  // Keeping six decoded Audio buffers alive in READY is unnecessary.
}
function battleAudioSpec(evt){
  if(!evt||evt.play_sound===false)return null;
  if(evt.kind==='heal')return['/engine/assets/audio/battle/Heal.mp3',.52];
  if(evt.outcome==='dodge')return['/engine/assets/audio/battle/Dodge.mp3',.62];
  if(evt.outcome==='block')return[(evt.defense_kind||'P')==='M'?'/engine/assets/audio/battle/M.Def.mp3':'/pvp/engine/assets/audio/battle/P.Def.mp3',.60];
  return[(evt.attack_kind||'P')==='M'?'/engine/assets/audio/battle/M.Atk.mp3':'/pvp/engine/assets/audio/battle/P.Atk.mp3',.60];
}
function playEarlyBattleAudio(evt){
  if(nativeEngine()?.getSoundEnabled?.()===false)return false;
  const spec=battleAudioSpec(evt);if(!spec||typeof Audio==='undefined')return false;
  const [src,volume]=spec;let a=battleAudioPrime.get(src);
  if(!a){try{a=new Audio();a.preload='auto';a.src=src;a.load();battleAudioPrime.set(src,a)}catch{return false}}
  try{a.pause();a.currentTime=0;a.volume=volume;const pr=a.play();if(pr&&typeof pr.catch==='function')pr.catch(()=>{});return true}catch{return false}
}
function battlePresentationEvents(snap){return snap?.match?.board?.appState?.presentationEvents||snap?.appState?.presentationEvents||[]}
function primeEarlyBattleFeedback(previousSnapshot,nextSnapshot){
  const nextStatus=String(nextSnapshot?.match?.status||''),prevStatus=String(previousSnapshot?.match?.status||'');
  if(!['started','finished'].includes(nextStatus)||!['started','finished'].includes(prevStatus))return;
  const previousIds=new Set(battlePresentationEvents(previousSnapshot).filter(e=>e?.type==='BATTLE_FEEDBACK'&&e?.id).map(e=>String(e.id)));
  const rows=battlePresentationEvents(nextSnapshot).filter(e=>e?.type==='BATTLE_FEEDBACK'&&e?.id&&!previousIds.has(String(e.id)));
  if(!rows.length)return;
  for(const row of rows){
    // Audio does not depend on DOM geometry, so play it immediately for low latency.
    // VFX must wait until the authoritative snapshot has rendered; measuring the old DOM
    // on transformed tablet stages can anchor P.Atk/M.Atk on the source or miss the target.
    const id=String(row.id);earlyBattleEventIds.add(id);playEarlyBattleAudio(row);
  }
}
function installImageDecodeGuard(){
  const guard=img=>{if(!img)return;const src=String(img.getAttribute('src')||'');if(!/(?:card-art\/|assets\/ui\/back-)/i.test(src))return;if(img.dataset.glGuardedSrc===src)return;img.dataset.glGuardedSrc=src;const alt=img.getAttribute('alt')||'';img.dataset.glResolvedAlt=alt;if(!(img.complete&&img.naturalWidth>0)){img.classList.add('gl-image-pending');img.setAttribute('alt','')}
    const done=async()=>{if(String(img.getAttribute('src')||'')!==src)return;try{await img.decode?.()}catch{}img.classList.remove('gl-image-pending');img.setAttribute('alt',alt)};img.addEventListener('load',done,{once:true});img.addEventListener('error',()=>{if(String(img.getAttribute('src')||'')===src)img.classList.remove('gl-image-pending')},{once:true});if(img.complete&&img.naturalWidth>0)done()};
  document.querySelectorAll('img').forEach(guard);new MutationObserver(rows=>rows.forEach(r=>{if(r.type==='attributes'){guard(r.target);return}r.addedNodes.forEach(n=>{if(n?.nodeType!==1)return;if(n.matches?.('img'))guard(n);n.querySelectorAll?.('img').forEach(guard)})})).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
}
function heroProgressionIds(deck,rankOneId){const rows=(deck?.legacy_deck_expanded||[]).filter(x=>String(x.card_type||'').toLowerCase()==='hero'),seed=rows.find(x=>x.card_id===rankOneId);if(!seed)return[rankOneId];return rows.filter(x=>x.package_id===seed.package_id).sort((a,b)=>Number(cardDef(a.card_id)?.rank_numeric||0)-Number(cardDef(b.card_id)?.rank_numeric||0)).map(x=>x.card_id).slice(0,3)}
function heroAtRank(deck,rankOneId){const ids=heroProgressionIds(deck,rankOneId);return ids[Math.max(0,Math.min(ids.length-1,state.rank-1))]||rankOneId}
function deckTitle(d){const label=state.customDeckName||starters()?.[state.deckKey]?.label||d?.display_name||d?.deck_name||'Selected Deck',m=label.match(/Starter\s*0?(\d+)/i);return m?'Starter Deck '+Number(m[1]):label}
function deckStats(d){const s={heroes:0,legacies:0,skills:0,items:0,events:0,main:0};(d?.legacy_deck_expanded||[]).forEach(x=>{const t=String(x.card_type||'').toLowerCase();if(t==='hero')s.heroes++;if(t==='legacy')s.legacies++});(d?.main_deck||[]).forEach(x=>{const q=Math.max(0,Number(x.quantity||1)),c=cardDef(x.card_id),f=String(c?.family||c?.card_type||'').toLowerCase();s.main+=q;if(f==='item')s.items+=q;else if(f==='event')s.events+=q;else s.skills+=q});return s}
function wsBase(){if(CFG.wsBase)return String(CFG.wsBase).replace(/\/$/,'');const proto=location.protocol==='https:'?'wss:':'ws:';return proto+'//'+location.host}
function wsUrl(){const q=new URLSearchParams({client:state.clientId,name:state.name||'Player',role:state.role,buildId:BUILD_ID});if(state.seatToken)q.set('seatToken',state.seatToken);return wsBase()+(CFG.wsPath||'/ws')+'?'+q}
function send(type,payload={}){const ws=state.ws;if(!ws||ws.readyState!==WebSocket.OPEN)return false;ws.send(JSON.stringify({type,clientBuildId:BUILD_ID,...payload}));return true}
function notify(){for(const fn of state.listeners){try{fn(state.snapshot)}catch(e){console.error(e)}}window.dispatchEvent(new CustomEvent('gl-pvp-snapshot',{detail:state.snapshot}))}
function identity(){const me=local(),op=opponent(),opConn=op?.seat?state.peerConnections.get(Number(op.seat)):null;return{localName:me?.name||'PLAYER',opponentName:op?.name||'OPPONENT',localDeck:me?.deckName||'',opponentDeck:op?.deckName||'',seat:me?.seat||null,role:me?.role||state.role,localConnected:!!state.connected,localRttMs:Number.isFinite(Number(state.rttMs))?Number(state.rttMs):null,opponentConnected:!!op?.connected,opponentRttMs:Number.isFinite(Number(opConn?.rttMs??op?.rttMs))?Number(opConn?.rttMs??op?.rttMs):null}}

function clearHeartbeat(){if(state.pingTimer){clearInterval(state.pingTimer);state.pingTimer=null}}
function publishConnection(){window.dispatchEvent(new CustomEvent('gl-pvp-connection',{detail:identity()}))}
function sendPing(){if(!state.ws||state.ws.readyState!==WebSocket.OPEN)return false;state.pingSentAt=Date.now();return send('ping',{clientTime:state.pingSentAt,reportedRtt:Number.isFinite(Number(state.rttMs))?Math.round(Number(state.rttMs)):null})}
function startHeartbeat(){clearHeartbeat();sendPing();state.pingTimer=setInterval(sendPing,4000)}
let lastActivitySentAt=0;
function reportUserActivity(){const now=Date.now();if(now-lastActivitySentAt<4000)return;lastActivitySentAt=now;send('activity',{at:now})}
function installActivityTracking(){const mark=e=>{if(e&&e.isTrusted===false)return;reportUserActivity()};['pointerdown','keydown','touchstart','wheel'].forEach(type=>window.addEventListener(type,mark,{passive:true,capture:true}));window.addEventListener('pointermove',mark,{passive:true,capture:true})}
function matchClock(){const m=match()||{},start=Date.parse(m.startedAt||''),finish=Date.parse(m.finishedAt||'');if(!Number.isFinite(start))return{active:false,elapsedMs:0};return{active:['coin-flip','coin-result','started'].includes(m.status),elapsedMs:Math.max(0,(Number.isFinite(finish)?finish:Date.now())-start)}}
// Deck imports are not committed locally until an authoritative setup snapshot
// confirms the exact JSON payload. "File loaded" is not "server changed deck".
let pendingDeckImport=null;
let preparedDeck=null,preparedDeckAttempted=false;
function savePreparedDeck(){
  preparedDeck={customDeck:state.customDeck?clone(state.customDeck):null,deckName:state.customDeckName,deckKey:state.deckKey,formation:currentFormation()};
  preparedDeckAttempted=false;persistSession('preparedDeck',JSON.stringify(preparedDeck));
}
function clearPreparedDeck(){preparedDeck=null;preparedDeckAttempted=false;persistSession('preparedDeck','');}
function restorePreparedDeck(){
  try{const draft=JSON.parse(sessionStored('preparedDeck')||'null');if(!draft)return;
    const d=draft.customDeck?validateImportedSeason0Deck(draft.customDeck):starterDeck(draft.deckKey);
    if(!d||!formationValid(d,draft.formation))throw Error('Invalid local preparation');
    preparedDeck=draft;state.customDeck=draft.customDeck;state.customDeckName=draft.deckName||'';state.deckKey=draft.deckKey||'';state.formation=clone(draft.formation);
  }catch{clearPreparedDeck();}
}
let importRequestEpoch=0;
function reportDeckImportStatus(kind,message){
  const el=document.getElementById('pvpLoadedDeckStatus');if(!el)return;
  el.dataset.importStatus=String(kind||'');el.textContent=String(message||'');
}
function cancelPendingDeckImport(){
  ++importRequestEpoch;
  if(pendingDeckImport?.timer)clearTimeout(pendingDeckImport.timer);
  pendingDeckImport=null;
}
// Compare the card-level meaning of the requested export with the server's
// *normalized* authoritative deck. The server intentionally flattens the
// Deck Builder envelope, so raw JSON and the returned deck can never be
// byte-identical even when the import was accepted.
function importDeckSignature(raw){
  if(!raw||typeof raw!=='object')return '';
  const input=raw.deck&&typeof raw.deck==='object'&&!Array.isArray(raw.deck)?raw.deck:raw;
  const packages=Array.isArray(input.legacy_packages)?input.legacy_packages:[];
  let expanded=Array.isArray(input.legacy_deck_expanded)?input.legacy_deck_expanded:
    Array.isArray(raw.legacy_deck_expanded)?raw.legacy_deck_expanded:null;
  if(!expanded&&packages.length){
    expanded=[];
    for(const pkg of packages){
      for(const card_id of pkg.hero_rank_ids||[])expanded.push({card_id});
      if(pkg.legacy_card_id)expanded.push({card_id:pkg.legacy_card_id});
    }
  }
  const mana=Array.isArray(input.mana_deck)?input.mana_deck:
    Array.isArray(input.shard_deck)?input.shard_deck:
    Array.isArray(raw.mana_deck)?raw.mana_deck:[];
  const inferredFormation=packages.length===3?{
    LEFT:packages[0]?.hero_rank_ids?.[0],
    CENTER:packages[1]?.hero_rank_ids?.[0],
    RIGHT:packages[2]?.hero_rank_ids?.[0]}:null;
  const formation=raw.default_formation||input.default_formation||inferredFormation||{};
  return JSON.stringify({
    main:(Array.isArray(input.main_deck)?input.main_deck:[]).map(c=>[String(c?.card_id||''),Number(c?.quantity||0)]),
    mana,
    legacy:(expanded||[]).map(c=>String(c?.card_id||'')),
    formation:['LEFT','CENTER','RIGHT'].map(k=>String(formation?.[k]||''))
  });
}
function confirmImportedDeckFromSnapshot(msg){
  const job=pendingDeckImport;
  if(!job||msg?.match?.status!=='setup'||msg?.local?.role!=='player')return;
  if(job.deckKey){
    if(msg.local.deckKey!==job.deckKey||['LEFT','CENTER','RIGHT'].some(k=>String(msg.local.formation?.[k]||'')!==String(job.formation?.[k]||'')))return;
    if(job.timer)clearTimeout(job.timer);pendingDeckImport=null;clearPreparedDeck();
    reportDeckImportStatus('success','DECK UPDATED — '+(msg.local.deckName||job.deckKey));return;
  }
  const got=msg?.local?.customDeck;
  // JSON stringify is safe here: server sends the unchanged clone of the same
  // validated custom export; title alone and card counts cannot prove identity.
  if(!got||importDeckSignature(got)!==job.payloadKey||msg.local.deckName!==job.name)return;
  if(['LEFT','CENTER','RIGHT'].some(k=>String(msg.local.formation?.[k]||'')!==String(job.formation?.[k]||'')))return;
  if(job.timer)clearTimeout(job.timer);
  pendingDeckImport=null;
  if(preparedDeck)clearPreparedDeck();
  state.customDeck=clone(got);
  state.customDeckName=msg.local.deckName||job.name;
  state.deckKey='';
  state.formation=msg.local.formation||clone(job.formation);
  persist('custom',JSON.stringify(got));
  persist('customName',state.customDeckName);
  persist('deck','');
  reportDeckImportStatus('success','DECK UPDATED — '+state.customDeckName);
}
function commitImportedDeckFromFile(raw,fileName){
  const normalized=validateImportedSeason0Deck(raw);
  // The current server verifies its authoritative three-Hero formation from
  // the export's top-level default_formation. Reject malformed/unsupported
  // wrappers BEFORE sending so an invalid server transition is never started.
  // Official current Deck Builder exports already provide this field.
  const officialFormation=baseFormation(normalized);
  if(!formationValid(raw,officialFormation)){
    reportDeckImportStatus('error','Import not applied: the JSON has no valid top-level three-Hero formation. Re-export with the latest Deck Builder.');
    return false;
  }
  const name=safeName(raw.display_name||raw.deck_name||raw.name||String(fileName).replace(/\.json$/i,''))||'Imported Deck';
  if(match()?.status&&match().status!=='setup'){reportDeckImportStatus('error','Deck selection is locked during a match.');return false;}
  if(local()?.role!=='player'){
    cancelPendingDeckImport();state.customDeck=clone(raw);state.customDeckName=name;state.deckKey='';state.rank=1;state.formation=officialFormation;savePreparedDeck();
    reportDeckImportStatus('success','DECK PREPARED — join as player to register it.');renderLobby();return true;
  }
  if(!state.connected||!state.ws||state.ws.readyState!==WebSocket.OPEN){reportDeckImportStatus('error','Import not applied: connect to the PvP server and retry.');return false;}
  clearPreparedDeck();
  return submitDeckRegistration({customDeck:raw,deckName:name,formation:officialFormation});
}
function submitDeckRegistration(payload){
  cancelPendingDeckImport();
  const raw=payload.customDeck,name=payload.deckName;
  const job={payloadKey:importDeckSignature(raw),name,formation:payload.formation,deckKey:payload.deckKey||null,timer:null};
  pendingDeckImport=job;
  reportDeckImportStatus('pending','IMPORTING — waiting for server confirmation…');
  if(!send('set-deck',payload)){
    pendingDeckImport=null;
    reportDeckImportStatus('error','Import failed: WebSocket is unavailable.');renderLobby();return false;
  }
  // If an intermediary loses a snapshot, request a fresh server view. Do not
  // claim success or alter the saved deck without the authoritative response.
  renderLobby();
  job.timer=setTimeout(()=>{
    if(pendingDeckImport!==job)return;
    send('resync');
    job.timer=setTimeout(()=>{
      if(pendingDeckImport!==job)return;
      pendingDeckImport=null;
      reportDeckImportStatus('error','Server did not confirm the import. Reconnect and try again.');renderLobby();
    },9000);
  },4500);
  return true;
}
function syncSetupSelection(){
  const me=local(),m=match();if(!state.connected||m?.status!=='setup'||me?.role!=='player')return;
  // Never overwrite a server-retained deck on refresh/reconnect. This is critical for
  // imported Custom Decks whose full payload may only exist on the server after reconnect.
  if(preparedDeck){
    if(pendingDeckImport||preparedDeckAttempted)return;
    preparedDeckAttempted=true;
    const payload=preparedDeck.customDeck?{customDeck:preparedDeck.customDeck,deckName:preparedDeck.deckName,formation:preparedDeck.formation}:{deckKey:preparedDeck.deckKey,formation:preparedDeck.formation};
    submitDeckRegistration(payload);return;
  }
  if(me?.hasDeck||me?.deckKey||me?.deckName)return;
  if(state.customDeck){send('set-deck',{customDeck:state.customDeck,deckName:state.customDeckName,formation:currentFormation()});return;}
  if(state.deckKey)send('set-deck',{deckKey:state.deckKey,formation:currentFormation()});
}

function intentError(message){
  const text=String(message||'Authoritative PvP request failed.');
  window.dispatchEvent(new CustomEvent('gl-pvp-intent-error',{detail:{message:text}}));
  console.warn('[PvP intent]',text);
}
function ensureIntentChannel(){
  if(intentChannel)return intentChannel;
  const create=window.GL_CREATE_PVP_INTENT_CHANNEL;if(typeof create!=='function')throw new Error('PvP intent channel is unavailable.');
  intentChannel=create({
    clientId:()=>state.clientId,
    getSnapshot:()=>state.snapshot,
    send:(type,payload)=>send(type,payload),
    timeoutMs:6000,
    onError:message=>intentError(message),
    onBusy:message=>console.warn('[PvP intent]',message),
    onTimeout:()=>{send('resync');window.GL_GAME_UI?.render?.()}
  });
  return intentChannel;
}
function sendIntent(name,args=[]){return ensureIntentChannel().sendIntent(String(name||''),Array.isArray(args)?clone(args):[])}
function sendIntentBatch(steps=[]){const rows=(Array.isArray(steps)?steps:[]).slice(0,INTENT_BATCH_LIMIT).filter(x=>x?.name).map(x=>({name:String(x.name),args:Array.isArray(x.args)?clone(x.args):[]}));if(!rows.length)return{ok:false,error:'Intent batch is empty.'};return ensureIntentChannel().sendBatch(rows)}
function clearIntent(error=''){if(intentChannel)intentChannel.reset(error)}

function importBoard(snap,opts={}){const b=snap?.match?.board;if(!b||!bridge()?.importSnapshot)return false;const rev=Number(snap.match.revision||0),status=String(snap.match.status||'');if(!opts.force&&rev===state.lastImportedRevision&&status===state.lastImportedStatus)return false;/* Accepted/rejected intent results and explicit resync may force-import the server snapshot even at the same revision, so stale browser-only state can never survive authority recovery. */bridge().importSnapshot(b,{notice:'',skipImportAnimations:true});state.lastImportedRevision=rev;state.lastImportedStatus=status;if(opts.render!==false)window.GL_GAME_UI?.render?.();return true}
function playerName(seat){return(state.snapshot?.players||[]).find(p=>Number(p.seat)===Number(seat))?.name||('Player '+seat)}
function syncPresentation(prevStatus,opts={}){
  const m=match(),me=local(),p=presentation();if(!m)return;
  const active=['coin-flip','coin-result','started','finished'].includes(m.status),app=document.querySelector('.app');$('pvpSetupOverlay')?.classList.toggle('open',!active);document.documentElement.classList.toggle('gl-pvp-game-active',active);
  // Pregame S1 UI is never allowed to present coin flip in this document.
  // All coin UI is handled by S0 at /battle/.
  if(app)app.classList.toggle('gl-lobby-hidden',m.status==='setup'||m.status==='coin-flip'||m.status==='coin-result');
  if(m.status==='setup'){state.lastImportedRevision=-1;state.lastImportedStatus='';state.lastCoinChoiceKey='';state.lastOpeningKey='';state.openingAssetKey='';state.openingAssetPromise=null;p?.setCoinGate?.(false);window.GL_GAME_UI?.resetForLobby?.();return}
  if(m.status==='coin-flip'){
    const key='choice|'+m.chooserSeat+'|'+me?.seat;if(key!==state.lastCoinChoiceKey&&p){state.lastCoinChoiceKey=key;p.showCoinChoice({canChoose:me?.role==='player'&&Number(me?.seat)===Number(m.chooserSeat),chooserName:playerName(m.chooserSeat)})}
    return;
  }
  if(m.status==='coin-result'){
    if(p){const localSeat=Number(me?.seat||1),firstSeat=Number(m.firstSeat||1);p.showCoinResult({choice:m.choice,outcome:m.outcome,firstSeat,localSeat,localWasChooser:Number(m.chooserSeat)===localSeat,winnerName:playerName(firstSeat),opponentName:opponent()?.name||'Opponent',canStartOpening:me?.role==='player'&&!!m.canStartOpening})}return;
  }
  if(m.status==='started'||m.status==='finished'){
    app?.classList.remove('gl-lobby-hidden');if(app)app.inert=false;p?.releaseGate?.();return;
  }
}
function syncPvpTabTitle(snapshot){
  const status=snapshot?.match?.status;
  const active=['coin-flip','coin-result','started','finished'].includes(status);
  const title=(active?(snapshot?.local?.role==='spectator'?'PvP Spectator':'PvP Match'):'PvP Lobby')+' · Grandis Legacy';
  if(document.title!==title)document.title=title;
}
function onSnapshot(msg,opts={}){
  syncPvpTabTitle(msg);
  const previousSnapshot=state.snapshot,prevStatus=match()?.status||'setup',prevRev=Number(match()?.revision||0);if(msg?.match?.status==='setup')primeEarlyBattleFeedback(previousSnapshot,msg);state.snapshot=msg;state.connected=true;if(msg.local?.role==='player')state.idleNotice='';
  confirmImportedDeckFromSnapshot(msg);
  if(msg.local?.seatToken){state.seatToken=msg.local.seatToken;persistSession('seat',state.seatToken)}
  if(msg.local?.role==='spectator'&&preparedDeck&&preparedDeckAttempted){cancelPendingDeckImport();preparedDeckAttempted=false;}
  if(msg.local?.role){state.role=msg.local.role;window.GL_PVP_LOCAL_ROLE=state.role;persistSession('role',state.role)}
  if(!preparedDeck&&msg.local?.customDeck){state.customDeck=clone(msg.local.customDeck);state.customDeckName=msg.local.deckName||state.customDeck?.display_name||state.customDeck?.deck_name||'Imported Deck';state.deckKey='';state.formation=msg.local.formation||baseFormation(state.customDeck);persist('custom',JSON.stringify(state.customDeck));persist('customName',state.customDeckName);persist('deck','')}
  else if(!preparedDeck&&msg.local?.deckKey){state.deckKey=msg.local.deckKey;state.customDeck=null;state.customDeckName='';state.formation=msg.local.formation||state.formation;persist('deck',state.deckKey);persist('custom','');persist('customName','')}
  else if(!preparedDeck&&msg.local?.hasDeck&&msg.local?.deckName&&!state.customDeck){state.deckKey='';state.customDeckName=msg.local.deckName;state.formation=msg.local.formation||state.formation}
  if(['coin-flip','coin-result','started','finished'].includes(msg?.match?.status)){
    window.GL_PVP_LOBBY_CONTROLS.close();
    if(msg.match.status==='coin-flip'&&startupPerf.startClickAt){
      startupPerf.coinSnapshotMs=Math.round(perfNow()-startupPerf.startClickAt);
      reportStartupPerf('START click to coin snapshot',startupPerf.coinSnapshotMs);
    }
    ensureBattleFrame();toBattle(msg);return;
  }
  // A prewarmed iframe must survive ordinary setup/READY room snapshots;
  // dispose it on UNREADY/spectate or when returning from an active match.
  if(battleFrame&&(!battleFrameWarm||!canWarmBattleFrame()))removeBattleFrame();
  renderLobby();syncPresentation(prevStatus,opts);syncSetupSelection();notify();
  if(!presentation()&&msg.match?.status!=='setup')setTimeout(()=>syncPresentation(prevStatus),80);
}
function recoverBuildMismatch(){
  if(state.fatalBuildMismatch)return;state.fatalBuildMismatch=true;state.connected=false;state.connectionError='PvP Website and backend build IDs differ. Verify deployment of the matching PvP backend and refresh.';clearIntent('PvP Website/backend build mismatch.');
  try{const k='grandis_legacy_pvp_build_reload',seen=sessionStorage.getItem(k);if(seen!==BUILD_ID){sessionStorage.setItem(k,BUILD_ID);const u=new URL(location.href);u.searchParams.set('_glbuild',Date.now().toString(36));location.replace(u.toString());return}}catch{}
  renderLobby();
}
function connect(force=false){
  if(state.fatalBuildMismatch)return;
  if(force&&preparedDeck){cancelPendingDeckImport();preparedDeckAttempted=false;}
  if(state.sessionInvalid&&force){forkConnectionIdentity();state.connectionError=''}
  if(state.sessionInvalid&&!force)return;
  if(state.ws&&!force&&(state.ws.readyState===WebSocket.OPEN||state.ws.readyState===WebSocket.CONNECTING))return;
  clearReconnectTimer();
  if(state.ws)try{state.ws.close(4000,'rejoin')}catch{}
  let ws;try{ws=new WebSocket(wsUrl())}catch{scheduleReconnect();return}state.ws=ws;
  ws.onopen=()=>{if(state.ws!==ws)return;state.connected=true;setBattleTransportOnline(true);state.connectionError='';state.sessionInvalid=false;state.reconnectDelay=1200;startHeartbeat();if(!battleFrame||battleFrameWarm)renderLobby();publishConnection()};
  ws.onclose=ev=>{if(state.ws!==ws)return;setBattleTransportOnline(false);clearHeartbeat();state.connected=false;state.rttMs=null;if(battleFrameWarm)removeBattleFrame();publishConnection();clearIntent('Connection closed before the authoritative action completed.');const code=Number(ev?.code||0);
    if(code===4003){recoverBuildMismatch();return}
    if(code===4002){state.role='spectator';state.seatToken='';persistSession('role','spectator');persistSession('seat','');renderLobby();scheduleReconnect(250);return}
    if(code===4006){/* Another tab/page took over this exact seat session. Fork this tab into a fresh player identity instead of fighting for the same socket forever. */forkConnectionIdentity();state.role='player';persistSession('role','player');state.connectionError='';renderLobby();scheduleReconnect(250);return}
    if(code===4004){/* This tab does not own the stored seat token. Treat it as a new tab/player session, never as a retry of the protected seat. */forkConnectionIdentity();state.role='player';persistSession('role','player');state.connectionError='';renderLobby();scheduleReconnect(250);return}
    if(code===4001){state.sessionInvalid=true;state.connectionError='Connection was rejected. Reconnect to retry with a fresh tab session.';renderLobby();return}
    state.connectionError='Cannot connect to the PvP service via WebSocket. Verify backend /health, active WSS hostname, and matching build ID.';
    if(!battleFrame)renderLobby();scheduleReconnect();
  };
  ws.onerror=()=>{if(state.ws!==ws)return;state.connected=false;publishConnection();if(battleFrameWarm)removeBattleFrame();if(!battleFrame)renderLobby()};
  ws.onmessage=ev=>{if(state.ws!==ws)return;let m;try{m=JSON.parse(ev.data)}catch{return}
    if(m.type==='snapshot')onSnapshot(m,{force:!!m.forceImport});
    else if(m.type==='intent-result'){
      if(battleFrame&&!battleFrameWarm){if(m.snapshot){state.snapshot=m.snapshot;syncPvpTabTitle(m.snapshot)}toBattle(m);return}
      const result=ensureIntentChannel().handleResult(m);
      if(m.snapshot)onSnapshot(m.snapshot,{force:true});
      if(!result.matched&&m.ok===false)intentError(m.message||'Authoritative PvP request failed.');
    }
    else if(m.type==='intent-ack'){/* Legacy rolling-deploy compatibility only. v3.80.16 completes actions with intent-result + snapshot. */}
    else if(m.type==='error'){if(pendingDeckImport&&['REQUEST_REJECTED','DECK_INVALID','CLIENT_BUILD_MISMATCH'].includes(String(m.code||''))){cancelPendingDeckImport();reportDeckImportStatus('error','Import rejected by server: '+String(m.message||'Unknown error'));}if(battleFrame&&!battleFrameWarm){if(m.snapshot){state.snapshot=m.snapshot;syncPvpTabTitle(m.snapshot)}toBattle(m);return}const message=String(m.message||'Authoritative PvP request failed.');if(m.code==='CLIENT_BUILD_MISMATCH'||/CLIENT_BUILD_MISMATCH/.test(message)){recoverBuildMismatch();return}if(m.code==='SEAT_TOKEN_MISMATCH'){/* close code 4004 will fork this tab into a fresh session */state.connectionError='Seat session changed. Opening a fresh tab session…'}clearIntent(message);console.warn('[PvP]',m.code,message);if(m.snapshot)onSnapshot(m.snapshot,{force:true});else{renderLobby();window.GL_GAME_UI?.render?.()}}
    else if(m.type==='idle-timeout'){if(battleFrame)toBattle(m);state.idleNotice=String(m.message||'');if(m.scope==='lobby'){state.role='spectator';state.seatToken='';persistSession('role','spectator');persistSession('seat','')}renderLobby();}
    else if(m.type==='pong'){if(battleFrame)toBattle(m);const sent=Number(m.clientTime||state.pingSentAt||0);if(sent>0){const rtt=Math.max(0,Date.now()-sent);state.rttMs=state.rttMs==null?rtt:Math.round(state.rttMs*.65+rtt*.35)}state.peerConnections.clear();for(const row of (m.connections||[])){if(Number.isFinite(Number(row?.seat)))state.peerConnections.set(Number(row.seat),{connected:!!row.connected,rttMs:Number.isFinite(Number(row.rttMs))?Number(row.rttMs):null})}publishConnection()}
    else console.warn('[PvP] Unknown server message',m)
  };
}

function chooseCoin(choice){return send('choose-coin-flip',{choice:String(choice).toUpperCase()})}
function coinPresented(){return send('coin-presented')}
function confirmCoin(){return send('confirm-coin-flip')}
function startMatch(){
  startupPerf.startClickAt=perfNow();startupPerf.coinSnapshotMs=null;
  if(battleFrameWarm&&battleReady)reportStartupPerf('Battlefield prewarmed (ready before START)',0);
  try{sessionStorage.setItem('gl_pvp_net_rc6_start_click_at',String(Date.now()))}catch{}
  return send('start-match');
}
function surrender(){const m=match();return send('surrender-match',{baseRevision:Number(m?.revision||0),clientActionId:state.clientId+'.surrender.'+ACTION_NONCE+'.'+(++state.intentSeq)})?{ok:true,pending:true}:{ok:false,error:'WebSocket unavailable.'}}
function returnToLobby(){return send('return-to-lobby')?{ok:true,pending:true}:{ok:false,error:'WebSocket unavailable.'}}

// Lobby-only boundary: never load or execute a Season 1/0 gameplay engine in the
// room. The authoritative RC34 battle is loaded only after /battle/ navigation.
function setDeck(key){if(!starterDeck(key))return;cancelPendingDeckImport();reportDeckImportStatus('', '');state.customDeck=null;state.customDeckName='';state.deckKey=key;state.rank=1;state.formation=baseFormation(starterDeck(key));if(local()?.role!=='player'){savePreparedDeck();renderLobby();return;}clearPreparedDeck();persist('deck',key);persist('custom','');persist('customName','');if(state.connected)send('set-deck',{deckKey:key,formation:currentFormation()});renderLobby()}
// VS AI RC36 Deck Builder v1.58 Card Review, including HERO LINEAGES footer.
// The lobby uses a read-only 55-card source-authoritative catalog: no AI/game engine.
let lobbyReviewProgressionIds=[];
let lobbyReviewOverlay=null;
function ensureLobbyReview(){
  if(lobbyReviewOverlay)return lobbyReviewOverlay;
  const el=document.createElement('div');el.className='gl-card-review-overlay';el.id='pvpS0CardPreview';
  el.innerHTML='<section class="gl-card-review-panel" role="dialog" aria-modal="true" aria-label="Card Review"><div class="gl-card-review-body"></div></section>';
  document.body.appendChild(el);
  el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.gl-card-review-close'))closeS0CardPreview()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el.classList.contains('open'))closeS0CardPreview()});
  window.addEventListener('message',e=>{
    const frame=el.querySelector('.gl-db158-review-frame');
    if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return;
    if(e.data?.kind==='GL_S0_REVIEW_CLOSE'){closeS0CardPreview();return}
    if(e.data?.kind==='GL_S0_REVIEW_RANK'&&el.classList.contains('open')){
      const next=String(e.data.cardId||'');
      if(lobbyReviewProgressionIds.includes(next))openS0CardPreview(next,{keepLobbyLineage:true});
    }
    if(e.data?.kind==='GL_S0_REVIEW_FIT'&&el.classList.contains('open')){
      const h=Number(e.data.height);
      if(Number.isFinite(h)&&h>100){
        const root=document.documentElement,mobile=root.classList.contains('gl-pvp-mobile-desktop');
        const logicalHeight=mobile?Math.min(590,parseFloat(root.style.getPropertyValue('--gl-pvp-mobile-height'))||545):window.innerHeight;
        frame.style.setProperty('height',Math.min(Math.ceil(h),Math.max(250,logicalHeight-20))+'px','important');
      }
    }
  });
  lobbyReviewOverlay=el;return el;
}
function closeS0CardPreview(){
  lobbyReviewProgressionIds=[];
  if(lobbyReviewOverlay)lobbyReviewOverlay.classList.remove('open'); // retain the iframe renderer and loaded CSS
}
function openS0CardPreview(cardId,options=null){
  if(!cardId)return;
  const el=ensureLobbyReview(),body=el.querySelector('.gl-card-review-body');
  if(options?.lobbyLineageIds)lobbyReviewProgressionIds=options.lobbyLineageIds.slice(0,3);
  else if(!options?.keepLobbyLineage)lobbyReviewProgressionIds=[];
  if(!window.GL_DB158_REVIEW?.mount?.(body,cardId,lobbyReviewProgressionIds)){
    body.innerHTML='<button type="button" class="gl-card-review-close">Close</button><img class="gl-card-review-image" src="'+esc(localCardArt(cardId))+'" alt="'+esc(cardName(cardId))+'">';
  }
  el.classList.add('open');
}
function swapFormation(a,b){if(local()?.role==='player'&&(preparedDeck||pendingDeckImport))return;const lanes=['LEFT','CENTER','RIGHT'],f=currentFormation(),x=lanes[a],y=lanes[b];if(!x||!y)return;[f[x],f[y]]=[f[y],f[x]];state.formation=f;if(local()?.role!=='player'){savePreparedDeck();renderLobby();return;}if(state.customDeck)send('set-deck',{customDeck:state.customDeck,deckName:state.customDeckName,formation:f});else send('set-deck',{deckKey:state.deckKey,formation:f});renderLobby()}
function closeProgression(){document.getElementById('pvpHeroProgressionModal')?.remove()}
function openProgression(rankOne){
  const ids=heroProgressionIds(currentDeck(),rankOne);
  openS0CardPreview(ids[0]||rankOne,{lobbyLineageIds:ids});
}
/* The Hero Preview and Formation controls follow the native RC32 VS AI
 * setupFormationCard()/deckSetupSide() component (source: app.bundle.js).
 * The S1 lobby only supplies the surrounding shell and multiplayer seat UI.
 * All card IDs/ranks/formations are calculated from Season 0 deck data. */
function formationHtml(){
  const deck=currentDeck(),formation=currentFormation(),lanes=['LEFT','CENTER','RIGHT'],parts=[];
  lanes.forEach((lane,i)=>{
    const rankOne=formation[lane]||'',id=heroAtRank(deck,rankOne);
    parts.push('<article class="formation-card"><button type="button" data-pvp-progression="'+esc(rankOne)+'" aria-label="View '+esc(lane)+' Hero Progression"><img draggable="false" decoding="async" data-showcase-card-id="'+esc(id)+'" src="'+esc(cardSrc(id))+'" alt="'+esc(cardName(id))+'"></button><span class="formation-position">'+esc(lane.charAt(0)+lane.slice(1).toLowerCase())+'</span></article>');
    if(i<lanes.length-1)parts.push('<button class="vsai-v643-swap-button" type="button" data-swap-left="'+i+'" data-swap-right="'+(i+1)+'" aria-label="Swap '+lane+' and '+lanes[i+1]+'"><img src="/engine/assets/lobby/Swap.png" alt="" draggable="false" aria-hidden="true"></button>');
  });
  return parts.join('');
}
function seatHtml(n){const p=(state.snapshot?.players||[]).find(x=>Number(x.seat)===n),online=!!p?.connected,me=local(),canKick=n===2&&p&&Number(me?.seat)===1&&match()?.status==='setup';return'<article class="pvp-v260-seat"><div><span>Player '+n+'</span><strong>'+esc(p?.name||'Empty')+'</strong></div><p class="'+(online?'online':'')+'"><i></i>'+esc(p?(online?'online':'offline'):'offline')+(p?.ready?' · READY':'')+'</p>'+(canKick?'<button class="pvp-seat-kick" type="button" data-kick-seat="2" aria-label="Kick Player 2"><img src="assets/lobby/exit.png" alt=""></button>':'')+'</article>'}
function ensureLobby(){
  if($('pvpSetupOverlay'))return;const wrap=document.createElement('div');wrap.id='pvpSetupOverlay';wrap.className='pvp-v260-lobby open';
  wrap.innerHTML='<div class="pvp-v260-page"><header class="pvp-v260-topbar gl-site-app-header"><a id="pvpHomeLogo" class="pvp-v260-logo gl-site-brand" href="/" aria-label="Back to Grandis Legacy home"><img class="gl-site-brand-img" src="/assets/site/web-s0/logo-transparent.webp" alt="Grandis Legacy"></a><div class="pvp-v260-heading gl-site-app-title"><h1>PVP LOBBY</h1></div><button id="pvpHeaderMenu" type="button" aria-expanded="false" aria-controls="pvpHeaderNav">Menu &#9776;</button><nav id="pvpHeaderNav" class="pvp-v260-app-links gl-site-app-nav gl-site-nav-v2 gl-lobby-website-links" aria-label="Other Grandis Legacy games"><a class="gl-site-nav-btn gl-site-nav-btn--outline" href="/deck-builder/">Deck Builder</a><a class="gl-site-nav-btn gl-site-nav-btn--primary" href="/vs-ai/">VS AI Lobby</a></nav></header><main class="pvp-v260-layout"><section class="pvp-v260-panel pvp-v260-deck-panel"><div class="pvp-v260-picker"><label id="pvpDeckPickerLabel" for="pvpDeckPickerButton">Choose a Deck</label><div class="pvp-v260-select"><select id="pvpSetupDeck" hidden aria-hidden="true" tabindex="-1"></select><button id="pvpDeckPickerButton" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="pvpDeckPickerOptions" aria-labelledby="pvpDeckPickerLabel pvpDeckPickerText"><span id="pvpDeckPickerText"></span></button><div id="pvpDeckPickerOptions" role="listbox" aria-labelledby="pvpDeckPickerLabel" hidden></div></div><div class="pvp-v260-import-area"><input id="pvpImportDeckInput" type="file" accept="application/json,.json" hidden><button id="pvpImportDeckButton" class="pvp-v260-btn pvp-v260-gold pvp-v260-import-button" type="button">Import Deck</button></div></div><div id="pvpLoadedDeckStatus" class="pvp-v260-status pvp-v260-import-status"></div><div class="pvp-v260-title"><h2 id="pvpDeckTitle">Starter Deck</h2></div><div class="pvp-v260-showcase"><div class="pvp-v260-formation-wrap"><div id="pvpFormationPreview" class="vsai-v643-formation-grid clean-hero-preview"></div><div class="vsai-v643-rank-control"><button id="pvpRankPrev" type="button">‹</button><strong id="pvpRankLabel">RANK I</strong><button id="pvpRankNext" type="button">›</button></div></div><aside class="pvp-v260-summary"><h3>YOUR DECK</h3><dl id="pvpDeckStats"></dl></aside></div></section><aside class="pvp-v260-panel pvp-v260-room-panel"><h2>MATCH PANEL</h2><label class="pvp-v260-label" for="pvpSetupName">PLAYER NAME</label><div class="pvp-v260-name"><input id="pvpSetupName" maxlength="25" placeholder="Your player name" autocomplete="off" enterkeyhint="done"><button id="pvpNameEditTrigger" type="button" aria-label="Edit player name"></button><span id="pvpNameStateIcon" class="pvp-v260-name-icon"></span></div><div class="pvp-v260-actions"><button id="pvpSetupSpectatorButton" class="pvp-v260-btn pvp-v260-outline pvp-v260-gold-outline" type="button">SPECTATE</button><button id="pvpSetupReadyButton" class="pvp-v260-btn pvp-v260-gold" type="button">READY</button></div><div class="pvp-v260-divider"></div><div id="pvpSetupPeople" class="pvp-v260-seats"></div><div id="pvpSetupHint" class="pvp-v260-message"></div><div class="pvp-v260-room-footer"><button id="pvpSetupStartButton" class="pvp-v260-btn pvp-v260-gold" type="button" disabled>START MATCH</button><button id="pvpSetupReconnectButton" class="pvp-v260-btn pvp-v260-outline pvp-v260-gold-outline" type="button">RECONNECT</button></div></aside></main></div>';
  document.body.appendChild(wrap);$('pvpHomeLogo').href=CFG.homeUrl||'https://grandislegacytcg.web.id/';
  const headerMenu=$('pvpHeaderMenu'),headerNav=$('pvpHeaderNav');
  if(headerNav&&headerMenu){
  headerNav.querySelector('a:first-child').href=CFG.deckBuilderUrl||'/deck-builder/';headerNav.querySelector('a:last-child').href=CFG.vsAiUrl||'/vs-ai/';
  const closeHeaderMenu=()=>{headerMenu.setAttribute('aria-expanded','false');headerNav.classList.remove('gl-pvp-menu-open')};
  headerMenu.onclick=()=>{const open=headerMenu.getAttribute('aria-expanded')!=='true';headerMenu.setAttribute('aria-expanded',String(open));headerNav.classList.toggle('gl-pvp-menu-open',open)};
  wrap.addEventListener('click',e=>{if(!e.target.closest('#pvpHeaderMenu,#pvpHeaderNav'))closeHeaderMenu()});
  wrap.addEventListener('keydown',e=>{if(e.key==='Escape')closeHeaderMenu()});}
  wrap.onclick=e=>{const k=e.target.closest?.('[data-kick-seat="2"]');if(k){send('kick-seat-2');return}const p=e.target.closest?.('[data-pvp-progression]');if(p)openProgression(p.dataset.pvpProgression)};
  // VS AI RC40 M01, adapted to PvP's native single-deck lobby. Desktop
  // import/select remain untouched; handset hamburger is presentation-only.
  const commitName=value=>{const n=safeName(value);if(!n||!wrap.classList.contains('open')||(match()?.status&&match().status!=='setup'))return false;if(n!==state.name){state.name=n;try{localStorage.setItem(STORE.name,n)}catch{};send('rename',{name:n});renderLobby()}return true};
  $('pvpSetupName').onblur=()=>commitName($('pvpSetupName').value);
  $('pvpSetupName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('pvpSetupName').blur()}};
  window.GL_PVP_LOBBY_CONTROLS.attach(wrap,{commitName,getName:()=>state.name});
  $('pvpSetupDeck').onchange=e=>setDeck(e.target.value);$('pvpRankPrev').onclick=()=>{state.rank=Math.max(1,state.rank-1);renderLobby()};$('pvpRankNext').onclick=()=>{state.rank=Math.min(3,state.rank+1);renderLobby()};
  $('pvpSetupReadyButton').onclick=()=>send('ready',{ready:!local()?.ready});$('pvpSetupSpectatorButton').onclick=()=>{state.role=local()?.role==='spectator'?'player':'spectator';persistSession('role',state.role);send('switch-role',{role:state.role})};$('pvpSetupStartButton').onclick=startMatch;$('pvpSetupReconnectButton').onclick=()=>connect(true);$('pvpImportDeckButton').onclick=()=>$('pvpImportDeckInput').click();
  $('pvpImportDeckInput').onchange=e=>{
    const input=e.target,f=input.files?.[0];
    // Reset BEFORE FileReader finishes so selecting the same filename twice
    // always emits a new change event (including a newly exported JSON file).
    input.value='';if(!f)return;
    const epoch=++importRequestEpoch;
    reportDeckImportStatus('pending','READING DECK…');
    const reader=new FileReader();
    reader.onload=()=>{
      if(epoch!==importRequestEpoch)return;
      try{commitImportedDeckFromFile(JSON.parse(String(reader.result||'')),f.name)}
      catch(err){reportDeckImportStatus('error','Import failed: '+String(err.message||err))}
    };
    reader.onerror=()=>{if(epoch===importRequestEpoch)reportDeckImportStatus('error','Could not read the selected JSON file.')};
    reader.readAsText(f);
  };
}
function syncLobbyScale(){const wrap=$('pvpSetupOverlay');wrap?.style.removeProperty('--pvp-lobby-scale')}
const BATTLE_PREFETCH=[
  '/pvp/battle/engine/js/static-data.js','/pvp/battle/engine/shared-app/app.bundle.js',
  '/pvp/battle/engine/js/runtime-authority.js','/pvp/battle/shared-app/app-runtime.js',
  '/pvp/battle/engine/shared-ui/battlefield-ui.js'
];
let battlePrefetchStarted=false;
function isConstrainedMobile(){
  if(typeof navigator==='undefined')return false;
  const memory=Number(navigator.deviceMemory||0);
  // Unknown memory on iOS is not permission to allocate another engine.
  const handheld=Number(navigator.maxTouchPoints||0)>0||
    !!globalThis.matchMedia?.('(pointer: coarse)')?.matches;
  return handheld||(memory>0&&memory<=4)||!!navigator.connection?.saveData;
}
function canWarmBattleFrame(){
  return state.connected&&state.snapshot?.match?.status==='setup'&&
    local()?.role==='player'&&!!local()?.ready&&
    document.visibilityState!=='hidden'&&
    // Do not allocate a second heavyweight DOM during an open card preview.
    !document.getElementById('pvpS0CardPreview')?.classList?.contains('open')&&
    !isConstrainedMobile()&&
    // Until both decks are READY, the expensive warmframe has no imminent user.
    (state.snapshot?.players||[]).length===2&&
    state.snapshot.players.every(p=>p.ready&&p.hasDeck&&p.connected);
}
function scheduleWarmBattleFrame(){
  if(battleFrame||battleWarmScheduled||!canWarmBattleFrame())return;
  battleWarmScheduled=true;
  // Initial deck rendering and lobby controls get the first paint; large
  // engine parse happens in the following idle window, never synchronously
  // inside JOIN / READY / START handlers.
  const schedule=window.requestIdleCallback||((cb)=>setTimeout(cb,800));
  schedule(()=>{
    battleWarmScheduled=false;
    if(!battleFrame&&canWarmBattleFrame())ensureBattleFrame({warm:true});
  },{timeout:2400});
}
function prefetchBattlefieldWhenReady(){
  if(battlePrefetchStarted||!local()?.ready||document.visibilityState==='hidden')return;
  battlePrefetchStarted=true;
  const schedule=window.requestIdleCallback||((cb)=>setTimeout(cb,100));
  schedule(()=>{
    if(!document.head)return;
    // Phone / data-saver: cache only the smaller bootstrap, not 9 MB of JS.
    const files=isConstrainedMobile()?BATTLE_PREFETCH.slice(2):BATTLE_PREFETCH;
    for(const href of files){
      const link=document.createElement('link');link.rel='prefetch';link.as='script';link.href=href+'?v='+encodeURIComponent(BUILD_ID);
      document.head.appendChild(link);
    }
  },{timeout:1500});
}
let lobbyLastDeckVisualKey='',lobbyLastDeckPickerKey='';
function renderLobby(){
  ensureLobby();syncLobbyScale();const active=['coin-flip','coin-result','opening','started','finished'].includes(match()?.status),wrap=$('pvpSetupOverlay');wrap.classList.toggle('open',!active);if(active){window.GL_PVP_LOBBY_CONTROLS.close();return;}
  const keys=optionKeys(),meNow=local();if(state.deckKey&&!starters()[state.deckKey]){state.deckKey="";state.formation=null;persist("deck","")}if(!state.deckKey&&!state.customDeck&&!meNow?.hasDeck&&keys[0]){state.deckKey=keys[0];state.formation=baseFormation(starterDeck(keys[0]));persist('deck',state.deckKey);if(state.connected&&meNow?.role==='player')send('set-deck',{deckKey:state.deckKey,formation:state.formation})}
  const sel=$('pvpSetupDeck'),serverCustom=!!(meNow?.hasDeck&&!meNow?.deckKey&&!state.customDeck);
  const pickerKey=[state.deckKey,state.customDeckName,serverCustom?meNow?.deckName:'',!!state.customDeck].join('|');
  if(lobbyLastDeckPickerKey!==pickerKey){
    lobbyLastDeckPickerKey=pickerKey;
    sel.innerHTML=keys.map(k=>'<option value="'+esc(k)+'" '+(k===state.deckKey?'selected':'')+'>'+esc(starters()[k]?.label||k)+'</option>').join('')+((state.customDeck||serverCustom)?'<option selected value="">'+esc(state.customDeckName||meNow?.deckName||'Imported Deck')+'</option>':'');
  }
  window.GL_PVP_LOBBY_CONTROLS.syncDeck();
  const d=currentDeck(),formation=currentFormation();
  const heroIds=['LEFT','CENTER','RIGHT'].map(k=>formation[k]||'');
  // Full card IDs/quantities are part of the memo key so importing a different
  // custom deck with the same title/count never reuses stale Hero/Deck stats.
  const deckKey=JSON.stringify([state.deckKey,state.customDeckName,state.rank,heroIds,
    !!state.customDeck,(d?.main_deck||[]).map(c=>[c.card_id,Number(c.quantity||1)]),
    (d?.legacy_deck_expanded||[]).map(c=>c.card_id),d?.deck_name||d?.display_name||'']);
  if(lobbyLastDeckVisualKey!==deckKey){
    lobbyLastDeckVisualKey=deckKey;
    const stats=deckStats(d);
    if(d)preloadDeckAssets(d);
    $('pvpDeckTitle').textContent=deckTitle(d);
    $('pvpFormationPreview').innerHTML=formationHtml();
    $('pvpFormationPreview').querySelectorAll('[data-swap-left]').forEach(b=>b.onclick=()=>swapFormation(Number(b.dataset.swapLeft),Number(b.dataset.swapRight)));
    $('pvpRankLabel').textContent='RANK '+['I','II','III'][state.rank-1];
    $('pvpDeckStats').innerHTML='<div><dt>Heroes</dt><dd>'+stats.heroes+'</dd></div><div><dt>Legacies</dt><dd>'+stats.legacies+'</dd></div><div class="total legacy-total"><dt>Legacy Deck</dt><dd>'+(d?.legacy_deck_expanded?.length||0)+'</dd></div><div class="deck-section-start"><dt>Skills</dt><dd>'+stats.skills+'</dd></div><div><dt>Items</dt><dd>'+stats.items+'</dd></div><div><dt>Events</dt><dd>'+stats.events+'</dd></div><div class="total main-total"><dt>Main Deck</dt><dd>'+stats.main+'</dd></div>';
  }
  $('pvpSetupPeople').innerHTML=seatHtml(1)+seatHtml(2);if(document.activeElement!==$('pvpSetupName'))$('pvpSetupName').value=state.name||'';window.GL_PVP_LOBBY_CONTROLS.syncName(state.name);const me=local(),spec=me?.role==='spectator';prefetchBattlefieldWhenReady();scheduleWarmBattleFrame();$('pvpSetupReadyButton').textContent=me?.ready?'UNREADY':'READY';$('pvpSetupReadyButton').disabled=!state.connected||spec||!!preparedDeck||!!pendingDeckImport||!me?.hasDeck;$('pvpSetupSpectatorButton').textContent=spec?'JOIN AS PLAYER':'SPECTATE';$('pvpSetupStartButton').disabled=!!preparedDeck||!!pendingDeckImport||!(me?.seat===1&&(state.snapshot?.players||[]).length===2&&(state.snapshot?.players||[]).every(p=>p.connected&&p.ready&&p.hasDeck));$('pvpSetupReconnectButton').textContent=state.sessionInvalid?'NEW SESSION':'RECONNECT';$('pvpSetupHint').textContent=state.idleNotice||(state.fatalBuildMismatch?'PvP Website/backend build mismatch. Deploy matching backend, then refresh.':state.connectionError||(!state.connected?'Connecting to PvP service…':spec?'Spectator mode is read-only. Both Hands remain hidden.':me?.seat===1?'Waiting for both players to be ready.':'Ready up when your deck is selected.'));const ic=$('pvpNameStateIcon');ic.className='pvp-v260-name-icon'+(spec?' spectate':me?.ready?' ready':'');
}
function boot(){
  document.addEventListener?.('visibilitychange',()=>{
    if(document.visibilityState==='hidden'&&battleFrameWarm)removeBattleFrame();
    else if(document.visibilityState==='visible'&&!battleFrame)scheduleWarmBattleFrame();
  },{passive:true});
  state.clientId=makeClientId();try{const u=new URL(location.href),explicitDeck=u.searchParams.get('deck')||'';state.name=safeName(u.searchParams.get('name')||stored('name')||'Player');state.role=(u.searchParams.get('role')||sessionStored('role')||'player')==='spectator'?'spectator':'player';state.seatToken=sessionStored('seat')||'';const rawCustom=localStorage.getItem(STORE.custom)||'';if(rawCustom&&!explicitDeck){try{state.customDeck=JSON.parse(rawCustom);state.customDeckName=localStorage.getItem(STORE.customName)||state.customDeck?.display_name||state.customDeck?.deck_name||'Imported Deck';state.formation=baseFormation(state.customDeck)}catch{persist('custom','');persist('customName','')}}state.deckKey=explicitDeck||(!state.customDeck?stored('deck'):'')||'';if(!explicitDeck)restorePreparedDeck();else clearPreparedDeck()}catch{}persist('name',state.name);persistSession('role',state.role);window.GL_PVP_LOCAL_ROLE=state.role;installImageDecodeGuard();installActivityTracking();ensureLobby();renderLobby();window.addEventListener('resize',syncLobbyScale,{passive:true});connect(false)}

window.GL_PVP_HOST={version:VERSION,buildId:BUILD_ID,getSnapshot:()=>state.snapshot,subscribe(fn){state.listeners.add(fn);return()=>state.listeners.delete(fn)},sendIntent,sendIntentBatch,startMatch,chooseCoin,chooseTurnOrder:order=>send('choose-turn-order',{order}),coinPresented,confirmCoin,matchClock,surrender,returnToLobby,identity,reconnect:()=>connect(true),getConnection:()=>({connected:state.connected,buildMismatch:state.fatalBuildMismatch,rttMs:Number.isFinite(Number(state.rttMs))?Number(state.rttMs):null,peers:[...state.peerConnections.entries()].map(([seat,v])=>({seat,...v}))})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
