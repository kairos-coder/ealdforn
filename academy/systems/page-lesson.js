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
