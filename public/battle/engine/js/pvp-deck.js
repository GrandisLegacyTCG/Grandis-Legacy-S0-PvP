// Shared by the lobby and the server. Only canonical fields survive import.
(function(w){
 'use strict';
 const CARDS=w.GL_CARD_DEFINITIONS.cards;
 const CARD_BY_ID=Object.fromEntries(CARDS.map(c=>[c.card_id,c]));
 const cardFamily=c=>c.family,parseRank=r=>r==='Rank I'?1:0;
 const manaClassFromCardCode=id=>({WAR:'Warrior',MAG:'Mage',ARC:'Archer',CLE:'Cleric',THF:'Thief'})[id.split('-')[1]];
 const rankHeroIdFromProgression=(id,n)=>id.slice(0,-3)+String(Number(id.slice(-3))+n-1).padStart(3,'0');
 const secondary={WAR:'Cleric',MAG:'Warrior',CLE:'Archer',THF:'Mage',ARC:'Thief'};
  // Season 0 file import uses the same parser and identity table as both Builder 2.2 editors.
  const parseBuilderDeck = (function(){
 const lanes=['LEFT','CENTER','RIGHT'];
 const moves=new Map([
  ['ARC-029','ARC-028'],
  ['CLE-007','CLE-014'],['CLE-008','CLE-007'],['CLE-009','CLE-008'],
  ['CLE-010','CLE-009'],['CLE-011','CLE-010'],['CLE-012','CLE-011'],
  ['CLE-013','CLE-012'],['CLE-014','CLE-013'],['CLE-015','CLE-017'],
  ['WAR-012','WAR-011'],['WAR-013','WAR-012'],['WAR-014','WAR-013']
 ].map(([a,b])=>['S0-'+a,'S0-'+b]));
 const retired=new Map([
  ['S0-ARC-027','Sleeping Dart'],['S0-ARC-028','Midnight Lullaby'],
  ['S0-CLE-017','Lay on Hands'],['S0-CLE-023','Holy Light'],
  ['S0-MAG-014','Glacial Spike'],['S0-WAR-011','Side Step']
 ]);
 const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 function check(pass,message){if(!pass)throw Error(message)}
 function consistent(values,label,key=JSON.stringify){
  if(!values.length)return undefined;
  const first=key(values[0]);
  check(values.every(v=>key(v)===first),'Conflicting '+label+' entries. Check the original JSON before importing.');
  return values[0];
 }
 function sourceVersion(docs){
  const hints=[];
  for(const doc of docs){
   check(doc.is_valid!==false,'Deck is marked invalid.');
   check(doc.main_deck_count==null||doc.main_deck_count===50,'Invalid Main Deck count.');
   const tag=String(doc.source_authority||'');
   const authority=tag.match(/(?:Artwork|Cards?|MainDeck)[- _]*v?(2\.[0123])\b/i);
   if(authority)hints.push(authority[1]==='2.0'?'old':'current');
   if(/^R3\.\d+-MainDeck/i.test(tag))hints.push('old');
   for(const val of [doc.cards_version,doc.card_version,doc.card_set_version,doc.artwork_version]){
    if(/^v?2\.0(?:\.\d+)?$/i.test(val))hints.push('old');
    if(/^v?2\.[123](?:\.\d+)?$/i.test(val))hints.push('current');
   }
   const builder=String(doc.builder_version||'').trim().match(/^v?(\d+)\.(\d+)(?:\.\d+)?$/i);
   if(builder){
    if(+builder[1]===1)hints.push(+builder[2]<=73?'old':'current');
    if(+builder[1]===2&&+builder[2]<=3)hints.push('current');
   }
  }
  check(new Set(hints).size<=1,'Conflicting deck versions.');return hints[0]||null;
 }
 function mainRows(rows,state){
  check(Array.isArray(rows),'Missing or invalid main_deck.');
  const seen=new Set();
  let total=0;
  return rows.map(row=>{
   check(record(row),'Invalid Main Deck entry.');
   const id=consistent(['card_id','cardId','id'].filter(k=>own(row,k)).map(k=>row[k]),'card ID');
   check(state.byId.has(id),'Unrecognized Season 0 card ID: '+String(id));
   const q=consistent(['quantity','qty'].filter(k=>own(row,k)).map(k=>row[k]),'quantity');
   check(Number.isSafeInteger(q)&&q>0,'Use a positive whole number for the quantity of '+id+'.');
   check(!seen.has(id),'Repeated Main Deck ID: '+id+'. Use one row per card ID.');
   seen.add(id);
   total+=q;
   check(total<=60,'Imported Main Deck exceeds the 60-card draft limit.');
   return [id,q];
  });
 }
 const byId=rows=>JSON.stringify([...rows].sort(([a],[b])=>a.localeCompare(b)));
 function formationSlots(docs,state,internal){
  const values=key=>docs.filter(doc=>own(doc,key)).map(doc=>doc[key]);
  const packages=values('legacy_packages').map(entries=>{
   check(Array.isArray(entries)&&entries.length<=3&&(internal||entries.length===3),'A 3v3 deck requires exactly three Hero packages.');
   return entries.map(p=>{
    const ids=p?.hero_rank_ids,hero=state.progressionById.get(ids?.[0]);
    check(hero&&Array.isArray(ids)&&ids.length===3&&ids.every((id,i)=>hero.cardIds[i]===id),'Invalid Hero progression. Check all three ranks.');
    return [hero.id,p.legacy_card_id??''];
   });
  });
  const slots=['legacy_deck_package_slots','side_deck_package_slots','legacySlots'].flatMap(values).map(entries=>{
   check(Array.isArray(entries)&&entries.length<=3&&(internal||entries.length===3),'A 3v3 deck requires exactly three Hero slots.');
   return entries.map(s=>{
    check(record(s),'Invalid Hero slot.');
    return [s.progression??s.progressionId??'',s.legacy??s.legacyId??''];
   });
  });
  const compact=rows=>rows.filter(([id])=>id);
  const source=consistent([...packages,...slots.map(compact)],'Hero or Legacy',byId);
  check(source&&(internal||source.length===3),'A 3v3 deck requires exactly three Heroes.');
  const heroes=new Set(),legacies=new Set();
  for(const [id,legacy] of source){
   const hero=state.progressionById.get(id);
   check(hero&&!heroes.has(id),'Unknown or duplicate Hero: '+id);
   heroes.add(id);
   if(internal&&legacy==='')continue;
   const card=state.legacyById.get(legacy);
   check(card?.family==='LegacyModeDefinition','Missing or unknown Legacy for '+id+'.');
   check(card.classGroup===hero.baseClass,'Legacy '+legacy+' is incompatible with '+id+'.');
   check(!legacies.has(legacy),'Duplicate Legacy: '+legacy+'.');
   legacies.add(legacy);
  }
  const positions=consistent([...values('default_formation'),...values('formation')].map(f=>{
   check(record(f),'Invalid formation.');
   return lanes.map(pos=>f[pos]??f[pos.toLowerCase()]??'');
  }),'formation');
  let ordered=slots[0]||source;
  if(positions){
   check(positions.filter(Boolean).length===heroes.size&&[...heroes].every(id=>positions.includes(id)),'Formation does not match the selected Heroes.');
   ordered=positions.map(id=>source.find(row=>row[0]===id)||['','']);
  }
  return lanes.map((_,i)=>({progressionId:ordered[i]?.[0]||'',legacyId:ordered[i]?.[1]||''}));
 }
 function checkResources(docs){
  const values=k=>docs.filter(doc=>own(doc,k)).map(doc=>doc[k]);
  const shards=values('shard_deck').map(rows=>{
   check(Array.isArray(rows),'Invalid Mana Deck.');
   return rows.map(s=>{
    check(record(s)&&Number.isSafeInteger(s.quantity)&&s.quantity>0,'Invalid Mana quantity.');
    check(s.kind==='MANA'||(s.kind==='CLASS'&&typeof s.class_name==='string'),'Invalid Mana entry.');
    return [s.kind+':'+(s.class_name||''),s.quantity];
   });
  });
  consistent(shards,'Mana Deck',byId);
  const count=consistent([...values('racial_coins'),...values('racial_tokens')],'Racial Coin count');
  check(count===undefined||count===3,'A deck starts with three Racial Coins.');
  const races=consistent([...values('racial_coin_races'),...values('racial_token_races')],'Racial Coin races');
  check(races===undefined||(Array.isArray(races)&&races.length===3),'Invalid Racial Coin races.');
 }
 function prepare(data,state,origin='file',choice=null){
  check(record(data)&&(!own(data,'deck')||record(data.deck)),'Invalid deck JSON.');
  const docs=data.deck?[data.deck,data]:[data];
  const internal=origin==='workspace'||origin==='converted';
  for(const doc of docs){
   check(!doc.season||doc.season==='S0','Only Season 0 decks are supported.');
   if(!internal){
    for(const key of ['mode','format','game_mode','gameMode','match_format','deck_format']){
     if(doc[key]){
      const format=String(doc[key]).trim();
      const approvedExport=key==='format'&&doc.schema_version==='GL-DECK-1.0'&&/^Grandis Legacy Season 0 \/ Rulebook S0 v2\.[23] \/ exactly 50-card Main Deck$/.test(format);
      check(approvedExport||/^3\s*(?:vs?\.?|x|×)\s*3$/i.test(format),'Only 3v3 decks are supported.');
     }
    }
    check(!/tutorial|2\s*(?:vs?\.?|x|×)\s*2/i.test([doc.schema,doc.schema_version].join(' ')),'Only 3v3 decks are supported.');
   }
  }
  const rows=consistent(docs.filter(d=>own(d,'main_deck')).map(d=>mainRows(d.main_deck,state)),'Main Deck',byId);
  check(rows,'Missing main_deck.');
  const slots=formationSlots(docs,state,internal);
  checkResources(docs);
  const version=origin==='file'?(choice||sourceVersion(docs)):'current';
  if(!version&&rows.some(([id])=>moves.has(id)||retired.has(id)))return {needsVersion:true};
  const deck={},removed=[];
  // Always read the original ID once. A new ID may also be an old ID in the same file.
  for(const [id,q] of rows){
   if(version==='old'&&retired.has(id)){removed.push({id,name:retired.get(id),quantity:q});continue}
   const target=version==='old'?(moves.get(id)||id):id;
   check(state.byId.has(target)&&!own(deck,target),'Could not migrate '+id+' safely.');
   deck[target]=q;
  }
  return {name:String(data.deck_name||data.deckName||data.name||'Imported Deck'),slots,deck,removed};
 }

 let index;
 function registry(){
   if(index)return index;
   const byId=new Map(),legacyById=new Map(),progressionById=new Map();
   for(const c of CARDS){
     const id=c.card_id,family=cardFamily(c);
     if(['Skill','Item','Event'].includes(family))byId.set(id,c);
     else if(family==='Legacy')legacyById.set(id,{family:'LegacyModeDefinition',classGroup:manaClassFromCardCode(id)});
     else if(family==='Hero'&&parseRank(c.identity.rank)===1)
       progressionById.set(id,{id,cardIds:[id,rankHeroIdFromProgression(id,2),rankHeroIdFromProgression(id,3)],baseClass:manaClassFromCardCode(id)});
   }
   return index={byId,legacyById,progressionById};
 }
 return function(data){
   check(record(data)&&(!own(data,'deck')||record(data.deck)),'Invalid deck JSON.');
   const docs=data.deck?[data.deck,data]:[data],state=registry(),version=sourceVersion(docs);
   const missing=new Set(),manas=[],expanded=[];
   for(const doc of docs){
     for(const row of Array.isArray(doc.main_deck)?doc.main_deck:[]){
       const id=row?.card_id??row?.cardId??row?.id??row;
       if(version==='old'&&retired.has(id))missing.add(retired.get(id)+' ('+id+')');
       else if(!state.byId.has(id))missing.add(String(id));
     }
     const checkId=id=>{if(id&&!own(CARD_BY_ID,id))missing.add(String(id))};
     for(const pkg of Array.isArray(doc.legacy_packages)?doc.legacy_packages:[]){
       (Array.isArray(pkg?.hero_rank_ids)?pkg.hero_rank_ids:[]).forEach(checkId);checkId(pkg?.legacy_card_id);
     }
     for(const key of ['legacy_deck_package_slots','side_deck_package_slots','legacySlots']){
       for(const row of Array.isArray(doc[key])?doc[key]:[]){checkId(row?.progression??row?.progressionId);checkId(row?.legacy??row?.legacyId)}
     }
     for(const key of ['default_formation','formation'])Object.values(doc[key]||{}).forEach(checkId);
     if(own(doc,'legacy_deck_expanded')){
       check(Array.isArray(doc.legacy_deck_expanded),'Invalid expanded Hero packages.');
       const ids=doc.legacy_deck_expanded.map(x=>x?.card_id??x);ids.forEach(checkId);expanded.push(ids);
     }
     for(const key of ['shard_deck','mana_deck'])if(own(doc,key)){
       const rows=doc[key];check(Array.isArray(rows),'Invalid Mana Deck.');
       for(const row of rows){
         check(record(row)&&Number.isSafeInteger(row.quantity)&&row.quantity>0,'Invalid Mana entry.');
         if(!own(row,'card_id'))continue;
         const name=['','Warrior','Mage','Cleric','Thief','Archer'];
         const n=name.indexOf(row.kind==='MANA'?'':row.class_name);
         if(n<0||row.card_id!=='S0-MAN-00'+(n+1))missing.add(String(row.card_id));
       }
       manas.push(rows);
     }
   }
   check(!missing.size,'Removed or unavailable cards:\n'+[...missing].join('\n'));
   const draft=prepare(data,state,'file');
   check(!draft.needsVersion,'Card IDs are ambiguous. Check the source version in Deck Builder v2.3.');
   check(!draft.removed.length,'Removed cards: '+draft.removed.map(r=>r.name+' ('+r.id+')').join(', '));
   const mana=consistent(manas,'Mana Deck',rows=>byId(rows.map(r=>[r.kind+':'+(r.class_name||''),r.quantity])));
   if(mana)checkResources([{shard_deck:mana}]);
   const main_deck=Object.entries(draft.deck).map(([card_id,quantity])=>({card_id,quantity}));
   const legacy_packages=draft.slots.map(slot=>({hero_rank_ids:state.progressionById.get(slot.progressionId).cardIds.slice(),legacy_card_id:slot.legacyId}));
   const ids=legacy_packages.flatMap(p=>[...p.hero_rank_ids,p.legacy_card_id]).sort();
   for(const other of expanded)check(JSON.stringify(other.slice().sort())===JSON.stringify(ids),'Conflicting expanded Hero packages.');
   const default_formation=Object.fromEntries(lanes.map((l,i)=>[l,draft.slots[i].progressionId]));
   const racial_token_races=draft.slots.map(slot=>CARD_BY_ID[slot.progressionId].identity.race);
   const clean={main_deck,legacy_packages,default_formation,racial_coins:3,racial_coin_races:racial_token_races,racial_tokens:3,racial_token_races};
   if(mana)clean.shard_deck=mana.map(r=>r.kind==='CLASS'?{kind:r.kind,class_name:r.class_name,quantity:r.quantity}:{kind:r.kind,quantity:r.quantity});
   const name=draft.name.replace(/[<>\x00-\x1f\x7f]/g,'').replace(/\s+/g,' ').trim().slice(0,100)||'Imported Deck';
   return Object.assign(clean,{deck_name:name,name,season:'S0',format:'3v3',builder_version:'2.3',source_authority:'Season 0 Cards v2.3',rulebook:'S0 v2.3'});
 };
  })();


 w.GL_PVP_PARSE_DECK=function(raw){
  const deck=parseBuilderDeck(raw),ultimates=new Set(),classes=new Set();
  let total=0;
  for(const {card_id,quantity} of deck.main_deck){
    const c=CARD_BY_ID[card_id];total+=quantity;
    if(quantity>3)throw Error('Maximum three copies of a card.');
    if(c.is_ultimate){
      const owner=c.requirement?.ultimate?.owner||c.name;
      if(quantity>1||ultimates.has(owner)||ultimates.size>=3)throw Error('Invalid Ultimate count.');
      ultimates.add(owner);
    }
  }
  if(total!==50)throw Error('Main Deck must contain exactly 50 cards.');
  deck.main_deck_count=total;
  deck.legacy_deck_expanded=deck.legacy_packages.flatMap((pkg,i)=>{
    const ids=pkg.hero_rank_ids,first=ids[0];
    classes.add(manaClassFromCardCode(first));
    if(first.endsWith('H007'))classes.add(secondary[first.split('-')[1]]);
    return [...ids,pkg.legacy_card_id].map(card_id=>({card_id,card_name:CARD_BY_ID[card_id].name,
     card_type:CARD_BY_ID[card_id].family,package_id:'S0-CUSTOM-'+i,package_name:CARD_BY_ID[first].name}));
  });
  const mana=deck.shard_deck||[{kind:'MANA',quantity:12-classes.size},...[...classes].map(class_name=>({kind:'CLASS',class_name,quantity:1}))];
  const used=new Set();
  for(const row of mana){
    if(row.kind==='CLASS'){
      if(row.quantity!==1||!classes.has(row.class_name)||used.has(row.class_name))throw Error('Invalid Color Mana for these Heroes.');
      used.add(row.class_name);
    }
  }
  if(mana.reduce((n,row)=>n+row.quantity,0)!==12)throw Error('Mana Deck must contain 12 cards.');
  deck.mana_deck=mana;delete deck.shard_deck;
  return deck;
 };
})(window);
