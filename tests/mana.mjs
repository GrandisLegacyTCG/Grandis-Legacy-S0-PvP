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

for (const actorSeat of [1,2]) {
  for (const mode of ['REMOVE_ONLY','REMOVE_AND_GAIN_OWN']) {
    const authority = new Authority(root);
    authority.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});
    authority.completeOpening(1,'HEADS');
    const original = authority._canonicalForServerOnly(), s = original.appState;
    const side=actorSeat===1?'PLAYER':'AI',other=side==='PLAYER'?'AI':'PLAYER';
    const targetPoolKey=other==='PLAYER'?'playerManaPoolCards':'aiManaPoolCards';
    const ownPoolKey=side==='PLAYER'?'playerManaPoolCards':'aiManaPoolCards';
    s[targetPoolKey]=['Mage','Warrior','Cleric'].map((class_name,i)=>({uid:'rc46-test-'+other+'-'+i,kind:'CLASS',class_name,owner_side:other}));
    const originalPool=s[targetPoolKey].map(x=>x.uid), ownCount=s[ownPoolKey].length;
    assert(originalPool.length>=2,'Starting pool requires two Shards');
    s.turn=side;s.phase='Battle';s.gameOver=false;s.responseWindow=null;
    s.pending={type:'opponent_mana_selection',side,decision_side:other,target_side:other,
      mode,reason:'Attack Mana '+mode,required_count:2,requested_count:2,
      candidates:s[targetPoolKey].map(x=>({uid:x.uid})),selected_indices:[],
      continuation:{action:{card_id:'S0-ARC-001',source_side:side,source_lane:'CENTER',target_side:other,target_lane:'CENTER'},
        post:{},result:{mana_interactions:[],connected:true,damage:20},options:{}}};
    authority.injectTestFixture(original);
    const rev=authority.revision;
    assert.throws(()=>authority.applyIntent(actorSeat,'commitExactOpponentManaSelectionIndices',[[0,1]]));
    assert.equal(authority.revision,rev);
    const result=authority.applyIntent(3-actorSeat,'commitExactOpponentManaSelectionIndices',[[0,1]]);
    assert.equal(result.ok,true,`Action should COMMIT (not reject) after Attack; seat ${actorSeat}`);
    assert.equal(authority.revision,rev+1);
    const after=authority._canonicalForServerOnly().appState;
    assert.equal(after.pending,null,'No pending continuation remains');
    assert.equal(after[targetPoolKey].length,originalPool.length-2,'Exactly two Shards removed');
    assert(!after[targetPoolKey].some(c=>originalPool.slice(0,2).includes(c.uid)),'Selected physical Shards removed');
    if(mode==='REMOVE_AND_GAIN_OWN')assert.equal(after[ownPoolKey].length,ownCount+2,'Mana steal adds own Shards');
    else assert.equal(after[ownPoolKey].length,ownCount,'Mana burn does not gain own Shards');
    assert.throws(()=>authority.applyIntent(3-actorSeat,'commitExactOpponentManaSelectionIndices',[[0,1]]),
      /decision|turn|selection|pending/i,'Replay of concluded decision must reject');
    console.log(`PASS Attack continuation: ${mode} seat ${actorSeat}, revision ${rev} -> ${authority.revision}`);
  }
}
// This discriminator is intentionally strict. An illegal action or a return false
// without the expected state change MUST NOT be turned into a success.
const message='Runtime action was not legal or no pending choice accepted: commitOpponentManaSelection';
const p={type:'opponent_mana_selection',decision_side:'PLAYER',target_side:'PLAYER',required_count:1,
  candidates:[{uid:'shard-1'},{uid:'shard-2'}],selected_indices:[0],continuation:{action:{card_id:'S0-ARC-001'}}};
const before={pending:p,playerManaPoolCards:[{uid:'shard-1'},{uid:'shard-2'}]};
const successful={pending:null,playerManaPoolCards:[{uid:'shard-2'}]};
assert.equal(isCompletedOpponentManaContinuation({pending:p,before,after:successful,error:message}),true);
for (const fail of [
  {pending:p,before,after:before,error:message},
  {pending:p,before,after:{pending:null,playerManaPoolCards:[{uid:'shard-1'}]},error:message},
  {pending:{...p,continuation:null},before,after:successful,error:message},
  {pending:p,before,after:successful,error:'A different action failed.'},
  {pending:{...p,selected_indices:[]},before,after:successful,error:message},
  {pending:p,before,after:{pending:p,playerManaPoolCards:[{uid:'shard-2'}]},error:message},
]) assert.equal(isCompletedOpponentManaContinuation(fail),false,'Invalid or incomplete effect must not be accepted');
console.log('PASS continuation classification rejects partial/invalid effects');

// Public smoke: exact color payment and mandatory Response discard.
const win={};win.window=win;
vm.runInNewContext(readFileSync(join(root,'runtime/pvp-mana-draft.js'),'utf8'),win);
const draft=win.GL_PVP_MANA_DRAFT;
const shards=[{uid:'r1',kind:'GENERIC',class_name:''},{uid:'r2',kind:'GENERIC',class_name:''},{uid:'m1',kind:'CLASS',class_name:'Mage'}];
const payment={turn:'PLAYER',phase:'Battle',playerManaPoolCards:structuredClone(shards),aiManaPoolCards:[],pending:{type:'mana_shard_payment_choice',decision_side:'PLAYER',card_id:'S0-MAG-007',cost:2,mana_cost:2,selected_indices:[],selected_shard_uids:['r1','r2'],shard_choices:shards.map(x=>({uid:x.uid,kind:x.kind,value:x.uid==='m1'?2:1}))}};
draft.sync(payment,1);
assert.equal(draft.toggleShard(payment,'m1'),true);
assert.equal(draft.getInfo(payment).plan.value,2);
assert.deepEqual(JSON.parse(JSON.stringify(draft.payload(payment).args[0])),['m1']);
assert.deepEqual(payment.pending.selected_shard_uids,['r1','r2'],'Local selection does not mutate server snapshot');
payment.pending={...payment.pending,type:'response_payment_choice',cost:0,mana_cost:0,required_discard_count:1,selected_shard_uids:[],candidates:[{card_id:'S0-WAR-002',hand_index:1},{card_id:'S0-EVT-001',hand_index:2}],response_option:{card_id:'S0-ARC-003',hand_index:0}};
draft.sync(payment,2);
assert.ok(draft.payload(payment).error,'Response requires its additional discard');
assert.equal(draft.toggleDiscard(payment,1),true);
assert.deepEqual(JSON.parse(JSON.stringify(draft.payload(payment))),{name:'commitExactResponsePaymentWithDiscardChoice',args:[[],[1]]});
console.log('PASS exact Mana payment and Response discard smoke');

// PvP touch-drop projection and follow-on ordinary actions for both seats.
const {viewerSafeBoard,assertViewerSafeBoard}=await import('../server/viewer-safe.mjs');
for(const actorSeat of [1,2]){
 const a=new Authority(root);a.start({player1DeckKey:startingKeys[1],player2DeckKey:startingKeys[2]});a.completeOpening(actorSeat,'HEADS');
 const raw=a._canonicalForServerOnly(),s=raw.appState,side=actorSeat===1?'PLAYER':'AI',prefix=actorSeat===1?'player':'ai',opp=actorSeat===1?2:1;
 s.turn=side;s.phase='Battle';s.round=4;s.pending=null;s.responseWindow=null;s.gameOver=false;s.tributeCountThisReform=0;
 Object.assign(s[prefix+'Heroes'].LEFT,{card_id:'S0-WAR-H001',hp:100,maxHp:100,exhausted:false,statuses:[],exp_total:0,exp_cards:[],attachments:[null,null]});
 s[prefix+'Hand']=['S0-WAR-001'];s[prefix+'ManaPoolCards']=Array.from({length:12},(_,i)=>({uid:'drop-'+actorSeat+'-'+i,kind:'GENERIC',class_name:'',owner_side:side}));s[actorSeat===1?'mana':'aiMana']=12;
 a.injectTestFixture(raw);
 const view=(seat)=>{const b=viewerSafeBoard(a._viewForMaskingOnly(seat),{seat,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(b);return b.appState};
 let v=view(actorSeat);
 assert(v.pvpLocalHandDropTargets.some(x=>x.card_id==='S0-WAR-001'&&x.hand_index===0&&x.side==='PLAYER'&&x.lane==='LEFT'&&x.play));
 assert.deepEqual(view(opp).pvpLocalHandDropTargets,[]);assert.equal(a._canonicalForServerOnly().appState.pvpLocalHandDropTargets,undefined);
 const rev=a.revision;a.applyIntent(actorSeat,'beginPlayFromHand',[0]);v=view(actorSeat);
 assert.equal(a.revision,rev+1);assert.equal(v.pending.type,'source_selection');assert.ok(v.pending.legal_sources.includes('LEFT'));assert.deepEqual(v.pvpLocalHandDropTargets,[]);
 a.applyIntent(actorSeat,'chooseHeroFromBoard',['PLAYER','LEFT']);v=view(actorSeat);assert.equal(v.pending.type,'target_selection');assert.ok(v.pending.legal_targets.length>0);
 a.applyIntent(actorSeat,'cancelPendingAction',[]);assert.equal(view(actorSeat).pending,null);assert.equal(view(actorSeat).playerHand[0],'S0-WAR-001');
 const ref=a._canonicalForServerOnly();ref.appState.phase='Reform';ref.appState.tributeCountThisReform=0;a.injectTestFixture(ref);v=view(actorSeat);
 assert(v.pvpLocalHandDropTargets.some(x=>x.hand_index===0&&x.card_id==='S0-WAR-001'&&x.side==='PLAYER'&&x.lane==='LEFT'&&x.tribute));
 a.applyIntent(actorSeat,'beginTributeFromHand',[0]);v=view(actorSeat);assert.equal(v.pending.type,'tribute_target');assert.equal(v.playerHeroes.LEFT.exp_total,0);
 a.applyIntent(actorSeat,'cancelPendingAction',[]);v=view(actorSeat);assert.equal(v.pending,null);assert.equal(v.playerHand[0],'S0-WAR-001');assert.equal(v.playerHeroes.LEFT.exp_total,0);
 a.applyIntent(actorSeat,'beginTributeFromHand',[0]);a.applyIntent(actorSeat,'chooseHeroFromBoard',['PLAYER','LEFT']);v=view(actorSeat);assert.equal(v.pending,null);assert.equal(v.playerHeroes.LEFT.exp_total,100);assert.equal(v.playerHand.length,0);
 assert.throws(()=>a.applyIntent(actorSeat,'chooseHeroFromBoard',['PLAYER','LEFT']));
 console.log('PASS touch-drop legality, privacy, play source, Tribute cancel and single EXP commit seat',actorSeat);
}
