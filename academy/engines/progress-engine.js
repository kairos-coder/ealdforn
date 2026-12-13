/* Ealdforn Academy — progress engine.
   Personal records live only on the student's device (localStorage).
   Public curriculum data and student records are never mixed. */
(function () {
  "use strict";
  var KEY = "ealdforn.academy.v1";
  function blank() { return { completed: {}, exercises: {}, notes: {}, vocab: [], started: null }; }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === "object") return Object.assign(blank(), s); } catch (e) {}
    return blank();
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  window.AcademyProgress = {
    state: function () { return state; },
    touch: function () { if (!state.started) { state.started = new Date().toISOString(); save(); } },
    isComplete: function (id) { return !!state.completed[id]; },
    setComplete: function (id, done) { if (done) state.completed[id] = new Date().toISOString(); else delete state.completed[id]; save(); },
    recordExercise: function (lessonId, idx, ok) {
      var k = lessonId + ":" + idx;
      var prev = state.exercises[k] || { attempts: 0, correct: false };
      prev.attempts += 1; if (ok) prev.correct = true;
      state.exercises[k] = prev; save(); return prev;
    },
    exercise: function (lessonId, idx) { return state.exercises[lessonId + ":" + idx] || null; },
    note: function (id) { return state.notes[id] || ""; },
    setNote: function (id, text) { state.notes[id] = text; save(); },
    addVocab: function (words) {
      words.forEach(function (w) {
        if (!state.vocab.some(function (v) { return v.word === w.word; })) state.vocab.push(w);
      });
      save(); return state.vocab.length;
    },
    counts: function () {
      var ex = Object.values(state.exercises);
      return {
        lessons: Object.keys(state.completed).length,
        exercisesCorrect: ex.filter(function (e) { return e.correct; }).length,
        exercisesTried: ex.length,
        vocab: state.vocab.length,
        notes: Object.values(state.notes).filter(function (n) { return n.trim(); }).length
      };
    },
    exportJSON: function () { return JSON.stringify({ schema: "ealdforn-academy-student/1", exported: new Date().toISOString(), record: state }, null, 2); },
    importJSON: function (text) {
      var parsed = JSON.parse(text);
      var rec = parsed && parsed.record ? parsed.record : parsed;
      if (!rec || typeof rec !== "object" || !("completed" in rec)) throw new Error("Not an Academy student record.");
      state = Object.assign(blank(), rec); save(); return state;
    },
    reset: function () { state = blank(); save(); }
  };
})();
