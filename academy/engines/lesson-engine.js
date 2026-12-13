/* Ealdforn Academy — lesson engine.
   A lesson is structured data; this engine renders it.
   Attempt before answer: hints are free, explanations follow an attempt. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s || "").toLowerCase().replace(/[.,;:!?'"“”‘’()]/g, "").replace(/\s+/g, " ").trim(); }
  var SECTION_LABELS = { encounter: "First Encounter", lecture: "The Lecture", exercise: "The Workshop · Examination", connection: "The Connection", archive: "The Archive" };

  window.AcademyLesson = {
    esc: esc,
    render: function (lesson, mount, opts) {
      opts = opts || {};
      var P = window.AcademyProgress;
      var exIdx = -1;
      var html = "";
      html += '<div class="lessonhead"><div class="eyebrow">' + esc(opts.schoolName || lesson.school) + " · Term " + lesson.term + " · Module " + lesson.module + " · " + esc(lesson.status) + "</div>";
      html += "<h2>" + esc(lesson.title) + "</h2>";
      html += '<div class="panel objectives"><h3>Objectives</h3><ul>' + lesson.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul></div></div>";

      lesson.sections.forEach(function (sec) {
        if (sec.type === "exercise") {
          exIdx += 1;
          var i = exIdx;
          var prev = P.exercise(lesson.id, i);
          html += '<section class="panel section exercise" data-ex="' + i + '"><div class="kind">' + esc(sec.title) + "</div>";
          html += "<p>" + esc(sec.question) + "</p>";
          html += '<label class="kind" for="ans-' + i + '">Your attempt — before any answer</label>';
          html += '<input type="text" id="ans-' + i + '" autocomplete="off" placeholder="Write your attempt…">';
          html += '<button class="btn" data-check="' + i + '">Check my attempt</button>';
          html += '<button class="btn ghost" data-hint="' + i + '">A hint, please</button>';
          html += '<div class="hint" id="hint-' + i + '">' + esc(sec.hint) + "</div>";
          html += '<div class="feedback" id="fb-' + i + '" role="status"></div>';
          if (prev && prev.correct) html += '<p class="done">✓ Answered correctly before (' + prev.attempts + (prev.attempts === 1 ? " attempt" : " attempts") + "). Try again from memory.</p>";
          html += "</section>";
        } else {
          html += '<section class="panel section"><div class="kind">' + esc(SECTION_LABELS[sec.type] || sec.type) + "</div><h3>" + esc(sec.title) + "</h3>";
          (sec.body || []).forEach(function (p) { html += "<p>" + esc(p) + "</p>"; });
          html += "</section>";
        }
      });

      if (lesson.vocabulary && lesson.vocabulary.length) {
        html += '<section class="panel section"><div class="kind">Vocabulary</div><h3>Words to keep</h3><div class="vocab">' +
          lesson.vocabulary.map(function (v) { return "<span><b>" + esc(v.word) + "</b> — " + esc(v.gloss) + "</span>"; }).join("") +
          '</div><button class="btn" id="saveVocab">Save these to my vocabulary</button> <span id="vocabMsg" role="status"></span></section>';
      }

      if (lesson.sources && lesson.sources.length) {
        html += '<section class="panel section"><div class="kind">Sources</div><ul class="shelf">' +
          lesson.sources.map(function (s) { return "<li><b>" + esc(s.work) + "</b> — " + esc(s.author) + ' <span class="rights">' + esc(s.rights) + "</span><br>" + esc(s.note || "") + "</li>"; }).join("") + "</ul></section>";
      }

      html += '<section class="panel section"><div class="kind">The Archive · My Notebook</div><h3>Notes, mistakes, discoveries</h3>' +
        '<textarea class="notes" id="lessonNotes" aria-label="Your notes for this lesson" placeholder="What did you notice? Where did you stumble? Kept only on this device.">' + esc(P.note(lesson.id)) + "</textarea>" +
        '<p id="noteMsg" role="status"></p>' +
        '<button class="btn" id="completeBtn">' + (P.isComplete(lesson.id) ? "✓ Lesson complete — tap to undo" : "Mark this lesson complete") + "</button>" +
        (opts.onBack ? '<button class="btn ghost" id="backBtn">← Back to the Great Hall</button>' : "") + "</section>";

      mount.innerHTML = html;

      mount.querySelectorAll("[data-hint]").forEach(function (b) {
        b.addEventListener("click", function () { document.getElementById("hint-" + b.dataset.hint).classList.add("show"); });
      });
      var exercises = lesson.sections.filter(function (s) { return s.type === "exercise"; });
      mount.querySelectorAll("[data-check]").forEach(function (b) {
        b.addEventListener("click", function () {
          var i = Number(b.dataset.check);
          var input = document.getElementById("ans-" + i);
          var fb = document.getElementById("fb-" + i);
          var attempt = norm(input.value);
          if (!attempt) { fb.className = "feedback show no"; fb.innerHTML = '<span class="verdict">ATTEMPT FIRST.</span> Write something — a guess honestly made teaches more than an answer given.'; input.focus(); return; }
          var ok = exercises[i].answers.some(function (a) { return norm(a) === attempt; });
          P.recordExercise(lesson.id, i, ok);
          fb.className = "feedback show " + (ok ? "ok" : "no");
          fb.innerHTML = '<span class="verdict">' + (ok ? "✓ RIGHT." : "NOT YET — AND THAT IS THE LESSON WORKING.") + "</span> " + esc(exercises[i].explanation) + (ok ? "" : " Try again, or take the hint.");
          if (opts.onProgress) opts.onProgress();
        });
      });
      var notes = document.getElementById("lessonNotes");
      notes.addEventListener("input", function () { P.setNote(lesson.id, notes.value); document.getElementById("noteMsg").textContent = "Saved on this device."; });
      var sv = document.getElementById("saveVocab");
      if (sv) sv.addEventListener("click", function () {
        var n = P.addVocab(lesson.vocabulary);
        document.getElementById("vocabMsg").textContent = "Vocabulary now holds " + n + " words.";
        if (opts.onProgress) opts.onProgress();
      });
      document.getElementById("completeBtn").addEventListener("click", function () {
        P.setComplete(lesson.id, !P.isComplete(lesson.id));
        window.AcademyLesson.render(lesson, mount, opts);
        if (opts.onProgress) opts.onProgress();
      });
      var back = document.getElementById("backBtn");
      if (back && opts.onBack) back.addEventListener("click", opts.onBack);
    }
  };
})();
