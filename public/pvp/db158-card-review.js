/* Card Review UI: Deck Builder v1.73 layout/typography/keyword explanations.
   Read-only presentation. Uses read-only Deck Builder v1.73 current printed card data; gameplay stays server-authoritative.
   Kept isolated in an iframe to avoid changing the v6.91.9 battlefield CSS. */
(function(g){'use strict';
  var files=['rc44-review-current.css'];
  function escape(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function getCard(id){var c=g.GL_DB166_REVIEW_CARDS?.[id];if(!c)return null;var rule=c.printedRules;if(c.ultimate?.isUltimate&&c.ultimate.owner&&rule&&!/\bcan use this card\b/i.test(rule))rule='Only '+c.ultimate.owner+' can use this card. '+rule;return {...c,image:g.GL_PVP_CARD_ART_URL?.(id)||c.image,printedRules:rule};}
  function documentHtml(c,progressionIds){
    var base=escape(new URL(/\/battle(?:\/|\/index\.html)?$/.test(g.location.pathname)?'./':'battle/',g.document.baseURI).href);
    var styles=files.map(function(f){return '<link rel="stylesheet" href="assets/review-db158/css/'+f+'?v=gl-s0-pvp-rc48-v20-db173-rb38-20261215-p102">';}).join('');
    var lineage=Array.isArray(progressionIds)&&c.family==='Hero'?progressionIds.map(function(id){return getCard(id);}).filter(Boolean):[];
    var serializedLineage=JSON.stringify(lineage.map(function(x){return {id:x.id,name:x.name,image:x.image};})).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
    var serialized=JSON.stringify(c).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+base+'">'+styles+
      '<style>html,body{color-scheme:light!important;padding:0!important;margin:0!important;width:100%;height:auto!important;min-height:0!important;overflow-x:hidden!important;overflow-y:auto!important;background:transparent!important;background-image:none!important;color:#f4f4f4;font-family:"Noto Sans",Arial,sans-serif;--gold:#e6c474}body::before{display:none!important}#cardReviewDialog{box-sizing:border-box;position:static!important;display:flex!important;align-items:center!important;justify-content:center!important;inset:auto!important;transform:none!important;padding:0!important;margin:0!important;background:transparent!important;border:0!important;box-shadow:none!important;width:100%!important;height:auto!important;min-height:0!important;max-width:none!important;max-height:none!important;overflow:visible!important}#cardReviewDialog::backdrop{display:none!important}#cardReviewDialog .review-card,#cardReviewDialog[data-review-kind="hero"] .review-card{box-sizing:border-box!important;width:100%!important;max-width:100%!important;border:0!important;border-radius:14px!important;outline:none!important;box-shadow:none!important;margin:0!important;min-height:0!important;height:auto!important;max-height:none!important;background:#242630!important}#cardReviewDialog .review-layout,#cardReviewDialog[data-review-kind="hero"] .review-layout{grid-template-columns:var(--gl-review-art-w) minmax(0,1fr)!important;gap:clamp(12px,2vw,26px)!important;align-items:start!important;flex:0 0 auto!important;height:auto!important;max-height:none!important;overflow:visible!important}#cardReviewDialog .review-art,#cardReviewDialog[data-review-kind="hero"] .review-art{box-sizing:border-box!important;width:var(--gl-review-art-w)!important;height:auto!important;aspect-ratio:5/7!important;max-width:100%!important;max-height:none!important;object-fit:contain!important}#cardReviewDialog{--gl-review-art-w:min(291.9px,26.25vw)}#reviewProgression[hidden]{display:none!important}html{height:100%!important;min-height:100%!important;overflow-y:auto!important}body{height:auto!important;min-height:100%!important}/* RC22: allow wheel/trackpad scrolling through the Deck Builder review internals, not just programmatic scrolling of the iframe document. */#cardReviewDialog .review-card,#cardReviewDialog .review-rows{overflow:visible!important;overscroll-behavior:auto!important}#cardReviewDialog .review-layout,#cardReviewDialog .review-detail-column{overscroll-behavior:auto!important}@media(min-width:761px){#cardReviewDialog[data-review-kind="hero"]{--gl-review-art-w:min(291.9px,26.25vw)}#cardReviewDialog[data-review-kind="hero"] .review-header{flex:0 0 auto!important;height:auto!important;min-height:0!important}#cardReviewDialog[data-review-kind="hero"] .review-detail-column{overflow:visible!important;max-height:none!important}#cardReviewDialog[data-review-kind="hero"] .review-progression[hidden]{display:none!important}}@media(max-width:760px){#cardReviewDialog{--gl-review-art-w:min(187.5px,calc(100vw - 42px));align-items:center!important}.review-card{max-width:100vw!important}.review-layout{grid-template-columns:minmax(0,1fr)!important;overflow:auto!important}.review-art-column{justify-content:center!important}}</style>'+ 
      '<script>window.GL_REVIEW_PARENT_ORIGIN='+JSON.stringify(g.location.origin)+';<\/script></head><body><div id="cardReviewDialog" class="app-dialog review-dialog"><div class="dialog-card review-card">'+
      '<div class="review-header"><div><span id="reviewEyebrow" class="dialog-eyebrow"></span><h2 id="reviewTitle"></h2></div><button id="reviewClose" class="dialog-close review-close" type="button" aria-label="Close">×</button></div>'+
      '<div class="review-layout"><div class="review-art-column"><img id="reviewArt" class="review-art" alt="Card review"></div><div class="review-detail-column"><div id="reviewStats" class="review-stats"></div><div id="reviewRows" class="review-rows"></div></div></div>'+
      '<div id="reviewProgression" class="review-progression" hidden><span>HERO LINEAGES</span><div id="reviewProgressionCards" class="review-progression-cards"></div></div></div></div>'+
      '<script>window.GL_DECK_BUILDER_BASE="/";<\/script><script src="assets/review-db158/js/s0-review-clarity.js?v=gl-s0-pvp-rc48-v20-db173-rb38-20261215-p102"><\/script><script src="assets/review-db158/js/review-renderer-v158.js?v=gl-s0-pvp-rc48-v20-db173-rb38-20261215-p102"><\/script>'+
      '<script>(function(){const card='+serialized+';const lineage='+serializedLineage+';window.GL_S0_REVIEW_RENDER(card);parent.GL_PVP_ARTWORK?.attach?.(document);parent.GL_PVP_ARTWORK?.bind?.(document.getElementById("reviewArt"),{cardId:card.id,src:card.image,priority:"review"});if(lineage.length){const panel=document.getElementById("reviewProgression"),host=document.getElementById("reviewProgressionCards");panel.hidden=false;lineage.forEach(function(x){const b=document.createElement("button");b.type="button";b.className="review-progression-card"+(x.id===card.id?" active":"");b.dataset.reviewRankId=x.id;b.setAttribute("aria-label","Review "+x.name);const img=document.createElement("img");img.src=x.image;img.alt=x.name;img.draggable=false;b.appendChild(img);b.addEventListener("click",function(){parent.postMessage({kind:"GL_S0_REVIEW_RANK",cardId:x.id},window.GL_REVIEW_PARENT_ORIGIN)});host.appendChild(b);});}function close(){parent.postMessage({kind:"GL_S0_REVIEW_CLOSE"},window.GL_REVIEW_PARENT_ORIGIN)}document.getElementById("reviewClose").addEventListener("click",close);document.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();close();}});function reportHeight(){var row=document.querySelector("#cardReviewDialog .review-card");if(row)parent.postMessage({kind:"GL_S0_REVIEW_FIT",height:Math.ceil(row.getBoundingClientRect().bottom)},window.GL_REVIEW_PARENT_ORIGIN);}requestAnimationFrame(reportHeight);setTimeout(reportHeight,80);document.fonts.ready.then(reportHeight);var img=document.getElementById("reviewArt");if(img&&!img.complete)img.addEventListener("load",reportHeight,{once:true});if(window.ResizeObserver)new ResizeObserver(reportHeight).observe(document.querySelector(".review-card"));window.addEventListener("resize",reportHeight);var reviewKey=card.id+"|"+lineage.map(function(x){return x.id;}).join("|");var notified=false;function signalReady(){if(notified)return;notified=true;reportHeight();parent.postMessage({kind:"GL_S0_REVIEW_READY",reviewKey:reviewKey,cardId:card.id},window.GL_REVIEW_PARENT_ORIGIN);}function afterArt(){Promise.resolve(document.fonts.ready).then(function(){requestAnimationFrame(function(){requestAnimationFrame(signalReady);});});}if(img&&!img.complete){img.addEventListener("load",afterArt,{once:true});img.addEventListener("error",afterArt,{once:true});}else afterArt();setTimeout(signalReady,2100);})();<\/script>'+ 
      '<script>(function(){window.addEventListener("message",function(ev){if(ev.source!==parent||ev.origin!==window.GL_REVIEW_PARENT_ORIGIN||ev.data?.kind!=="GL_S0_REVIEW_UPDATE")return;var data=ev.data,card=data.card;if(!card||!window.GL_S0_REVIEW_RENDER)return;window.GL_S0_REVIEW_RENDER(card);parent.GL_PVP_ARTWORK?.attach?.(document);parent.GL_PVP_ARTWORK?.bind?.(document.getElementById("reviewArt"),{cardId:card.id,src:card.image,priority:"review"});var footer=document.getElementById("reviewProgression"),host=document.getElementById("reviewProgressionCards"),lineage=Array.isArray(data.lineage)?data.lineage:[];footer.hidden=!lineage.length;host.replaceChildren();lineage.forEach(function(x){var b=document.createElement("button");b.type="button";b.className="review-progression-card"+(x.id===card.id?" active":"");b.dataset.reviewRankId=x.id;b.setAttribute("aria-label","Review "+x.name);var im=document.createElement("img");im.src=x.image;im.alt=x.name;im.draggable=false;b.appendChild(im);b.addEventListener("click",function(){parent.postMessage({kind:"GL_S0_REVIEW_RANK",cardId:x.id},window.GL_REVIEW_PARENT_ORIGIN)});host.appendChild(b)});document.documentElement.scrollTop=0;document.body.scrollTop=0;requestAnimationFrame(function(){var row=document.querySelector("#cardReviewDialog .review-card");if(row)parent.postMessage({kind:"GL_S0_REVIEW_FIT",height:Math.ceil(row.getBoundingClientRect().bottom)},window.GL_REVIEW_PARENT_ORIGIN)});var key=String(data.reviewKey||card.id+"|"+lineage.map(function(x){return x.id;}).join("|")),art=document.getElementById("reviewArt"),delivered=false;function loaded(){if(delivered)return;delivered=true;Promise.resolve(document.fonts.ready).then(function(){requestAnimationFrame(function(){requestAnimationFrame(function(){parent.postMessage({kind:"GL_S0_REVIEW_READY",reviewKey:key,cardId:card.id},window.GL_REVIEW_PARENT_ORIGIN);});});});}if(art&&!art.complete){art.addEventListener("load",loaded,{once:true});art.addEventListener("error",loaded,{once:true});}else loaded();setTimeout(loaded,2100)})})();<\/script></body></html>';
  }
  // VS AI mobile review typography/scroll behavior, scoped to the read-only
  // lobby iframe. It never touches PvP session, socket or gameplay choices.
  function syncMobileLobbyReview(frame){
    var d=frame?.contentDocument;if(!d?.head)return;
    var mobile=g.document.documentElement.classList.contains('gl-pvp-mobile-desktop');
    d.documentElement.classList.toggle('gl-review-mobile',mobile);
    if(!mobile||d.getElementById('gl-pvp-mobile-review-style'))return;
    var style=d.createElement('style');style.id='gl-pvp-mobile-review-style';
    style.textContent=`
      html.gl-review-mobile,html.gl-review-mobile body{width:100%!important;height:100%!important;min-height:0!important;overflow:hidden!important;background:transparent!important;}
      html.gl-review-mobile #cardReviewDialog{display:block!important;width:100%!important;height:100%!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important;touch-action:pan-y!important;}
      html.gl-review-mobile #cardReviewDialog .review-card{display:flex!important;flex-direction:column!important;min-height:0!important;max-height:none!important;overflow:visible!important;}
      html.gl-review-mobile #cardReviewDialog[data-review-kind="hero"] .review-card{min-height:0!important;height:auto!important;}
        html.gl-review-mobile #cardReviewDialog .review-header{position:sticky!important;top:0!important;z-index:20!important;background:#242630!important;flex:0 0 auto!important;padding:16px 22px!important;}
      html.gl-review-mobile #cardReviewDialog .review-header h2{font-size:clamp(22px,2.1vw,32px)!important;}
      html.gl-review-mobile #cardReviewDialog .dialog-eyebrow{font-size:clamp(13px,1.35vw,19px)!important;}
      html.gl-review-mobile #cardReviewDialog .review-close{font-size:28px!important;min-width:44px!important;min-height:44px!important;}
      html.gl-review-mobile #cardReviewDialog{--gl-review-art-w:min(291.9px,26.25vw);}
      html.gl-review-mobile #cardReviewDialog .review-layout{display:grid!important;grid-template-columns:var(--gl-review-art-w) minmax(0,1fr)!important;gap:22px!important;padding:18px 22px!important;flex:0 0 auto!important;max-height:none!important;overflow:visible!important;}
      html.gl-review-mobile #cardReviewDialog .review-art{width:var(--gl-review-art-w)!important;height:auto!important;aspect-ratio:5/7!important;object-fit:contain!important;}
      html.gl-review-mobile #cardReviewDialog :is(.review-detail-column,.review-rows,.review-stats){min-width:0!important;max-height:none!important;height:auto!important;overflow:visible!important;}
      html.gl-review-mobile #cardReviewDialog :is(.review-rows,.review-stats) :is(strong,p,li,dd){font-size:clamp(17px,1.55vw,25px)!important;line-height:1.38!important;overflow-wrap:anywhere!important;}
      html.gl-review-mobile #cardReviewDialog :is(.review-rows,.review-stats) :is(span,small,dt){font-size:clamp(13px,1.15vw,19px)!important;line-height:1.25!important;overflow-wrap:anywhere!important;}
      html.gl-review-mobile #cardReviewDialog .review-progression{flex:0 0 auto!important;max-height:none!important;overflow:visible!important;padding:14px 22px!important;}
      html.gl-review-mobile #cardReviewDialog .review-progression-card img{width:100%!important;height:auto!important;aspect-ratio:5/7!important;object-fit:contain!important;}
    `;d.head.appendChild(style);
  }
  function mount(el,cardId,progressionIds){
    var c=getCard(cardId);if(!el||!c)return false;
    var ids=Array.isArray(progressionIds)?progressionIds:[];
    var key=cardId+'|'+ids.join('|');
    var existing=el.querySelector('.gl-db158-review-frame');
    if(existing){
      syncMobileLobbyReview(existing);
      existing.setAttribute('title',c.name+' — Deck Builder v1.73 card review');
      existing.setAttribute('scrolling',ids.length?'auto':'no');
      existing.setAttribute('aria-label',c.name+' card review');
      if(existing.dataset.glReviewKey===key)return true;
      existing.dataset.glReviewKey=key;existing.glReviewVisualReady=false;
      existing.glReviewPayload={kind:'GL_S0_REVIEW_UPDATE',reviewKey:key,card:c,lineage:ids.map(getCard).filter(Boolean).map(x=>({id:x.id,name:x.name,image:x.image}))};
      if(existing.glReviewReady)existing.contentWindow?.postMessage(existing.glReviewPayload,g.location.origin);
      return true;
    }
    var frame=g.document.createElement('iframe');frame.className='gl-db158-review-frame';
    frame.style.colorScheme='light';frame.dataset.glReviewKey=key;
    frame.setAttribute('title',c.name+' — Deck Builder v1.73 card review');
    frame.setAttribute('loading','eager');frame.setAttribute('scrolling',ids.length?'auto':'no');
    frame.setAttribute('aria-label',c.name+' card review');
    frame.glReviewVisualReady=false;
    frame.glReviewPayload={kind:'GL_S0_REVIEW_UPDATE',reviewKey:key,card:c,lineage:ids.map(getCard).filter(Boolean).map(x=>({id:x.id,name:x.name,image:x.image}))};
    frame.addEventListener('load',function(){syncMobileLobbyReview(frame);frame.glReviewReady=true;if(frame.isConnected)frame.contentWindow?.postMessage(frame.glReviewPayload,g.location.origin)},{once:true});
    frame.srcdoc=documentHtml(c,ids);el.appendChild(frame);return true;
  }
  // Idle-only CSS cache warmup: normal HTML/CSS over the existing static
  // server; no network protocol, socket, or initial render penalty.
  function warmStyles(){
    if(g.__GL_REVIEW_STYLES_PREWARMED||g.navigator?.connection?.saveData)return;
    g.__GL_REVIEW_STYLES_PREWARMED=true;
    files.forEach(function(file){
      var link=g.document.createElement('link');link.rel='preload';link.as='style';
      link.href=new URL('battle/assets/review-db158/css/'+file+'?v=gl-s0-pvp-rc48-v20-db173-rb38-20261215-p102',g.document.baseURI).href;
      g.document.head.appendChild(link);
    });
  }
  function scheduleWarmup(){
    // Match VS AI's early stylesheet warming; still idle on slow devices.
    if(typeof g.requestIdleCallback==='function')g.requestIdleCallback(warmStyles,{timeout:1200});
    else setTimeout(warmStyles,300);
  }
  if(g.document.readyState==='loading')g.document.addEventListener('DOMContentLoaded',scheduleWarmup,{once:true});
  else scheduleWarmup();
  g.addEventListener('resize',function(){g.requestAnimationFrame(function(){syncMobileLobbyReview(g.document.querySelector('#pvpS0CardPreview .gl-db158-review-frame'));});},{passive:true});
  g.GL_DB158_REVIEW={mount:mount,getCard:getCard,documentHtml:documentHtml,source:'Main / Legacy / Mana v2.0 (DB v1.73)',view:'Deck Builder v1.73',heroFooter:'lobby-only'};
})(window);
