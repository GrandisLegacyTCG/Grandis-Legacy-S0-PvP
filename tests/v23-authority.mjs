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
for(const seat of [1,2]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(seat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=seat===1?'PLAYER':'AI',prefix=seat===1?'player':'ai';
 s.turn=side;s.phase='Deploy';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;
 Object.assign(s[prefix+'Heroes'].LEFT,{card_id:'S0-CLE-H008',hp:100,maxHp:100,exhausted:false,statuses:[],attachments:[null,null]});
 s[prefix+'Deck']=['S0-CLE-026','S0-MAG-001','S0-CLE-027','S0-WAR-001'];s[prefix+'Discard']=[];
 a.injectTestFixture(raw);
 const view=(i)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(i),{seat:i,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 a.applyIntent(seat,'beginActivatedHeroAbility',['PLAYER','LEFT','v23_bard']);
 assert.equal(view(seat).pending.type,'s0_bard_draw_choice');assert(!view(seat).pending.revealed_ids);
 assert.throws(()=>a.applyIntent(3-seat,'activateS0BardDrawChoice',[]));
 a.applyIntent(seat,'activateS0BardDrawChoice',[]);
 assert.deepEqual(view(seat).pending.revealed_ids,['S0-CLE-026','S0-MAG-001','S0-CLE-027']);
 assert(view(3-seat).pending.private_masked);assert(!view(3-seat).pending.revealed_ids);
 assert.deepEqual(view(seat).pending.revealed_ids,['S0-CLE-026','S0-MAG-001','S0-CLE-027'],'Reconnect read must preserve choice');
 a.applyIntent(seat,'toggleS0BardDrawIndex',[0]);
 a.applyIntent(seat,'commitS0BardDrawChoice',[false]);
 let after=a._canonicalForServerOnly().appState;
 assert.deepEqual(after[prefix+'Deck'],['S0-WAR-001','S0-MAG-001','S0-CLE-027']);
 assert.deepEqual(after[prefix+'Discard'],['S0-CLE-026']);
 assert.throws(()=>a.applyIntent(seat,'beginActivatedHeroAbility',['PLAYER','LEFT','v23_bard']));
 console.log('PASS Bard Deploy, optional notes, private selection and once per turn seat',seat);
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
