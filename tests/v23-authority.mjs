import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {isCompletedOpponentManaContinuation} from '../server/commit-semantics.mjs';
import {annotatePlayerHistoryEffects,stripPrivateHistoryEffectsForSpectator} from '../server/pvp-history-effects.mjs';

const source = readFileSync(resolve('server/headless-rc32.mjs'), 'utf8');
const anchor = '  /** A verified seat may concede without turn/response ownership. */';
assert(source.includes(anchor), 'Fixture injection boundary moved');
const injected = source
  .replace("import {PvpCombatPresentationLedger} from './combat-presentation.mjs';", `import {PvpCombatPresentationLedger} from '${pathToFileURL(resolve('server/combat-presentation.mjs')).href}';`)
  .replace("import {PvpDiscardPresentationLedger} from './discard-presentation.mjs';", `import {PvpDiscardPresentationLedger} from '${pathToFileURL(resolve('server/discard-presentation.mjs')).href}';`)
  .replace("import {isCompletedOpponentManaContinuation} from './commit-semantics.mjs';", `import {isCompletedOpponentManaContinuation} from '${pathToFileURL(resolve('server/commit-semantics.mjs')).href}';`)
  .replace(anchor, `  injectTestFixture(s){this.#canonical=structuredClone(s);this.#bridgeSeat=null;this.#bridgeRevision=-1;}\n  testPaymentPreview(seat,draft){this.#restore(seat);return structuredClone(this.#context.GL_GAME_ENGINE.getPvpCalculatedPaymentPresentation(draft));}\n  testPublicDetail(side,id,journal){return structuredClone(this.#context.GL_GAME_ENGINE.getPublicCardPlayedDetail(side,id,journal,{localSide:'PLAYER'}));}\n${anchor}`);
const {Season0HeadlessAuthority:Authority} = await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(injected));
const root=join(process.cwd(),'public/battle');
const startingKeys={1:'s0_starter_03_red_white',2:'s0_starter_01_blue_red'};


const {viewerSafeBoard,assertViewerSafeBoard}=await import('../server/viewer-safe.mjs');
function projectedBoard(a,seat){
 const b=viewerSafeBoard(a._viewForMaskingOnly(seat),{seat,revision:a.revision,secret:Buffer.alloc(32)});
 b.appState.presentationEvents=[...b.appState.presentationEvents,...a.combatPresentationForSeat(seat),...a.discardPresentationForSeat(seat)].slice(-160);
 annotatePlayerHistoryEffects(b);assertViewerSafeBoard(b);return b;
}
const uiSource=readFileSync(join(root,'shared-app/app-runtime.js'),'utf8');
const adapterStart=uiSource.indexOf('function pvpCanonicalPlayedEvent('),adapterEnd=uiSource.indexOf('function openPlayedDetail(',adapterStart);
assert(adapterStart>=0&&adapterEnd>adapterStart);
const adapterSource=uiSource.slice(adapterStart,adapterEnd);
function detailFor(a,b,owner,cardId){
 const journal=Object.entries(b.appState.pvpActionEventsBySide).flatMap(([side,events])=>events.map(e=>({...e,side})));
 const event=journal.find(e=>e.side===owner&&e.card_id===cardId&&e.label!=='CAST');assert(event,'Card Played event not found '+cardId);
 const adapt=vm.runInNewContext(adapterSource+';pvpCanonicalPlayedEvent',{cv:id=>a.getCardForQA(id)});
 const result=a.testPublicDetail(owner,event.id,journal.map(adapt).filter(Boolean));assert(result?.html,'Shared formatter produced no detail');return {event,html:result.html};
}
function assertManaPlayed(a,seat,spec,expected){
 for(const viewer of [1,2]){
  const owner=viewer===seat?'PLAYER':'AI',b=projectedBoard(a,viewer);
  const {event,html}=detailFor(a,b,owner,spec.id);
  assert.deepEqual((event.mana_results||[]).map(x=>[x.mode,x.removed_count,x.gained_count,x.mana_debt_added]),expected,'Committed typed resources projected in both seats');
  if(expected.length){
   assert(html.includes('Mana Burn'),'Card Played actual Burn absent: '+html);
   if(expected.some(x=>x[0]==='STEAL'))assert(html.includes('Mana Steal')&&html.includes('Gained'),'Card Played Steal gain absent');
   if(expected.some(x=>x[3]>0))assert(html.includes('Mana Debt +'),'Card Played debt missing');
   assert(!JSON.stringify(event.mana_results).includes('class_name')&&!JSON.stringify(event.mana_results).includes('-lucien-'));
   const receipts=(event.effect_results||[]).filter(x=>x.kind==='MANA_REMOVAL');
   if(viewer===seat)assert.equal(receipts.length,0,'Attacker must not receive recipient-only shard colors');
   else assert.equal(receipts.length,expected.filter(x=>x[1]>0||x[3]>0).length,'Each committed removal/debt has its exact recipient receipt');
  }else assert(!html.includes('Mana Burn'),'Dodge must not display committed resource result');
  const spectator=structuredClone(b);stripPrivateHistoryEffectsForSpectator(spectator);
  const spectDetail=detailFor(a,spectator,owner,spec.id);
  assert.deepEqual(spectDetail.event.mana_results,event.mana_results,'Spectator preserves numeric outcomes');
  assert(!spectDetail.event.effect_results,'Spectator never receives recipient-only shard receipt');
 }
}

for(const seat of [1,2])for(const rank of [2,3])for(const use of [false,true]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai';
 s.turn=side;s.phase='Draw';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=true;
 Object.assign(s[prefix+'Heroes'].LEFT,{card_id:rank===2?'S0-CLE-H008':'S0-CLE-H009',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 // Fixture has no other optional Draw Hero, a known draw followed by top three/five.
 for(const lane of ['CENTER','RIGHT'])Object.assign(s[prefix+'Heroes'][lane],{card_id:'S0-WAR-H001',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 const head='S0-WAR-002',top=['S0-CLE-026','S0-MAG-001','S0-CLE-027','S0-ARC-026','S0-THF-001'],tail=['S0-WAR-001','S0-EVT-001'];
 s[prefix+'Deck']=[head,...top,...tail];s[prefix+'Hand']=[];s[prefix+'Discard']=[];s[prefix+'ManaPoolCards']=[];s[seat===1?'mana':'aiMana']=0;s[seat===1?'manaRegen':'aiManaRegen']=2;
 a.injectTestFixture(raw);
 const view=(i)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(i),{seat:i,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 a.applyIntent(seat,'acknowledgePvpTurnStart',[]);
 const expected=top.slice(0,rank===2?3:5);
 assert.equal(view(seat).phase,'Draw');assert.equal(view(seat).pending.type,'s0_bard_draw_choice');assert(!view(seat).pending.revealed_ids);
 assert.equal(a._canonicalForServerOnly().appState[prefix+'ManaPoolCards'].length,0,'Mana waits behind Bard');
 assert.deepEqual(a._canonicalForServerOnly().appState[prefix+'Hand'],[head],'Mandatory Draw already committed');
 assert.throws(()=>a.applyIntent(3-seat,'activateS0BardDrawChoice',[]));
 if(use){
  a.applyIntent(seat,'activateS0BardDrawChoice',[]);
  assert.deepEqual(view(seat).pending.revealed_ids,expected);
  assert(view(3-seat).pending.private_masked);assert(!view(3-seat).pending.revealed_ids);
  assert.deepEqual(view(seat).pending.revealed_ids,expected,'Reconnect read must preserve choice');
  assert.throws(()=>a.applyIntent(seat,'activateS0BardDrawChoice',[]));
  assert.throws(()=>a.applyIntent(seat,'cancelAndSkipBardDrawChoice',[]));
  assert.throws(()=>a.applyIntent(seat,'toggleS0BardDrawIndex',[1]));
  a.applyIntent(seat,'toggleS0BardDrawIndex',[0]);
  a.applyIntent(seat,'commitS0BardDrawChoice',[false]);
 }else a.applyIntent(seat,'cancelAndSkipBardDrawChoice',[]);
 const after=a._canonicalForServerOnly().appState;
 assert.equal(after.phase,'Deploy');assert.equal(after.pending,null);
 assert.equal(after[prefix+'ManaPoolCards'].length,2,'Mana Regen once after NO or Confirm');
 assert.deepEqual(after[prefix+'Deck'],use?[...top.slice(expected.length),...tail,...expected.slice(1)]:[...top,...tail]);
 assert.deepEqual(after[prefix+'Discard'],use?['S0-CLE-026']:[]);
 assert.throws(()=>a.applyIntent(seat,'beginActivatedHeroAbility',['PLAYER','LEFT','v23_bard']));
 console.log('PASS '+(rank===2?'Bard':'Maestro')+' Draw, '+(use?'YES':'NO')+', privacy, once per turn and mana seat',seat);
}
for(const seat of [1,2]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai',other=seat===1?'ai':'player',otherSide=seat===1?'AI':'PLAYER';
 s.turn=side;s.phase='Battle';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=true;
 Object.assign(s[prefix+'Heroes'].CENTER,{card_id:'S0-THF-H006',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 Object.assign(s[other+'Heroes'].CENTER,{card_id:'S0-MAG-H009',hp:100,maxHp:100,exhausted:false,statuses:[{name:'Poison',duration:5}],attachments:[null,null]});
 s[prefix+'Hand']=['S0-THF-019'];s[other+'Hand']=['S0-MAG-030'];s[otherSide==='PLAYER'?'racial':'aiRacial']=0;
 for(const [key,owner] of [[prefix,side],[other,otherSide]])s[key+'ManaPoolCards']=Array.from({length:12},(_,i)=>({uid:key+'-pvp-'+i,kind:'MANA',class_name:'',owner_side:owner}));
 s.mana=s.aiMana=12;
 a.injectTestFixture(raw);
 const view=(i)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(i),{seat:i,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 a.applyIntent(seat,'beginPlayFromHand',[0]);a.applyIntent(seat,'chooseHeroFromBoard',['PLAYER','CENTER']);a.applyIntent(seat,'chooseHeroFromBoard',['AI','CENTER']);
 let v=view(seat);
 if(v.pending?.type==='mana_shard_payment_choice'){a.applyIntent(seat,'commitManaShardPaymentChoice',[]);v=view(seat)}
 let defender=view(3-seat);assert(defender.responseWindow,'Response window expected');
 const idx=defender.responseWindow.options.findIndex(o=>o.card_id==='S0-MAG-030');assert(idx>=0);
 assert.throws(()=>a.applyIntent(seat,'responsePassNoStuck',[]));
 a.applyIntent(3-seat,'responseSelectNoStuck',[idx]);a.applyIntent(3-seat,'confirmSelectedResponse',[]);
 defender=view(3-seat);if(defender.pending?.type==='response_payment_choice')a.applyIntent(3-seat,'commitResponsePaymentChoice',[]);
 const after=a._canonicalForServerOnly().appState;
 assert.equal(after[other+'Heroes'].CENTER.hp,0,'Invincible response cannot counter instant defeat');
 assert.equal(after[other+'Discard'].filter(x=>x==='S0-MAG-030').length,1);
 console.log('PASS Lethal Venom vs paid Invincible authority both seats',seat);
}
for(const seat of [1,2]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai',other=seat===1?'ai':'player',otherSide=seat===1?'AI':'PLAYER';
 s.turn=side;s.phase='Battle';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=true;
 Object.assign(s[prefix+'Heroes'].CENTER,{card_id:'S0-WAR-H001',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 Object.assign(s[other+'Heroes'].CENTER,{hp:10,exhausted:false,statuses:[],attachments:[null,null]});
 s[prefix+'Hand']=['S0-WAR-001'];s[other+'Hand']=[];s[prefix+'Deck']=['S0-EVT-001','S0-EVT-002'];s[otherSide==='PLAYER'?'racial':'aiRacial']=0;
 for(const [key,owner] of [[prefix,side],[other,otherSide]])s[key+'ManaPoolCards']=Array.from({length:12},(_,i)=>({uid:key+'-pvp-'+i,kind:'MANA',class_name:'',owner_side:owner}));
 s.mana=s.aiMana=12;
 a.injectTestFixture(raw);
 const view=(i)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(i),{seat:i,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 a.applyIntent(seat,'beginPlayFromHand',[0]);a.applyIntent(seat,'chooseHeroFromBoard',['PLAYER','CENTER']);a.applyIntent(seat,'chooseHeroFromBoard',['AI','CENTER']);
 if(view(seat).pending?.type==='mana_shard_payment_choice')a.applyIntent(seat,'commitManaShardPaymentChoice',[]);
 if(view(3-seat).responseWindow)a.applyIntent(3-seat,'responsePassNoStuck',[]);
 let v=view(3-seat);if(v.pending?.type==='legacy_defeat_choice'){a.applyIntent(3-seat,'selectLegacyDefeatChoice',[0]);a.applyIntent(3-seat,'handleChoiceConfirm',[]);}
 const after=a._canonicalForServerOnly().appState;
 assert.equal(Number(after[other+'Heroes'].CENTER.hp||0),0);
 assert(after[other+'Heroes'].CENTER.legacy_mode||after[other+'Heroes'].CENTER.mode==='LEGACY'||after[other+'Heroes'].CENTER.card_id.includes('-L'),JSON.stringify(after[other+'Heroes'].CENTER));
 assert.deepEqual(after[prefix+'Hand'],['S0-EVT-001']);assert.deepEqual(after[prefix+'Deck'],['S0-EVT-002']);
 console.log('PASS Legacy replacement and one defeat reward actual Draw seat',seat);
}
for(const seat of [1,2])for(const protectedIds of [['S0-CLE-014'],['S0-THF-028'],['S0-ITM-015'],['S0-CLE-014','S0-THF-028'],['S0-CLE-014','S0-THF-028','S0-ITM-015']]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai',other=seat===1?'ai':'player',otherSide=seat===1?'AI':'PLAYER';
 s.turn=side;s.phase='Battle';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=false;
 for(const lane of ['LEFT','CENTER','RIGHT']){
  Object.assign(s[prefix+'Heroes'][lane],{card_id:lane==='CENTER'?'S0-ARC-H002':'S0-WAR-H001',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
  Object.assign(s[other+'Heroes'][lane],{hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 }
 s[prefix+'Hand']=['S0-ARC-017'];s[other+'Hand']=[];s[prefix+'ManaPoolCards']=Array.from({length:12},(_,i)=>({uid:prefix+'-dual-'+i,kind:'MANA',class_name:'',owner_side:side}));s[seat===1?'mana':'aiMana']=12;
 const lanes=protectedIds.length===1?['CENTER']:['LEFT','RIGHT','CENTER'];
 s.activeAttachments=protectedIds.map((id,i)=>{
  const lane=lanes[i],attachment_id='test-protected-'+i;
  s[other+'Heroes'][lane].attachments[0]=id;
  return {attachment_id,side:otherSide,lane,slot:0,card_id:id,remaining:1,expires:'while_present'};
 });
 a.injectTestFixture(raw);
 const view=(i)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(i),{seat:i,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 a.applyIntent(seat,'beginPlayFromHand',[0]);
 try{a.applyIntent(seat,'chooseHeroFromBoard',['PLAYER','CENTER']);}catch(e){if(protectedIds.length<3)throw e;}
 const v=view(seat);
 if(protectedIds.length===3)assert.notEqual(v.pending?.type,'exact_two_target_selection');
 else {
  assert.equal(v.pending?.type,'exact_two_target_selection');
  assert.equal(v.pending.required_targets,3-protectedIds.length);
  assert.deepEqual([...v.pending.legal_targets].sort(),(protectedIds.length===1?['LEFT','RIGHT']:['CENTER']).sort());
  assert.throws(()=>a.applyIntent(seat,'chooseHeroFromBoard',['AI',protectedIds.length===1?'CENTER':'LEFT']));
  assert.equal(view(seat).pending.selected_target_lanes.length,0);
 }
 console.log('PASS Dual Arrow protected targets '+protectedIds.join('/')+' seat',seat);
}
for(const seat of [1,2]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai';
 s.turn=side;s.phase='Draw';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=true;
 Object.assign(s[prefix+'Heroes'].LEFT,{card_id:'S0-CLE-H009',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 Object.assign(s[prefix+'Heroes'].CENTER,{card_id:'S0-ARC-H008',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 Object.assign(s[prefix+'Heroes'].RIGHT,{card_id:'S0-WAR-H001',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 s[prefix+'Deck']=['S0-WAR-002','S0-CLE-026','S0-MAG-001','S0-CLE-027','S0-ARC-026','S0-THF-001','S0-WAR-001'];s[prefix+'Hand']=[];s[prefix+'Discard']=[];s[prefix+'ManaPoolCards']=[];s[seat===1?'mana':'aiMana']=0;s[seat===1?'manaRegen':'aiManaRegen']=2;
 a.injectTestFixture(raw);
 const view=(i)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(i),{seat:i,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 a.applyIntent(seat,'acknowledgePvpTurnStart',[]);
 assert.equal(view(seat).pending.type,'draw_replacement_choice');
 assert.equal(a._canonicalForServerOnly().appState[prefix+'ManaPoolCards'].length,0);
 a.applyIntent(seat,'commitDrawReplacementChoice',[true]);
 assert.equal(view(seat).pending.type,'s0_bard_draw_choice');
 assert.equal(a._canonicalForServerOnly().appState[prefix+'ManaPoolCards'].length,0);
 a.applyIntent(seat,'activateS0BardDrawChoice',[]);
 assert.deepEqual(view(seat).pending.revealed_ids,['S0-MAG-001','S0-CLE-027','S0-ARC-026','S0-THF-001','S0-WAR-001']);
 a.applyIntent(seat,'commitS0BardDrawChoice',[false]);
 assert.equal(view(seat).phase,'Deploy');assert.equal(a._canonicalForServerOnly().appState[prefix+'ManaPoolCards'].length,2);
 const log1=view(1).log,log2=view(2).log;
 assert.deepEqual(log1,log2,'Both seats have the same public Arbalest/Maestro log');
 assert(log1.some(x=>x.includes('Player '+seat+' uses Quick Reload')&&x.includes('returns 1 card')));
 assert(log1.some(x=>x.includes('Player '+seat+' uses Orchestral Crescendo')&&x.includes('returns 5 cards')));
 assert(!log1.some(x=>x.includes('S0-CLE-026')||x.includes('S0-WAR-002')||x.includes('Zol')||x.includes('Lun')||x.includes('Vae')));
 console.log('PASS Arbalest redraw then Maestro top-five, once Mana Regen seat',seat);
}
for(const seat of [1,2])for(const magic of [false,true])for(const partial of [false,true])for(const ally of [false,true]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai',other=seat===1?'ai':'player',enemy=seat===1?'AI':'PLAYER';
 const attackCard=magic?(partial?'S0-MAG-016':'S0-MAG-001'):(partial?'S0-WAR-024':'S0-WAR-001');
 const attackerId=magic?'S0-MAG-H001':(partial?'S0-WAR-H008':'S0-WAR-H001');
 s.turn=side;s.phase='Battle';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=false;s.activeAttachments=[];s.pvpRc44FeedbackEvents=[];
 for(const lane of ['LEFT','CENTER','RIGHT']){
  Object.assign(s[prefix+'Heroes'][lane],{card_id:lane==='CENTER'?attackerId:'S0-ARC-H001',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
  Object.assign(s[other+'Heroes'][lane],{card_id:lane===(ally?'LEFT':'CENTER')?'S0-CLE-H002':'S0-ARC-H001',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 }
 s[prefix+'Hand']=[attackCard];s[other+'Hand']=['S0-CLE-009'];s.racial=s.aiRacial=0;
 for(const [key,owner] of [[prefix,side],[other,enemy]])s[key+'ManaPoolCards']=Array.from({length:12},(_,i)=>({uid:key+'-barrier-'+i,kind:'MANA',class_name:'',owner_side:owner}));s.mana=s.aiMana=12;
 a.injectTestFixture(raw);
 const view=(i)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(i),{seat:i,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 a.applyIntent(seat,'beginPlayFromHand',[0]);a.applyIntent(seat,'chooseHeroFromBoard',['PLAYER','CENTER']);a.applyIntent(seat,'chooseHeroFromBoard',['AI','CENTER']);
 if(view(seat).pending?.type==='mana_shard_payment_choice')a.applyIntent(seat,'commitManaShardPaymentChoice',[]);
 let def=view(3-seat);assert(def.responseWindow,'Holy Barrier Response window expected');
 const damage=def.responseWindow.damage;
 assert(partial?damage>60:damage<=60,'Attack fixture must exercise '+(partial?'partial':'full')+' Block, incoming '+damage);
 const idx=def.responseWindow.options.findIndex(o=>o.card_id==='S0-CLE-009'&&(ally?o.source_lane!=='CENTER':o.source_lane==='CENTER'));
 assert(idx>=0,'Holy Barrier from requested Hero absent ' + JSON.stringify(def.responseWindow.options.map(o=>({id:o.card_id,lane:o.source_lane}))));
 a.applyIntent(3-seat,'responseSelectNoStuck',[idx]);a.applyIntent(3-seat,'confirmSelectedResponse',[]);
 if(view(3-seat).pending?.type==='response_payment_choice')a.applyIntent(3-seat,'commitResponsePaymentChoice',[]);
 const after=a._canonicalForServerOnly().appState;
 const expectedHP=100-Math.max(0,damage-60);
 assert.equal(after[other+'Heroes'].CENTER.hp,expectedHP,'Holy Barrier recipient HP');
 if(ally)assert.equal(after[other+'Heroes'].LEFT.hp,100,'Holy Barrier caster keeps own HP');
 assert.equal(after[other+'Discard'].filter(x=>x==='S0-CLE-009').length,1);
 for(const viewer of [seat,3-seat]){
  const v=view(viewer);
  const flatten=f=>[f,...(f.parallel||[]).flatMap(flatten),...(f.after||[]).flatMap(flatten)];
  const fx=(v.pvpRc44FeedbackEvents||[]).flatMap(e=>flatten(e.feedback)).filter(f=>f.kind==='attack'&&f.card_id===attackCard);
  assert.equal(fx.length,1,'One public authoritative attack VFX; '+JSON.stringify(fx));
  assert.equal(fx[0].outcome,'block','Holy Barrier emits BLOCK, not hit or invincible');
  assert.equal(fx[0].defense_kind,magic?'M':'P');
  assert.equal(fx[0].side,viewer===seat?'AI':'PLAYER');assert.equal(fx[0].lane,'CENTER','Shield on actual recipient');
  assert.notEqual(fx[0].omit_defense,true,'Holy Barrier shield not suppressed');
  assert.equal(fx[0].hp_before,100);assert.equal(fx[0].hp_after,expectedHP);
 }
 console.log('PASS Holy Barrier '+(magic?'Magical':'Physical')+' '+(partial?'partial':'full')+' '+(ally?'ally':'self')+' public VFX both viewers attacker seat',seat);
}

// Lucien v2.3 approved January balance update. Drive the same public intent
// path and exact-Mana payment contract as the PvP client for both seats.
for(const seat of [1,2])for(const spec of [
 {id:'S0-MAG-023',rank:3,infusion:true,surge:true,burn:6,damage:70},
 {id:'S0-MAG-023',rank:2,infusion:true,surge:true,burn:4,damage:50},
 {id:'S0-MAG-024',rank:3,infusion:true,surge:false,burn:6,area:true},
 {id:'S0-MAG-020',rank:3,infusion:true,surge:false,burn:3,casting:true,damage:60},
 {id:'S0-MAG-020',rank:2,infusion:true,surge:false,burn:3,casting:true,damage:60},
 {id:'S0-THF-021',rank:3,infusion:true,surge:true,burn:2,damage:70,converted:true},
 {id:'S0-MAG-023',rank:3,infusion:true,surge:true,burn:0,damage:70,dodge:true,previewBurn:6},
 {id:'S0-MAG-023',rank:3,infusion:true,surge:true,burn:6,damage:70,debt:true},
 {id:'S0-MAG-021',rank:3,infusion:true,surge:true,burn:2,damage:50,steal:true},
]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai',other=seat===1?'ai':'player',enemy=seat===1?'AI':'PLAYER';
 s.turn=side;s.phase='Battle';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=true;
 for(const key of [prefix,other])for(const lane of ['LEFT','CENTER','RIGHT']){
  Object.assign(s[key+'Heroes'][lane],{card_id:key===prefix&&lane==='CENTER'?(spec.rank===2?'S0-THF-H008':'S0-THF-H009'):'S0-WAR-H001',hp:200,maxHp:200,exhausted:false,statuses:[],attachments:[null,null],class_ability_used_turn:null});
 }
 s[prefix+'Hand']=[spec.id];s[other+'Hand']=spec.dodge?['S0-THF-003']:[];s.racial=s.aiRacial=0;s.manaRegen=s.aiManaRegen=3;s.manaDebt=s.aiManaDebt=0;
 if(spec.dodge)s[other+'Heroes'].CENTER.card_id='S0-THF-H001';
 if(spec.debt)s[seat===1?'aiManaDebt':'manaDebt']=1;
 s[prefix+'ManaPoolCards']=Array.from({length:12},(_,i)=>({uid:prefix+'-lucien-'+i,kind:'MANA',class_name:'',owner_side:side}));
 const defenderStart=spec.debt?2:spec.steal?1:10;
 s[other+'ManaPoolCards']=Array.from({length:defenderStart},(_,i)=>({uid:other+'-lucien-'+i,kind:'CLASS',class_name:i%2?'Mage':'Thief',owner_side:enemy}));
 s[seat===1?'mana':'aiMana']=12;s[seat===1?'aiMana':'mana']=defenderStart;s.activeAttachments=[];s.pendingCastings=[];
 if(spec.infusion){s[prefix+'Heroes'].CENTER.attachments[0]='S0-MAG-022';s.activeAttachments.push({side,lane:'CENTER',slot:0,card_id:'S0-MAG-022',attachment_id:'QA-LUCIEN',tick_phase:'END_PHASE',remaining_count:1,counter_mode:'countdown',role:'ongoing',created_phase:'Deploy',created_turn:side,created_round:4});}
 a.injectTestFixture(raw);
 const view=(i)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(i),{seat:i,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 a.applyIntent(seat,'beginPlayFromHand',[0]);a.applyIntent(seat,'chooseHeroFromBoard',['PLAYER','CENTER']);
 if(!spec.area)a.applyIntent(seat,'chooseHeroFromBoard',['AI','CENTER']);
 let payer=view(seat);assert.equal(payer.pending?.type,'mana_shard_payment_choice',JSON.stringify(payer.pending));
 const uids=s[prefix+'ManaPoolCards'].slice(0,payer.pending.cost).map(x=>x.uid),surgeUid=spec.surge?s[prefix+'ManaPoolCards'][payer.pending.cost].uid:null;
 const prepay=a.testPaymentPreview(seat,{selected_shard_uids:uids,use_magical_surge:spec.surge,selected_surge_mana_uid:surgeUid});
 const prepayExpect=spec.previewBurn??spec.burn;
 assert(spec.casting?prepay===null:prepay&&prepay.effect.includes('MANA BURN '+prepayExpect),'Outgoing payment preview '+JSON.stringify(prepay));
 if(spec.steal){assert(prepay.effect.includes('MANA STEAL 2')&&prepay.effect.includes('MANA BURN 2'));assert(prepay.effect.includes('Mana Debt +1')&&prepay.effect.includes('Mana Debt +2'),'Combined distinct resource effects must not double-count debt');}
 if(spec.area){assert(prepay.effect.includes('all 3 hits connect')&&prepay.effect.includes('2 per hit'),'Outgoing area conditional total and per-hit amount');assert.throws(()=>a.applyIntent(seat,'commitExactManaPaymentChoice',[uids,true,s[prefix+'ManaPoolCards'][payer.pending.cost].uid]));}

 if(spec.casting)assert.throws(()=>a.applyIntent(seat,'commitExactManaPaymentChoice',[uids,true,s[prefix+'ManaPoolCards'][payer.pending.cost].uid]));
 a.applyIntent(seat,'commitExactManaPaymentChoice',[uids,spec.surge,surgeUid]);
 const remaining=12-uids.length-Number(spec.surge);
 assert.equal(a._canonicalForServerOnly().appState[prefix+'ManaPoolCards'].length,remaining,'Paid card+optional surcharge exactly once');
 if(spec.casting){
  let castRaw=a._canonicalForServerOnly(),pc=castRaw.appState.pendingCastings[0];assert(pc);assert.equal(Number(pc.magical_surge_bonus||0),0);assert.equal(Number(pc.v23_surge_burn||0),0);
  pc.counters=1;pc.forced_release=true;castRaw.appState.round=5;
  // Casting is paid in the declaration turn; the release is a later legal action.
  a.injectTestFixture(castRaw);const release=view(seat).pvpLocalRuneforgedReleaseActions.find(x=>x.card_id===spec.id);assert(release,'Casting release action missing');
  a.applyIntent(seat,'commitRuneforgedRelease',[release.lane,release.slot,release.token,release.time]);
  assert.equal(a._canonicalForServerOnly().appState[prefix+'ManaPoolCards'].length,remaining,'Do not charge at release');
 }
 const defender=3-seat,presentations=[];
 for(let i=0;i<(spec.area?3:1);i++){
  let d=view(defender),rw=d.responseWindow,info=d.pvpResponsePresentation;assert(rw&&info,'Authorized response presentation missing '+JSON.stringify({rw,info}));
  assert.equal((info.effect.match(/MANA BURN/g)||[]).length,1,'One on-hit Burn presentation');
  const expect=spec.area?2*(i+1):(spec.previewBurn??spec.burn);assert(info.effect.includes('MANA BURN '+expect),'Preview '+JSON.stringify(info)+' expected '+expect);
  if(spec.steal){assert(info.effect.includes('MANA STEAL 2')&&info.effect.includes('Mana Debt +1')&&info.effect.includes('Mana Debt +2'),'Split Steal/Burn preview with remaining debt cap '+JSON.stringify(info));}
  if(spec.damage!=null)assert.equal(rw.damage,spec.damage);
  if(spec.converted)assert.equal(rw.damage_type,'Magical');
  assert(!view(seat).pvpResponsePresentation,'No wrong-seat response presentation');
  presentations.push(info.effect);
  if(spec.dodge){const idx=rw.options.findIndex(x=>x.card_id==='S0-THF-003');assert(idx>=0);a.applyIntent(defender,'responseSelectNoStuck',[idx]);a.applyIntent(defender,'confirmSelectedResponse',[]);if(view(defender).pending?.type==='response_payment_choice')a.applyIntent(defender,'commitResponsePaymentChoice',[]);}
  else a.applyIntent(defender,'responsePassNoStuck',[]);
 }
 if(spec.dodge||spec.debt||spec.steal){
  const end=a._canonicalForServerOnly().appState;
  const loss=end.presentationEvents.filter(e=>e.type==='MANA_LOSS_COMMITTED'&&e.loss_kind==='OPPONENT_REMOVE'&&e.effect_card_id===spec.id);
  assert(!end.pending&&!end.responseWindow);
  if(spec.dodge){assert.equal(loss.length,0);assert.equal(end[other+'Heroes'].CENTER.hp,200);assert.equal(end[other+'ManaPoolCards'].length,8,'Only pay Dodge cost (matching Color Shard pays 2 Mana)');
   const atk=end.pvpActionEventsBySide[side].find(e=>e.card_id===spec.id),def=end.pvpActionEventsBySide[enemy].find(e=>e.card_id==='S0-THF-003');
   assert(atk.public_log_resolved_order>def.public_log_order&&def.public_log_order>atk.public_log_order,'Attack result stamped after actual Defense');
  }
  else if(spec.steal){assert.equal(loss.length,2,'Steal and Burn are distinct');assert.deepEqual(loss.map(e=>[e.removed_count,e.mana_debt_added]),[[1,1],[0,2]]);assert.equal(end[other+'ManaPoolCards'].length,0);assert.equal(end[seat===1?'aiManaDebt':'manaDebt'],3);assert.equal(end[prefix+'ManaPoolCards'].length,remaining+2,'Gain 2 actual Mana Shards');}
  else{assert.equal(loss.length,1);assert.equal(loss[0].removed_count,2);assert.equal(loss[0].mana_debt_added,2);assert.equal(end[other+'ManaPoolCards'].length,0);assert.equal(end[seat===1?'aiManaDebt':'manaDebt'],3);}
  assertManaPlayed(a,seat,spec,spec.dodge?[]:spec.steal?[['STEAL',1,2,1],['BURN',0,0,2]]:[['BURN',2,0,2]]);
  console.log('PASS Lucien',spec.dodge?'Dodge prevents Burn':spec.steal?'Distinct Steal/Burn and shared debt cap':'Mana Debt capped to Regen','seat',seat);continue;
 }
 const pending=view(defender).pending;assert.equal(pending?.type,'opponent_mana_selection','Combined Mana selection required');
 assert.equal(pending.required_count,spec.burn);
 const beforeChoice=a._canonicalForServerOnly().appState;
 assert.equal(beforeChoice[other+'ManaPoolCards'].length,10,'No physical loss before owner commits choice');
 assert.throws(()=>a.applyIntent(seat,'commitExactOpponentManaSelectionIndices',[Array.from({length:spec.burn},(_,i)=>i)]));
 assert(view(seat).pending.private_masked);
 a.applyIntent(defender,'commitExactOpponentManaSelectionIndices',[Array.from({length:spec.burn},(_,i)=>i)]);
 const after=a._canonicalForServerOnly().appState;
 assert.equal(after[other+'ManaPoolCards'].length,10-spec.burn,'Exact combined removal');
 assert.equal(after[prefix+'ManaPoolCards'].length,remaining,'No extra cost on resolve');
 assert(!after.pending&&!after.responseWindow,'No second choice or defense');
 const losses=after.presentationEvents.filter(e=>e.type==='MANA_LOSS_COMMITTED'&&e.loss_kind==='OPPONENT_REMOVE'&&e.effect_card_id===spec.id);
 assert.equal(losses.length,1,'One committed physical loss event');assert.equal(losses[0].removed_count,spec.burn);
 assertManaPlayed(a,seat,spec,[['BURN',spec.burn,0,0]]);
 if(spec.id==='S0-MAG-023'&&spec.rank===3&&spec.burn===6){
  const log1=view(1).log,log2=view(2).log;
  assert.deepEqual(log1,log2,'Both seats see same fixed Player names and public center-lane history');
  const attacker='Player '+seat,defenderName='Player '+(3-seat);
  assert(log1.some(x=>x.includes(attacker+' Center')&&x.includes('Aether Slash')),'Public Attack action absent');
  assert(log1.some(x=>x.includes(defenderName+' Center')&&x.includes('takes 70 damage')),'Public damage line absent '+JSON.stringify(log1));
  assert(log1.some(x=>x.includes(attacker+' uses Mana Burn')&&x.includes(defenderName+' returns 6 Mana Shards')),'Public actual Mana Burn total absent');
  assert(!JSON.stringify(log1).includes('-lucien-'),'No private shard UID in Battle Log');
 }

 console.log('PASS Lucien',spec.id,'rank',spec.rank,'Burn',spec.burn,'seat',seat,'presentation:',presentations.join(' | '));
}

// Reproduce the reported missing Health Potion and Ice Lance Card Played
// details through actual accepted intents and the production shared formatter.
for(const seat of [1,2])for(const spec of [
 {id:'S0-ITM-001',phase:'Deploy',hero:'S0-WAR-H001',target:'PLAYER',heal:true},
 {id:'S0-MAG-002',phase:'Battle',hero:'S0-MAG-H001',target:'AI',freeze:true}
]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,prefix=seat===1?'player':'ai',other=seat===1?'ai':'player',side=seat===1?'PLAYER':'AI';
 s.turn=side;s.phase=spec.phase;s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=true;
 Object.assign(s[prefix+'Heroes'].CENTER,{card_id:spec.hero,hp:50,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 Object.assign(s[other+'Heroes'].CENTER,{card_id:'S0-WAR-H001',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 s[prefix+'Hand']=[spec.id];s[other+'Hand']=[];s.racial=s.aiRacial=0;
 s[prefix+'ManaPoolCards']=Array.from({length:12},(_,i)=>({uid:'QA-heal-private-'+i,kind:'MANA',class_name:'',owner_side:side}));s[seat===1?'mana':'aiMana']=12;
 a.injectTestFixture(raw);const view=i=>projectedBoard(a,i);
 a.applyIntent(seat,'beginPlayFromHand',[0]);
 if(spec.freeze)a.applyIntent(seat,'chooseHeroFromBoard',['PLAYER','CENTER']);
 a.applyIntent(seat,'chooseHeroFromBoard',[spec.target,'CENTER']);
 if(view(seat).appState.pending?.type==='mana_shard_payment_choice')a.applyIntent(seat,'commitManaShardPaymentChoice',[]);
 if(view(3-seat).appState.responseWindow)a.applyIntent(3-seat,'responsePassNoStuck',[]);
 const end=a._canonicalForServerOnly().appState;
 if(spec.heal)assert.equal(end[prefix+'Heroes'].CENTER.hp,80);
 else assert(end[other+'Heroes'].CENTER.statuses.some(x=>x.name==='Freeze'&&x.duration===1));
 for(const viewer of [1,2]){
  const b=view(viewer),owner=viewer===seat?'PLAYER':'AI',d=detailFor(a,b,owner,spec.id);
  if(spec.heal){assert.equal(d.event.healing_by_hero[0].healed,30);assert.equal(d.event.healing_by_hero[0].hp_before,50);assert.equal(d.event.healing_by_hero[0].hp_after,80);assert(d.html.includes('Healing: 30 HP')&&d.html.includes('50 → 80'),'HP heal in Card Played '+d.html);}
  else{assert.equal(d.event.status_by_hero[0].status,'Freeze');assert.equal(d.event.status_by_hero[0].before,0);assert.equal(d.event.status_by_hero[0].after,1);assert(d.html.includes('Freeze: 0 → 1 turns'),'Freeze in Card Played '+d.html);}
  assert(!JSON.stringify(d.event).includes('QA-heal-private-'),'No private UID in public played detail');
  const spectator=structuredClone(b);stripPrivateHistoryEffectsForSpectator(spectator);const sd=detailFor(a,spectator,owner,spec.id);assert.deepEqual(sd.event.healing_by_hero,d.event.healing_by_hero);assert.deepEqual(sd.event.status_by_hero,d.event.status_by_hero);
 }
 const log1=view(1).appState.log,log2=view(2).appState.log;
 assert.deepEqual(log1,log2);
 const expected=spec.heal?'Player '+seat+' Center heals 30 HP.':'Player '+(3-seat)+' Center: Freeze 0 → 1 turns.';
 assert.equal(log1.filter(line=>line===expected).length,1,'One public effect log line '+JSON.stringify(log1));
 console.log('PASS committed',spec.heal?'Health Potion heal30 and HP delta':'Ice Lance Freeze status','detail/log both viewers and spectator seat',seat);
}

// Venom Sovereign and Rage Blast: printed extra damage is the SAME attack,
// included in both previews, damage audit, and the one response resolution.
for(const seat of [1,2])for(const spec of [
 {id:'S0-THF-015',hero:'S0-THF-H002',status:'Poison',base:20,bonus:40},
 {id:'S0-THF-015',hero:'S0-THF-H003',status:'Poison',base:40,bonus:40},
 {id:'S0-WAR-010',hero:'S0-WAR-H002',status:'Bleed',base:60,bonus:20},
 {id:'S0-WAR-010',hero:'S0-WAR-H003',status:'Bleed',base:60,bonus:20,passive:10},
])for(const mode of ['no-status','hit','block','dodge','invincible','redirect','last-resort',...(spec.id==='S0-WAR-010'?['enrage-no-status']:[])]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai',other=seat===1?'ai':'player',enemy=seat===1?'AI':'PLAYER';
 s.turn=side;s.phase='Battle';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=true;s.activeAttachments=[];s.racial=s.aiRacial=0;
 const primed=mode!=='no-status'&&mode!=='enrage-no-status';
 const defender=mode==='block'?'S0-CLE-H002':mode==='dodge'?'S0-THF-H001':mode==='invincible'?'S0-MAG-H002':'S0-MAG-H001';
 for(const key of [prefix,other])for(const lane of ['LEFT','CENTER','RIGHT'])Object.assign(s[key+'Heroes'][lane],{card_id:key===prefix&&lane==='CENTER'?spec.hero:key===other&&lane==='CENTER'?defender:'S0-WAR-H001',hp:200,maxHp:200,exhausted:false,statuses:[],attachments:[null,null],class_ability_used_turn:null});
 if(primed)s[other+'Heroes'].CENTER.statuses=[{name:spec.status,duration:2}];
 if(mode==='redirect')s[other+'Heroes'].LEFT.card_id='S0-WAR-H002';
 const responseId=mode==='block'?'S0-CLE-009':mode==='dodge'?'S0-THF-003':mode==='invincible'?'S0-MAG-011':mode==='redirect'?'S0-WAR-004':null;
 s[prefix+'Hand']=[spec.id];s[other+'Hand']=responseId?[responseId]:[];
 for(const [key,owner] of [[prefix,side],[other,enemy]])s[key+'ManaPoolCards']=Array.from({length:12},(_,i)=>({uid:key+'-bonus-'+i,kind:'MANA',class_name:'',owner_side:owner}));s.mana=s.aiMana=12;
 if(mode==='last-resort'||mode==='enrage-no-status'){
   const id=mode==='last-resort'?'S0-EVT-005':'S0-WAR-012';
   s[prefix+'Heroes'].CENTER.attachments[0]=id;
   s.activeAttachments.push({side,lane:'CENTER',slot:0,card_id:id,attachment_id:'QA-BONUS',tick_phase:'END_PHASE',remaining_count:2,counter_mode:'countdown',role:'ongoing',created_phase:'Deploy',created_turn:side,created_round:4,active_from_round:4});
 }
 a.injectTestFixture(raw);
 const view=i=>projectedBoard(a,i).appState;
 a.applyIntent(seat,'beginPlayFromHand',[0]);a.applyIntent(seat,'chooseHeroFromBoard',['PLAYER','CENTER']);a.applyIntent(seat,'chooseHeroFromBoard',['AI','CENTER']);
 const pending=view(seat).pending;assert.equal(pending.type,'mana_shard_payment_choice');
 const uids=s[prefix+'ManaPoolCards'].slice(0,pending.cost).map(x=>x.uid);
 const total=spec.base*(mode==='last-resort'?2:1)+(primed?spec.bonus:0)+(spec.passive||0)+(mode==='enrage-no-status'?20:0);
 const payment=a.testPaymentPreview(seat,{selected_shard_uids:uids});assert(payment?.damage_summary.includes(total+' '),'Payment preview '+JSON.stringify(payment)+' expected '+total);
 a.applyIntent(seat,'commitExactManaPaymentChoice',[uids,false,null]);
 const v=view(3-seat),rw=v.responseWindow;assert(rw);assert.equal(rw.damage,total);
 assert(v.pvpResponsePresentation.damage_summary.includes(total+' '),'Response preview '+JSON.stringify(v.pvpResponsePresentation));
 if(primed)assert(v.pvpResponsePresentation.modifier.includes('+'+spec.bonus+' '+spec.status),'Conditional modifier absent '+JSON.stringify(v.pvpResponsePresentation));
 if(responseId){const idx=rw.options.findIndex(x=>x.card_id===responseId&&(mode!=='redirect'||x.source_lane==='LEFT'));assert(idx>=0,JSON.stringify(rw.options));a.applyIntent(3-seat,'responseSelectNoStuck',[idx]);a.applyIntent(3-seat,'confirmSelectedResponse',[]);if(view(3-seat).pending?.type==='response_payment_choice')a.applyIntent(3-seat,'commitResponsePaymentChoice',[]);}
 else a.applyIntent(3-seat,'responsePassNoStuck',[]);
 if(mode==='redirect'){
  const next=view(3-seat).responseWindow;assert(next&&next.redirect_depth===1,'Cover Up opens the ordinary redirected response window');
  assert.equal(next.damage,total-spec.bonus,'Redirect re-evaluates the target status');
  a.applyIntent(3-seat,'responsePassNoStuck',[]);
 }
 const end=a._canonicalForServerOnly().appState;
 const expected=mode==='dodge'||mode==='invincible'?0:mode==='block'?Math.max(0,total-60):mode==='redirect'?Math.max(0,total-spec.bonus-(spec.id==='S0-WAR-010'?10:0)):total;
 assert.equal(end[other+'Heroes'].CENTER.hp,200-expected,'Actual HP '+spec.id+' '+mode);
 assert(!end.responseWindow&&!end.pending,'No second response or pending result');
 for(const viewer of [1,2]){
  const b=projectedBoard(a,viewer),owner=viewer===seat?'PLAYER':'AI';
  const {event,html}=detailFor(a,b,owner,spec.id);
  assert.equal(event.damage_summary.actual_hp_damage,expected);assert.equal(event.damage_summary.follow_up_damage,0);
  const namedBonus=(event.damage_by_hero||[]).flatMap(x=>x.modifiers||[]).filter(x=>x.source_name.includes(spec.id==='S0-WAR-010'?'Rage Blast - Bleed':'Venom Sovereign - Poison'));
  assert.deepEqual(namedBonus.map(x=>x.amount),primed&&mode!=='redirect'?[spec.bonus]:[],'Card Played records exactly the pre-Response conditional modifier; '+JSON.stringify(event.damage_by_hero));
 }
 console.log('PASS combined conditional damage '+spec.id+' '+spec.hero+' '+mode+' seat '+seat+' HP loss '+expected);
}

// Source sync 2027-01-02: discard-only recovery, note return to deck and
// conditional heal on the exact physical action/payment path for both seats.
for(const seat of [1,2])for(const spec of [
 {id:'S0-THF-006',hero:'S0-THF-H001',phase:'Deploy',cost:1,discard:['S0-WAR-001','S0-THF-003','S0-THF-019','S0-THF-011','S0-THF-007']},
 {id:'S0-CLE-030',hero:'S0-CLE-H008',phase:'Deploy',cost:6,discard:['S0-CLE-026','S0-CLE-027','S0-WAR-001'],heal:30},
 {id:'S0-CLE-030',hero:'S0-CLE-H009',phase:'Deploy',cost:6,discard:['S0-CLE-026','S0-CLE-027','S0-WAR-001'],heal:50},
 {id:'S0-CLE-024',hero:'S0-WAR-H008',phase:'Battle',cost:9,discard:[],heal:20,damage:80},
 {id:'S0-CLE-024',hero:'S0-WAR-H009',phase:'Battle',cost:9,discard:[],heal:30,damage:100},
]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai',other=seat===1?'ai':'player',enemy=seat===1?'AI':'PLAYER';
 s.turn=side;s.phase=spec.phase;s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.pvpTurnReady=true;
 for(const key of [prefix,other])for(const lane of ['LEFT','CENTER','RIGHT'])Object.assign(s[key+'Heroes'][lane],{card_id:key===prefix&&lane==='CENTER'?spec.hero:'S0-WAR-H001',hp:key===prefix?50:200,maxHp:200,exhausted:false,statuses:[],attachments:[null,null],class_ability_used_turn:null});
 s[prefix+'Hand']=[spec.id];s[other+'Hand']=[];s.racial=s.aiRacial=0;
 s[prefix+'Deck']=['S0-ARC-001','S0-WAR-001'];s[prefix+'Discard']=spec.discard.slice();
 s[prefix+'ManaPoolCards']=Array.from({length:12},(_,i)=>({uid:prefix+'-jan2-'+i,kind:'MANA',class_name:'',owner_side:side}));s[seat===1?'mana':'aiMana']=12;
 a.injectTestFixture(raw);
 const view=(i)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(i),{seat:i,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 a.applyIntent(seat,'beginPlayFromHand',[0]);a.applyIntent(seat,'chooseHeroFromBoard',['PLAYER','CENTER']);
 if(spec.damage)a.applyIntent(seat,'chooseHeroFromBoard',['AI','CENTER']);
 for(let step=0;step<5;step++){
  let p=view(seat).pending;if(!p||p.type==='response_window')break;
  if(p.type==='mana_shard_payment_choice'){
   assert.equal(p.cost,spec.cost);a.applyIntent(seat,'commitManaShardPaymentChoice',[]);
  }else if(p.type==='card_search_choice'){
   assert.equal(p.zone,'discard');
   const ids=p.candidates.map(x=>x.card_id);
   assert.deepEqual(ids,spec.id==='S0-THF-006'?['S0-THF-003','S0-THF-007']:['S0-CLE-026','S0-CLE-027']);
   const draft={indices:spec.id==='S0-THF-006'?[1]:[0,1],zone:p.zone,source:p.source_card_id,resolveTo:p.resolve_to||'',token:p.commit_token||''};
   assert.throws(()=>a.applyIntent(3-seat,'commitExactCardSearchChoice',[draft]));
   a.applyIntent(seat,'commitExactCardSearchChoice',[draft]);
  }else throw new Error('unexpected pending '+p.type);
 }
 if(spec.damage){assert.equal(view(3-seat).responseWindow.damage,spec.damage);a.applyIntent(3-seat,'responsePassNoStuck',[]);}
 const after=a._canonicalForServerOnly().appState;
 assert(!after.pending&&!after.responseWindow,'no unresolved choice');
 assert.equal(after[prefix+'ManaPoolCards'].length,12-spec.cost);
 assert(after[prefix+'Discard'].includes(spec.id));
 if(spec.id==='S0-THF-006'){
  assert.deepEqual(after[prefix+'Hand'],['S0-THF-007']);assert(!after[prefix+'Discard'].includes('S0-THF-007'));assert.deepEqual(after[prefix+'Deck'],['S0-ARC-001','S0-WAR-001']);
 }else if(spec.id==='S0-CLE-030'){
  assert.equal(after[prefix+'Hand'].length,0);assert.deepEqual(after[prefix+'Deck'].slice().sort(),['S0-ARC-001','S0-CLE-026','S0-CLE-027','S0-WAR-001'].sort());
  for(const lane of ['LEFT','CENTER','RIGHT'])assert.equal(after[prefix+'Heroes'][lane].hp,50+spec.heal);
 }else assert.equal(after[prefix+'Heroes'].CENTER.hp,50+spec.heal);
 console.log('PASS Jan2 exact source effect',spec.id,spec.hero,'seat',seat);
}
