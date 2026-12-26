import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {get} from 'node:http';
import {season0StarterCatalog} from '../server/s0-pregame-catalog.mjs';
import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
const context={window:{}};
vm.runInNewContext(readFileSync(new URL('../public/build-meta.js',import.meta.url),'utf8'),context);
const BUILD=context.window.GL_PVP_BUILD_META.buildId;
const port = 25100 + Math.floor(Math.random()*2200);
const processHandle=spawn(process.execPath,['server.js'],{
 cwd:process.cwd(),env:{...process.env,HOST:'127.0.0.1',PORT:String(port),IDLE_SWEEP_MS:'5000'},stdio:['ignore','pipe','pipe']
});
let logs='';processHandle.stdout.on('data',d=>logs+=d);processHandle.stderr.on('data',d=>logs+=d);
async function wait(check,ms=9000){const deadline=Date.now()+ms;while(Date.now()<deadline){const v=check();if(v)return v;await sleep(20);}throw Error('WS timeout '+logs.slice(-300));}
async function connect(id,role='player',seatToken=''){
 const params=new URLSearchParams({client:id,name:id,role,buildId:BUILD});
 const ws=new WebSocket('ws://127.0.0.1:'+port+'/ws?'+params.toString(),seatToken?['gl-pvp','seat.'+seatToken]:['gl-pvp']);const msgs=[];
 ws.addEventListener('message',event=>{try{msgs.push(JSON.parse(String(event.data)))}catch{}});
 await new Promise((yes,no)=>{ws.addEventListener('open',yes,{once:true});ws.addEventListener('error',no,{once:true})});
 const ch={ws,id,msgs,send(type,content={}){ws.send(JSON.stringify({type,clientBuildId:BUILD,matchId:msgs.findLast(m=>m.match)?.match.matchId,...content}));},
  until:(f,ms)=>wait(()=>msgs.find(f),ms),last:()=>msgs.at(-1)};
 await ch.until(m=>m.type==='snapshot');return ch;
}
try{
 await wait(()=>logs.includes('Listening'),25000);
 // RC48 registry/artwork identity: reject older client builds before seat allocation.
 const oldBuild=new WebSocket('ws://127.0.0.1:'+port+'/ws?client=qa-old-build&role=player&buildId=gl-s0-pvp-rc47-r40-r41-mr3-20261209-p80');
 const oldMessages=[];let oldClose=null;
 oldBuild.addEventListener('message',e=>{try{oldMessages.push(JSON.parse(String(e.data)))}catch{}});
 oldBuild.addEventListener('close',e=>{oldClose=e.code;});
 await wait(()=>oldMessages.some(m=>m.type==='error'&&m.code==='CLIENT_BUILD_MISMATCH'));
 await wait(()=>oldClose===4003);assert(!oldMessages.some(m=>m.type==='snapshot'));
 console.log('PASS incompatible RC47 client rejected before seat allocation');
 const priorBuild=new WebSocket('ws://127.0.0.1:'+port+'/ws?client=qa-prior-build&role=player&buildId=gl-s0-pvp-rc48-v20-db173-rb38-20261214-p96');
 const priorMessages=[];let priorClose=null;
 priorBuild.addEventListener('message',e=>{try{priorMessages.push(JSON.parse(String(e.data)))}catch{}});
 priorBuild.addEventListener('close',e=>{priorClose=e.code;});
 await wait(()=>priorMessages.some(m=>m.type==='error'&&m.code==='CLIENT_BUILD_MISMATCH'));
 await wait(()=>priorClose===4003);assert(!priorMessages.some(m=>m.type==='snapshot'));
 console.log('PASS incompatible RC48 P81-P96 client rejected before seat allocation');
 const v20Build=new WebSocket('ws://127.0.0.1:'+port+'/ws?client=qa-v20-build&role=player&buildId=gl-s0-pvp-v2.0-20261224');
 const v20Messages=[];let v20Close=null;
 v20Build.addEventListener('message',e=>{try{v20Messages.push(JSON.parse(String(e.data)))}catch{}});
 v20Build.addEventListener('close',e=>{v20Close=e.code;});
 await wait(()=>v20Messages.some(m=>m.type==='error'&&m.code==='CLIENT_BUILD_MISMATCH'));
 await wait(()=>v20Close===4003);assert(!v20Messages.some(m=>m.type==='snapshot'));
 console.log('PASS incompatible S0 v2.0 client rejected before seat allocation');


 const a=await connect('qa-seat-1'),b=await connect('qa-seat-2'),spec=await connect('qa-spectator','spectator');
 try {
  assert.equal(a.msgs[0].local.seat,1);assert.equal(b.msgs[0].local.seat,2);
  // Spectators do not own a reserved seat: closing a socket frees capacity.
  // At capacity, role changes cannot steal a slot or release a player seat.
  const spectators=[];
  const latestSpectators=()=>a.msgs.findLast(m=>m.type==='snapshot')?.spectators||[];
  const closeSpectator=async ch=>{ch.ws.close();await wait(()=>ch.ws.readyState===WebSocket.CLOSED&&!latestSpectators().some(x=>x.clientId===ch.id));};
  try{
   for(let i=1;i<=3;i++)spectators.push(await connect('qa-extra-spectator-'+i,'spectator'));
   await wait(()=>latestSpectators().length===4);
   const rejectedSpec=new WebSocket('ws://127.0.0.1:'+port+'/ws?client=qa-excess-spectator&role=spectator&buildId='+BUILD);
   const rejectedMessages=[];rejectedSpec.addEventListener('message',e=>rejectedMessages.push(JSON.parse(String(e.data))));
   await wait(()=>rejectedSpec.readyState===WebSocket.CLOSED);
   assert(rejectedMessages.some(x=>x.type==='error'&&/Spectator capacity reached/.test(x.message)));
   assert(!rejectedMessages.some(x=>x.type==='snapshot'));
   a.send('switch-role',{role:'spectator'});
   const deniedSwitch=await a.until(m=>m.type==='error'&&/Spectator capacity reached/.test(m.message));
   assert.equal(deniedSwitch.snapshot.local.role,'player');assert.equal(deniedSwitch.snapshot.local.seat,1);
   console.log('PASS spectator capacity enforced for join and role switch without losing a player seat');
   const previous=spectators[0], replacement=await connect(previous.id,'spectator');spectators[0]=replacement;
   await wait(()=>previous.ws.readyState===WebSocket.CLOSED);
   assert(latestSpectators().some(x=>x.clientId===replacement.id&&x.connected));
   assert.equal(latestSpectators().length,4);
   console.log('PASS replaced spectator socket cannot delete its active successor');
   await closeSpectator(replacement);
   const newSpec=await connect('qa-freed-slot','spectator');spectators[0]=newSpec;
   assert.equal(newSpec.msgs[0].spectators.length,4);
   console.log('PASS disconnect frees spectator slot and a new observer can join');
  }finally{for(const ch of spectators)if(ch.ws.readyState!==WebSocket.CLOSED)await closeSpectator(ch);}
  await wait(()=>latestSpectators().length===1);
  await new Promise((resolve,reject)=>{
   const request=get({hostname:'127.0.0.1',port,path:'/ws',headers:{Upgrade:'websocket',Connection:'Upgrade',Origin:'https://unapproved.invalid','Sec-WebSocket-Key':Buffer.alloc(16,1).toString('base64'),'Sec-WebSocket-Version':'13'}},res=>{res.resume();if([401,403].includes(res.statusCode))resolve();else reject(Error('Unexpected origin rejection status: '+res.statusCode))});
   request.on('upgrade',(_,socket)=>{socket.destroy();reject(Error('Foreign origin accepted'))});request.on('error',reject);
  });
  const wrong=new WebSocket('ws://127.0.0.1:'+port+'/ws?client='+a.id+'&buildId='+BUILD,['gl-pvp','seat.'+b.msgs[0].local.seatToken]);
  const denied=[];wrong.addEventListener('message',e=>denied.push(JSON.parse(String(e.data))));
  await wait(()=>wrong.readyState===WebSocket.CLOSED);
  assert(denied.some(x=>x.code==='SEAT_TOKEN_MISMATCH')&&!denied.some(x=>x.type==='snapshot'));
  console.log('PASS foreign Origin and another seat credential rejected before snapshot');
  const customDeck=structuredClone(Object.values(season0StarterCatalog)[0].deck);
  a.send('set-deck',{customDeck,deckName:'<b>PRIVATE_QA_DECK</b>'});
  const owner=await a.until(m=>m.local?.customDeck);
  assert(!/[<>]/.test(owner.local.deckName));
  for(const peer of [b,spec]){
    const view=await peer.until(m=>m.players?.some(x=>x.seat===1&&x.hasDeck));
    assert(!JSON.stringify(view).includes('PRIVATE_QA_DECK'));
    assert(!view.players.some(x=>x.deckKey||x.deckName||x.formation||x.customDeck||x.seatToken));
  }
  a.send('set-deck',{customDeck:{...customDeck,is_valid:false}});
  const rejected=await a.until(m=>m.type==='error'&&m.snapshot?.local?.customDeck);
  assert.deepEqual(rejected.snapshot.local.customDeck,owner.local.customDeck);
  a.send('set-deck',{customDeck:{extra:'X'.repeat(263000)}});
  await a.until(m=>m.type==='error'&&/too large/i.test(m.message));
  spec.send('set-deck',{customDeck});
  await spec.until(m=>m.type==='error'&&m.snapshot.local.role==='spectator'&&!m.snapshot.local.customDeck);
  console.log('PASS private deck, invalid selection rollback, oversized deck and spectator write rejection');
  a.send('set-deck',{deckKey:'s0_starter_01_blue_red'});b.send('set-deck',{deckKey:'s0_starter_02_yellow_blue'});
  await a.until(m=>m.local?.deckKey==='s0_starter_01_blue_red');
  await b.until(m=>m.local?.deckKey==='s0_starter_02_yellow_blue');
  a.send('ready',{ready:true});b.send('ready',{ready:true});await a.until(m=>m.players?.every(x=>x.ready));
  a.send('start-match');await Promise.all([a,b].map(ch=>ch.until(m=>m.match?.status==='coin-flip')));
  b.send('choose-coin-flip',{choice:'HEADS'});
  const flip=await a.until(m=>m.match?.status==='coin-result');
  const winner=flip.match.winnerSeat===1?a:b;
  winner.send('choose-turn-order',{order:'FIRST'});
  await a.until(m=>m.match?.turnOrder==='FIRST');
  a.send('coin-presented');b.send('coin-presented');
  const open=await a.until(m=>m.match?.status==='started');
  await b.until(m=>m.match?.status==='started');
  const initialRevision=open.match.revision,actor=open.match.firstSeat===1?a:b,other=actor===a?b:a;
  const observe=await spec.until(m=>m.match?.status==='started');
  for(const [m,sides] of [[open,['ai']],[observe,['ai','player']]]){
    const st=m.match.board.appState;
    for(const prefix of sides){
      assert(!st[prefix+'DeckName']&&!st[prefix+'StarterKey']);
      assert(!Object.values(st[prefix+'Heroes']).some(h=>h?.assigned_legacy_card_id||h?.legacy_package_id));
    }
  }
  for(const [sender,id,fields] of [[actor,'qa.match.denied',{matchId:'previous-match'}],[spec,'qa.observer.denied',{}],[other,'qa.turn.denied',{}]]){
    sender.send('runtime-intent',{clientActionId:id,baseRevision:initialRevision,intent:'advancePhase',args:[],...fields});
    const denied=await sender.until(m=>m.clientActionId===id);
    assert.equal(denied.ok,false);assert.equal(denied.snapshot.match.revision,initialRevision);
    if(fields.matchId)assert.equal(denied.code,'MATCH_MISMATCH');
  }
  console.log('PASS opponent and spectator privacy, stale match, spectator action and out-of-turn rejection');
  // Refuse an unsigned mutating action without touching the game state.
  actor.send('runtime-intent',{baseRevision:initialRevision,intent:'advancePhase',args:[]});
  const noId=await actor.until(m=>m.type==='error'&&m.code==='MISSING_ACTION_ID');
  assert.equal(noId.snapshot.match.revision,initialRevision,'No-ID action must not commit');
  assert.equal(noId.snapshot.match.board.appState.pending,open.match.board.appState.pending);
  actor.send('resync'); const stable=await actor.until(m=>m.type==='snapshot'&&m.forceImport&&m.match.status==='started');
  assert.equal(stable.match.revision,initialRevision);
  console.log('PASS missing action ID never mutates the authoritative state');
  const id='qa.valid.advance.0001';
  const req={clientActionId:id,baseRevision:initialRevision,intent:'advancePhase',args:[]};
  actor.send('runtime-intent',req);
  const ack=await actor.until(m=>m.type==='intent-result'&&m.clientActionId===id);
  assert.equal(ack.ok,true);assert.equal(ack.appliedRevision,initialRevision+1);
  assert.equal(ack.snapshot.match.revision,initialRevision+1);
  const mirror=await other.until(m=>m.type==='snapshot'&&m.match?.revision===initialRevision+1);
  assert.equal(mirror.match.revision,ack.snapshot.match.revision);
  assert.equal(mirror.match.board.appState.aiHand.every(x=>x==='__HIDDEN_CARD_BACK__'),true,'Opponent private Hand stays private');
  const spectatorView=await spec.until(m=>m.match?.revision===initialRevision+1);
  assert.equal(spectatorView.match.board.appState.aiHand.every(x=>x==='__HIDDEN_CARD_BACK__'),true);
  assert.equal(spectatorView.match.board.appState.pvpLocalLegalLegacyAbilities,undefined,'Spectators must not receive private Legacy legality');
  assert.equal(spectatorView.match.board.appState.pvpLocalHandDropTargets,undefined,'Spectators must not receive private hand-drop legality');
  assert.deepEqual(mirror.match.board.appState.pvpLocalHandDropTargets,[]);
  for(const row of ack.snapshot.match.board.appState.pvpLocalHandDropTargets)assert.equal(row.card_id,ack.snapshot.match.board.appState.playerHand[row.hand_index]);
  for(const v of [ack.snapshot,mirror])assert.deepEqual(Object.keys(v.match.board.appState.pvpLocalLegalLegacyAbilities).sort(),['CENTER','LEFT','RIGHT']);
  console.log('PASS actor ACK + viewer-safe opponent/spectator snapshots share the committed revision');
  actor.send('runtime-intent',req);
  const acks=actor.msgs.filter(m=>m.type==='intent-result'&&m.clientActionId===id);
  const replay=await wait(()=>actor.msgs.filter(m=>m.type==='intent-result'&&m.clientActionId===id).length>acks.length?
    actor.msgs.filter(m=>m.type==='intent-result'&&m.clientActionId===id).at(-1):null);
  assert.equal(replay.ok,true);assert.equal(replay.appliedRevision,initialRevision+1);
  assert.equal(replay.snapshot.match.revision,initialRevision+1);
  actor.send('runtime-intent',{...req,intent:'acknowledgePvpTurnStart'});
  const conflict=await actor.until(m=>m.type==='intent-result'&&m.code==='ACTION_ID_CONFLICT');
  assert.equal(conflict.ok,false);assert.equal(conflict.snapshot.match.revision,initialRevision+1);
  actor.send('runtime-intent',{clientActionId:'qa.stale.2',baseRevision:initialRevision,intent:'advancePhase',args:[]});
  const stale=await actor.until(m=>m.clientActionId==='qa.stale.2');
  assert.equal(stale.ok,false);assert.equal(stale.code,'STALE_REVISION');
  console.log('PASS duplicate idempotency, conflict ID rejection and stale revision');
  // A new connection owning the same verified seat replaces the old socket.
  const replacement=await connect(actor.id,'player',actor.msgs[0].local.seatToken);
  try{
   assert.equal(replacement.msgs[0].local.seat,actor.msgs[0].local.seat);
   // Replaced sockets must not have access to the mutable seat, whether
   // their transport closes immediately or they had buffered frames.
   try{actor.send('runtime-intent',{clientActionId:'qa.stale-socket.9',baseRevision:initialRevision+1,
     intent:'advancePhase',args:[]})}catch{}
   replacement.send('resync'); const current=await replacement.until(m=>m.forceImport&&m.match?.status==='started');
   assert.equal(current.match.revision,initialRevision+1);
   console.log('PASS verified seat reconnect does not authorize a stale socket');
   const concede={clientActionId:'qa.concede.010',baseRevision:current.match.revision};
   replacement.send('surrender-match',concede);
   const ended=await replacement.until(m=>m.type==='intent-result'&&m.clientActionId===concede.clientActionId);
   assert.equal(ended.ok,true,'A seat may concede despite no active-turn ownership');
   assert.equal(ended.snapshot.match.status,'finished');
   assert.equal(Date.parse(ended.snapshot.match.postMatchCleanupAt)-Date.parse(ended.snapshot.match.finishedAt),Number(process.env.POST_MATCH_CLEANUP_MS)||180000,'Authoritative post-match expiry');
   const finalRevision=ended.appliedRevision;
   const beforeReplay=replacement.msgs.filter(m=>m.type==='intent-result'&&m.clientActionId===concede.clientActionId).length;
   replacement.send('surrender-match',concede);
   const settled=await wait(()=>replacement.msgs.filter(m=>m.type==='intent-result'&&m.clientActionId===concede.clientActionId).length>beforeReplay?
    replacement.msgs.filter(m=>m.type==='intent-result'&&m.clientActionId===concede.clientActionId).at(-1):null);
   assert.equal(settled.ok,true,'Lost-ACK replay must remain idempotent after FINISHED');
   assert.equal(settled.appliedRevision,finalRevision);
   assert.equal(settled.snapshot.match.revision,finalRevision,'Replay must not apply concession twice');
   replacement.send('runtime-intent',{clientActionId:'qa.finished.011',baseRevision:finalRevision,intent:'advancePhase',args:[]});
   const afterFinished=await replacement.until(m=>m.type==='intent-result'&&m.clientActionId==='qa.finished.011');
   assert.equal(afterFinished.ok,false,'New actions forbidden after FINISHED');
   assert.equal(afterFinished.snapshot.match.revision,finalRevision);
   for(let i=0;i<14;i++)spec.send('resync');
   await spec.until(m=>m.type==='error'&&m.message==='Request rate exceeded.');
   console.log('PASS repeated resync requests limited');
   console.log('PASS lost surrender ACK replay after finished cannot mutate twice');
  } finally {replacement.ws.close()}
 } finally {a.ws.close();b.ws.close();spec.ws.close()}
} finally {processHandle.kill('SIGTERM')}
