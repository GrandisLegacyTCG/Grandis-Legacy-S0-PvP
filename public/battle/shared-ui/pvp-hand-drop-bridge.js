/* Touch drop continuation follows only the correlated authoritative ACK. */
(()=>{'use strict';
 const net=()=>window.GL_S0_PVP_NETWORK?.state;
 const snap=()=>net()?.snapshot?.appState;
 const ready=()=>{const n=net(),s=snap();return !!(n?.connected&&n.lastImportedRevision===n.revision&&n.role==='player'&&n.status==='started'&&!n.inflight&&!window.GL_GAME_UI?.openingBusy?.()&&s?.turn==='PLAYER'&&!s.pending&&!s.responseWindow&&!s.gameOver);};
 let follow=null;
 const reset=()=>{follow=null;};
 window.addEventListener('gl-pvp-intent-error',reset);
 window.addEventListener('gl-pvp-local-choice-reset',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
 const bridge={
   getSnapshot:()=>ready()?snap():null,
   getRevision:()=>net()?.revision??null,
   getTargets:(index,cardId)=>ready()&&snap()?.playerHand?.[index]===cardId?(snap().pvpLocalHandDropTargets||[]).filter(x=>x.hand_index===index&&x.card_id===cardId):[],
   perform(index,cardId,side,lane,mode){
     const n=net();if(!ready()||follow)return false;
     const legal=bridge.getTargets(index,cardId).some(x=>x.side===side&&x.lane===lane&&(mode==='PLAY'?x.play:mode==='TRIBUTE'&&x.tribute));
     if(!legal)return false;
     const revision=n.revision,seat=n.seat,ws=n.ws;
     const result=window.GL_GAME_UI?.intent?.(mode==='TRIBUTE'?'beginTributeFromHand':'beginPlayFromHand',[index]);
     if(!result?.ok||!n.inflightActionId)return false;
     follow={actionId:n.inflightActionId,revision,seat,ws,index,cardId,side,lane,mode};return true;
   }
 };
 window.addEventListener('gl-pvp-committed-ack',e=>{
   const r=follow,n=net(),s=snap(),p=s?.pending,d=e.detail;
   if(!r||r.actionId!==d?.clientActionId)return;
   follow=null; // one-shot, even if a later validation fails
   if(!d?.ok||!n?.connected||n.lastImportedRevision!==n.revision||n.role!=='player'||n.status!=='started'||n.inflight||n.seat!==r.seat||n.ws!==r.ws||
     n.revision!==r.revision+1||d.revision!==n.revision||s?.turn!=='PLAYER'||s.responseWindow||s.gameOver||
     p?.decision_side!=='PLAYER'||p.card_id!==r.cardId||Number(p.hand_index)!==r.index||s.playerHand?.[r.index]!==r.cardId)return;
   if(r.mode==='TRIBUTE'){
     if(r.side==='PLAYER'&&p.type==='tribute_target'&&(p.legal_targets||[]).includes(r.lane))
       window.GL_GAME_UI?.chooseDropTributeHero?.(p,r.side,r.lane);
   }else if((p.type==='source_selection'&&r.side==='PLAYER'&&(p.legal_sources||[]).includes(r.lane))||
            (p.type==='target_selection'&&p.target_side===r.side&&(p.legal_targets||[]).includes(r.lane)))
     window.GL_GAME_UI?.intent?.('chooseHeroFromBoard',[r.side,r.lane]);
   // Other choices stay open for the normal manual UI. No forced cancel or retry.
 });
 window.GL_PVP_HAND_DROP=Object.freeze(bridge);
})();
