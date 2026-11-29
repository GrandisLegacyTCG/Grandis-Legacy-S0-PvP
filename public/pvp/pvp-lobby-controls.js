/* Lobby-only UI. Existing select/change and name commit remain the only
 * paths to PvP deck registration and rename. No gameplay/network authority. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  let lobby, callbacks, select, trigger, list, editor, field, nameTrigger;
  let deckSignature='', landscapePending=false, editorEpoch=0;
  const options=()=>Array.from(list.querySelectorAll('[role="option"]'));
  const isOpen=()=>!!lobby?.classList.contains('open');
  function closeDeck(restoreFocus=false){
    if(!list||list.hidden)return;
    list.hidden=true;trigger.setAttribute('aria-expanded','false');
    if(restoreFocus&&isOpen())trigger.focus({preventScroll:true});
  }
  function focusOption(index){
    const rows=options();if(!rows.length)return;
    const row=rows[Math.max(0,Math.min(rows.length-1,index))];row.focus({preventScroll:true});
    if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop;
    else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight;
  }
  function syncDeck(){
    if(!select)return;
    const rows=Array.from(select.options),current=select.selectedIndex;
    const label=rows[current]?.textContent||'Choose a Deck';
    $('pvpDeckPickerText').textContent=label;
    trigger.title=label;trigger.disabled=rows.length===0;
    const signature=JSON.stringify(rows.map(o=>[o.value,o.textContent,o.disabled]));
    if(signature!==deckSignature){
      deckSignature=signature;closeDeck();list.replaceChildren();
      rows.forEach((o,i)=>{
        const b=document.createElement('button');b.type='button';b.setAttribute('role','option');
        b.dataset.index=String(i);b.tabIndex=-1;b.disabled=o.disabled;b.textContent=o.textContent;
        list.appendChild(b);
      });
    }
    options().forEach((b,i)=>b.setAttribute('aria-selected',String(i===current)));
  }
  function openDeck(){
    if(!isOpen()||trigger.disabled)return;
    syncDeck();list.hidden=false;trigger.setAttribute('aria-expanded','true');
    focusOption(Math.max(0,select.selectedIndex));
  }
  function choose(i){
    const option=select.options[i];if(!isOpen()||!option||option.disabled)return;
    const changed=select.selectedIndex!==i;
    closeDeck(true);
    if(changed){select.selectedIndex=i;select.dispatchEvent(new Event('change',{bubbles:true}));}
    syncDeck();
  }
  function syncName(name){if(nameTrigger){nameTrigger.textContent=String(name||'Your player name');nameTrigger.setAttribute('aria-label','Edit player name: '+nameTrigger.textContent);}}
  // A top-level, untransformed editor is intentional. The Android/iOS IME is
  // owned by the OS, not by a CSS-rotated DOM. Use its real visual viewport.
  function positionEditor(){
    if(!editor||editor.hidden)return;
    const v=window.visualViewport;
    editor.style.left=`${v?.offsetLeft||0}px`;editor.style.top=`${v?.offsetTop||0}px`;
    editor.style.width=`${v?.width||window.innerWidth}px`;editor.style.height=`${v?.height||window.innerHeight}px`;
  }
  function closeEditor(restoreFocus=false){
    if(!editor||editor.hidden)return;
    editorEpoch++;field.blur();editor.hidden=true;lobby.inert=false;window.dispatchEvent(new Event('gl-pvp-name-editor-closed'));
    if(restoreFocus&&isOpen())nameTrigger.focus({preventScroll:true});
  }
  function openEditor(){
    if(!isOpen()||!editor.hidden)return;
    closeDeck();editorEpoch++;field.value=callbacks.getName()||'';
    $('pvpNameEditorStatus').textContent='';
    editor.hidden=false;lobby.inert=true;positionEditor();
    field.focus({preventScroll:true});field.select();
  }
  async function landscape(){
    if(landscapePending||editor.hidden)return;
    const epoch=editorEpoch,button=$('pvpNameLandscape'),status=$('pvpNameEditorStatus');
    const orientation=screen.orientation;
    if(typeof orientation?.lock!=='function'||(!document.fullscreenElement&&typeof document.documentElement.requestFullscreen!=='function')){
      status.textContent='Landscape lock is unavailable. Rotate your device manually or edit your name here.';return;
    }
    landscapePending=true;button.disabled=true;field.blur();let entered=false,locked=false;
    try{
      if(!document.fullscreenElement){await document.documentElement.requestFullscreen();entered=true;}
      if(epoch!==editorEpoch||!isOpen())throw new Error('Editor closed');
      await orientation.lock('landscape');locked=true;
      if(epoch!==editorEpoch||!isOpen())throw new Error('Editor closed');
      status.textContent='Landscape mode enabled. Tap your name to continue editing.';
    }catch(_){
      if(locked&&entered){try{orientation.unlock();}catch(_){}}
      if(entered&&document.fullscreenElement===document.documentElement){try{await document.exitFullscreen();}catch(_){}}
      if(epoch===editorEpoch&&!editor.hidden)status.textContent='Landscape lock is unavailable. Rotate your device manually or edit your name here.';
    }finally{landscapePending=false;button.disabled=false;positionEditor();}
  }
  function attach(wrap,handlers){
    if(lobby)return;lobby=wrap;callbacks=handlers;
    select=$('pvpSetupDeck');trigger=$('pvpDeckPickerButton');list=$('pvpDeckPickerOptions');nameTrigger=$('pvpNameEditTrigger');
    trigger.addEventListener('click',()=>list.hidden?openDeck():closeDeck(true));
    trigger.addEventListener('keydown',e=>{
      if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();openDeck();if(e.key==='Home')focusOption(0);if(e.key==='End')focusOption(options().length-1);}
    });
    list.addEventListener('click',e=>{const b=e.target.closest('[role="option"]');if(b)choose(Number(b.dataset.index));});
    list.addEventListener('keydown',e=>{
      const i=options().indexOf(document.activeElement);
      if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
        e.preventDefault();focusOption(e.key==='Home'?0:e.key==='End'?options().length-1:i+(e.key==='ArrowDown'?1:-1));
      }else if(e.key==='Escape'){e.preventDefault();closeDeck(true);}
      else if(e.key==='Tab'){closeDeck(true);}
    });
    document.addEventListener('pointerdown',e=>{if(!trigger.parentElement.contains(e.target))closeDeck();});
    trigger.parentElement.addEventListener('focusout',e=>{if(e.relatedTarget&&!trigger.parentElement.contains(e.relatedTarget))closeDeck();});
    editor=document.createElement('div');editor.id='pvpNameEditor';editor.hidden=true;
    editor.innerHTML='<form class="pvp-name-editor-panel" role="dialog" aria-modal="true" aria-labelledby="pvpNameEditorTitle"><h2 id="pvpNameEditorTitle">PLAYER NAME</h2><label for="pvpNameEditorInput">Edit your name</label><input id="pvpNameEditorInput" maxlength="25" autocomplete="off" autocapitalize="words" enterkeyhint="done" required><div class="pvp-name-editor-actions"><button type="button" id="pvpNameCancel">CANCEL</button><button type="submit">SAVE</button></div><button type="button" id="pvpNameLandscape">Use landscape fullscreen</button><p id="pvpNameEditorStatus" role="status"></p></form>';
    document.body.appendChild(editor);field=$('pvpNameEditorInput');
    nameTrigger.addEventListener('click',openEditor);
    $('pvpNameCancel').addEventListener('click',()=>closeEditor(true));
    $('pvpNameLandscape').addEventListener('click',landscape);
    editor.addEventListener('click',e=>{if(e.target===editor)closeEditor(true);});
    editor.querySelector('form').addEventListener('submit',e=>{
      e.preventDefault();if(!isOpen()){closeEditor();return;}
      if(callbacks.commitName(field.value))closeEditor(true);
      else{$('pvpNameEditorStatus').textContent='Enter a valid player name.';field.focus({preventScroll:true});}
    });
    editor.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();closeEditor(true);}
      if(e.key==='Tab'){
        const focusable=Array.from(editor.querySelectorAll('input,button:not(:disabled)'));
        if(e.shiftKey&&document.activeElement===focusable[0]){e.preventDefault();focusable.at(-1).focus();}
        else if(!e.shiftKey&&document.activeElement===focusable.at(-1)){e.preventDefault();focusable[0].focus();}
      }
    });
    window.addEventListener('resize',positionEditor,{passive:true});
    window.visualViewport?.addEventListener('resize',positionEditor,{passive:true});
    window.visualViewport?.addEventListener('scroll',positionEditor,{passive:true});
    window.addEventListener('pagehide',()=>{closeDeck();closeEditor();});
    syncDeck();syncName(callbacks.getName());
  }
  window.GL_PVP_LOBBY_CONTROLS=Object.freeze({attach,syncDeck,syncName,close(){closeDeck();closeEditor();}});
})();
