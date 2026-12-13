/* Academia Ealdforniana — Great Hall, Curriculum Navigator, Library, Study Desk.
   Content is data (JSON under data/ and lessons/); this file is presentation. */
(function () {
  "use strict";
  var esc = window.AcademyLesson.esc;
  var P = window.AcademyProgress;
  var LESSON_PATHS = {
    "lat-001": "lessons/term-01/lat-001.json",
    "gre-001": "lessons/term-01/gre-001.json",
    "bib-001": "lessons/term-01/bib-001.json",
    "hist-001": "lessons/term-01/hist-001.json",
    "phil-001": "lessons/term-01/phil-001.json"
  };
  var curriculum = null, library = null, faculty = null;
  var activeTerm = 0, activeSchool = "all", query = "";

  function $(id) { return document.getElementById(id); }
  function show(view) {
    document.querySelectorAll(".view").forEach(function (v) { v.classList.toggle("active", v.id === "view-" + view); });
    document.querySelectorAll("nav.main button[data-view]").forEach(function (b) { b.classList.toggle("active", b.dataset.view === view); });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (view === "desk") renderDesk();
  }
  document.querySelectorAll("nav.main button[data-view]").forEach(function (b) {
    b.addEventListener("click", function () { show(b.dataset.view); });
  });

  function progressLine() {
    var c = P.counts();
    var el = $("progressLine");
    if (el) el.textContent = c.lessons + " of " + Object.keys(LESSON_PATHS).length + " founding lessons complete · " +
      c.exercisesCorrect + " examinations answered · " + c.vocab + " words kept · records stay on this device";
  }

  function renderHall() {
    $("schools").innerHTML = curriculum.schools.map(function (s) {
      var done = P.isComplete(s.firstLesson);
      return '<button class="card" data-school="' + s.id + '" aria-label="Enter ' + esc(s.name) + '">' +
        '<span class="kind">' + s.emoji + " " + esc(s.latin) + '<span class="rune" aria-hidden="true">' + s.rune + "</span></span>" +
        "<h3>" + esc(s.name) + "</h3><p>" + esc(s.blurb) + "</p>" +
        '<div class="share" aria-hidden="true"><i style="width:' + s.share + '%"></i></div>' +
        "<footer><span>" + s.share + "% of the first year · " + esc(s.method) + '</span><span>' + (done ? '<span class="done">✓ begun</span>' : "Enter ↗") + "</span></footer></button>";
    }).join("");
    document.querySelectorAll("[data-school]").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = curriculum.schools.find(function (x) { return x.id === b.dataset.school; });
        openLesson(s.firstLesson);
      });
    });
    progressLine();
  }

  function schoolName(id) { var s = curriculum.schools.find(function (x) { return x.id === id; }); return s ? s.name : id; }

  function renderCurriculum() {
    var chips = '<button class="chip' + (activeTerm === 0 ? " active" : "") + '" data-term="0">Whole year</button>' +
      curriculum.terms.map(function (t) { return '<button class="chip' + (activeTerm === t.n ? " active" : "") + '" data-term="' + t.n + '">Term ' + t.n + "</button>"; }).join("");
    $("termChips").innerHTML = chips;
    document.querySelectorAll("[data-term]").forEach(function (b) {
      b.addEventListener("click", function () { activeTerm = Number(b.dataset.term); renderCurriculum(); });
    });
    var schoolChips = '<button class="chip' + (activeSchool === "all" ? " active" : "") + '" data-schoolchip="all">All five schools</button>' +
      curriculum.schools.map(function (s) { return '<button class="chip' + (activeSchool === s.id ? " active" : "") + '" data-schoolchip="' + s.id + '">' + s.emoji + " " + esc(s.latin.replace("Schola ", "")) + "</button>"; }).join("");
    $("schoolChips").innerHTML = schoolChips;
    document.querySelectorAll("[data-schoolchip]").forEach(function (b) {
      b.addEventListener("click", function () { activeSchool = b.dataset.schoolchip; renderCurriculum(); });
    });

    var q = query.toLowerCase();
    var html = "";
    curriculum.terms.forEach(function (t) {
      if (activeTerm && t.n !== activeTerm) return;
      var mods = curriculum.modules.filter(function (m) { return m.term === t.n; }).filter(function (m) {
        if (!q) return true;
        return JSON.stringify(m).toLowerCase().includes(q);
      });
      if (!mods.length) return;
      html += '<div class="sechead"><h2>Term ' + t.n + " — " + esc(t.title) + "</h2><span>Milestone: " + esc(t.milestone) + "</span></div>";
      mods.forEach(function (m) {
        html += '<details class="panel module"' + (q ? " open" : "") + '><summary><span class="n">MODULE ' + String(m.n).padStart(2, "0") + "</span>" + esc(m.title) + "</summary><div class=\"focus\">";
        curriculum.schools.forEach(function (s) {
          if (activeSchool !== "all" && activeSchool !== s.id) return;
          var items = (m.focus[s.id] || []).filter(function (x) { return !q || x.toLowerCase().includes(q) || m.title.toLowerCase().includes(q); });
          if (!items.length) return;
          html += "<div><h4>" + s.emoji + " " + esc(s.latin) + "</h4><ul>" + items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
        });
        html += "</div></details>";
      });
    });
    $("modules").innerHTML = html || '<div class="panel"><p>No module answers that search. Try “Logos”, “Septuagint” or “Bronze”.</p></div>';
  }

  function renderLibrary() {
    $("libraryShelves").innerHTML = library.shelves.map(function (sh) {
      return '<section class="panel"><div class="kind">' + esc(schoolName(sh.school)) + "</div><h3>" + esc(sh.title) + '</h3><ul class="shelf">' +
        sh.items.map(function (i) { return "<li><b>" + esc(i.work) + "</b> — " + esc(i.author) + ' <span class="rights">' + esc(i.rights) + "</span><br>" + esc(i.note) + "</li>"; }).join("") + "</ul></section>";
    }).join("") +
    '<section class="panel"><div class="kind">Research infrastructure</div><h3>Doors outward</h3><ul class="shelf">' +
      library.infrastructure.map(function (i) { return '<li><a href="' + esc(i.url) + '" target="_blank" rel="noopener"><b>' + esc(i.name) + "</b></a> — " + esc(i.note) + "</li>"; }).join("") +
      "</ul><p><i>" + esc(library.policy) + "</i></p></section>";
  }

  function renderFaculty() {
    $("facultyList").innerHTML = faculty.faculty.map(function (f) {
      return '<div class="card"><span class="kind">' + (f.school ? esc(schoolName(f.school)) : "The whole Academy") + "</span><h3>" + esc(f.title) + "</h3><p>" + esc(f.duty) + "</p></div>";
    }).join("");
  }

  function renderDesk() {
    var c = P.counts();
    var st = P.state();
    $("deskStats").innerHTML =
      "<p><b>My Studies</b> — " + c.lessons + " founding lessons complete · " + c.exercisesCorrect + " of " + c.exercisesTried + " examinations answered correctly · " + c.notes + " notebook entries · " + c.vocab + " words in vocabulary.</p>" +
      (st.started ? "<p>Enrolled (on this device) " + esc(st.started.slice(0, 10)) + ". Self-paced: no deadlines, no streaks, no penalties.</p>" : "<p>Open a school door to begin. Self-paced: no deadlines, no streaks, no penalties.</p>");
    $("deskVocab").innerHTML = st.vocab.length
      ? '<div class="vocab">' + st.vocab.map(function (v) { return "<span><b>" + esc(v.word) + "</b> — " + esc(v.gloss) + "</span>"; }).join("") + "</div>"
      : "<p>No words kept yet. Finish a founding lesson and save its vocabulary.</p>";
    var next = curriculum.schools.find(function (s) { return !P.isComplete(s.firstLesson); });
    $("deskNext").innerHTML = next
      ? '<p>Next door: <b>' + esc(next.name) + '</b> — ' + esc(next.method) + '.</p><button class="btn" id="nextLesson">Continue: ' + esc(next.latin) + " ↗</button>"
      : "<p>All five founding lessons complete. The curriculum navigator holds the road onward — Module 2 awaits its lessons.</p>";
    var nb = $("nextLesson");
    if (nb) nb.addEventListener("click", function () { openLesson(next.firstLesson); });
  }

  function openLesson(id) {
    P.touch();
    show("lesson");
    $("lessonMount").innerHTML = '<div class="panel section"><p>Opening the manuscript…</p></div>';
    fetch(LESSON_PATHS[id]).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (lesson) {
        window.AcademyLesson.render(lesson, $("lessonMount"), {
          schoolName: schoolName(lesson.school),
          onBack: function () { renderHall(); show("hall"); },
          onProgress: function () { progressLine(); renderHall(); }
        });
        location.hash = id;
      })
      .catch(function () { $("lessonMount").innerHTML = '<div class="panel section"><p>The lesson could not be fetched. If you are offline and have visited before, reload — the Academy caches its founding lessons.</p></div>'; });
  }

  $("search").addEventListener("input", function (e) { query = e.target.value.trim(); renderCurriculum(); });
  $("exportBtn").addEventListener("click", function () {
    var blob = new Blob([P.exportJSON()], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "ealdforn-academy-student-record.json"; a.click();
    URL.revokeObjectURL(a.href);
  });
  $("importFile").addEventListener("change", function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (t) {
      try { P.importJSON(t); renderDesk(); renderHall(); $("deskMsg").textContent = "Student record restored on this device."; }
      catch (err) { $("deskMsg").textContent = "That file is not an Academy student record."; }
    });
  });
  $("resetBtn").addEventListener("click", function () {
    if (confirm("Erase your Academy record on this device? Export first if you want a backup.")) { P.reset(); renderDesk(); renderHall(); $("deskMsg").textContent = "Record erased. The hall stands open."; }
  });

  /* Mosaic of the tale plates behind the hall, as on the front door. */
  (function mosaic() {
    var plates = ["fox-winter", "lantern-dulac", "bell-well-rackham", "hare-tortoise-winter", "north-sun-winter", "lion-mouse-winter", "lantern-hill-rackham", "fox-crow-chauveau", "town-mouse-winter", "bell-reflection-bauer"];
    var m = $("mosaic"), frag = document.createDocumentFragment();
    for (var n = 0; n < 60; n++) { var img = document.createElement("img"); img.src = "../fables/images/" + plates[n % plates.length] + ".jpg"; img.alt = ""; img.loading = "lazy"; img.decoding = "async"; frag.appendChild(img); }
    m.appendChild(frag);
  })();

  Promise.all([
    fetch("data/curriculum.json").then(function (r) { return r.json(); }),
    fetch("data/library.json").then(function (r) { return r.json(); }),
    fetch("data/faculty.json").then(function (r) { return r.json(); })
  ]).then(function (all) {
    curriculum = all[0]; library = all[1]; faculty = all[2];
    renderHall(); renderCurriculum(); renderLibrary(); renderFaculty();
    var h = location.hash.replace("#", "");
    if (LESSON_PATHS[h]) openLesson(h);
  }).catch(function () {
    $("schools").innerHTML = '<div class="panel"><p>The curriculum could not be fetched. Reload when the road is open.</p></div>';
  });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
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
