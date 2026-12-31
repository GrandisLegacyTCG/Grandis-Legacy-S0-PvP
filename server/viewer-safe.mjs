/**
 * Server-owned viewer projection. Never send a canonical RC31 board directly.
 * The engine provides a PLAYER-relative perspective for either seat.
 * This projection intentionally omits unaudited diagnostic/event internals.
 */
const HIDDEN = '__HIDDEN_CARD_BACK__';
const clone = (v) => structuredClone(v);
const hidden = (n) => Array.from({length: Math.max(0, Math.min(1000, Number(n) || 0))}, () => HIDDEN);
function safeFeedback(src,depth){
  if(!src||depth>4||!['attack','heal','cleanse','invincible','negate','reflect','revive','hp','status','group','attachment_discard','defense','swap','legacy'].includes(src.kind))return null;
  const out={kind:src.kind};
  if(['PLAYER','AI'].includes(src.side))out.side=src.side;
  if(['PLAYER','AI'].includes(src.source_side))out.source_side=src.source_side;
  if(['LEFT','CENTER','RIGHT'].includes(src.source_lane))out.source_lane=src.source_lane;
  if(['contact','magic','arrow','hammer','kunai'].includes(src.motion_profile))out.motion_profile=src.motion_profile;
  if(['green','holy','poison','ice','nova','arcane','fire'].includes(src.tone))out.tone=src.tone;
  if(['draxen','garrick','aurex','bromir'].includes(src.weapon))out.weapon=src.weapon;
  for(const k of ['area','reflecting','returnFlight','magic_arrow','flash','applied','burnImpact'])if(typeof src[k]==='boolean')out[k]=src[k];
  if(['LEFT','CENTER','RIGHT'].includes(src.lane))out.lane=src.lane;
  if(src.kind==='swap'){if(!['LEFT','CENTER','RIGHT'].includes(src.to_lane)||!out.lane||src.to_lane===out.lane||!out.side)return null;out.to_lane=src.to_lane;}
  for(const k of ['hero_id','card_id','legacy_card_id'])if(/^S0-[A-Z0-9]+-[A-Z0-9]+$/.test(String(src[k]||'')))out[k]=src[k];
  if(typeof src.hero_instance==='string'&&/^[A-Za-z0-9:_-]{1,100}$/.test(src.hero_instance))out.hero_instance=src.hero_instance;
  for(const k of ['hp_before','hp_after'])if(Number.isFinite(src[k]))out[k]=Math.max(0,Math.min(10000,src[k]));
  // Public physical poses only. Never relay Hero snapshots or arbitrary fields.
  if(src.kind==='revive')for(const k of ['revive_from_exhausted','revive_to_exhausted'])
    if(typeof src[k]==='boolean')out[k]=src[k];
  for(const k of ['omit_defense','has_damage','play_sound','cleanse','visual_heal_only','sound_only','burn'])if(typeof src[k]==='boolean')out[k]=src[k];
  if(['heal','damage'].includes(src.hp_change))out.hp_change=src.hp_change;
  for(const k of ['attack_kind','defense_kind'])if(['P','M'].includes(src[k]))out[k]=src[k];
  if(['hit','block','dodge','negate','invincible'].includes(src.outcome))out.outcome=src.outcome;
  if(['stoneblood','attack_secondary'].includes(src.reason))out.reason=src.reason;
  for(const k of ['status_before','status_after'])if(Number.isInteger(src[k])&&src[k]>=0&&src[k]<=6)out[k]=src[k];
  if(['Poison','Burn','Freeze','Stun','Bleed'].includes(src.status))out.status=src.status;
  if(src.slot===0||src.slot===1)out.slot=src.slot;
  for(const k of ['parallel','after'])if(Array.isArray(src[k]))out[k]=src[k].slice(0,12).map(x=>safeFeedback(x,depth+1)).filter(Boolean);
  return out;
}
const safeEvent = (event) => {
  if (!event || typeof event !== 'object') return null;
  // Only the affected player receives their resolved loss notification.
  // A Mana Burn/Steal result goes ONLY to the losing seat. Self-paid
  // Ability costs and the initiating player's choice must not produce a loss toast.
  if(event.type==='MANA_LOSS_COMMITTED'){
    // Self-paid Paladin/Crusader Class Ability is visible ONLY to its owner;
    // opponent-caused Mana Burn/Steal retains its existing recipient-only policy.
    const ownAbilitySpend=event.side==='PLAYER'&&event.source_side==='PLAYER'&&event.loss_kind==='ABILITY_SPEND';
    const enemyRemoval=event.side==='PLAYER'&&event.source_side==='AI'&&event.loss_kind!=='ABILITY_SPEND';
    if(!ownAbilitySpend&&!enemyRemoval)return null;
  }
  if(event.type==='PVP_RC44_FEEDBACK'){
    const feedback=safeFeedback(event.feedback,0);
    return feedback&&/^RC44-FX-\d+$/.test(String(event.id))?{type:event.type,id:event.id,feedback,...(event.await_cleanse===true?{await_cleanse:true}:{})}:null;
  }
  const out = {};
  for (const k of ['id', 'type', 'side', 'actor_side', 'reason', 'group_id', 'group_index', 'hand_index', 'timestamp']) {
    if (Object.hasOwn(event, k)) out[k] = event[k];
  }
  if (event.type === 'CARD_DRAWN' && (event.side || event.actor_side) === 'PLAYER') out.card_id = event.card_id;
  // Explicit selected Main Deck / Discard pickups are public BY RULE after
  // their source action commits. Ordinary Draw and Opening Hand stay private.
  if (event.type === 'CARD_PUBLIC_PICKUP') {
    if(!['Main Deck','Discard'].includes(event.from_zone) ||
       !['PLAYER','AI'].includes(event.side) ||
       !/^[A-Za-z0-9_-]{1,80}$/.test(String(event.card_id||'')) ||
       !/^S0-[A-Z0-9]+-[A-Z0-9]+$/.test(String(event.card_id||''))) return null;
    out.card_id=event.card_id;
    out.from_zone=event.from_zone;
    if(typeof event.source_action_id==='string'&&/^pvp_(?:PLAYER|AI)_[A-Za-z0-9_-]{1,100}$/.test(event.source_action_id))out.source_action_id=event.source_action_id;
    delete out.hand_index; // Public card identity does not expose opponent Hand slot. 
    if(typeof event.source_card_id==='string'&&/^S0-[A-Z0-9]+-[A-Z0-9]+$/.test(event.source_card_id))
      out.source_card_id=event.source_card_id;
  }
  if (event.type === 'CARD_NEGATED') {
    for (const k of ['counter_side','counter_card_id','target_side','target_card_id'])
      if (Object.hasOwn(event,k)) out[k]=event[k];
  }
  if (event.type === 'RACIAL_TOKEN_USED') {
    for (const k of ['ability_name','source_hero_card_id','token_cost'])
      if (Object.hasOwn(event,k)) out[k]=event[k];
  }
  // Rank Up's committed EXP was already placed beneath the public Hero.
  // Publish only the exact public card IDs required to play synchronized VFX;
  // never serialize private Hand, undisclosed draws, Shard UID or engine state.
  if (event.type === 'RANK_UP_COMMITTED') {
    for (const k of ['lane','from_card_id','to_card_id','rank','return_quota','automatic_return'])
      if (Object.hasOwn(event,k)) out[k]=event[k];
    if(typeof event.exhausted==='boolean')out.exhausted=event.exhausted;
    out.exp_card_ids = Array.isArray(event.exp_card_ids)
      ? event.exp_card_ids.filter(id=>typeof id==='string'&&/^S0-[A-Z0-9-]+$/.test(id)).slice(0,32) : [];
  }
  if(event.type==='MANA_LOSS_COMMITTED'){
    out.source_side=event.source_side==='PLAYER'?'PLAYER':'AI';
    out.effect_name=String(event.effect_name||'Ability').slice(0,100);
    if(typeof event.effect_card_id==='string'&&/^S0-[A-Z0-9]+-[A-Z0-9]+$/.test(event.effect_card_id))out.effect_card_id=event.effect_card_id;
    if(typeof event.effect_action_id==='string'&&/^pvp_(PLAYER|AI)_/.test(event.effect_action_id))out.effect_action_id=publicScalar(event.effect_action_id,120);
    out.removed_count=Math.max(0,Math.min(12,Math.trunc(Number(event.removed_count)||0)));
    out.mana_debt_added=Math.max(0,Math.trunc(Number(event.mana_debt_added)||0));
    out.shard_details=String(event.shard_details||'').slice(0,220);
    out.loss_kind=event.source_side==='PLAYER'?'ABILITY_SPEND':'OPPONENT_REMOVE';
    out.removed_shards=(Array.isArray(event.removed_shards)?event.removed_shards:[]).slice(0,12).map(sh=>({
      kind:sh?.kind==='CLASS'?'CLASS':'MANA',
      class_name:sh?.kind==='CLASS'?String(sh.class_name||'').slice(0,40):''
    }));
  }
  if (event.type === 'TRIAL_EXP_RETURNED_TO_HAND') {
    for (const k of ['lane','card_id','rank_up_id','choice_animated'])
      if (Object.hasOwn(event,k)) out[k]=event[k];
  }
  if (event.type !== 'CARD_DRAWN' && ['CARD_PLAYED', 'ATTACK', 'RESPONSE', 'TRIBUTE', 'RANK_UP'].includes(event.type)) out.card_id = event.card_id;
  return out;
};
// PvP Part 3: Card Played is public, but the unsanitized engine audit journal is
// not. Project only committed played cards and public combat metrics. Do NOT
// serialize unplayed Hand/Deck identities, detailed search results or raw logs.
const publicCardId = id => typeof id === 'string' && /^S0-[A-Z0-9]+-[A-Z0-9]+$/.test(id);
const publicLane = lane => ['LEFT','CENTER','RIGHT'].includes(lane) ? lane : null;
const publicSide = side => ['PLAYER','AI'].includes(side) ? side : null;
const publicScalar = (value,max=180) => String(value??'').replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,max);
const publicNumber = n => Number.isFinite(Number(n)) ? Math.max(-10000,Math.min(100000,Number(n))) : 0;
// These numeric metrics are public once the Attack resolves; do not publish
// the engine's nested details, source deck inventories or unrevealed choices.
const publicDamageSummary = src => {
  if(!src || typeof src!=='object')return undefined;
  const allowed=['base_damage','damage_after_modifiers','response_block','passive_reduction',
    'active_reduction','follow_up_incoming_damage','follow_up_damage','calculated_final_damage',
    'actual_hp_damage','overkill','target_hp_before','target_hp_after','burn_damage'];
  const out={};for(const key of allowed)if(Object.hasOwn(src,key))out[key]=publicNumber(src[key]);
  return Object.keys(out).length ? out : undefined;
};
const publicDamageModifiers = input => (Array.isArray(input)?input:[]).slice(0,14).map(m=>{
  if(!m||typeof m!=='object'||!Number.isFinite(Number(m.amount)))return null;
  const type=String(m.source_type||'Modifier');
  if(!['Attachment','Hero Ability','Status','Event','Runtime','Modifier'].includes(type))return null;
  const raw=String(m.source_name||type);
  const safe=/^[\w\s+'-]{1,75}$/.test(raw)&&!/(?:hand|deck|search|private|unrevealed|hidden|choice)/i.test(raw);
  return {source_type:type,source_name:safe?raw:type,amount:publicNumber(m.amount)};
}).filter(Boolean);
const safePlayedResultLine = line => {
  if(typeof line!=='string'||line.length>300)return false;
  // Only combat/visible-status outcomes are safe; the rest can contain the
  // exact identity of cards searched, viewed, returned or still in Hand/Deck.
  if(/\b(hand|main deck|shard deck|search|reveal|look at|top card|bottom card|deck order|random card|private)\b/i.test(line)||/S0-[A-Z0-9]+-[A-Z0-9]+/i.test(line))return false;
  return /\b(damag\w*|hp\s*:|block\w*|dodg\w*|counter\w*|negat\w*|cancel\w*|status\w*|heal\w*|poison\w*|burn\w*|bleed\w*|freez\w*|stun\w*|sleep\w*|invincib\w*|prevent\w*|resolv\w*|defeat\w*|reflect\w*)\b/i.test(line);
};
// These are the engine's fixed Response narration templates. Actor prefixes
// originated in the resolving seat's local frame and are not mirrored by the
// side-value projection. Derive the actor from the committed journal owner.
function publicResponseLine(line,label,side){
  const text=publicScalar(line,300);
  const prefix=/^(?:You|Opponent|PLAYER|AI) (used|uses|responded with|responds with|played|passed)\b/i;
  if(!prefix.test(text))return text;
  const actor=label==='ATK'?(side==='PLAYER'?'AI':'PLAYER'):['DEF','REACTION','RESPONSE','COUNTER'].includes(label)?side:null;
  if(!actor)return text;
  return (actor==='PLAYER'?'You':'Opponent')+text.slice(text.indexOf(' '));
}
function safePlayedAction(event,side,committedPickups=[]) {
  if(!event||typeof event!=='object'||!publicCardId(event.card_id))return null;
  if(!publicSide(side))return null;
  const label=publicScalar(event.label||'ACTION',22).toUpperCase();
  const out={
    id:publicScalar(event.id||'',120), label:/^[A-Z ]{1,22}$/.test(label)?label:'ACTION',
    card_id:event.card_id,
    title:publicScalar(event.title||event.card_id,120),
    action_line:(side==='PLAYER'?'You':'Opponent')+' played '+publicScalar(event.title||event.card_id,120)+'.',
    source_side:side,source_lane:publicLane(event.source_lane),
    target_side:publicSide(event.target_side),target_lane:publicLane(event.target_lane),
    round:Math.max(1,Math.min(9999,Number(event.round)||1)),
    phase:publicScalar(event.phase||'',25),turn:publicSide(event.turn),
    timestamp:Math.max(0,Number(event.timestamp)||0),
    played_event_order:Math.max(0,Number(event.played_event_order)||0),
    resolution_state:publicScalar(event.resolution_state||'RESOLVED',20),
    result_lines:(Array.isArray(event.result_lines)?event.result_lines:[])
      .filter(safePlayedResultLine).slice(0,14).map(line=>publicScalar(line,300).replace(/^(AI|PLAYER)\s+/i,side==='PLAYER'?'You ':'Opponent ')),
    response_lines:(Array.isArray(event.response_lines)?event.response_lines:[])
      .filter(safePlayedResultLine).slice(0,8).map(line=>publicResponseLine(line,label,side))
  };
  // Hero identity and EXP gained are public once the action was played.
  // Never include snapshots, raw detail_lines, hidden inventory or audit traces.
  for(const key of ['source_hero_card_id','target_hero_card_id','defended_hero_card_id'])
    if(publicCardId(event[key]))out[key]=event[key];
  for(const which of ['source','target']){
    const id=event[which+'_snapshot']?.card_id;
    if(!out[which+'_hero_card_id']&&publicCardId(id))out[which+'_hero_card_id']=id;
  }
  if(label==='TRIBUTE'){
    const tributeLine=(Array.isArray(event.result_lines)?event.result_lines:[])
      .find(line=>typeof line==='string'&&/\bgained\s+\d+\s+EXP\b/i.test(line));
    const value=Number.isFinite(Number(event.exp_gained))?Number(event.exp_gained):
      tributeLine?Number(/\bgained\s+(\d+)\s+EXP\b/i.exec(tributeLine)?.[1]):NaN;
    if(Number.isFinite(value)&&value>=0&&value<=200)out.exp_gained=value;
  }
  if(label==='DEF'){
    const allowed=['block','dodge','second_chance','dragon_scale','area_reduce','immunity',
      'absolute_reflect','legacy_reduce','negate_return','reflect','step_in'];
    const kind=String(event.response_kind||'').toLowerCase();
    if(allowed.includes(kind))out.response_kind=kind;
    // A named Response can be useful even if its text is not a literal BLOCK/DODGE keyword.
    if(typeof event.defense_text==='string')out.defense_text=publicScalar(event.defense_text,140);
  }
  if(!out.id)out.id='pvp_safe_'+side+'_'+out.played_event_order+'_'+out.card_id;
  if(Array.isArray(event.target_lanes))out.target_lanes=event.target_lanes.map(publicLane).filter(Boolean);
  const damage=publicDamageSummary(event.damage_summary);
  if(damage)out.damage_summary=damage;
  if(label==='ATK'){
    if(/^(physical|magical)$/i.test(String(event.damage_type||'')))out.damage_type=String(event.damage_type);
    if(typeof event.attack_type==='string')out.attack_type=publicScalar(event.attack_type,40);
  }
  // Each target/hit has a public resolved HP delta. Arrow Barrage/Area
  // Attacks cannot be summarized accurately using the last hit alone.
  // Batch2: resolved damage is public even when a card is classified as an
  // Ability/Item/Event. Only the recipient-safe scalar breakdown crosses PvP.
  if(Array.isArray(event.damage_breakdown_by_hero)){
    out.damage_by_hero=event.damage_breakdown_by_hero.slice(0,36).map(x=>({
      name:publicScalar(x?.name||'Target Hero',100),
      side:publicSide(x?.side),lane:publicLane(x?.lane),
      summary:publicDamageSummary(x?.summary)||{},modifiers:publicDamageModifiers(x?.modifiers)
    })).filter(x=>x.side&&x.lane);
  }
  // RC40: public Attachment effects are safe, but raw audit fields are not.
  // Only the canonical VS AI player-facing text of an already played card is forwarded.
  if(Array.isArray(event.effect_breakdown_by_hero)){
    const rows=event.effect_breakdown_by_hero.slice(0,16).map(effect=>{
      if(String(effect?.kind||'').toUpperCase()!=='ATTACHMENT')return null;
      if(!['team','hero'].includes(String(effect.scope||'')))return null;
      const description=publicScalar(effect.description,120),detail=publicScalar(effect.detail,230);
      if(!detail||/(?:\bhand\b|\bdeck\b|\bsearch\b|\bprivate\b|\bunrevealed\b|\brole:|\bexpiry:|\bslot \d+|\bcounters:)/i.test(description+' '+detail))return null;
      return {kind:'ATTACHMENT',scope:effect.scope,name:publicScalar(effect.name,100),
        side:publicSide(effect.side)||side,lane:publicLane(effect.lane)||'',
        description,detail};
    }).filter(Boolean);
    if(rows.length)out.effect_breakdown_by_hero=rows;
  }
  if(Array.isArray(event.healing_by_hero))out.healing_by_hero=event.healing_by_hero.slice(0,16).map(x=>({
    name:publicScalar(x?.name||'Hero',100),side:publicSide(x?.side),lane:publicLane(x?.lane),
    healed:Math.max(0,publicNumber(x?.healed)),
    ...Object.fromEntries(['hp_before','hp_after','base','source_bonus','received_bonus','attempted','max_hp'].filter(k=>Number.isFinite(x?.[k])).map(k=>[k,Math.max(0,publicNumber(x[k]))])),
    source_bonus_name:publicScalar(x?.source_bonus_name||'',65),received_bonus_name:publicScalar(x?.received_bonus_name||'',65)
  })).filter(x=>x.side&&x.lane);
  // Explicit response-chain pointers are public: they refer to already-played
  // cards only and let the client navigate without new server requests.
  if(typeof event.card_played_chain_id==='string'&&event.card_played_chain_id.length<130)
    out.card_played_chain_id=publicScalar(event.card_played_chain_id,130);
  if(Number.isInteger(event.card_played_chain_step)&&event.card_played_chain_step>=0&&event.card_played_chain_step<=64)
    out.card_played_chain_step=event.card_played_chain_step;
  // Once committed, both seats (and spectators) may know numeric outcomes.
  // Physical shard faces remain recipient-only via the matching loss receipt.
  if(Array.isArray(event.mana_results))out.mana_results=event.mana_results.slice(0,12).map(x=>{
    if(!x||!['BURN','STEAL'].includes(x.mode)||!publicSide(x.target_side)||x.target_side===side)return null;
    const bounded=(n,max)=>Math.max(0,Math.min(max,Math.trunc(Number(n)||0)));
    return {mode:x.mode,target_side:x.target_side,removed_count:bounded(x.removed_count,12),
      gained_count:x.mode==='STEAL'?bounded(x.gained_count,12):0,mana_debt_added:bounded(x.mana_debt_added,12),
      requested_count:bounded(x.requested_count,99),loss_event_id:/^MANA-LOSS-\d+$/.test(String(x.loss_event_id||''))?String(x.loss_event_id):null};
  }).filter(Boolean);
  if(event.mana_result&&typeof event.mana_result==='object'){
    const mode=event.mana_result.mode;
    if(mode==='BURN'||mode==='STEAL')out.mana_result={mode,
      removed_count:Math.max(0,Math.min(12,Math.trunc(Number(event.mana_result.removed_count)||0))),
      gained_count:Math.max(0,Math.min(12,Math.trunc(Number(event.mana_result.gained_count)||0)))};
  }
  // Result-only movement: previously public Discard cards remain public; Main
  // Deck Search identity needs an exact committed selected-pickup receipt.
  // Ordinary Draw / Opening Hand and unconfirmed deck identities stay hidden.
  if(Array.isArray(event.card_movements))out.card_movements=event.card_movements.slice(0,20).map(move=>{
    const from=String(move?.from||''),to=String(move?.to||'');
    if(!['Hand','Main Deck','Discard','Field','EXP'].includes(from)||
       !['Hand','Main Deck','Discard','Field','EXP'].includes(to))return null;
    const pickup=to==='Hand'&&from==='Main Deck'&&move.known===true;
    // Only card IDs backed by an actual committed public Search/Return pickup
    // may cross from Main Deck into a Card Played detail. Ordinary Draw stays hidden.
    const matchesPublicPickup=id=>committedPickups.some(note=>note?.type==='CARD_PUBLIC_PICKUP'&&
      note.side===side&&note.from_zone===from&&note.card_id===id&&
      note.source_card_id===event.card_id&&
      note.source_action_id===event.id);
    const disclose=from==='Discard'||from==='Field'||from==='EXP'||
      (from==='Hand'&&to==='Discard'&&side==='PLAYER');
    const ids=(Array.isArray(move.card_ids)?move.card_ids:[]).filter(publicCardId).slice(0,20)
      .filter(id=>pickup?matchesPublicPickup(id):disclose);
    return {from,to,count:ids.length||Math.max(0,Math.min(40,Math.trunc(Number(move.count)||0))),
      card_ids:ids,known:ids.length>0};
  }).filter(Boolean);
  // Attack aftermath is a public HP/status transition, not a private hand
  // inspection or an internal action trace.
  if(Array.isArray(event.status_breakdown_by_hero))
    out.status_by_hero=event.status_breakdown_by_hero.slice(0,20).map(x=>({
      name:publicScalar(x?.name||'Hero',100),side:publicSide(x?.side),lane:publicLane(x?.lane),
      status:publicScalar(x?.status||x?.status_name||'',25),
      before:Math.max(0,Math.min(6,Math.trunc(Number(x?.before??x?.previous_duration)||0))),
      after:Math.max(0,Math.min(6,Math.trunc(Number(x?.after??x?.final_duration)||0))),
      base_duration:Math.max(0,Math.min(6,Math.trunc(Number(x?.base_duration??x?.duration_applied??0)||0))),
      bonus_duration:Math.max(0,Math.min(6,Math.trunc(Number(x?.bonus_duration)||0))),
      duration_applied:Math.max(0,Math.min(6,Math.trunc(Number(x?.duration_applied??(Number(x?.base_duration||0)+Number(x?.bonus_duration||0)))||0))),
      bonus_name:publicScalar(x?.bonus_name||'',65),
      limit:Math.max(0,Math.min(6,Math.trunc(Number(x?.limit)||0)))
    })).filter(x=>x.side&&x.lane&&/^(Poison|Burn|Bleed|Freeze|Stun)$/i.test(x.status));
  if(typeof event.response_to_event_id==='string')out.response_to_event_id=publicScalar(event.response_to_event_id,120);
  if(publicCardId(event.response_to_card_id))out.response_to_card_id=event.response_to_card_id;
  if(publicSide(event.response_to_side))out.response_to_side=event.response_to_side;
  if(typeof event.casting_action_id==='string')out.casting_action_id=publicScalar(event.casting_action_id,140);
  if(typeof event.related_casting_start_event_id==='string')out.related_casting_start_event_id=publicScalar(event.related_casting_start_event_id,140);
  if(typeof event.casting_stage==='string')out.casting_stage=publicScalar(event.casting_stage,25);
  return out;
}
function publicPlayedJournal(st) {
  const raw=st.pvpActionEventsBySide||{};
  const picked=(Array.isArray(st.presentationEvents)?st.presentationEvents:[])
    .filter(e=>e?.type==='CARD_PUBLIC_PICKUP');
  const journal={PLAYER:[],AI:[]},aliases={PLAYER:new Map(),AI:new Map()};
  for(const side of ['PLAYER','AI']){
    for(const event of (Array.isArray(raw[side])?raw[side]:[])){
      const projected=safePlayedAction(event,side,picked);
      if(!projected)continue;
      journal[side].push(projected);
      // The committed public event and its local audit record have distinct
      // IDs. Translate exact aliases only; never infer ownership by card name.
      const local=event.local_event_id;
      if(typeof local==='string'&&local){const key=publicScalar(local,120),map=aliases[side];map.set(key,map.has(key)?null:projected.id);}
      if(journal[side].length>=120)break;
    }
  }
  for(const side of ['PLAYER','AI'])for(const event of journal[side]){
    const parentSide=event.response_to_side,id=event.response_to_event_id;
    if(id&&publicSide(parentSide)&&!journal[parentSide].some(e=>e.id===id)){
      const linked=aliases[parentSide].get(id);
      if(linked)event.response_to_event_id=linked;
    }
  }
  return journal;
}

function ownerOf(p) { return p?.decision_side || p?.response_owner || p?.side || p?.source_side || null; }
function guardedPending(p) {
  if (!p) return null;
  // Unknown ownership must be treated as private, never implicitly as local.
  if (ownerOf(p) === 'PLAYER') {
    if(p.type==='s0_bard_draw_choice'){
      const active=p.selection_active===true;
      const count=[3,5].includes(p.max_count)?p.max_count:3;
      const revealed=active&&Array.isArray(p.revealed_ids)?p.revealed_ids.filter(publicCardId).slice(0,count):[];
      const notes=new Set(['S0-ARC-026','S0-CLE-026','S0-CLE-027']);
      const selected=active&&Array.isArray(p.selected_indices)?[...new Set(p.selected_indices.filter(i=>Number.isInteger(i)&&i>=0&&i<revealed.length&&notes.has(revealed[i])))]:[];
      const out={type:p.type,side:'PLAYER',decision_side:'PLAYER',source_lane:publicLane(p.source_lane),ability_name:String(p.ability_name||'').slice(0,80),max_count:count,selection_active:active,selected_indices:selected};
      if(active)out.revealed_ids=revealed;
      return out;
    }
    return p;
  }
  return {type: p.type, decision_side: ownerOf(p) || 'UNKNOWN', private_masked: true};
}
// Variable Attack formula operands are public once the Attack commits.
// Copy only finite numeric values from the server's accepted action. Never
// forward private action objects, target choices or Mana/Deck inventories.
const variableDamageSpec={
  'S0-ARC-010':['mana_cards_spent','Mana Shards',90],
  'S0-MAG-027':['casting_time_at_release','Casting Time',0],
  'S0-ARC-030':['s0_condition_return_count','Zol Returned',0],
  'S0-ARC-025':['draw_count_at_attack','Cards Drawn',140],
  'S0-MAG-025':['mana_regen_at_attack','Mana Regen',0]
};
function publicAttackFormula(r) {
  const spec=variableDamageSpec[r?.card_id],a=r?.action;
  if(!spec||!a||typeof a!=='object')return null;
  const count=Math.max(0,Math.min(200,Math.trunc(Number(a[spec[0]])||0)));
  // printed_damage is intentionally null on nonprinted formulas; parse only
  // a NUMBER already recorded in the engine's computed public formula log.
  const matched=/\bprinted\s+(\d+)\s*[×x*]/i.exec(String(a.damage_formula_log||''));
  let rawBase=matched?Number(matched[1]):Number(r?.post?.printed_damage);
  // Runeforged release.post.printed_damage is itself Casting Time x print.
  // Reverse that multiplication for a truthful one-unit formula.
  if(r.card_id==='S0-MAG-027'&&count>0&&Number.isFinite(rawBase))rawBase/=count;
  const unit=Number.isFinite(rawBase)&&rawBase>0?Math.min(10000,rawBase):0;
  if(!unit||!count)return null;
  const base=spec[2]?Math.min(spec[2],unit*count):unit*count;
  return {unit_damage:unit,count,unit_label:spec[1],scaled_damage:base};
}
// Only declared, public Attack geometry may cross a masked nested Response.
// In particular never forward the opponent's options, hand, cost or tokens.
function publicIncomingAttack(r,depth=0) {
  if(!r||typeof r!=='object'||depth>6)return null;
  if(r.kind!=='incoming_attack')return publicIncomingAttack(r.original_attack_context,depth+1)||
    publicIncomingAttack(r.response_continuation,depth+1);
  const out={kind:'incoming_attack'};
  for(const k of ['source_side','source_lane','target_side','target_lane','card_id',
    'damage','base_damage','damage_type','attack_type','cannot_block','cannot_dodge'])
    if(Object.hasOwn(r,k))out[k]=r[k];
  const lanes=Array.isArray(r.multi_sequence?.affected_lanes)?r.multi_sequence.affected_lanes:
    Array.isArray(r.affected_lanes)?r.affected_lanes:[];
  out.affected_lanes=lanes.filter(l=>['LEFT','CENTER','RIGHT'].includes(l));
  const publicFormula=publicAttackFormula(r);if(publicFormula)out.damage_formula=publicFormula;
  if(r?.post?.printed_damage!=null&&Number.isFinite(Number(r.post.printed_damage)))out.base_damage=publicNumber(r.post.printed_damage);
  else if(Number.isFinite(Number(r?.base_damage)))out.base_damage=publicNumber(r.base_damage);
  return out;
}
// The Response target is the player who may respond, NOT necessarily the
// played Item's actual effect target. Publish ONLY public targeting geometry;
// never expose the canonical action (Hand/Deck/Mana/payment/commit secrets).
function publicCommittedCardTarget(r) {
  if(r?.kind!=='incoming_card'||!r.action||typeof r.action!=='object')return null;
  const a=r.action;
  const target={target_side:publicSide(a.target_side),target_lane:publicLane(a.target_lane)};
  if(publicCardId(a.target_hero_card_id))target.target_hero_card_id=a.target_hero_card_id;
  if(Array.isArray(a.target_lanes))target.target_lanes=a.target_lanes.map(publicLane).filter(Boolean).slice(0,3);
  return target;
}
function safeResponse(r) {
  if(!r)return null;
  if(r.response_owner==='PLAYER'){
    const owned=clone(r),attack=publicIncomingAttack(r);
    const declared=publicCommittedCardTarget(r);
    if(declared)owned.public_card_target=declared;
    if(attack?.damage_formula)owned.damage_formula=attack.damage_formula;
    if(attack&&Object.hasOwn(attack,'base_damage'))owned.base_damage=attack.base_damage;
    return owned;
  }
  const out={};
  for(const k of ['kind','response_owner','target_side','target_lane','source_side',
    'source_lane','card_id','damage','damage_type','attack_type','cannot_block','cannot_dodge'])
    if(Object.hasOwn(r,k))out[k]=r[k];
  if(r.kind==='incoming_attack'){
    const publicAttack=publicIncomingAttack(r);
    if(publicAttack){out.affected_lanes=publicAttack.affected_lanes;if(Object.hasOwn(publicAttack,'base_damage'))out.base_damage=publicAttack.base_damage;if(publicAttack.damage_formula)out.damage_formula=publicAttack.damage_formula;}
  }else{
    const publicAttack=publicIncomingAttack(r.original_attack_context)||
      publicIncomingAttack(r.response_continuation);
    if(publicAttack)out.original_attack_context=publicAttack;
  }
  const declared=publicCommittedCardTarget(r);
  if(declared)out.public_card_target=declared;
  out.private_masked=true;
  return out;
}
// Geometry only, not an action or a decision. Spectators and the waiting
// player can follow the current struck Hero even while payment is private.
function currentPublicAttackContext(st){
  // Do not broaden safeResponse or reveal a hidden card/choice to support arrows.
  const rw=st?.pending?.type==='response_payment_choice'?st.pending.incoming_response_window:st?.responseWindow;
  const frame=(r,depth=0)=>{if(!r||depth>6)return null;if(['incoming_attack','incoming_ability_damage'].includes(r.kind))return r;return frame(r.original_attack_context,depth+1)||frame(r.response_continuation,depth+1);};
  const a=frame(rw)||frame(st?.pending?.after_stoneblood_response);
  if(!a||!publicSide(a.source_side)||!publicLane(a.source_lane)||!publicSide(a.target_side)||!publicLane(a.target_lane))return null;
  // Ability damage may have no card ID. Only emit a card ID for a public incoming Attack.
  if(a.kind==='incoming_attack'&&!publicCardId(a.card_id))return null;
  return {kind:a.kind,...(a.kind==='incoming_attack'?{card_id:a.card_id}:{}),source_side:a.source_side,source_lane:a.source_lane,target_side:a.target_side,target_lane:a.target_lane};
}
// Public artwork-only hold for a defeated source of an unfinished multi-target Attack.
// Compute from the full viewer-oriented state before masking. No action, cost,
// identity token, candidates, or continuation data crosses the wire.
function deferredLegacyArtwork(st){
  if(!st || st.gameOver)return null;
  function source(action){
    const side=publicSide(action?.source_side),lane=publicLane(action?.source_lane);
    if(!side||!lane)return null;
    const h=st[side==='PLAYER'?'playerHeroes':'aiHeroes']?.[lane];
    const id=h?.defeated_hero_snapshot?.card_id;
    if(!h?.legacy_mode||!publicCardId(id)||(action.source_card_id&&action.source_card_id!==id))return null;
    return {side,lane,hero_card_id:id};
  }
  function liveSequence(seq,index){
    const lanes=seq?.affected_lanes;
    return Array.isArray(lanes)&&new Set(lanes.filter(publicLane)).size>1&&
      Number.isInteger(index)&&index>=0&&index<lanes.length;
  }
  function inWindow(r,depth=0){
    if(!r||depth>6)return null;
    if(r.kind==='incoming_attack'&&liveSequence(r.multi_sequence,Number(r.multi_sequence?.index))) {
      const hold=source(r.action||r);if(hold)return hold;
    }
    return inWindow(r.original_attack_context,depth+1)||inWindow(r.response_continuation,depth+1);
  }
  function inContinuation(c){return liveSequence(c,Number(c?.next_index))?source(c.action):null;}
  const p=st.pending;
  return inWindow(st.responseWindow)||inWindow(p?.incoming_response_window)||
    inWindow(p?.after_stoneblood_response)||inWindow(p?.after_legacy_stoneblood_response)||
    inContinuation(p?.after_legacy_multi_sequence)||inContinuation(p?.after_stoneblood_multi_sequence);
}
/** Revision-bound handles for the losing seat's own Mana. Physical UID and deck order never escape. */
export function makeBlindChoices(st, revision, secret, seat) {
  const p = st?.pending;
  if (!p || p.type !== 'opponent_mana_selection' || ownerOf(p) !== 'PLAYER' || p.target_side !== 'PLAYER') return new Map();
  // The server owns and resolves the selected physical card. Never use this array's
  // order as the visible opponent pool's order.
  const source = Array.isArray(p.candidates) ? p.candidates : [];
  if (source.some(c=>!st.playerManaPoolCards?.some(sh=>sh.uid===c.uid))) return new Map();
  const keyed = source.map((cand,index) => ({index, key:createHmac('sha256',secret).update(`order|${seat}|${revision}|${cand.uid}`).digest('hex'), handle:createHmac('sha256',secret).update(`choice|${seat}|${revision}|${cand.uid}`).digest('hex').slice(0,32)}));
  keyed.sort((a,b) => a.key.localeCompare(b.key));
  return new Map(keyed.map(x=>[x.handle,x.index]));
}
// Initialized by Node's built-in crypto; avoids letting a browser supply a mapping.
import {createHmac} from 'node:crypto';
function publicAttachmentCardId(x){return typeof x==='string'?x:x?.card_id;}
export function hideDeckMetadata(st, prefix){
  delete st[prefix+'DeckName'];delete st[prefix+'StarterKey'];
  for(const h of Object.values(st[prefix+'Heroes']||{})){
    for(const hero of [h,h?.defeated_hero_snapshot]){
      if(!hero)continue;
      delete hero.assigned_legacy_card_id;delete hero.legacy_package_id;
    }
  }
}
// The Battle Log uses committed, whitelisted facts rather than raw pushLog
// diagnostics. All lines are generated from already-public action metadata,
// resource counts and the same safe feedback records used for animation.
function publicBattleLog(st,played,seat) {
  const playerName=side=>side==='PLAYER'?`Player ${seat===2?2:1}`:side==='AI'?`Player ${seat===2?1:2}`:null;
  const count=(v,max=1000)=>Number.isInteger(v)&&v>=0&&v<=max?v:null;
  const plural=(n,unit)=>`${n} ${unit}${n===1?'':'s'}`;
  const rows=[];
  const add=(event,line,sub=0)=>{
    if(!line)return;
    rows.push({order:Math.max(0,Number(event?.public_log_order)||0),time:Math.max(0,Number(event?.timestamp)||0),idx:rows.length,sub,line:publicScalar(line,420)});
  };
  const fmtLane=(side,lane)=>playerName(side)&&publicLane(lane)?`${playerName(side)} ${lane[0]}${lane.slice(1).toLowerCase()}`:null;
  const resources=(Array.isArray(st.pvpPublicResourceJournal)?st.pvpPublicResourceJournal:[]).slice(-160);
  for(const row of resources){
    if(!row||typeof row!=='object')continue;
    const who=playerName(row.side),n=count(row.count);if(!who||n===null)continue;
    if(row.kind==='DRAW'||row.kind==='OPENING')add(row,`${who} draws ${plural(n,'card')}${row.kind==='OPENING'?' (Opening Hand)':''}.`);
    else if(row.kind==='REGEN'||row.kind==='GAIN'){
      const shortage=count(row.shortage);if(shortage!==null)add(row,`${who} draws ${plural(n,'Mana Shard')} (${row.kind==='REGEN'?'Mana Regen':'Mana Gain'}${shortage?`; ${shortage} unavailable`:''}).`);
    }else if(row.kind==='BARD_DRAW'){
      const ability=['Prolonged Symphony','Orchestral Crescendo'].includes(row.ability)?row.ability:null;
      const revealed=count(row.revealed,5),bottom=count(row.bottom,5);
      if(ability&&revealed!==null&&bottom!==null&&n+bottom===revealed)add(row,`${who} uses ${ability}: discards ${plural(n,'Note card')}; returns ${plural(bottom,'card')} to the bottom of the Main Deck.`);
    }else if(row.kind==='ARBALEST_REDRAW'){
      if(['Quick Reload','Rapid Chamber'].includes(row.ability)&&n===1)add(row,`${who} uses ${row.ability}: returns 1 card to the bottom of the Main Deck.`);
    }else if(row.kind==='DEBT_PAID'){
      const remaining=count(row.remaining);if(remaining!==null)add(row,`${who} pays ${n} Mana Debt; ${remaining} remaining.`);
    }else if(row.kind==='BURN'||row.kind==='STEAL'){
      const target=playerName(row.target_side),gain=count(row.gain),debt=count(row.debt),shortage=count(row.shortage);
      if(!target||target===who||gain===null||debt===null||shortage===null)continue;
      add(row,`${who} uses Mana ${row.kind==='STEAL'?'Steal':'Burn'}: ${target} returns ${plural(n,'Mana Shard')}${row.kind==='STEAL'?`; ${who} gains ${plural(gain,'Mana Shard')}${shortage?` (${shortage} unavailable)`:''}`:''}${debt?`; ${target} gains ${debt} Mana Debt`:''}.`);
    }
  }
  // Use only safePlayedAction output (never raw result_lines/detail_lines).
  // The raw journal is consulted solely for the ordering number on a matching ID.
  const metadata=new Map(['PLAYER','AI'].flatMap(side=>(st.pvpActionEventsBySide?.[side]||[]).map(e=>[e.id,e])));
  const allActions=[...(played.PLAYER||[]),...(played.AI||[])];
  for(const side of ['PLAYER','AI']){
    for(const e of (played[side]||[]).slice().reverse()){
      const event=metadata.get(e.id)||e, who=playerName(side), target=fmtLane(e.target_side,e.target_lane),source=fmtLane(side,e.source_lane);
      const title=publicScalar(e.title||'Card',120),label=e.label;
      if(!who||!title)continue;
      let action;
      if(label==='TRIBUTE')action=`${who} tributes ${title}${target?' to '+target:''}${Number.isFinite(e.exp_gained)?` (+${e.exp_gained} EXP)`:''}.`;
      else if(label==='RANK UP'){
        const rank=(st.presentationEvents||[]).find(x=>x?.type==='RANK_UP_COMMITTED'&&x.side===side&&x.to_card_id===e.card_id&&publicLane(x.lane));
        const n=count(rank?.rank,3);action=`${target||source||who} Hero ranks up${n?' to Rank '+n:''}.`;
      } else if(label==='CAST')action=`${who}: ${title}${source?' ('+source+')':''}.`;
      else if(label==='DEF')action=`${who} responds with ${title}${target?' for '+target:''}.`;
      else if(label==='REACTION')action=`${who} reacts with ${title}.`;
      else if(label==='ATK')action=`${source||who} attacks with ${title}${target?' → '+target:''}.`;
      else if(label==='ABILITY'||label==='RACIAL'||label==='LEGACY')action=`${source||who} uses ${title}${target?' → '+target:''}.`;
      else if(e.card_movement_only)action=`${who} discards ${title}.`;
      else action=`${who} plays ${title}${target?' → '+target:''}.`;
      if(/^(?:NEGATED|CANCELED|CANCELLED)$/i.test(e.resolution_state||'')||e.casting_stage==='CANCELED')action=action.replace(/\.$/,'')+' (canceled).';
      add(event,action);
      const responseMeta=allActions.filter(x=>x.response_to_event_id===e.id).map(x=>metadata.get(x.id)||x);
      const lastResponse=responseMeta.sort((a,b)=>Number(b.public_log_order||0)-Number(a.public_log_order||0)||Number(b.timestamp||0)-Number(a.timestamp||0))[0];
      const resolved={public_log_order:Number(event.public_log_resolved_order)||Math.max(Number(event.public_log_order||0),Number(lastResponse?.public_log_order||0))+.25,timestamp:Number(event.public_log_resolved_timestamp)||Math.max(Number(event.timestamp||0),Number(lastResponse?.timestamp||0))};
      if(e.damage_by_hero?.length){for(const [i,d] of e.damage_by_hero.entries()){
        const name=fmtLane(d.side,d.lane);const damage=count(d.summary?.actual_hp_damage,100000);
        if(name&&damage!==null){const before=count(d.summary?.target_hp_before,100000),after=count(d.summary?.target_hp_after,100000);add(resolved,`${name} takes ${damage} damage${before!==null&&after!==null?` (HP ${before} → ${after})`:''}.`,i+1);}
      }}else if(e.damage_summary&&target){const damage=count(e.damage_summary.actual_hp_damage,100000);if(damage!==null)add(resolved,`${target} takes ${damage} damage.`,1);}
      for(const [i,h] of (e.healing_by_hero||[]).entries()){const name=fmtLane(h.side,h.lane),n=count(h.healed,100000);if(name&&n!==null&&n>0)add(resolved,`${name} heals ${n} HP.`,40+i);}
      for(const [i,h] of (e.status_by_hero||[]).entries()){const name=fmtLane(h.side,h.lane);if(name&&h.before!==h.after)add(resolved,`${name}: ${h.status} ${h.before} → ${h.after} turns.`,60+i);}
    }
  }
  // Racial Coin spend is committed/public even where no Card Played action
  // exists. Do not forward a card drawn/revealed by the ability.
  for(const e of st.presentationEvents||[]){
    if(e?.type!=='RACIAL_TOKEN_USED'||!playerName(e.side)||count(e.token_cost,3)===null)continue;
    const name=publicScalar(e.ability_name||'Racial Trait',80);add(e,`${playerName(e.side)} uses ${name} (${plural(e.token_cost,'Racial Coin')}).`);
  }
  // Position, Legacy and Revive events already feed public animations. HP
  // and status ticks here cover effects outside a normal Card Played entry.
  for(const e of st.pvpRc44FeedbackEvents||[]){
    if(e?.await_cleanse)continue;
    const f=safeFeedback(e?.feedback,0);if(!f)continue;
    const who=fmtLane(f.side,f.lane);
    if(f.kind==='swap'&&who)add(e,`${playerName(f.side)} swaps ${f.lane} ↔ ${f.to_lane}.`);
    else if(f.kind==='legacy'&&who)add(e,`${who} Hero is defeated; Legacy enters the field.`);
    else if(f.kind==='revive'&&who)add(e,`${who} Hero is revived.`);
    else if(f.kind==='cleanse'&&who)add(e,`${who} is cleansed.`);
    else if(f.kind==='status'&&who&&f.status){
      if(f.hp_change==='damage'&&Number.isFinite(f.hp_before)&&Number.isFinite(f.hp_after)&&f.hp_before>f.hp_after)add(e,`${who} takes ${f.hp_before-f.hp_after} ${f.status} damage (HP ${f.hp_before} → ${f.hp_after}).`);
      else if(f.status_before!==f.status_after&&Number.isInteger(f.status_after))add(e,`${who}: ${f.status} ${f.status_before??0} → ${f.status_after} turns.`);
    }
  }
  // All new engine records have the same monotonic public ordering counter.
  // Timestamp fallback preserves old/reconnecting match snapshots; no raw
  // IDs, diagnostics or opponent card identities are sent to the browser.
  const ordered=rows.sort((a,b)=>(a.order&&b.order?a.order-b.order:a.time-b.time)||a.sub-b.sub||a.idx-b.idx);
  const lastStatus=new Map();
  return ordered.filter(r=>{
    if(!/^(?:Player [12] (?:Left|Center|Right)): (?:Poison|Burn|Bleed|Freeze|Stun) \d+ → \d+ turns\.$/.test(r.line))return true;
    const previous=lastStatus.get(r.line);lastStatus.set(r.line,r);
    return !previous||!(r.order&&previous.order&&r.order-previous.order<=6&&r.time-previous.time>=0&&r.time-previous.time<2000);
  }).slice(-300).reverse().map(r=>r.line);
}

export function viewerSafeBoard(raw, {revision, secret, seat} = {}) {
  if (!raw?.appState) throw new Error('No canonical board.');
  if (![1,2].includes(seat)) throw new Error('Invalid projection seat.');
  const board = clone(raw), st = board.appState;
  hideDeckMetadata(st,'ai');
  delete st.aiDifficulty;
  const hand=st.playerHand||[];
  const targets=new Map();
  if(st.turn==='PLAYER'&&!st.pending&&!st.responseWindow&&!st.gameOver)
    for(const row of (Array.isArray(st.pvpLocalHandDropTargets)?st.pvpLocalHandDropTargets:[]).slice(0,300)){
      if(!row||!Number.isInteger(row.hand_index)||row.hand_index<0||row.hand_index>=hand.length||
        hand[row.hand_index]!==row.card_id||!publicCardId(row.card_id)||!publicSide(row.side)||!publicLane(row.lane))continue;
      const play=row.play===true,tribute=row.tribute===true&&row.side==='PLAYER';
      if(!play&&!tribute)continue;
      const key=row.hand_index+'|'+row.side+'|'+row.lane;
      const prev=targets.get(key);
      targets.set(key,{hand_index:row.hand_index,card_id:row.card_id,side:row.side,lane:row.lane,play:play||!!prev?.play,tribute:tribute||!!prev?.tribute});
    }
  st.pvpLocalHandDropTargets=[...targets.values()];
  st.pvpLocalRuneforgedReleaseActions=(st.turn==='PLAYER'&&st.phase==='Battle'&&!st.gameOver&&!st.pending&&!st.responseWindow&&Array.isArray(st.pvpLocalRuneforgedReleaseActions)?st.pvpLocalRuneforgedReleaseActions:[]).filter(x=>validCastingReleaseRow(st,x,false)).slice(0,6).map(x=>({card_id:x.card_id,lane:x.lane,slot:x.slot,token:x.token,time:x.time,base:x.base,modifier:x.modifier,damage:x.damage,target:x.target,mandatory:x.mandatory,unit:x.unit}));
  for (const [prefix, hideHand] of [['player',false],['ai',true]]) {
    const kHand = `${prefix}Hand`,kDeck = `${prefix}Deck`,kLegacy = `${prefix}Legacy`;
    st[`${prefix}HandCount`] = Array.isArray(st[kHand]) ? st[kHand].length : Number(st[`${prefix}HandCount`]||0);
    st[`${prefix}DeckCount`] = Array.isArray(st[kDeck]) ? st[kDeck].length : Number(st[`${prefix}DeckCount`]||0);
    st[`${prefix}LegacyCount`] = Array.isArray(st[kLegacy]) ? st[kLegacy].length : Number(st[`${prefix}LegacyCount`]||0);
    st[kDeck] = hidden(st[`${prefix}DeckCount`]);
    if (hideHand) {
      st[kHand] = hidden(st[`${prefix}HandCount`]);st[kLegacy] = hidden(st[`${prefix}LegacyCount`]);
      // The opponent's unplayed progression package and Mana-class choices are private.
      delete st[`${prefix}LegacyPackageSlots`];delete st[`${prefix}ManaClasses`];
    }
    const md = `${prefix}ManaDeck`;
    st[`${prefix}ManaDeckCount`] = Array.isArray(st[md]) ? st[md].length : Number(st[`${prefix}ManaDeckCount`]||0);
    st[md] = Array.from({length:st[`${prefix}ManaDeckCount`]},(_,i)=>({hidden:true,slot_index:i}));
  }
  // RC38 visible Mana Pool: Mana Shard faces (Regular / Color Class) are public
  // while the canonical physical UID and private Mana Deck order are NOT.
  // Own Mana loss selection is server-authorized and mapped by revision-bound handle.
  st.aiManaPoolCards = (st.aiManaPoolCards || []).map((sh,i)=>({
    uid:`PVP-OPPONENT-PUBLIC-${i}`,
    kind:sh?.kind==='CLASS'?'CLASS':'MANA',
    class_name:sh?.kind==='CLASS'?String(sh.class_name||''):'',
    owner_side:'AI',
    hidden:false
  }));
  if (st.lastDrawnCardBySide) st.lastDrawnCardBySide.AI = HIDDEN;
  // Do not delete public played cards: that removed DEF/DODGE, broken clickable
  // details and opponent audio/VFX from authoritative PvP projections.
  const played=publicPlayedJournal(st);
  st.log=publicBattleLog(st,played,seat);
  for(const key of ['lastActualDrawEvent','lastOpponentAction','lastPlayerAction',
    'drawPresentationPending','opponentPlayedEvents','playerPlayedEvents','aiPlayedEvents',
    'pvpActionEventsBySide','pvpBattleFeedbackEvents'])delete st[key];
  st.pvpActionEventsBySide=played;
  st.playerPlayedEvents=played.PLAYER;
  st.opponentPlayedEvents=played.AI;
  // Forced card-effect Swap feedback is recipient-only, not an opponent reveal.
  st.cardSwapNotices=(st.cardSwapNotices||[]).filter(n=>n&&n.side==='PLAYER'&&
    ['completed','canceled'].includes(n.kind)).slice(-32).map(n=>({
      sequence:Math.max(0,Math.trunc(Number(n.sequence)||0)),
      kind:n.kind,side:'PLAYER',card_id:publicCardId(n.card_id)?n.card_id:null,
      from_lane:publicLane(n.from_lane),to_lane:publicLane(n.to_lane),
      reason:publicScalar(n.reason||'',140)
    }));
  delete st.lastSwapCompleted;delete st.lastSwapCanceled;
  st.presentationEvents = (st.presentationEvents||[]).map(safeEvent).filter(Boolean).slice(-80);
  st.pvpRc44FeedbackEvents=(st.pvpRc44FeedbackEvents||[]).map(safeEvent).filter(Boolean).slice(-64);
  delete st.pvpRc44FeedbackSeq;delete st.s0_intimidate_direct_attacks;
  if(!Number.isFinite(st.pvpRc44IncomingDamage))delete st.pvpRc44IncomingDamage;
  delete st.pvpAttackCycle;delete st.pvpAttackCycleSequence;delete st.pvpCompletedAttackCycle;delete st.pendingSaintPurifyQueue;
  delete st.pvpPublicResourceJournal;delete st.pvpPublicLogSequence;
  st.pvpPublicAttackContext=currentPublicAttackContext(st);
  st.pvpDeferredLegacyArtwork=deferredLegacyArtwork(st);
  const rawPending = st.pending;
  st.pending = guardedPending(rawPending);
  if (st.pending?.type === 'opponent_hand_choice' && st.pending.reveal_cards !== true && st.pending.cards_revealed !== true && Array.isArray(st.pending.candidates)) {
    st.pending.candidates = st.pending.candidates.map(c => ({card_id:HIDDEN,hand_index:c.hand_index}));
  }
  const presentation=st.pvpResponsePresentation;
  delete st.pvpResponsePresentation;
  if(st.responseWindow?.response_owner==='PLAYER'&&presentation&&presentation.card_id===st.responseWindow.card_id&&publicCardId(presentation.card_id)){
    // Explicit scalar display contract. No candidates, private zones or internal calculations.
    const text=(key,limit)=>String(typeof presentation[key]==='string'?presentation[key]:'').slice(0,limit);
    st.pvpResponsePresentation={card_id:presentation.card_id,name:text('name',160),kind:text('kind',100),
      effect:text('effect',4000),modifier:text('modifier',1500),damage:Number.isFinite(presentation.damage)?Math.max(0,presentation.damage):null,
      damage_summary:text('damage_summary',180),damage_type:text('damage_type',40)};
  }
  st.responseWindow = safeResponse(st.responseWindow);
  if (st.pending?.type === 'opponent_mana_selection' && ownerOf(st.pending) === 'PLAYER') {
    const choices = makeBlindChoices(raw.appState, revision, secret, seat);
    const sel = new Set((rawPending.selected_indices||[]).map(Number));
    // RC46: the losing player owns the visible Mana choice. Do not
    // expose the acting player's canonical action, continuation, or private costs.
    st.pending = {type:'opponent_mana_selection',decision_side:'PLAYER',target_side:'PLAYER',
      side:'AI',title:'Discard Mana',commit_stage:'committed',
      required_count:Number(rawPending.required_count),requested_count:Number(rawPending.requested_count),
      mode:rawPending.mode==='REMOVE_AND_GAIN_OWN'?'REMOVE_AND_GAIN_OWN':'REMOVE_ONLY',
      candidates:[...choices].map(([choice_handle,index])=>{
        const sh=raw.appState.playerManaPoolCards.find(x=>x.uid===rawPending.candidates[index].uid);
        return {uid:choice_handle,choice_handle,kind:sh.kind==='CLASS'?'CLASS':'MANA',class_name:String(sh.class_name||'')};
      }),selected_indices:[...choices.values()].map((index,visible)=>sel.has(index)?visible:-1).filter(i=>i>=0),
      pvp_pool_revision:revision};
  }
  // No client may rely on, inspect, or import canonical hidden information.
  board.pvpPrivateStateMasked = true;
  board.pvpRecipientSeat = seat;
  return board;
}
export function assertViewerSafeBoard(view) {
  const st = view?.appState;
  if (!st || !view.pvpPrivateStateMasked) throw new Error('Unmasked board.');
  if ((st.aiHand||[]).some(id=>id!==HIDDEN)) throw new Error('Opponent hand leaked.');
  if(st.aiStarterKey||st.aiDeckName||Object.values(st.aiHeroes||{}).some(h=>h?.assigned_legacy_card_id||h?.legacy_package_id))throw Error('Private deck metadata exposed.');
  const hold=st.pvpDeferredLegacyArtwork;
  if(hold){
    const h=st[hold.side==='PLAYER'?'playerHeroes':'aiHeroes']?.[hold.lane];
    if(st.gameOver||Object.keys(hold).sort().join(',')!=='hero_card_id,lane,side'||
       !publicSide(hold.side)||!publicLane(hold.lane)||!publicCardId(hold.hero_card_id)||
       !h?.legacy_mode||h.defeated_hero_snapshot?.card_id!==hold.hero_card_id)
      throw new Error('Unsafe deferred Legacy artwork.');
  }
  const attack=st.pvpPublicAttackContext;
  if(attack){
    const isAttack=attack.kind==='incoming_attack',isAbility=attack.kind==='incoming_ability_damage';
    const expected=isAttack?'card_id,kind,source_lane,source_side,target_lane,target_side':'kind,source_lane,source_side,target_lane,target_side';
    if((!isAttack&&!isAbility)||Object.keys(attack).sort().join(',')!==expected||(isAttack&&!publicCardId(attack.card_id))||!publicSide(attack.source_side)||!publicLane(attack.source_lane)||!publicSide(attack.target_side)||!publicLane(attack.target_lane))throw new Error('Unsafe public attack geometry.');
  }
  if(st.pvpResponsePresentation){const p=st.pvpResponsePresentation;
    if(st.responseWindow?.response_owner!=='PLAYER'||p.card_id!==st.responseWindow.card_id||!publicCardId(p.card_id)||Object.keys(p).sort().join(',')!=='card_id,damage,damage_summary,damage_type,effect,kind,modifier,name'||(p.damage!==null&&!Number.isFinite(p.damage)))throw new Error('Unsafe Response presentation.');
  }
  for(const row of st.pvpLocalRuneforgedReleaseActions||[]){if(!validCastingReleaseRow(st,row,true))throw new Error('Unsafe Casting release action.');}
  for(const row of st.pvpLocalHandDropTargets||[]){
    if(!row||Object.keys(row).sort().join(',')!=='card_id,hand_index,lane,play,side,tribute'||
       st.playerHand?.[row.hand_index]!==row.card_id||!publicCardId(row.card_id)||!publicSide(row.side)||!publicLane(row.lane)||
       typeof row.play!=='boolean'||typeof row.tribute!=='boolean'||(row.tribute&&row.side!=='PLAYER'))throw new Error('Unsafe hand drop target.');
  }
  if ((st.playerDeck||[]).some(id=>id!==HIDDEN) || (st.aiDeck||[]).some(id=>id!==HIDDEN)) throw new Error('Deck order leaked.');
  if ((st.aiLegacy||[]).some(id=>id!==HIDDEN)) throw new Error('Opponent Legacy leaked.');
  if(st.aiLegacyPackageSlots||st.aiManaClasses)throw new Error('Opponent deck construction leaked.');
  if((st.aiManaPoolCards||[]).some(c=>!/^PVP-OPPONENT-PUBLIC-\d+$/.test(String(c.uid||''))||c.hidden!==false||!['MANA','CLASS'].includes(c.kind)||(c.kind==='MANA'&&c.class_name)))throw new Error('Opponent Mana view invalid or physical UID leaked.');
  for(const k of ['playerManaDeck','aiManaDeck']) if ((st[k]||[]).some(c=>c?.hidden!==true)) throw new Error('Mana Deck order leaked.');
  if(st.pending?.private_masked && Object.keys(st.pending).some(k=>!['type','decision_side','private_masked'].includes(k)))throw new Error('Private pending leaked.');
  if(st.pending?.type==='s0_bard_draw_choice'&&!st.pending.private_masked){
    const p=st.pending,allowed=['type','side','decision_side','source_lane','ability_name','max_count','selection_active','selected_indices','revealed_ids'];
    if(p.decision_side!=='PLAYER'||p.side!=='PLAYER'||Object.keys(p).some(k=>!allowed.includes(k))||
       ![3,5].includes(p.max_count)||(!p.selection_active&&Object.hasOwn(p,'revealed_ids'))||
       (p.selection_active&&(!Array.isArray(p.revealed_ids)||p.revealed_ids.length>p.max_count||p.revealed_ids.some(id=>!publicCardId(id)))))throw new Error('Unsafe Bard top-deck choice.');
  }
  if(st.pending?.type==='opponent_mana_selection'&&!st.pending.private_masked){
    const p=st.pending,allowed=['type','decision_side','target_side','side','title','commit_stage','required_count','requested_count','mode','candidates','selected_indices','pvp_pool_revision'];
    if(p.decision_side!=='PLAYER'||p.target_side!=='PLAYER'||p.side!=='AI'||Object.keys(p).some(k=>!allowed.includes(k))||
      p.candidates?.some(c=>!c.choice_handle||c.uid!==c.choice_handle||(c.kind==='MANA'?c.class_name!=='':c.kind!=='CLASS'||!['Warrior','Mage','Cleric','Thief','Archer'].includes(c.class_name))||Object.keys(c).some(k=>!['uid','choice_handle','kind','class_name'].includes(k))))throw new Error('Unsafe Mana choice.');
  }
  if(st.pending?.type==='opponent_hand_choice'&&!st.pending.reveal_cards&&st.pending.candidates?.some(c=>c.card_id!==HIDDEN))throw new Error('Opponent Hand blind choice leaked.');
  for(const side of ['PLAYER','AI'])for(const e of st.pvpActionEventsBySide?.[side]||[]){
    if(!publicCardId(e.card_id)||e.source_side!==side||Object.hasOwn(e,'privateHand')||Object.hasOwn(e,'privateDeck'))
      throw new Error('Card Played journal contains private data.');
  }
  return true;
}

function validCastingReleaseRow(st,x,strict){
  if(!x||st.turn!=='PLAYER'||st.phase!=='Battle'||st.gameOver||st.pending||st.responseWindow)return false;
  if(strict&&Object.keys(x).sort().join(',')!=='base,card_id,damage,lane,mandatory,modifier,slot,target,time,token,unit')return false;
  const policy={'S0-MAG-008':['turn',[1]],'S0-MAG-020':['turn',[1]],'S0-MAG-027':['turn',[0,1,2,3]],'S0-ARC-021':['counter',[5]]}[x.card_id];
  return !!policy&&x.unit===policy[0]&&policy[1].includes(x.time)&&typeof x.mandatory==='boolean'&&((x.card_id!=='S0-MAG-027'||x.time===0||x.time===3)?x.mandatory:true)&&publicLane(x.lane)&&publicLane(x.target)&&[0,1].includes(x.slot)&&typeof x.token==='string'&&!!x.token&&x.token.length<=160&&[x.base,x.modifier,x.damage].every(Number.isFinite)&&publicAttachmentCardId(st.playerHeroes?.[x.lane]?.attachments?.[x.slot])===x.card_id;
}
