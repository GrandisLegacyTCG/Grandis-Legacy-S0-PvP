/* Card Review UI: Deck Builder v1.66 view-model/renderer/keyword explanations.
   Read-only presentation. Current values are locked to 250 active card identities.
   Kept isolated in an iframe to avoid changing the v6.91.9 battlefield CSS. */
(function(g){'use strict';
  var files=['rc44-review-current.css'];
  function escape(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  // Card Review and gameplay both consume the same consolidated active definitions.
  // The legacy Deck Builder-style renderer is presentation-only.
  function getCard(id){var c=g.GL_DB166_REVIEW_CARDS?.[id];if(!c)return null;var rule=c.printedRules;if(c.ultimate?.isUltimate&&c.ultimate.owner&&rule&&!/\bcan use this card\b/i.test(rule))rule='Only '+c.ultimate.owner+' can use this card. '+rule;return {...c,image:g.GL_PVP_CARD_ART_URL?.(id)||c.image,printedRules:rule};}
  function documentHtml(c,progressionIds){
    var base=escape(new URL('./',g.document.baseURI).href);
    var styles=files.map(function(f){return '<link rel="stylesheet" href="/battle/assets/review-db158/css/'+f+'?v=s0-v23-20261231">';}).join('');
    var lineage=Array.isArray(progressionIds)&&c.family==='Hero'?progressionIds.map(function(id){return getCard(id);}).filter(Boolean):[];
    var serializedLineage=JSON.stringify(lineage.map(function(x){return {id:x.id,name:x.name,image:x.image};})).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
    var serialized=JSON.stringify(c).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+base+'">'+styles+
      '<style>@font-face{font-family:"Noto Sans";src:url("/battle/assets/fonts/NotoSans-Variable.woff2") format("woff2");font-weight:100 900;font-display:swap}html,body{margin:0!important;width:100%;height:100%;background:transparent!important;overflow:hidden!important}body::before{display:none!important}#cardReviewDialog::backdrop{background:transparent!important;backdrop-filter:none!important}</style>'+
      '</head><body><dialog id="cardReviewDialog" class="app-dialog review-dialog"><div class="dialog-card review-card">'+
      '<div class="review-header"><div><span id="reviewEyebrow" class="dialog-eyebrow"></span><h2 id="reviewTitle"></h2></div><button id="reviewClose" class="dialog-close review-close" type="button" aria-label="Close">×</button></div>'+
      '<div class="review-layout"><div class="review-art-column"><img id="reviewArt" class="review-art" alt="Card review"></div><div class="review-detail-column"><div id="reviewStats" class="review-stats"></div><div id="reviewRows" class="review-rows"></div></div></div>'+
      '<div id="reviewProgression" class="review-progression" hidden><span>HERO PROGRESSION</span><div id="reviewProgressionCards" class="review-progression-cards"></div></div></div></dialog>'+
      '<script>parent.GL_PVP_ARTWORK?.attach?.(document);<\/script>'+
      '<script src="/battle/assets/review-db158/js/s0-review-clarity.js?v=s0-v23-20261231-final-instant-svg-ui0101b-parity0101b"><\/script><script src="/battle/assets/review-db158/js/review-renderer-v158.js?v=s0-v23-20261231"><\/script><script src="/battle/assets/review-db158/js/s0-ui-v1.49.js?v=s0-v23-20261231"><\/script>'+
      '<script>(function(){const card='+serialized+';const lineage='+serializedLineage+';window.GL_S0_REVIEW_RENDER(card);parent.GL_PVP_ARTWORK?.bind?.(document.getElementById("reviewArt"),{cardId:card.id,src:card.image,priority:"review"});var modal=document.getElementById("cardReviewDialog");if(typeof modal.showModal==="function"){try{modal.showModal()}catch(e){modal.setAttribute("open","");modal.classList.add("gl-review-dialog-fallback");}}else{modal.setAttribute("open","");modal.classList.add("gl-review-dialog-fallback");}if(lineage.length){const panel=document.getElementById("reviewProgression"),host=document.getElementById("reviewProgressionCards");panel.hidden=false;lineage.forEach(function(x){const b=document.createElement("button");b.type="button";b.className="review-progression-card"+(x.id===card.id?" active":"");b.dataset.reviewRankId=x.id;b.setAttribute("aria-label","Review "+x.name);const img=document.createElement("img");img.src=x.image;parent.GL_PVP_ARTWORK?.bind?.(img,{cardId:x.id,src:x.image,priority:"review"});img.alt=x.name;img.draggable=false;b.appendChild(img);b.addEventListener("click",function(){parent.postMessage({kind:"GL_S0_REVIEW_RANK",cardId:x.id},parent.location.origin)});host.appendChild(b);});}function close(){parent.postMessage({kind:"GL_S0_REVIEW_CLOSE"},parent.location.origin)}document.getElementById("reviewClose").addEventListener("click",close);var dialog=document.getElementById("cardReviewDialog");dialog.addEventListener("click",function(e){if(e.target===dialog){e.preventDefault();e.stopPropagation();close();}});document.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();close();}});function reportHeight(){var card=document.querySelector("#cardReviewDialog .review-card");if(!card)return;parent.postMessage({kind:"GL_S0_REVIEW_FIT",height:Math.ceil(card.getBoundingClientRect().bottom)},parent.location.origin);}requestAnimationFrame(reportHeight);setTimeout(reportHeight,80);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(reportHeight);var img=document.getElementById("reviewArt");if(img&&!img.complete)img.addEventListener("load",reportHeight,{once:true});if(window.ResizeObserver)new ResizeObserver(reportHeight).observe(document.querySelector(".review-card"));window.addEventListener("resize",reportHeight);var readySent=false;function reportReady(){if(readySent)return;readySent=true;reportHeight();parent.postMessage({kind:"GL_S0_REVIEW_READY"},parent.location.origin);}requestAnimationFrame(function(){requestAnimationFrame(reportReady);});})();<\/script></body></html>';
  }
  // Reuse the same iframe for all reviews. Re-creating srcdoc on every
  // double-click used to re-parse review styles and scripts.
  // This only changes presentation; the Deck Builder review data is unchanged.
  function lineageFor(c,ids){
    if(c.family!=='Hero'||!Array.isArray(ids))return [];
    return ids.map(getCard).filter(Boolean).map(function(x){return {id:x.id,name:x.name,image:x.image};});
  }
  // The same responsive review viewport is used in lobby and battlefield.
  // Mobile scroll is owned by the iframe document; the header sticks to it.
  function syncMobileReview(frame){
    if(!frame)return;
    var d=frame.contentDocument;if(!d?.head)return;
    frame.style.removeProperty('height');
    var mobile=g.document.documentElement.classList.contains('gl-adaptive-stage')||g.document.documentElement.classList.contains('gl-pvp-mobile-desktop');
    d.documentElement.classList.toggle('gl-review-rotated',mobile&&g.document.documentElement.classList.contains('gl-stage-portrait'));
    if(!d.getElementById('gl-review-touch-style')){
      var st=d.createElement('style');st.id='gl-review-touch-style';
      st.textContent='html.gl-review-rotated #cardReviewDialog :is(.review-card,.review-layout,.review-detail-column){touch-action:none!important;}';d.head.appendChild(st);
    }
    if(mobile)g.GL_MOBILE_POPUP_SCROLL?.attachReview?.(d);
  }
  function applyReviewToFrame(frame,c,lineage){
    var w=frame.contentWindow,d=frame.contentDocument,body=frame.parentElement;
    if(!w||!d||typeof w.GL_S0_REVIEW_RENDER!=='function')return false;
    syncMobileReview(frame);
    var request=(frame.__glReviewRequest||0)+1;
    frame.__glReviewRequest=request;
    body.classList.remove('gl-review-ready');
    w.GL_S0_REVIEW_RENDER(c);
    d.querySelectorAll('#cardReviewDialog .review-card,#cardReviewDialog .review-layout,#cardReviewDialog .review-detail-column').forEach(sc=>{sc.scrollTop=0;});
    var panel=d.getElementById('reviewProgression'),host=d.getElementById('reviewProgressionCards');
    if(panel&&host){
      host.replaceChildren();panel.hidden=!lineage.length;
      lineage.forEach(function(x){
        var button=d.createElement('button');button.type='button';
        button.className='review-progression-card'+(x.id===c.id?' active':'');
        button.dataset.reviewRankId=x.id;
        button.setAttribute('aria-label','Review '+x.name);
        var art=d.createElement('img');art.src=x.image;g.GL_PVP_ARTWORK?.bind?.(art,{cardId:x.id,src:x.image,priority:"review"});art.alt=x.name;art.draggable=false;
        button.appendChild(art);
        // The handler belongs to the iframe realm so the existing parent
        // message security check (e.source === frame.contentWindow) still works.
        button.addEventListener('click',w.Function('parent.postMessage({kind:"GL_S0_REVIEW_RANK",cardId:this.dataset.reviewRankId},parent.location.origin)'));
        host.appendChild(button);
      });
    }
    var img=d.getElementById('reviewArt');
    if(img&&g.GL_PVP_ARTWORK){
      // The embedded thumbnail is synchronous; full-size loading proceeds in
      // the background and must never block an opened Card Review.
      g.GL_PVP_ARTWORK.bind(img,{cardId:c.id,src:c.image,priority:"review"});
    }
    function ready(){
      if(!frame.isConnected||frame.__glReviewRequest!==request)return;
      body.classList.add('gl-review-ready');
      const cover=body.querySelector('.gl-review-loading-art');if(cover)cover.hidden=true;
    }
    // The DOM and thumbnail are already present. Reveal on the next paint,
    // without waiting for full-resolution artwork, fonts, or audio.
    w.requestAnimationFrame(function(){w.requestAnimationFrame(ready);});
    return true;
  }
  function mount(el,cardId,progressionIds){
    var c=getCard(cardId);if(!el||!c)return false;
    var lineage=lineageFor(c,progressionIds);
    var frame=el.querySelector('.gl-db158-review-frame');
    if(frame){
      syncMobileReview(frame);
      frame.__glPendingReview={card:c,lineage:lineage};
      if(frame.contentWindow?.GL_S0_REVIEW_RENDER){
        applyReviewToFrame(frame,c,lineage);
      }
      return true;
    }
    frame=g.document.createElement('iframe');frame.className='gl-db158-review-frame';
    frame.style.colorScheme='light';frame.setAttribute('title','Card review');
    frame.setAttribute('loading','eager');frame.setAttribute('scrolling','auto');
    frame.setAttribute('aria-label','Card review');
    frame.__glPendingReview={card:c,lineage:lineage};
    frame.addEventListener('load',function(){
      var latest=frame.__glPendingReview;
      if(latest)applyReviewToFrame(frame,latest.card,latest.lineage);
    });
    frame.srcdoc=documentHtml(c,progressionIds);
    el.appendChild(frame);
    return true;
  }
  function warmReviewShell(){
    var body=g.document.querySelector('.gl-card-review-body');
    if(!body||body.querySelector('.gl-db158-review-frame'))return;
    var id=Object.keys(g.GL_DB166_REVIEW_CARDS||{})[0];
    if(id)mount(body,id,[]);
  }
  // One low-priority idle mount makes the first real double-click responsive,
  // while subsequent cards always reuse the already-initialized iframe.
  function scheduleWarmReview(){
    var run=function(){g.setTimeout(warmReviewShell,450);};
    if(typeof g.requestIdleCallback==='function')g.requestIdleCallback(run,{timeout:1800});
    else g.setTimeout(run,800);
  }
  if(g.document.readyState==='loading')g.document.addEventListener('DOMContentLoaded',scheduleWarmReview,{once:true});
  else scheduleWarmReview();
  g.addEventListener('resize',function(){g.requestAnimationFrame(function(){syncMobileReview(g.document.querySelector('.gl-db158-review-frame'));});},{passive:true});
  g.GL_DB158_REVIEW={syncMobileReview:syncMobileReview,mount:mount,getCard:getCard,documentHtml:documentHtml,warm:warmReviewShell,
    source:'Main Deck R4.0 / Legacy Deck R4.1',view:'Deck Builder-style v1.70 data',heroFooter:'lobby-only'};
})(window);
