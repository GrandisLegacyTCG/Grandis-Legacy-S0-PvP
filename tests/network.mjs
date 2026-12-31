import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {get,createServer} from 'node:http';
import {WebSocket as NativeWebSocket} from 'ws';
import {WebSocketServer as LiteWebSocketServer} from '../server/ws-compat.mjs';
import {season0StarterCatalog} from '../server/s0-pregame-catalog.mjs';
import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
const context={window:{}};
vm.runInNewContext(readFileSync(new URL('../public/build-meta.js',import.meta.url),'utf8'),context);
const BUILD=context.window.GL_PVP_BUILD_META.buildId;
const port = 25100 + Math.floor(Math.random()*2200);
const processHandle=spawn(process.execPath,['server.js'],{
 cwd:process.cwd(),env:{...process.env,HOST:'127.0.0.1',PORT:String(port),IDLE_SWEEP_MS:'5000',WS_HEARTBEAT_INTERVAL_MS:'400',WS_HEARTBEAT_TIMEOUT_MS:'1000'},stdio:['ignore','pipe','pipe']
});
let logs='';processHandle.stdout.on('data',d=>logs+=d);processHandle.stderr.on('data',d=>logs+=d);
async function wait(check,ms=9000){const deadline=Date.now()+ms;while(Date.now()<deadline){const v=check();if(v)return v;await sleep(20);}throw Error('WS timeout '+logs.slice(-300));}
async function connect(id,role='player',seatToken='',autoPong=true){
 const params=new URLSearchParams({client:id,name:id,role,buildId:BUILD});
 const ws=new NativeWebSocket('ws://127.0.0.1:'+port+'/ws?'+params.toString(),seatToken?['gl-pvp','seat.'+seatToken]:['gl-pvp'],{autoPong});const msgs=[];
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
  const peerSnapshots=[other,spec].map(ch=>ch.msgs.filter(m=>m.type==='snapshot').length);
  actor.send('runtime-intent',req);
  const acks=actor.msgs.filter(m=>m.type==='intent-result'&&m.clientActionId===id);
  const replay=await wait(()=>actor.msgs.filter(m=>m.type==='intent-result'&&m.clientActionId===id).length>acks.length?
    actor.msgs.filter(m=>m.type==='intent-result'&&m.clientActionId===id).at(-1):null);
  assert.equal(replay.ok,true);assert.equal(replay.appliedRevision,initialRevision+1);
  assert.equal(replay.snapshot.match.revision,initialRevision+1);
  await sleep(80);
  assert.deepEqual([other,spec].map(ch=>ch.msgs.filter(m=>m.type==='snapshot').length),peerSnapshots);
  console.log('PASS duplicate replay ACK is sent to actor only');
  const receiptFor=async(ch,asked=id,fields={})=>{
    const count=ch.msgs.length;ch.send('resync',{recoverActionId:asked,...fields});
    return wait(()=>ch.msgs.slice(count).find(m=>m.type==='snapshot'&&m.forceImport&&m.actionRecovery?.clientActionId===asked));
  };
  const recovered=await receiptFor(actor);
  assert.deepEqual(recovered.actionRecovery,{clientActionId:id,status:'committed',appliedRevision:initialRevision+1});
  for(const ch of [other,spec]){
    const masked=await receiptFor(ch);
    assert.deepEqual(masked.actionRecovery,{clientActionId:id,status:'not-found',appliedRevision:null});
  }
  const oldMatch=await receiptFor(actor,id,{matchId:'old-match'});
  assert.equal(oldMatch.actionRecovery.status,'not-found');
  const missing=await receiptFor(actor,'qa.never-committed');
  assert.equal(missing.actionRecovery.status,'not-found');
  console.log('PASS optional receipt lookup is read-only, owner-only and match-scoped');
  // Simulate a half-open peer: native transport deliberately ignores control
  // Ping. Its authenticated seat is reserved and reconnects at the same revision.
  // The other player can stay connected throughout, without a false idle loss.
  const silent=await connect(other.id,'player',other.msgs[0].local.seatToken,false);
  await wait(()=>silent.ws.readyState===WebSocket.CLOSED,5000);
  const left=await wait(()=>actor.msgs.findLast(m=>m.type==='snapshot'&&m.players?.some(p=>p.clientId===other.id&&!p.connected)));
  assert.equal(left.match.revision,initialRevision+1);assert.equal(left.match.status,'started');
  const healed=await connect(other.id,'player',other.msgs[0].local.seatToken);
  assert.equal(healed.msgs[0].local.seat,other.msgs[0].local.seat);
  assert.equal(healed.msgs[0].match.revision,initialRevision+1);
  assert.equal(healed.msgs[0].match.status,'started');
  await sleep(1700);
  assert.equal(healed.ws.readyState,WebSocket.OPEN,'healthy control Pong preserves connection');
  assert.equal(actor.ws.readyState,WebSocket.OPEN,'healthy opponent stays connected');
  console.log('PASS missing native control Pong releases only the socket; authenticated waiting seat resumes unchanged');
  // Do not disconnect the recovered peer until the game has ended.
  other.replacement=healed;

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
   const reconnectReceipt=await receiptFor(replacement);
   assert.equal(reconnectReceipt.actionRecovery.status,'committed');
   assert.equal(reconnectReceipt.actionRecovery.appliedRevision,initialRevision+1);
   console.log('PASS recovered acting player sees its own original receipt without replay');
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
 } finally {a.ws.close();b.ws.close();a.replacement?.ws.close();b.replacement?.ws.close();spec.ws.close()}
} finally {processHandle.kill('SIGTERM')}

// Offline fallback implements the same control Ping/Pong and terminate surface.
const http=createServer();const lite=new LiteWebSocketServer({server:http,verifyClient:()=>true});
let litePeer;lite.on('connection',ws=>litePeer=ws);
await new Promise(resolve=>http.listen(0,'127.0.0.1',resolve));
const liteClient=new NativeWebSocket('ws://127.0.0.1:'+http.address().port+'/ws',['gl-pvp']);
try{
  await new Promise((resolve,reject)=>{liteClient.once('open',resolve);liteClient.once('error',reject)});
  const nonce=Buffer.from('light-pong');
  const pong=await new Promise(resolve=>{litePeer.on('pong',resolve);litePeer.ping(nonce)});
  assert.deepEqual(pong,nonce);
  litePeer.terminate();
  assert.equal(litePeer.readyState,3);
  await wait(()=>liteClient.readyState===WebSocket.CLOSED);
  console.log('PASS fallback WebSocket control Ping/Pong and terminate');
}finally{liteClient.terminate();await new Promise(resolve=>http.close(resolve))}

// Exercise the actual battlefield transport with a deterministic clock and
// same-origin iframe bridge. No engine/card state is mutated by the fixture.
function battleRecoveryHarness(seat){
  let now=1000,tid=0;const timers=new Map(),posted=[],elements=new Map(),listeners=new Map(),events=[];
  const clock={setTimeout:(fn,ms)=>{const id=++tid;timers.set(id,{fn,at:now+ms});return id;},clearTimeout:id=>timers.delete(id)};
  const tick=ms=>{const limit=now+ms;for(;;){const due=[...timers.entries()].filter(([,x])=>x.at<=limit).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;timers.delete(due[0]);now=due[1].at;due[1].fn()}now=limit;};
  const parent={postMessage:msg=>posted.push(msg)};
  const doc={readyState:'loading',visibilityState:'visible',body:{appendChild:x=>elements.set(x.id,x)},createElement:()=>({style:{},setAttribute(){}}),getElementById:id=>elements.get(id)||null,addEventListener(){},querySelector:()=>null};
  const win={parent,GL_LOCAL_AI_BRIDGE:{importSnapshot:()=>true},GL_GAME_ENGINE:{},GL_AUTHORITY_ADAPTER:{register(){},use(){}},GL_PVP_BUILD_META:{buildId:BUILD},GL_GAME_UI:{render(){},openingBusy:()=>false},
    addEventListener:(kind,fn)=>listeners.set(kind,fn),dispatchEvent:e=>events.push(e)};
  const sandbox={window:win,document:doc,location:{search:'?embedded=1',origin:'https://example.test',pathname:'/pvp/battle/'},URLSearchParams,WebSocket:{OPEN:1},sessionStorage:{getItem:k=>k.includes('client')?'fixture-'+seat:'player',removeItem(){}},localStorage:{getItem:()=>''},performance:{now:()=>now},Date:{now:()=>now,parse:Date.parse},setTimeout:clock.setTimeout,clearTimeout:clock.clearTimeout,setInterval(){},console,CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts.detail}}};
  vm.runInNewContext(readFileSync(new URL('../public/battle/runtime/pvp-network.js',import.meta.url),'utf8'),sandbox);
  const net=win.GL_S0_PVP_NETWORK;net.connect();
  const deliver=message=>listeners.get('message')({source:parent,origin:'https://example.test',data:{channel:'gl-pvp-battle-transport-v1',kind:'server',message}});
  const snap=(rev,receipt)=>({type:'snapshot',forceImport:true,local:{role:'player',seat},match:{status:'started',matchId:'fixture-match',revision:rev,board:{pvpPrivateStateMasked:true,pvpRecipientSeat:seat,appState:{turn:'PLAYER',phase:'Deploy'}}},...(receipt?{actionRecovery:receipt}:{})});
  deliver({type:'bridge-transport',connected:true});deliver(snap(10));
  const actions=()=>posted.filter(p=>p.kind==='send'&&p.message.type==='runtime-intent');
  return {net,tick,posted,deliver,snap,actions,elements,events};
}
for(const seat of [1,2]){
  const f=battleRecoveryHarness(seat);
  const issued=f.net.sendIntent('advancePhase');
  assert.equal(issued.ok,true);const first=f.actions()[0].message.clientActionId;
  f.tick(9000);
  assert.equal(f.net.state.inflight,true,'timeout stays locked');
  assert.equal(f.net.sendIntent('advancePhase').error,'Waiting…');
  assert.equal(f.posted.at(-1).message.recoverActionId,first);
  f.deliver(f.snap(11,{clientActionId:first,status:'committed',appliedRevision:11}));
  assert.equal(f.net.state.inflight,false);
  assert.equal(f.actions().length,1,'recovery never retries mutation');
  const second=f.net.sendIntent('advancePhase');
  assert(second.ok);const next=f.actions().at(-1).message.clientActionId;
  f.tick(9000);f.tick(5000);
  assert.equal(f.posted.at(-1).kind,'reconnect');
  assert.equal(f.net.sendIntent('advancePhase').error,'Reconnecting…');
  f.deliver({type:'bridge-transport',connected:false});
  f.deliver({type:'bridge-transport',connected:true});f.deliver(f.snap(12));
  assert.equal(f.posted.at(-1).message.recoverActionId,next,'reconnect queries original ID');
  // Old backend ignores optional recoverActionId but returns an ordered full
  // forced snapshot. Never retry, even if the original receipt is unavailable.
  f.deliver(f.snap(12));
  assert.equal(f.net.state.inflight,false);
  assert.equal(f.actions().length,2);
  assert.equal(f.net.sendIntent('advancePhase').ok,true);
  const third=f.actions().at(-1).message.clientActionId;
  f.deliver({type:'intent-result',clientActionId:third,ok:false,code:'STALE_REVISION',message:'raw authority diagnostics',snapshot:f.snap(12)});
  assert.equal(f.elements.get('glPvpActionToast').textContent,'Waiting…');
  assert(!f.events.some(e=>String(e.detail?.message||'').includes('raw authority')));
}
console.log('PASS actual client recovery: both seats, ACK/resync/reconnect, legacy server, and plain notifications');

// Verify the lobby/direct intent channel also keeps unresolved actions locked.
{
  const ctx={window:{}};
  let outstanding=0;const fns=new Map(),sent=[],reconnect=[];
  vm.runInNewContext(readFileSync(new URL('../public/pvp/intent-channel.js',import.meta.url),'utf8'),{...ctx,Date,Math});
  const api=ctx.window.GL_CREATE_PVP_INTENT_CHANNEL({
    now:()=>1000,clientId:()=> 'fixture',timeoutMs:1000,recoveryMs:1000,
    getSnapshot:()=>({local:{role:'player'},match:{status:'started',matchId:'m',revision:10}}),
    send:(type,data)=>{sent.push({type,data});return true},
    setTimeout:fn=>{const k=++outstanding;fns.set(k,fn);return k},clearTimeout:k=>fns.delete(k),
    onReconnect:()=>reconnect.push(true)
  });
  const tick=()=>{const k=fns.keys().next().value,fn=fns.get(k);fns.delete(k);fn()};
  const first=api.sendIntent('advancePhase');
  tick();assert.equal(api.getState().inFlight,true);
  assert.equal(sent.at(-1).data.recoverActionId,first.clientActionId);
  tick();assert.equal(reconnect.length,1);assert(api.getState().inFlight);
  const snap={forceImport:true,local:{role:'player'},match:{matchId:'m',revision:11}};
  api.handleSnapshot(snap);assert.equal(sent.at(-1).data.recoverActionId,first.clientActionId);
  api.handleSnapshot({...snap,actionRecovery:{clientActionId:first.clientActionId,status:'committed',appliedRevision:11}});
  assert.equal(api.getState().inFlight,false);
  assert.equal(sent.filter(x=>x.type==='runtime-intent').length,1);
}
console.log('PASS lobby intent channel recovery never retransmits a mutating request');
