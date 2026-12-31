import assert from 'node:assert/strict';
import {join} from 'node:path';
import {Season0HeadlessAuthority} from '../server/headless-rc32.mjs';
import {season0StarterCatalog} from '../server/s0-pregame-catalog.mjs';
import {viewerSafeBoard,assertViewerSafeBoard} from '../server/viewer-safe.mjs';
const ids=Object.keys(season0StarterCatalog);
assert.deepEqual(ids,['s0_starter_02_yellow_blue','s0_starter_01_blue_red','s0_starter_03_red_white','s0_starter_04_green_yellow','s0_starter_05_white_green']);
for (const first of [1,2]) {
 const a=new Season0HeadlessAuthority(join(process.cwd(),'public/battle'));
 a.start({player1Deck:season0StarterCatalog[ids[0]].deck,player2Deck:season0StarterCatalog[ids[1]].deck});
 a.completeOpening(first,'HEADS');
 const initial=a._canonicalForServerOnly().appState;
 assert.ok(initial);
 for (let i=0;i<5;i++) {
   let st=a._canonicalForServerOnly().appState;
   const actor=st.turn==='PLAYER'?1:2;
   if(st.phase==='End')break;
   a.applyIntent(actor,'advancePhase',[]);
 }
 for(const seat of [1,2]){
  const masked=viewerSafeBoard(a._viewForMaskingOnly(seat),{seat,revision:a.revision,secret:Buffer.alloc(32)});
  assertViewerSafeBoard(masked);
 }
 console.log('PASS authority first seat',first,'revision',a.revision);
}

// Public Battle Log: preserve chronological committed action/resource/board
// facts while never serializing raw logs, hidden draws, or diagnostic text.
for(const seat of [1,2]){
 const a=new Season0HeadlessAuthority(join(process.cwd(),'public/battle'));
 a.start({player1Deck:season0StarterCatalog[ids[0]].deck,player2Deck:season0StarterCatalog[ids[1]].deck});a.completeOpening(1,'HEADS');
 const raw=a._viewForMaskingOnly(seat),s=raw.appState;
 const first=seat===1?'PLAYER':'AI',second=first==='PLAYER'?'AI':'PLAYER';
 const secret='PRIVATE_HAND_NEVER_IN_BATTLE_LOG';
 s.log=[secret];s.pvpPublicLogSequence=8;
 s.pvpPublicResourceJournal=[{kind:'OPENING',side:first,count:6,public_log_order:1,timestamp:10},{kind:'DRAW',side:second,count:1,public_log_order:2,timestamp:20},{kind:'BURN',side:first,target_side:second,count:4,gain:0,shortage:0,debt:3,public_log_order:5,timestamp:50},{kind:'PRIVATE',side:first,count:1,card_id:secret,public_log_order:6}];
 s.pvpActionEventsBySide={PLAYER:[],AI:[]};
 s.pvpActionEventsBySide[first].push({id:'pvp_battle_log_fixture_attack',card_id:'S0-MAG-023',title:'Aether Slash',label:'ATK',source_side:first,source_lane:'CENTER',target_side:second,target_lane:'LEFT',resolution_state:'RESOLVED',timestamp:30,played_event_order:1,public_log_order:3,public_log_resolved_order:4.5,public_log_resolved_timestamp:45,result_lines:['Hidden hand: '+secret],detail_lines:[secret],damage_breakdown_by_hero:[{side:second,lane:'LEFT',name:'Hero',summary:{actual_hp_damage:40,target_hp_before:100,target_hp_after:60}}]});
 s.pvpActionEventsBySide[second].push({id:'pvp_battle_log_fixture_defense',card_id:'S0-WAR-004',title:'Block',label:'DEF',source_side:second,source_lane:'LEFT',target_side:second,target_lane:'LEFT',timestamp:40,played_event_order:2,public_log_order:4,privateHand:[secret]});
 s.presentationEvents=[{type:'CARD_DRAWN',id:'secret-draw',side:second,card_id:'S0-MAG-029',hand_index:2},{type:'RACIAL_TOKEN_USED',id:'rc-token-fixture',side:first,token_cost:1,ability_name:'Ancestral Focus',public_log_order:7,timestamp:70}];
 s.pvpRc44FeedbackEvents=[{type:'PVP_RC44_FEEDBACK',id:'RC44-FX-1',public_log_order:8,timestamp:80,feedback:{kind:'swap',side:second,lane:'LEFT',to_lane:'CENTER',privateHand:[secret]}}];
 const masked=viewerSafeBoard(raw,{seat,revision:a.revision,secret:Buffer.alloc(32)});assertViewerSafeBoard(masked);
 const log=masked.appState.log.slice().reverse();
 assert(log[0].includes('Player 1 draws 6 cards'),JSON.stringify(log));
 assert(log[1].includes('Player 2 draws 1 card'),JSON.stringify(log));
 assert(log[2].includes('Player 1 Center attacks with Aether Slash → Player 2 Left'),JSON.stringify(log));
 assert(log[3].includes('Player 2 responds with Block'),JSON.stringify(log));
 assert(log[4].includes('Player 2 Left takes 40 damage (HP 100 → 60)'),JSON.stringify(log));
 assert(log[5].includes('Player 1 uses Mana Burn: Player 2 returns 4 Mana Shards; Player 2 gains 3 Mana Debt'),JSON.stringify(log));
 assert(log[6].includes('Player 1 uses Ancestral Focus (1 Racial Coin)'),JSON.stringify(log));
 assert(log[7].includes('Player 2 swaps LEFT ↔ CENTER'),JSON.stringify(log));
 assert.equal(log.length,8);assert(!log.join(' ').includes(secret));assert(!log.join(' ').includes('S0-MAG-029'));
 assert(!Object.hasOwn(masked.appState,'pvpPublicResourceJournal'));assert(!Object.hasOwn(masked.appState,'pvpPublicLogSequence'));
 console.log('PASS chronological public Battle Log + hidden draw/diagnostic privacy, seat',seat);
}
