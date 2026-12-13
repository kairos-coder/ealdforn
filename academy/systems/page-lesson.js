/* Ealdforn Academy page-lesson engine: guess-first exercises, on-device progress + notebook.
   No network, no account, no tracking. Progress key: ealdforn.academy.pages.v1 */
(function(){
  var KEY='ealdforn.academy.pages.v1';
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  document.querySelectorAll('.exercise').forEach(function(ex){
    var hint=ex.querySelector('.hint'),ans=ex.querySelector('.answer');
    ex.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        if(b.dataset.act==='hint'&&hint)hint.style.display='block';
        if(b.dataset.act==='reveal'&&ans){ans.style.display='block';b.textContent='Answer shown — mark your attempt honestly';}
      });
    });
  });
  var id=document.body.dataset.lessonId;
  if(id){
    var state=load(); state[id]=state[id]||{};
    var note=document.getElementById('notebook');
    if(note){note.value=state[id].note||'';
      note.addEventListener('input',function(){var s=load();s[id]=s[id]||{};s[id].note=note.value;save(s);});}
    var done=document.getElementById('mark-done'),status=document.getElementById('progress-status');
    function paint(){if(status)status.textContent=state[id].done?'✓ This page is marked complete on this device.':'Not yet marked complete.';
      if(done)done.textContent=state[id].done?'Mark not complete':'Mark this page complete';}
    if(done){paint();done.addEventListener('click',function(){state=load();state[id]=state[id]||{};
      state[id].done=!state[id].done;state[id].when=new Date().toISOString();save(state);paint();});}
  }
})();

/* Chunked reading: each <h2> section becomes one manageable part.
   One part at a time by default; "See all" restores the whole page.
   Place + mode remembered per lesson on this device only. */
(function(){
  var main=document.querySelector('main'); if(!main) return;
  var heads=[].slice.call(main.querySelectorAll(':scope > h2'));
  if(heads.length<3) return;
  var chunks=heads.map(function(h,i){
    var sec=document.createElement('section'); sec.className='chunk';
    var chip=document.createElement('span'); chip.className='partchip';
    chip.textContent='Part '+(i+1)+' of '+heads.length;
    h.parentNode.insertBefore(sec,h); sec.appendChild(chip); sec.appendChild(h);
    var n=sec.nextSibling;
    while(n && !(n.nodeType===1 && n.tagName==='H2')){ var nx=n.nextSibling; sec.appendChild(n); n=nx; }
    return {sec:sec,title:h.textContent.trim()};
  });
  var id=document.body.dataset.lessonId||location.pathname;
  var KEY='ealdforn.academy.chunk.v1';
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
  var saved=load()[id]||{};
  var cur=Math.min(Math.max(saved.part||0,0),chunks.length-1);
  var chunked=saved.mode!=='all';
  var bar=document.createElement('div'); bar.id='chunkbar';
  bar.innerHTML='<div class="row"><button id="cb-prev" aria-label="Previous part">◀</button>'+
    '<div class="mid"><div class="where" id="cb-where"></div><div class="track"><div class="fill" id="cb-fill"></div></div></div>'+
    '<select id="cb-jump" aria-label="Jump to part">'+chunks.map(function(c,i){return '<option value="'+i+'">'+(i+1)+'. '+c.title.replace(/</g,'&lt;')+'</option>'}).join('')+'</select>'+
    '<button class="mode" id="cb-mode"></button><button id="cb-next" aria-label="Next part">▶</button></div>';
  document.body.appendChild(bar);
  var prev=bar.querySelector('#cb-prev'),next=bar.querySelector('#cb-next'),
      where=bar.querySelector('#cb-where'),fill=bar.querySelector('#cb-fill'),
      jump=bar.querySelector('#cb-jump'),mode=bar.querySelector('#cb-mode');
  function paint(scroll){
    document.body.classList.toggle('chunked',chunked);
    chunks.forEach(function(c,i){c.sec.classList.toggle('on',i===cur);});
    where.textContent=chunked?('Part '+(cur+1)+' of '+chunks.length+' · '+chunks[cur].title):'Whole page · '+chunks.length+' parts';
    fill.style.width=((cur+1)/chunks.length*100)+'%';
    jump.value=String(cur); mode.textContent=chunked?'See all':'One part';
    prev.disabled=!chunked||cur===0; next.disabled=!chunked||cur===chunks.length-1;
    next.textContent=cur===chunks.length-1?'✓':'▶';
    var s=load(); s[id]={part:cur,mode:chunked?'one':'all'};
    try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}
    if(scroll&&chunked)window.scrollTo({top:chunks[cur].sec.offsetTop-70,behavior:'smooth'});
  }
  prev.onclick=function(){if(cur>0){cur--;paint(true);}};
  next.onclick=function(){if(cur<chunks.length-1){cur++;paint(true);}};
  jump.onchange=function(){cur=+jump.value;chunked=true;paint(true);};
  mode.onclick=function(){chunked=!chunked;paint(chunked);};
  document.addEventListener('keydown',function(e){
    if(!chunked||/TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName))return;
    if(e.key==='ArrowRight')next.onclick(); if(e.key==='ArrowLeft')prev.onclick();
  });
  paint(false);
})();

/* Plates: tap to view the whole plate, uncropped (mobile formatting, 2026-12-13). */
(function(){
  var imgs=document.querySelectorAll('.plate img,.platestrip img');
  if(!imgs.length)return;
  var box=document.createElement('div');box.id='platelight';box.setAttribute('role','dialog');box.setAttribute('aria-label','Whole plate');
  box.innerHTML='<button class="x" aria-label="Close">✕</button><img alt=""><div class="cap"></div>';
  document.body.appendChild(box);
  var big=box.querySelector('img'),cap=box.querySelector('.cap');
  function close(){box.classList.remove('on');document.body.style.overflow='';}
  box.addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  imgs.forEach(function(img){
    img.title='Tap to view the whole plate';
    var fig=img.closest('figure');
    if(fig&&fig.classList.contains('plate')){
      var fc=fig.querySelector('figcaption');
      if(fc&&!fc.querySelector('.tap')){var t=document.createElement('span');t.className='tap';t.textContent='⤢ Tap plate to view it whole';fc.appendChild(t);}
    }
    img.addEventListener('click',function(){
      big.src=img.currentSrc||img.src;big.alt=img.alt;
      var f=img.closest('figure'),c=f?f.querySelector('figcaption'):null;
      cap.textContent=c?c.textContent.replace('⤢ Tap plate to view it whole','').trim():img.alt;
      box.classList.add('on');document.body.style.overflow='hidden';
    });
  });
})();
