/* ============================================================
   Cloud Computing Studio — app.js
   Single-file engine: DOM helpers, store, router, views,
   shared question card, quiz + exam engines, glossary tooltips.
   Loads after js/data/*.js (LECTURES, QUESTIONS, EXAMS globals).
   ============================================================ */
(function () {
  "use strict";

  /* ----------------------------------------------------------
     Data (from js/data/*.js)
  ---------------------------------------------------------- */
  var LECTURES = window.LECTURES || [];
  var QUESTIONS = window.QUESTIONS || [];
  var EXAMS = window.EXAMS || [];

  // Fold real past-exam questions into the practice bank, tagged per lecture.
  (function foldExamQuestions() {
    EXAMS.forEach(function (ex) {
      if (ex.source !== "real") return;
      (ex.questions || []).forEach(function (q) {
        if (!q.lecture) return;
        var copy = Object.assign({}, q, {
          id: "exq_" + ex.id + "_" + q.id,
          fromExam: ex.title,
          important: false,
        });
        QUESTIONS.push(copy);
      });
    });
  })();

  /* ----------------------------------------------------------
     DOM helpers
  ---------------------------------------------------------- */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "class") node.className = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else if (k.slice(0, 2) === "on" && typeof attrs[k] === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else if (attrs[k] != null && attrs[k] !== false) {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pct(n, d) { return d ? Math.round((n / d) * 100) : 0; }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ----------------------------------------------------------
     Progress store (localStorage)
  ---------------------------------------------------------- */
  var STORE_KEY = "cloud_studio_v1";
  var defaultState = function () {
    return { missed: {}, important: {}, seen: {}, correct: {}, studyDone: {}, examScores: [], theme: "dark" };
  };
  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (e) { return defaultState(); }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  var Store = {
    markSeen: function (id) { state.seen[id] = true; save(); },
    markCorrect: function (id) {
      state.correct[id] = true;
      delete state.missed[id];
      save();
    },
    markMissed: function (id) {
      if (!state.correct[id]) state.missed[id] = true;
      save();
    },
    toggleImportant: function (id) {
      if (state.important[id]) delete state.important[id];
      else state.important[id] = true;
      save();
      return !!state.important[id];
    },
    isImportant: function (id) { return !!state.important[id]; },
    isMissed: function (id) { return !!state.missed[id]; },
    isCorrect: function (id) { return !!state.correct[id]; },
    setStudyDone: function (key, v) { if (v) state.studyDone[key] = true; else delete state.studyDone[key]; save(); },
    isStudyDone: function (key) { return !!state.studyDone[key]; },
    addExamScore: function (rec) { state.examScores.push(rec); save(); },
    bestExam: function (examId) {
      var best = null;
      state.examScores.forEach(function (r) {
        if (r.examId === examId && (!best || r.pct > best.pct)) best = r;
      });
      return best;
    },
    reset: function () {
      var theme = state.theme;
      state = defaultState();
      state.theme = theme;
      save();
    },
  };

  /* ----------------------------------------------------------
     Question helpers / mastery
  ---------------------------------------------------------- */
  function questionsForLecture(lectureId) {
    return QUESTIONS.filter(function (q) { return q.lecture === lectureId; });
  }
  function lectureMastery(lectureId) {
    var qs = questionsForLecture(lectureId);
    if (!qs.length) return { correct: 0, total: 0, pct: 0 };
    var c = qs.filter(function (q) { return Store.isCorrect(q.id); }).length;
    return { correct: c, total: qs.length, pct: pct(c, qs.length) };
  }
  function allMissedQuestions() {
    return QUESTIONS.filter(function (q) { return Store.isMissed(q.id); });
  }
  function allImportantQuestions() {
    return QUESTIONS.filter(function (q) { return Store.isImportant(q.id); });
  }
  function highYieldQuestions() {
    return QUESTIONS.filter(function (q) { return q.important; });
  }
  function questionById(id) {
    for (var i = 0; i < QUESTIONS.length; i++) if (QUESTIONS[i].id === id) return QUESTIONS[i];
    return null;
  }
  function lectureById(id) {
    for (var i = 0; i < LECTURES.length; i++) if (LECTURES[i].id === id) return LECTURES[i];
    return null;
  }

  /* ----------------------------------------------------------
     Grading
  ---------------------------------------------------------- */
  function normalize(s) {
    return String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");
  }
  function gradeObjective(q, answer) {
    // returns true/false for mcq, tf, fill, match. null for short (self-graded).
    if (q.type === "mcq") return answer === q.answer;
    if (q.type === "tf") return answer === q.answer;
    if (q.type === "fill") {
      var a = normalize(answer);
      if (!a) return false;
      var accept = [normalize(q.answer)].concat((q.accept || []).map(normalize));
      return accept.indexOf(a) !== -1;
    }
    if (q.type === "match") {
      if (!answer) return false;
      return q.pairs.every(function (p, i) { return answer[i] === p.right; });
    }
    return null;
  }

  /* ----------------------------------------------------------
     Shared Question Card
     opts: { mode: 'practice'|'review'|'exam', index, total,
             onGraded(correct), showStar }
  ---------------------------------------------------------- */
  function renderQuestionCard(q, opts) {
    opts = opts || {};
    var graded = false;
    var card = el("div", { class: "qcard" });

    // header
    var head = el("div", { class: "qcard-head" });
    head.appendChild(el("span", { class: "pill accent", text: typeLabel(q.type) }));
    var lec = lectureById(q.lecture);
    if (lec) head.appendChild(el("span", { class: "pill", text: "L" + lec.num }));
    if (q.important) head.appendChild(el("span", { class: "pill important", text: "High-yield" }));
    if (q.fromExam) head.appendChild(el("span", { class: "pill exam", text: "Past exam" }));
    if (opts.marks) head.appendChild(el("span", { class: "pill", text: opts.marks + " mark" + (opts.marks > 1 ? "s" : "") }));

    if (opts.showStar !== false) {
      var star = el("button", {
        class: "star" + (Store.isImportant(q.id) ? " on" : ""),
        title: "Flag as important",
        "aria-label": "Flag as important",
        text: Store.isImportant(q.id) ? "★" : "☆",
      });
      star.addEventListener("click", function () {
        var on = Store.toggleImportant(q.id);
        star.classList.toggle("on", on);
        star.textContent = on ? "★" : "☆";
      });
      head.appendChild(star);
    }
    card.appendChild(head);

    // body
    card.appendChild(el("div", { class: "q-text", html: inlineMd(q.q) }));
    if (q.scenario) card.appendChild(el("div", { class: "q-scenario", html: inlineMd(q.scenario) }));

    var bodyWrap = el("div");
    card.appendChild(bodyWrap);
    var feedbackWrap = el("div");
    card.appendChild(feedbackWrap);

    Store.markSeen(q.id);

    function lockObjective(selectedNode, correct) {}

    function finish(correct, isSelfGrade) {
      if (graded && !isSelfGrade) return;
      graded = true;
      if (correct) Store.markCorrect(q.id);
      else Store.markMissed(q.id);
      if (opts.onGraded) opts.onGraded(correct);
    }

    function showFeedback(correct, extra) {
      clear(feedbackWrap);
      var fb = el("div", { class: "feedback " + (correct ? "good" : "bad") });
      fb.appendChild(el("div", { class: "verdict", text: correct ? "✓ Correct" : "✗ Not quite" }));
      if (q.explanation) fb.appendChild(el("div", { html: inlineMd(q.explanation) }));
      if (extra) fb.appendChild(extra);
      feedbackWrap.appendChild(fb);
      glossify(fb);
    }

    /* ---- MCQ ---- */
    if (q.type === "mcq") {
      var opts2 = el("div", { class: "options" });
      q.options.forEach(function (text, i) {
        var optNode = el("div", { class: "opt", role: "button", tabindex: "0" }, [
          el("span", { class: "mark", text: String.fromCharCode(65 + i) }),
          el("span", { html: inlineMd(text) }),
        ]);
        function choose() {
          if (graded) return;
          $$(".opt", opts2).forEach(function (o) { o.classList.add("disabled"); });
          var correct = i === q.answer;
          optNode.classList.add(correct ? "correct" : "wrong");
          if (!correct) {
            var ct = $$(".opt", opts2)[q.answer];
            if (ct) ct.classList.add("correct");
          }
          finish(correct);
          showFeedback(correct);
        }
        optNode.addEventListener("click", choose);
        optNode.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); } });
        opts2.appendChild(optNode);
      });
      bodyWrap.appendChild(opts2);
    }

    /* ---- True / False ---- */
    else if (q.type === "tf") {
      var tfWrap = el("div", { class: "options" });
      [["True", true], ["False", false]].forEach(function (pair) {
        var optNode = el("div", { class: "opt", role: "button", tabindex: "0" }, [
          el("span", { class: "mark", text: pair[1] ? "T" : "F" }),
          el("span", { text: pair[0] }),
        ]);
        function choose() {
          if (graded) return;
          $$(".opt", tfWrap).forEach(function (o) { o.classList.add("disabled"); });
          var correct = pair[1] === q.answer;
          optNode.classList.add(correct ? "correct" : "wrong");
          finish(correct);
          showFeedback(correct);
        }
        optNode.addEventListener("click", choose);
        optNode.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); } });
        tfWrap.appendChild(optNode);
      });
      bodyWrap.appendChild(tfWrap);
    }

    /* ---- Fill in the blank ---- */
    else if (q.type === "fill") {
      var input = el("input", { class: "fill-input", type: "text", placeholder: "Type your answer…", autocomplete: "off" });
      var submit = el("button", { class: "btn primary", text: "Check", style: "margin-top:10px" });
      function checkFill() {
        if (graded) return;
        var correct = gradeObjective(q, input.value);
        input.disabled = true; submit.disabled = true;
        finish(correct);
        var extra = el("div", { html: "<b>Answer:</b> " + escapeHtml(q.answer) });
        showFeedback(correct, extra);
      }
      submit.addEventListener("click", checkFill);
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") checkFill(); });
      bodyWrap.appendChild(input);
      bodyWrap.appendChild(submit);
    }

    /* ---- Match ---- */
    else if (q.type === "match") {
      var rights = shuffle(q.pairs.map(function (p) { return p.right; }));
      var selects = [];
      var mg = el("div", { class: "match-grid" });
      q.pairs.forEach(function (p, i) {
        var sel = el("select");
        sel.appendChild(el("option", { value: "", text: "— choose —" }));
        rights.forEach(function (r) { sel.appendChild(el("option", { value: r, text: r })); });
        selects.push(sel);
        mg.appendChild(el("div", { class: "match-row" }, [
          el("div", { class: "left", html: inlineMd(p.left) }),
          sel,
        ]));
      });
      var submitM = el("button", { class: "btn primary", text: "Check", style: "margin-top:6px" });
      submitM.addEventListener("click", function () {
        if (graded) return;
        var answer = selects.map(function (s) { return s.value; });
        var correct = gradeObjective(q, answer);
        selects.forEach(function (s) { s.disabled = true; });
        submitM.disabled = true;
        finish(correct);
        var tbl = el("table", { class: "simple" });
        tbl.appendChild(el("tr", {}, [el("th", { text: "Item" }), el("th", { text: "Correct match" })]));
        q.pairs.forEach(function (p) { tbl.appendChild(el("tr", {}, [el("td", { html: inlineMd(p.left) }), el("td", { text: p.right })])); });
        showFeedback(correct, tbl);
      });
      bodyWrap.appendChild(mg);
      bodyWrap.appendChild(submitM);
    }

    /* ---- Short / essay (self-graded) ---- */
    else if (q.type === "short") {
      var ta = el("textarea", { class: "short-input", placeholder: "Write your answer, then reveal the model answer to self-grade…" });
      var reveal = el("button", { class: "btn primary", text: "Reveal model answer", style: "margin-top:10px" });
      reveal.addEventListener("click", function () {
        reveal.disabled = true; ta.disabled = true;
        clear(feedbackWrap);
        var fb = el("div", { class: "feedback" });
        fb.appendChild(el("div", { class: "verdict", text: "Model answer" }));
        fb.appendChild(el("div", { class: "model", html: inlineMd(q.model) }));
        if (q.keywords && q.keywords.length) {
          fb.appendChild(el("div", { class: "muted", style: "margin-top:8px;font-size:13px", html: "<b>Keywords:</b> " + q.keywords.map(escapeHtml).join(", ") }));
        }
        if (q.explanation) fb.appendChild(el("div", { style: "margin-top:8px", html: inlineMd(q.explanation) }));
        var sg = el("div", { class: "self-grade" });
        sg.appendChild(el("span", { class: "muted", text: "How did you do?" }));
        sg.appendChild(el("button", { class: "btn", text: "✓ Got it", onclick: function () { finish(true, true); sg.appendChild(el("span", { class: "pill good", text: "Marked correct" })); disableSG(sg); } }));
        sg.appendChild(el("button", { class: "btn", text: "✗ Missed it", onclick: function () { finish(false, true); sg.appendChild(el("span", { class: "pill bad", text: "Sent to Review" })); disableSG(sg); } }));
        fb.appendChild(sg);
        feedbackWrap.appendChild(fb);
        glossify(fb);
      });
      bodyWrap.appendChild(ta);
      bodyWrap.appendChild(reveal);
    }

    glossify(card);
    return card;
  }

  function disableSG(sg) { $$("button", sg).forEach(function (b) { b.disabled = true; }); }

  function typeLabel(t) {
    return { mcq: "Multiple choice", tf: "True / False", fill: "Fill in", match: "Matching", short: "Short answer" }[t] || t;
  }

  // very small inline markdown: **bold**, `code`, <b>/<code> kept as-is
  function inlineMd(s) {
    if (s == null) return "";
    var out = escapeHtml(s);
    // restore allowed tags that authors may include
    out = out.replace(/&lt;(\/?(?:b|code|i|sup|sub|br))&gt;/g, "<$1>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    return out;
  }

  /* ----------------------------------------------------------
     Quiz engine (practice + review)
  ---------------------------------------------------------- */
  function runQuiz(container, questions, opts) {
    opts = opts || {};
    if (!questions.length) {
      container.appendChild(emptyState("Nothing here yet", opts.emptyMsg || "No questions available for this set."));
      return;
    }
    var list = opts.noShuffle ? questions.slice() : shuffle(questions);
    var idx = 0, correctCount = 0;

    var top = el("div", { class: "quiz-top" });
    var bar = el("div", { class: "bar" }, [el("i")]);
    var count = el("span", { class: "quiz-count" });
    top.appendChild(bar); top.appendChild(count);
    container.appendChild(top);

    var slot = el("div");
    container.appendChild(slot);

    var nav = el("div", { class: "btn-row", style: "margin-top:16px" });
    container.appendChild(nav);

    function renderOne() {
      clear(slot); clear(nav);
      var q = list[idx];
      $("i", bar).style.width = pct(idx, list.length) + "%";
      count.textContent = (idx + 1) + " / " + list.length;
      var answered = false;
      var cardNode = renderQuestionCard(q, {
        mode: opts.mode || "practice",
        onGraded: function (correct) {
          if (!answered) { answered = true; if (correct) correctCount++; }
          showNext();
        },
      });
      slot.appendChild(cardNode);
    }

    function showNext() {
      clear(nav);
      if (idx < list.length - 1) {
        nav.appendChild(el("button", { class: "btn primary", text: "Next question →", onclick: function () { idx++; renderOne(); window.scrollTo(0, 0); } }));
      } else {
        nav.appendChild(el("button", { class: "btn primary", text: "Finish", onclick: finishQuiz }));
      }
      nav.appendChild(el("button", { class: "btn ghost", text: "Skip", onclick: function () { next(); } }));
    }
    function next() {
      if (idx < list.length - 1) { idx++; renderOne(); window.scrollTo(0, 0); }
      else finishQuiz();
    }

    function finishQuiz() {
      clear(slot); clear(nav); $("i", bar).style.width = "100%";
      count.textContent = list.length + " / " + list.length;
      var p = pct(correctCount, list.length);
      var res = el("div", { class: "qcard center" });
      res.appendChild(el("div", { class: "score-big", text: p + "%" }));
      res.appendChild(el("p", { class: "muted", text: "You answered " + correctCount + " of " + list.length + " correctly. Anything missed is now in Review." }));
      var row = el("div", { class: "btn-row", style: "justify-content:center;margin-top:14px" });
      row.appendChild(el("button", { class: "btn primary", text: "Restart set", onclick: function () { idx = 0; correctCount = 0; clear(container); runQuiz(container, questions, opts); } }));
      row.appendChild(el("a", { class: "btn", href: "#/practice", text: "Back to Practice" }));
      row.appendChild(el("a", { class: "btn", href: "#/review", text: "Go to Review" }));
      res.appendChild(row);
      slot.appendChild(res);
      window.scrollTo(0, 0);
    }

    renderOne();
  }

  /* ----------------------------------------------------------
     Views
  ---------------------------------------------------------- */
  var app = $("#app");

  function setView(node) {
    clear(app);
    app.appendChild(node);
    app.focus();
    glossify(app);
  }

  function pageHead(title, sub) {
    return el("div", { class: "page-head" }, [
      el("h1", { text: title }),
      sub ? el("p", { text: sub }) : null,
    ]);
  }

  function emptyState(title, msg) {
    return el("div", { class: "empty" }, [
      el("div", { class: "big", text: "✨" }),
      el("h3", { text: title }),
      el("p", { text: msg }),
    ]);
  }

  /* ---------- Dashboard ---------- */
  function viewDashboard() {
    var wrap = el("div");
    wrap.appendChild(pageHead("Dashboard", "Your Cloud Computing study progress at a glance."));

    var totalQ = QUESTIONS.length;
    var correct = QUESTIONS.filter(function (q) { return Store.isCorrect(q.id); }).length;
    var attempted = QUESTIONS.filter(function (q) { return state.seen[q.id]; }).length;
    var toReview = allMissedQuestions().length;
    var flagged = allImportantQuestions().length;
    var overall = pct(correct, totalQ);

    var bestExamPct = 0;
    EXAMS.forEach(function (ex) { var b = Store.bestExam(ex.id); if (b && b.pct > bestExamPct) bestExamPct = b.pct; });

    // overall ring + stats
    var topGrid = el("div", { class: "grid cols-4" });
    var ringCard = el("div", { class: "card center" }, [
      el("div", { class: "ring-wrap" }, [
        (function () { var r = el("div", { class: "ring" }, [el("span", { text: overall + "%" })]); r.style.setProperty("--p", overall); return r; })(),
      ]),
      el("div", { class: "lbl muted", style: "margin-top:8px", text: "Overall mastery" }),
    ]);
    topGrid.appendChild(ringCard);
    topGrid.appendChild(statCard(attempted, "Questions attempted"));
    topGrid.appendChild(statCard(toReview, "To review"));
    topGrid.appendChild(statCard(bestExamPct + "%", "Best exam score"));
    wrap.appendChild(topGrid);
    wrap.appendChild(el("div", { class: "spacer" }));

    // quick links
    var quick = el("div", { class: "btn-row" }, [
      el("a", { class: "btn primary", href: "#/study", text: "📖 Study" }),
      el("a", { class: "btn", href: "#/practice", text: "📝 Practice" }),
      el("a", { class: "btn", href: "#/exams", text: "⏱ Exam simulator" }),
      el("a", { class: "btn", href: "#/review", text: "🔁 Review (" + toReview + ")" }),
    ]);
    wrap.appendChild(quick);
    wrap.appendChild(el("div", { class: "spacer" }));

    // per-lecture progress
    wrap.appendChild(el("h2", { text: "Progress by lecture" }));
    var lecGrid = el("div", { class: "grid cols-2" });
    LECTURES.forEach(function (lec) {
      var m = lectureMastery(lec.id);
      var c = el("a", { class: "card card-link", href: "#/study/" + lec.id }, [
        el("div", { class: "lec-row" }, [
          el("span", { class: "lec-num", text: "L" + lec.num }),
          el("div", { style: "flex:1" }, [
            el("div", { class: "lec-title" }, [
              document.createTextNode(lec.title + " "),
              lec.important ? el("span", { class: "pill important", text: "Key" }) : null,
            ]),
            el("div", { class: "lec-sub", text: m.total ? (m.correct + "/" + m.total + " mastered") : "No questions" }),
          ]),
          el("span", { class: "quiz-count", text: m.pct + "%" }),
        ]),
        (function () { var b = el("div", { class: "bar", style: "margin-top:10px" }, [el("i")]); b.firstChild.style.width = m.pct + "%"; return b; })(),
      ]);
      lecGrid.appendChild(c);
    });
    wrap.appendChild(lecGrid);
    wrap.appendChild(el("div", { class: "spacer" }));

    // high-yield hit list
    var hy = highYieldQuestions();
    wrap.appendChild(el("h2", { text: "High-yield hit list" }));
    var hyMastered = hy.filter(function (q) { return Store.isCorrect(q.id); }).length;
    var hyCard = el("div", { class: "card" }, [
      el("p", { class: "muted", text: hy.length + " high-yield questions across the course. You have mastered " + hyMastered + "." }),
      (function () { var b = el("div", { class: "bar" }, [el("i")]); b.firstChild.style.width = pct(hyMastered, hy.length) + "%"; return b; })(),
      el("div", { class: "btn-row", style: "margin-top:14px" }, [
        el("a", { class: "btn primary", href: "#/practice/quiz/high", text: "Drill high-yield set" }),
      ]),
    ]);
    wrap.appendChild(hyCard);
    wrap.appendChild(el("div", { class: "spacer" }));

    // reset
    var resetCard = el("div", { class: "card" }, [
      el("h3", { text: "Reset progress", style: "margin-top:0" }),
      el("p", { class: "muted", text: "Clears all saved answers, review items, flags, and exam scores from this browser. This cannot be undone." }),
      el("button", { class: "btn danger", text: "Reset all progress", onclick: function () {
        if (confirm("Reset ALL progress? This cannot be undone.")) { Store.reset(); router(); }
      } }),
    ]);
    wrap.appendChild(resetCard);

    setView(wrap);
  }

  function statCard(num, lbl) {
    return el("div", { class: "card stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lbl", text: lbl }),
    ]);
  }

  /* ---------- Study: list ---------- */
  function viewStudyList() {
    var wrap = el("div");
    wrap.appendChild(pageHead("Study", "Concise overviews, key points, and flip-cards for active recall."));
    var grid = el("div", { class: "grid cols-2" });
    LECTURES.forEach(function (lec) {
      var done = (lec.sections || []).filter(function (s) { return Store.isStudyDone(lec.id + ":" + s.id); }).length;
      var card = el("a", { class: "card card-link", href: "#/study/" + lec.id }, [
        el("div", { class: "lec-row" }, [
          el("span", { class: "lec-num", text: "L" + lec.num }),
          el("div", { style: "flex:1" }, [
            el("div", { class: "lec-title" }, [
              document.createTextNode(lec.title + " "),
              lec.important ? el("span", { class: "pill important", text: "Key" }) : null,
            ]),
            el("div", { class: "lec-sub", text: lec.subtitle || "" }),
          ]),
        ]),
        el("p", { class: "muted", style: "margin:10px 0 0", text: lec.blurb || "" }),
        el("div", { class: "lec-sub", style: "margin-top:8px", text: done + " / " + (lec.sections || []).length + " sections marked done" }),
      ]);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    setView(wrap);
  }

  /* ---------- Study: one lecture ---------- */
  function viewStudyLecture(lectureId) {
    var lec = lectureById(lectureId);
    if (!lec) return viewStudyList();
    var wrap = el("div");
    wrap.appendChild(el("a", { class: "btn ghost", href: "#/study", text: "← All lectures", style: "margin-bottom:14px" }));
    wrap.appendChild(pageHead("L" + lec.num + " · " + lec.title, lec.subtitle));
    if (lec.blurb) wrap.appendChild(el("p", { class: "muted", html: inlineMd(lec.blurb) }));

    var m = lectureMastery(lec.id);
    var progRow = el("div", { class: "quiz-top" }, [
      (function () { var b = el("div", { class: "bar" }, [el("i")]); b.firstChild.style.width = m.pct + "%"; return b; })(),
      el("span", { class: "quiz-count", text: m.pct + "% mastered" }),
    ]);
    wrap.appendChild(progRow);

    wrap.appendChild(el("div", { class: "btn-row", style: "margin:6px 0 10px" }, [
      el("a", { class: "btn primary", href: "#/practice/quiz/lecture-" + lec.id, text: "📝 Practice this lecture" }),
    ]));

    (lec.sections || []).forEach(function (sec) {
      var block = el("div", { class: "section-block" });
      var doneKey = lec.id + ":" + sec.id;
      var h = el("h3", {}, [
        document.createTextNode(sec.title + " "),
        sec.important ? el("span", { class: "pill important", text: "Important" }) : null,
      ]);
      block.appendChild(h);

      if (sec.important && sec.importantNote) {
        block.appendChild(el("div", { class: "callout" }, [
          el("span", { class: "ct", text: "Why it matters" }),
          el("span", { html: inlineMd(sec.importantNote) }),
        ]));
      }

      if (sec.overview && sec.overview.length) {
        var ul = el("ul", { class: "overview" });
        sec.overview.forEach(function (pt) { ul.appendChild(el("li", { html: inlineMd(pt) })); });
        block.appendChild(ul);
      }

      if (sec.cards && sec.cards.length) {
        var flips = el("div", { class: "flips" });
        sec.cards.forEach(function (c) {
          var flip = el("div", { class: "flip", tabindex: "0", role: "button", "aria-label": "Flip card" }, [
            el("div", { class: "flip-inner" }, [
              el("div", { class: "flip-face flip-front" }, [el("div", { html: inlineMd(c.front) })]),
              el("div", { class: "flip-face flip-back" }, [el("div", { html: inlineMd(c.back) }), el("span", { class: "flip-hint", text: "tap" })]),
            ]),
          ]);
          flip.querySelector(".flip-front").appendChild(el("span", { class: "flip-hint", text: "tap" }));
          function doFlip() { flip.classList.toggle("flipped"); }
          flip.addEventListener("click", doFlip);
          flip.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); doFlip(); } });
          flips.appendChild(flip);
        });
        block.appendChild(flips);
      }

      var doneBtn = el("button", { class: "btn ghost", style: "margin-top:12px" });
      function refreshDone() {
        var d = Store.isStudyDone(doneKey);
        doneBtn.textContent = d ? "✓ Marked done" : "Mark section done";
        doneBtn.classList.toggle("primary", d);
      }
      doneBtn.addEventListener("click", function () { Store.setStudyDone(doneKey, !Store.isStudyDone(doneKey)); refreshDone(); });
      refreshDone();
      block.appendChild(doneBtn);

      wrap.appendChild(block);
    });

    // prev / next lecture
    var i = LECTURES.indexOf(lec);
    var pn = el("div", { class: "btn-row", style: "margin-top:24px;justify-content:space-between" });
    pn.appendChild(i > 0 ? el("a", { class: "btn", href: "#/study/" + LECTURES[i - 1].id, text: "← L" + LECTURES[i - 1].num }) : el("span"));
    pn.appendChild(i < LECTURES.length - 1 ? el("a", { class: "btn", href: "#/study/" + LECTURES[i + 1].id, text: "L" + LECTURES[i + 1].num + " →" }) : el("span"));
    wrap.appendChild(pn);

    setView(wrap);
  }

  /* ---------- Practice: hub ---------- */
  function viewPractice() {
    var wrap = el("div");
    wrap.appendChild(pageHead("Practice", "Quiz yourself. Wrong answers are sent to Review automatically. Per-lecture sets include real past-exam questions."));

    // mixed sets
    wrap.appendChild(el("h2", { text: "Mixed sets" }));
    var sets = el("div", { class: "grid cols-2" });
    sets.appendChild(setCard("All questions", QUESTIONS.length + " questions across every lecture.", "#/practice/quiz/all"));
    sets.appendChild(setCard("Quick 10", "A fast random 10-question round.", "#/practice/quiz/quick"));
    sets.appendChild(setCard("High-yield only", highYieldQuestions().length + " flagged high-yield questions.", "#/practice/quiz/high"));
    sets.appendChild(setCard("Past-exam questions", QUESTIONS.filter(function (q) { return q.fromExam; }).length + " real past-exam questions.", "#/practice/quiz/exam"));
    wrap.appendChild(sets);
    wrap.appendChild(el("div", { class: "spacer" }));

    // per lecture
    wrap.appendChild(el("h2", { text: "By lecture" }));
    var grid = el("div", { class: "grid cols-2" });
    LECTURES.forEach(function (lec) {
      var n = questionsForLecture(lec.id).length;
      var m = lectureMastery(lec.id);
      var card = el("a", { class: "card card-link", href: "#/practice/quiz/lecture-" + lec.id }, [
        el("div", { class: "lec-row" }, [
          el("span", { class: "lec-num", text: "L" + lec.num }),
          el("div", { style: "flex:1" }, [
            el("div", { class: "lec-title", text: lec.title }),
            el("div", { class: "lec-sub", text: n + " questions · " + m.pct + "% mastered" }),
          ]),
          el("span", { class: "pill accent", text: "Start" }),
        ]),
      ]);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    setView(wrap);
  }

  function setCard(title, sub, href) {
    return el("a", { class: "card card-link", href: href }, [
      el("div", { class: "lec-title", text: title }),
      el("div", { class: "lec-sub", style: "margin-top:4px", text: sub }),
    ]);
  }

  /* ---------- Practice: run a quiz ---------- */
  function viewQuiz(setKey) {
    var wrap = el("div");
    var title = "Practice", questions = [], emptyMsg;
    if (setKey === "all") { title = "All questions"; questions = QUESTIONS.slice(); }
    else if (setKey === "quick") { title = "Quick 10"; questions = shuffle(QUESTIONS).slice(0, 10); }
    else if (setKey === "high") { title = "High-yield"; questions = highYieldQuestions(); }
    else if (setKey === "exam") { title = "Past-exam questions"; questions = QUESTIONS.filter(function (q) { return q.fromExam; }); emptyMsg = "No past-exam questions are tagged yet."; }
    else if (setKey.indexOf("lecture-") === 0) {
      var lid = setKey.slice("lecture-".length);
      var lec = lectureById(lid);
      title = lec ? ("L" + lec.num + " · " + lec.title) : "Lecture";
      questions = questionsForLecture(lid);
    }
    wrap.appendChild(el("a", { class: "btn ghost", href: "#/practice", text: "← Practice", style: "margin-bottom:12px" }));
    wrap.appendChild(pageHead(title, questions.length + " question" + (questions.length === 1 ? "" : "s") + " in this set."));
    var container = el("div");
    wrap.appendChild(container);
    setView(wrap);
    runQuiz(container, questions, { mode: "practice", emptyMsg: emptyMsg });
  }

  /* ---------- Review ---------- */
  function viewReview() {
    var wrap = el("div");
    wrap.appendChild(pageHead("Review", "Targeted drills built from what you've missed and flagged. Get a question right to clear it."));

    var missed = allMissedQuestions();
    var flagged = allImportantQuestions();
    var hy = highYieldQuestions();

    var grid = el("div", { class: "grid cols-3" });
    grid.appendChild(reviewCard("Missed questions", missed.length, "Auto-collected from wrong answers.", "#/review/run/missed", missed.length === 0));
    grid.appendChild(reviewCard("Flagged important", flagged.length, "Questions you starred.", "#/review/run/flagged", flagged.length === 0));
    grid.appendChild(reviewCard("High-yield drill", hy.length, "The exam-likely set.", "#/review/run/high", hy.length === 0));
    wrap.appendChild(grid);

    if (!missed.length && !flagged.length) {
      wrap.appendChild(el("div", { class: "spacer" }));
      wrap.appendChild(emptyState("Review queue is clear", "Answer some practice questions — anything you miss or flag shows up here."));
    }
    setView(wrap);
  }

  function reviewCard(title, count, sub, href, disabled) {
    var inner = [
      el("div", { class: "stat" }, [el("div", { class: "num", text: String(count) }), el("div", { class: "lbl", text: title })]),
      el("p", { class: "muted center", style: "margin:8px 0 14px", text: sub }),
    ];
    if (disabled) inner.push(el("div", { class: "center" }, [el("span", { class: "pill good", text: "All clear" })]));
    else inner.push(el("div", { class: "center" }, [el("a", { class: "btn primary", href: href, text: "Drill now" })]));
    return el("div", { class: "card" }, inner);
  }

  function viewReviewRun(kind) {
    var wrap = el("div");
    var questions = [], title = "Review";
    if (kind === "missed") { questions = allMissedQuestions(); title = "Missed questions"; }
    else if (kind === "flagged") { questions = allImportantQuestions(); title = "Flagged important"; }
    else if (kind === "high") { questions = highYieldQuestions(); title = "High-yield drill"; }
    wrap.appendChild(el("a", { class: "btn ghost", href: "#/review", text: "← Review", style: "margin-bottom:12px" }));
    wrap.appendChild(pageHead(title, questions.length + " question" + (questions.length === 1 ? "" : "s") + " to drill."));
    var container = el("div");
    wrap.appendChild(container);
    setView(wrap);
    runQuiz(container, questions, { mode: "review", emptyMsg: "Nothing to review here — nice work!" });
  }

  /* ---------- Exams: list ---------- */
  function viewExams() {
    var wrap = el("div");
    wrap.appendChild(pageHead("Exam simulator", "Timed papers. Objective questions auto-graded; short/essay answers self-graded against model answers."));
    var grid = el("div", { class: "grid cols-2" });
    EXAMS.forEach(function (ex) {
      var best = Store.bestExam(ex.id);
      var total = (ex.questions || []).reduce(function (s, q) { return s + (q.marks || 1); }, 0);
      var card = el("a", { class: "card card-link", href: "#/exams/run/" + ex.id }, [
        el("div", { class: "lec-row" }, [
          el("div", { style: "flex:1" }, [
            el("div", { class: "lec-title" }, [
              document.createTextNode(ex.title + " "),
              el("span", { class: ex.source === "real" ? "pill exam" : "pill", text: ex.source === "real" ? "Past exam" : "Mock" }),
            ]),
            el("div", { class: "lec-sub", style: "margin-top:4px", text: (ex.questions || []).length + " questions · " + total + " marks · " + ex.duration + " min" }),
          ]),
          best ? el("span", { class: "pill good", text: "Best " + best.pct + "%" }) : el("span", { class: "pill", text: "Not taken" }),
        ]),
        ex.intro ? el("p", { class: "muted", style: "margin:10px 0 0", text: ex.intro }) : null,
      ]);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    setView(wrap);
  }

  /* ---------- Exam: run (timed) ---------- */
  var examTimer = null;
  function clearExamTimer() { if (examTimer) { clearInterval(examTimer); examTimer = null; } }

  function viewExamRun(examId) {
    clearExamTimer();
    var ex = null;
    for (var i = 0; i < EXAMS.length; i++) if (EXAMS[i].id === examId) ex = EXAMS[i];
    if (!ex) return viewExams();

    var wrap = el("div");
    var totalMarks = (ex.questions || []).reduce(function (s, q) { return s + (q.marks || 1); }, 0);

    // intro / start gate
    var intro = el("div", { class: "card" }, [
      el("h1", { text: ex.title, style: "margin-top:0" }),
      el("p", { class: "muted", text: ex.intro || "" }),
      el("ul", { class: "overview" }, [
        el("li", { html: "<b>" + (ex.questions || []).length + "</b> questions · <b>" + totalMarks + "</b> marks" }),
        el("li", { html: "Time limit: <b>" + ex.duration + " minutes</b> (timer stops if you leave the page)" }),
        el("li", { html: "Objective questions are auto-graded; short answers are self-graded against a model answer." }),
      ]),
      el("div", { class: "btn-row" }, [
        el("button", { class: "btn primary", text: "Start exam", onclick: startExam }),
        el("a", { class: "btn ghost", href: "#/exams", text: "Cancel" }),
      ]),
    ]);
    wrap.appendChild(intro);
    setView(wrap);

    function startExam() {
      clear(wrap);
      var answers = {}; // qid -> answer (objective) ; short handled at grade time
      var shortRefs = {}; // qid -> textarea
      var remaining = ex.duration * 60;

      var timerEl = el("div", { class: "exam-timer" });
      var bar = el("div", { class: "exam-bar" }, [
        el("div", { style: "font-weight:700", text: ex.title }),
        el("div", { style: "flex:1" }),
        timerEl,
        el("button", { class: "btn primary", text: "Submit", onclick: submit }),
      ]);
      wrap.appendChild(bar);

      function fmt(s) { var m = Math.floor(s / 60), ss = s % 60; return m + ":" + (ss < 10 ? "0" : "") + ss; }
      function tick() {
        timerEl.textContent = fmt(remaining);
        timerEl.classList.toggle("low", remaining <= 60);
        if (remaining <= 0) { clearExamTimer(); submit(); return; }
        remaining--;
      }
      tick();
      examTimer = setInterval(tick, 1000);

      // render all questions
      (ex.questions || []).forEach(function (q, qi) {
        var block = el("div", { class: "exam-q" });
        block.appendChild(buildExamQuestion(q, qi, answers, shortRefs));
        wrap.appendChild(block);
      });

      var submitRow = el("div", { class: "btn-row", style: "justify-content:flex-end" }, [
        el("button", { class: "btn primary", text: "Submit exam", onclick: submit }),
      ]);
      wrap.appendChild(submitRow);

      var submitted = false;
      function submit() {
        if (submitted) return;
        if (remaining > 0 && !confirm("Submit your exam now?")) return;
        submitted = true;
        clearExamTimer();
        gradeExam(ex, answers, shortRefs);
      }
    }
  }

  function buildExamQuestion(q, qi, answers, shortRefs) {
    var card = el("div", { class: "qcard" });
    var head = el("div", { class: "qcard-head" });
    head.appendChild(el("span", { class: "pill", text: "Q" + (qi + 1) }));
    head.appendChild(el("span", { class: "pill accent", text: typeLabel(q.type) }));
    head.appendChild(el("span", { class: "pill", text: (q.marks || 1) + " mark" + ((q.marks || 1) > 1 ? "s" : "") }));
    card.appendChild(head);
    card.appendChild(el("div", { class: "q-text", html: inlineMd(q.q) }));
    if (q.scenario) card.appendChild(el("div", { class: "q-scenario", html: inlineMd(q.scenario) }));

    if (q.type === "mcq") {
      var opts = el("div", { class: "options" });
      q.options.forEach(function (text, i) {
        var node = el("div", { class: "opt", role: "button", tabindex: "0" }, [
          el("span", { class: "mark", text: String.fromCharCode(65 + i) }),
          el("span", { html: inlineMd(text) }),
        ]);
        function pick() {
          answers[q.id] = i;
          $$(".opt", opts).forEach(function (o) { o.classList.remove("selected"); });
          node.classList.add("selected");
        }
        node.addEventListener("click", pick);
        node.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
        opts.appendChild(node);
      });
      card.appendChild(opts);
    } else if (q.type === "tf") {
      var tf = el("div", { class: "options" });
      [["True", true], ["False", false]].forEach(function (pair) {
        var node = el("div", { class: "opt", role: "button", tabindex: "0" }, [
          el("span", { class: "mark", text: pair[1] ? "T" : "F" }),
          el("span", { text: pair[0] }),
        ]);
        function pick() {
          answers[q.id] = pair[1];
          $$(".opt", tf).forEach(function (o) { o.classList.remove("selected"); });
          node.classList.add("selected");
        }
        node.addEventListener("click", pick);
        node.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
        tf.appendChild(node);
      });
      card.appendChild(tf);
    } else if (q.type === "fill") {
      var input = el("input", { class: "fill-input", type: "text", placeholder: "Your answer…", autocomplete: "off" });
      input.addEventListener("input", function () { answers[q.id] = input.value; });
      card.appendChild(input);
    } else if (q.type === "short") {
      var ta = el("textarea", { class: "short-input", placeholder: "Write your answer…" });
      shortRefs[q.id] = ta;
      card.appendChild(ta);
    }
    glossify(card);
    return card;
  }

  function gradeExam(ex, answers, shortRefs) {
    var auto = 0, autoMax = 0, shortMax = 0;
    var rows = [];
    var shortQs = [];

    (ex.questions || []).forEach(function (q, qi) {
      var marks = q.marks || 1;
      if (q.type === "short") {
        shortMax += marks;
        shortQs.push({ q: q, qi: qi });
        return;
      }
      autoMax += marks;
      var correct = gradeObjective(q, answers[q.id]);
      if (correct) auto += marks;
      rows.push({ q: q, qi: qi, correct: correct, given: answers[q.id] });
    });

    var wrap = el("div");
    wrap.appendChild(el("a", { class: "btn ghost", href: "#/exams", text: "← Exams", style: "margin-bottom:12px" }));
    wrap.appendChild(pageHead(ex.title + " — Results", "Objective section graded automatically. Self-grade the written section below to get your final score."));

    var selfScore = { val: 0 };

    var summary = el("div", { class: "card center" });
    var totalMax = autoMax + shortMax;
    function totalPct() { return pct(auto + selfScore.val, totalMax); }
    var scoreBig = el("div", { class: "score-big", text: totalPct() + "%" });
    summary.appendChild(scoreBig);
    var scoreLine = el("p", { class: "muted" });
    function refreshScore() {
      scoreBig.textContent = totalPct() + "%";
      scoreLine.textContent = "Objective: " + auto + "/" + autoMax + " marks" + (shortMax ? "  ·  Written (self): " + selfScore.val + "/" + shortMax + " marks" : "") + "  ·  Total: " + (auto + selfScore.val) + "/" + totalMax;
    }
    refreshScore();
    summary.appendChild(scoreLine);
    wrap.appendChild(summary);
    wrap.appendChild(el("div", { class: "spacer" }));

    // objective review
    if (rows.length) {
      wrap.appendChild(el("h2", { text: "Objective section" }));
      rows.forEach(function (r) {
        wrap.appendChild(examReviewObjective(r.q, r.qi, r.given, r.correct));
      });
    }

    // written self-grade
    if (shortQs.length) {
      wrap.appendChild(el("div", { class: "spacer" }));
      wrap.appendChild(el("h2", { text: "Written section (self-grade)" }));
      shortQs.forEach(function (item) {
        wrap.appendChild(examReviewShort(item.q, item.qi, shortRefs[item.q.id], selfScore, refreshScore));
      });
    }

    // store best (objective is certain; include current self at time of viewing)
    function persist() {
      Store.addExamScore({ examId: ex.id, title: ex.title, pct: totalPct(), marks: auto + selfScore.val, max: totalMax, at: Date.now() });
    }
    persist();
    var saveRow = el("div", { class: "btn-row", style: "margin-top:20px" }, [
      el("button", { class: "btn primary", text: "Save final score", onclick: function () { persist(); alert("Saved: " + totalPct() + "%"); } }),
      el("a", { class: "btn", href: "#/exams/run/" + ex.id, text: "Retake" }),
      el("a", { class: "btn ghost", href: "#/exams", text: "Back to exams" }),
    ]);
    wrap.appendChild(saveRow);

    setView(wrap);
    window.scrollTo(0, 0);
  }

  function examReviewObjective(q, qi, given, correct) {
    var card = el("div", { class: "qcard" });
    var head = el("div", { class: "qcard-head" }, [
      el("span", { class: "pill", text: "Q" + (qi + 1) }),
      el("span", { class: correct ? "pill good" : "pill bad", text: correct ? "Correct" : "Incorrect" }),
      el("span", { class: "pill", text: (q.marks || 1) + " mk" }),
    ]);
    card.appendChild(head);
    card.appendChild(el("div", { class: "q-text", html: inlineMd(q.q) }));

    var ansText = "";
    if (q.type === "mcq") ansText = (q.options[q.answer] != null ? String.fromCharCode(65 + q.answer) + ") " + q.options[q.answer] : "");
    else if (q.type === "tf") ansText = q.answer ? "True" : "False";
    else if (q.type === "fill") ansText = q.answer;

    var yourText;
    if (q.type === "mcq") yourText = (given == null ? "(blank)" : (String.fromCharCode(65 + given) + ") " + q.options[given]));
    else if (q.type === "tf") yourText = (given == null ? "(blank)" : (given ? "True" : "False"));
    else yourText = (given == null || given === "" ? "(blank)" : given);

    var fb = el("div", { class: "feedback " + (correct ? "good" : "bad") });
    fb.appendChild(el("div", { html: "<b>Your answer:</b> " + escapeHtml(yourText) }));
    if (!correct) fb.appendChild(el("div", { html: "<b>Correct:</b> " + escapeHtml(ansText) }));
    if (q.explanation) fb.appendChild(el("div", { style: "margin-top:6px", html: inlineMd(q.explanation) }));
    card.appendChild(fb);
    glossify(card);
    return card;
  }

  function examReviewShort(q, qi, ta, selfScore, refreshScore) {
    var marks = q.marks || 1;
    var card = el("div", { class: "qcard" });
    card.appendChild(el("div", { class: "qcard-head" }, [
      el("span", { class: "pill", text: "Q" + (qi + 1) }),
      el("span", { class: "pill accent", text: "Short answer" }),
      el("span", { class: "pill", text: marks + " marks" }),
    ]));
    card.appendChild(el("div", { class: "q-text", html: inlineMd(q.q) }));
    var your = (ta && ta.value.trim()) ? ta.value : "(left blank)";
    card.appendChild(el("div", { class: "feedback" }, [
      el("div", { html: "<b>Your answer:</b>" }),
      el("div", { class: "muted", style: "white-space:pre-wrap", text: your }),
    ]));
    var model = el("div", { class: "feedback" }, [
      el("div", { class: "verdict", text: "Model answer" }),
      el("div", { html: inlineMd(q.model) }),
    ]);
    if (q.keywords && q.keywords.length) model.appendChild(el("div", { class: "muted", style: "margin-top:6px;font-size:13px", html: "<b>Keywords:</b> " + q.keywords.map(escapeHtml).join(", ") }));
    card.appendChild(model);

    // award marks slider/buttons
    var awarded = 0;
    var sg = el("div", { class: "self-grade" });
    sg.appendChild(el("span", { class: "muted", text: "Award marks:" }));
    for (var k = 0; k <= marks; k++) {
      (function (val) {
        var b = el("button", { class: "btn", text: String(val) });
        b.addEventListener("click", function () {
          selfScore.val += (val - awarded);
          awarded = val;
          $$("button", sg).forEach(function (x) { x.classList.remove("primary"); });
          b.classList.add("primary");
          refreshScore();
        });
        sg.appendChild(b);
      })(k);
    }
    sg.appendChild(el("span", { class: "muted", text: "/ " + marks }));
    card.appendChild(sg);
    glossify(card);
    return card;
  }

  /* ----------------------------------------------------------
     Glossary tooltips
  ---------------------------------------------------------- */
  var GLOSSARY = {
    "IaaS": "Infrastructure as a Service — raw compute, storage, and network resources delivered as a service.",
    "PaaS": "Platform as a Service — OS, middleware, and runtime delivered so developers can build and run apps.",
    "SaaS": "Software as a Service — complete applications delivered over the Internet and used via a browser.",
    "FaaS": "Function as a Service — run individual functions in the cloud without managing servers (serverless).",
    "BaaS": "Backend as a Service — managed backend functions (storage, auth, push) for app developers.",
    "NIST": "National Institute of Standards and Technology — author of the widely cited cloud computing definition.",
    "VM": "Virtual Machine — software emulation of a computer that runs its own OS on shared physical hardware.",
    "VMM": "Virtual Machine Monitor (hypervisor) — software layer that creates and manages VMs.",
    "KVM": "Kernel-based Virtual Machine — a Linux kernel module providing Type-2 full virtualization.",
    "QEMU": "Quick Emulator — open-source emulator; in KVM it emulates I/O devices.",
    "Xen": "Open-source Type-1 (bare-metal) hypervisor that uses paravirtualization with Dom0/DomU domains.",
    "Dom0": "The privileged Xen control domain with direct hardware access; manages other domains.",
    "DomU": "Unprivileged Xen guest domains; cannot directly access hardware.",
    "Hypervisor": "Virtualization layer (VMM) that runs and manages virtual machines.",
    "HA": "High Availability — automatically restarts/migrates VMs from a failed host to keep services running.",
    "NIC": "Network Interface Card — hardware (or virtual) component that connects a machine to a network.",
    "VLAN": "Virtual LAN — logically subdivides a physical LAN into isolated broadcast domains using 802.1Q tags.",
    "LAN": "Local Area Network.",
    "NAT": "Network Address Translation — translates a VM's private IP to the host's network IP.",
    "DVS": "Distributed Virtual Switch — a virtual switch spanning multiple physical hosts.",
    "TCP/IP": "The core Internet protocol suite, organized into layers.",
    "MAC": "Media Access Control address — unique hardware identifier of a NIC.",
    "RAID": "Redundant Array of Independent Disks — combines multiple disks for performance and/or redundancy.",
    "DAS": "Direct-Attached Storage — storage attached directly to a single computer.",
    "SAN": "Storage Area Network — block-level networked storage (iSCSI/Fibre Channel).",
    "NAS": "Network-Attached Storage — file-level networked storage over Ethernet (NFS/CIFS).",
    "LUN": "Logical Unit Number — a provisioned block storage unit mapped to a host.",
    "NFS": "Network File System — file-sharing protocol used on Unix/Linux.",
    "CIFS": "Common Internet File System — file-sharing protocol used in Windows environments.",
    "SSD": "Solid-State Drive.",
    "HDD": "Hard Disk Drive.",
    "ECS": "Elastic Cloud Server — Huawei Cloud's resizable virtual server service.",
    "IoT": "Internet of Things — network of physical devices connected over the Internet.",
    "AI": "Artificial Intelligence.",
    "RFID": "Radio Frequency Identification — wireless tagging used in IoT.",
    "Docker": "Open-source container engine for packaging and running applications in containers.",
    "FusionSphere": "Huawei's closed-source virtualization/cloud platform.",
    "I/O": "Input/Output.",
    "OS": "Operating System.",
    "CPU": "Central Processing Unit.",
    "5G": "Fifth-generation mobile network technology.",
  };
  // longest token first so multi-char abbreviations win
  var GLOSS_KEYS = Object.keys(GLOSSARY).sort(function (a, b) { return b.length - a.length; });

  function glossify(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = node.parentNode;
        while (p && p !== root) {
          var tag = p.nodeName;
          if (tag === "ABBR" || tag === "CODE" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "OPTION" || tag === "BUTTON" || tag === "SCRIPT" || tag === "STYLE") return NodeFilter.FILTER_REJECT;
          p = p.parentNode;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    var targets = [];
    var n;
    while ((n = walker.nextNode())) targets.push(n);

    targets.forEach(function (textNode) {
      var text = textNode.nodeValue;
      var matched = false;
      for (var i = 0; i < GLOSS_KEYS.length; i++) {
        var key = GLOSS_KEYS[i];
        // word boundary, case-sensitive
        var re = new RegExp("(^|[^A-Za-z0-9/])(" + escapeRe(key) + ")(?![A-Za-z0-9])");
        if (re.test(text)) { matched = true; break; }
      }
      if (!matched) return;

      var frag = document.createDocumentFragment();
      var remaining = text;
      var guard = 0;
      while (remaining && guard++ < 200) {
        var best = null;
        for (var j = 0; j < GLOSS_KEYS.length; j++) {
          var k = GLOSS_KEYS[j];
          var rr = new RegExp("(^|[^A-Za-z0-9/])(" + escapeRe(k) + ")(?![A-Za-z0-9])");
          var m = rr.exec(remaining);
          if (m && (!best || (m.index + m[1].length) < best.at)) {
            best = { key: k, at: m.index + m[1].length, full: GLOSSARY[k] };
          }
        }
        if (!best) { frag.appendChild(document.createTextNode(remaining)); break; }
        if (best.at > 0) frag.appendChild(document.createTextNode(remaining.slice(0, best.at)));
        var abbr = document.createElement("abbr");
        abbr.className = "gloss";
        abbr.setAttribute("data-full", best.full);
        abbr.textContent = best.key;
        frag.appendChild(abbr);
        remaining = remaining.slice(best.at + best.key.length);
      }
      textNode.parentNode.replaceChild(frag, textNode);
    });
  }
  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  /* ----------------------------------------------------------
     Router
  ---------------------------------------------------------- */
  function router() {
    clearExamTimer();
    var hash = location.hash.replace(/^#\/?/, "");
    var parts = hash.split("/").filter(Boolean);
    var route = parts[0] || "dashboard";

    setActiveNav(route === "" ? "dashboard" : route);
    closeMobileNav();

    if (route === "dashboard" || route === "") return viewDashboard();
    if (route === "study") {
      if (parts[1]) return viewStudyLecture(parts[1]);
      return viewStudyList();
    }
    if (route === "practice") {
      if (parts[1] === "quiz" && parts[2]) return viewQuiz(parts[2]);
      return viewPractice();
    }
    if (route === "review") {
      if (parts[1] === "run" && parts[2]) return viewReviewRun(parts[2]);
      return viewReview();
    }
    if (route === "exams") {
      if (parts[1] === "run" && parts[2]) return viewExamRun(parts[2]);
      return viewExams();
    }
    return viewDashboard();
  }

  function setActiveNav(route) {
    $$(".main-nav a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-route") === route);
    });
  }

  /* ----------------------------------------------------------
     Theme + nav toggles
  ---------------------------------------------------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var btn = $("#themeToggle");
    if (btn) btn.textContent = theme === "dark" ? "🌙" : "☀️";
  }
  function initTheme() {
    applyTheme(state.theme || "dark");
    $("#themeToggle").addEventListener("click", function () {
      state.theme = (state.theme === "dark") ? "light" : "dark";
      save();
      applyTheme(state.theme);
    });
  }
  function initNavToggle() {
    var toggle = $("#navToggle"), nav = $("#mainNav");
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  function closeMobileNav() {
    var nav = $("#mainNav"), toggle = $("#navToggle");
    if (nav) nav.classList.remove("open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  /* ----------------------------------------------------------
     Boot
  ---------------------------------------------------------- */
  window.addEventListener("hashchange", router);
  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initNavToggle();
    router();
  });
  // In case DOMContentLoaded already fired
  if (document.readyState !== "loading") {
    initTheme();
    initNavToggle();
    router();
  }
})();
