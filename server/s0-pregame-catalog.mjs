/** Season 0 v2.3 approved starter catalog, separate from the S1 UI shell. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
const file = join(import.meta.dirname,'../public/battle/engine/shared-app/active-starters.js');
const context={};context.window=context;
vm.runInNewContext(readFileSync(file,'utf8'),context,{filename:file,timeout:10000});
for(const name of ['static-data.js','pvp-deck.js']){
  const source=join(import.meta.dirname,'../public/battle/engine/js',name);
  vm.runInNewContext(readFileSync(source,'utf8'),context,{filename:source,timeout:3000});
}
export function parseSeason0Deck(raw){return structuredClone(context.GL_PVP_PARSE_DECK(raw))}
const meta=context.GL_ACTIVE_STARTER_SET_META;
const catalog=structuredClone(context.GL_ACTIVE_STARTER_DECKS||{});
if(meta?.current_main_deck!=='v2.3'||meta?.current_rulebook!=='S0 v2.3'||Object.keys(catalog).length!==5||
   !Object.entries(catalog).every(([k,v])=>k.startsWith('s0_starter_')&&v?.deck?.main_deck_count===50&&v?.deck?.legacy_deck_expanded?.length===12)){
  throw new Error('S0 v2.3 starter catalog integrity/format rejected.');
}
export const season0StarterCatalog=Object.freeze(catalog);
