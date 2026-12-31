import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {isCompletedOpponentManaContinuation} from '../server/commit-semantics.mjs';

const source = readFileSync(resolve('server/headless-rc32.mjs'), 'utf8');
const anchor = '  /** A verified seat may concede without turn/response ownership. */';
assert(source.includes(anchor), 'Fixture injection boundary moved');
const injected = source
  .replace("import {PvpCombatPresentationLedger} from './combat-presentation.mjs';", `import {PvpCombatPresentationLedger} from '${pathToFileURL(resolve('server/combat-presentation.mjs')).href}';`)
  .replace("import {PvpDiscardPresentationLedger} from './discard-presentation.mjs';", `import {PvpDiscardPresentationLedger} from '${pathToFileURL(resolve('server/discard-presentation.mjs')).href}';`)
  .replace("import {isCompletedOpponentManaContinuation} from './commit-semantics.mjs';", `import {isCompletedOpponentManaContinuation} from '${pathToFileURL(resolve('server/commit-semantics.mjs')).href}';`)
  .replace(anchor, `  injectTestFixture(s){this.#canonical=structuredClone(s);this.#bridgeSeat=null;this.#bridgeRevision=-1;}\n${anchor}`);
const {Season0HeadlessAuthority:Authority} = await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(injected));
const root=join(process.cwd(),'public/battle');
const startingKeys={1:'s0_starter_03_red_white',2:'s0_starter_01_blue_red'};


const {viewerSafeBoard,assertViewerSafeBoard}=await import('../server/viewer-safe.mjs');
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
