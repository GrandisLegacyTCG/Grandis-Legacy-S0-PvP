import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
const root=resolve(process.cwd(),'public');
const docPaths=['index.html','battle/index.html'];
const missing=[];let count=0;
for(const doc of docPaths){
 const html=readFileSync(join(root,doc),'utf8');
 for(const m of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"']+)["']/gi)){
  const ref=m[1].split(/[?#]/)[0];
  if(!ref||/^(?:https?:|data:|blob:|\/\/)/i.test(ref)||ref==='/build-meta.js'||ref==='build-meta.js')continue;
  const target=ref.startsWith('/')?resolve(root,'.'+ref):resolve(root,dirname(doc),ref);
  if(!target.startsWith(root+'/')&&!target.startsWith(root+'\\'))throw new Error('Asset escapes public root: '+ref);
  if(!existsSync(target))missing.push(`${doc}: ${ref}`);else count++;
 }
}
assert.deepEqual(missing,[],'A production script or stylesheet is missing');
const artwork=readdirSync(join(root,'battle/card-art')).filter(x=>/^S0-.*\.webp$/.test(x));
assert.equal(artwork.length,256,'Season 0 original artwork count');
for(const effect of ['Cleanse','Invincible','Negate','Reflect','Revive'])assert.ok(existsSync(join(root,'engine/assets/battle',effect+(effect==='Revive'?'.png':'.webp'))),'Missing VFX '+effect);
for(const effect of ['Invincible','Negate','Reflect','Revive'])assert.ok(existsSync(join(root,'engine/assets/audio/battle',effect+'.mp3')),'Missing SFX '+effect);
for(const p of [
 'assets/lobby/grandis-legacy-logo.webp','engine/assets/lobby/Swap.webp',
 'battle/engine/assets/audio/Card Sound.mp3','battle/engine/assets/audio/battle/P.Atk.mp3',
 'battle/engine/assets/audio/battle/M.Atk.mp3','battle/assets/ui/back-shard.webp',
 ...['Racial Beastman Button.png','Racial Dragonborn Button.png','Racial Dwarf Button.png',
 'Racial Elf Button.png','Racial Halfling Button.png','Racial Human Button.png',
 'Racial Legacy Button.png','Support Button.png'].map(n=>'battle/assets/ui/hero-actions/'+n)
])assert.ok(existsSync(join(root,p)),'Essential artwork/audio missing: '+p);
console.log('PASS required root + battlefield scripts/styles ('+count+') and S0 card art ('+artwork.length+')');
// Current release cannot start with a missing or superseded card data layer.
const {default:vm}=await import('node:vm');
const {createHash}=await import('node:crypto');
const ctx={window:{}};
vm.runInNewContext(readFileSync(join(root,'battle/engine/js/static-data.js'),'utf8'),ctx);
const live=ctx.window,defs=live.GL_CARD_DEFINITIONS,manifest=live.GL_ASSET_MANIFEST.cards,review=live.GL_DB166_REVIEW_CARDS;
assert.equal(live.GL_SOURCE_STACK.source_authority_stack_bundle,'RC48-CURRENT');
assert.equal(defs.cards.length,250);assert.equal(new Set(defs.cards.map(c=>c.card_id)).size,250);
assert.equal(Object.keys(review).length,250);assert.equal(Object.keys(manifest).length,256);
for(const c of defs.cards){assert.ok(review[c.card_id],c.card_id);assert.equal(c.asset.sha256,manifest[c.card_id].sha256);}
for(const [id,m] of Object.entries(manifest))assert.equal(createHash('sha256').update(readFileSync(join(root,'battle/card-art',id+'.webp'))).digest('hex'),m.sha256,id);
const tc={window:{}};vm.runInNewContext(readFileSync(join(root,'battle/runtime/pvp-card-thumbnails.js'),'utf8'),tc);
vm.runInNewContext(readFileSync(join(root,"battle/runtime/card-thumbnails-20270102.js"),"utf8"),tc);
assert.equal(Object.keys(tc.window.GL_PVP_CARD_THUMBNAILS).length,256);
assert.deepEqual(Object.keys(tc.window.GL_PVP_CARD_THUMBNAILS).sort(),Object.keys(manifest).sort());
for(const [id,src] of Object.entries(tc.window.GL_PVP_CARD_THUMBNAILS)){
 assert.match(src,/^data:image\/webp;base64,/);
 assert.equal(Buffer.from(src.split(',')[1],'base64').toString('ascii',8,12),'WEBP',id);
}
assert.ok(existsSync(join(root,'engine/assets/audio/battle/ReviveR7.wav')));
assert.equal(live.GL_DB166_REVIEW_CARDS['S0-MAG-028'].name,'Intimidate');
assert.match(live.GL_DB166_REVIEW_CARDS['S0-MAG-026'].text,/MANA BURN 1/);
assert.equal(live.GL_DB166_REVIEW_CARDS['S0-THF-026'].cost,'3 Mana');
assert.match(live.GL_DB166_REVIEW_CARDS['S0-WAR-026'].text,/50 PIERCING/);
assert.match(live.GL_DB166_REVIEW_CARDS['S0-ARC-024'].rows[0].text,/RANGE/);
const loaders=docPaths.map(doc=>readFileSync(join(root,doc),'utf8')).concat(readFileSync(join(root,'../server/headless-rc32.mjs'),'utf8')).join('\n');
assert.doesNotMatch(loaders,/rc44-main-deck-r40-active\.js|rc44-card-review-current\.js|rc41-approved-print-overrides\.js|rc42-main-deck-r398-overlay\.js/);
assert.match(loaders,/engine\/js\/static-data\.js/);
console.log('PASS consolidated RC48 registry, all 256 full-art hashes and exact embedded thumbnail files');
