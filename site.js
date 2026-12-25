// Analytics (PostHog EU, the app's own project) without cookies: memory persistence means
// no consent banner is needed.
(function () {
  var KEY = 'phc_z7XR3tey67SbejYpohschmErJULapxmcWohMCCz3VMvA';
  var queue = [];
  var ph = null;
  function call(fn, args) { ph ? ph[fn].apply(ph, args) : queue.push([fn, args]); }
  var s = document.createElement('script');
  s.src = 'https://eu-assets.i.posthog.com/static/array.full.js';
  s.async = true;
  s.onload = function () {
    if (!window.posthog) return;
    window.posthog.init(KEY, {
      api_host: 'https://eu.i.posthog.com',
      persistence: 'memory',
      disable_session_recording: true,
      autocapture: false,
      capture_pageview: true,
    });
    ph = window.posthog;
    queue.forEach(function (q) { ph[q[0]].apply(ph, q[1]); });
    queue = [];
  };
  document.head.appendChild(s);

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-track]');
    if (a) call('capture', ['site_' + a.getAttribute('data-track'), { page_path: location.pathname, destination: a.href || null, referrer: document.referrer || null }]);
  });

})();

// The homepage examples. What Impromptu really does with these notes, not a mock-up: rerun them
// before changing one. Everything here works without the animation library.
(function () {
  var motion = window.Motion;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function animate(node, keyframes, options) {
    if (!reduce.matches && motion && node) return motion.animate(node, keyframes, options);
  }
  var spring = { type: 'spring', stiffness: 210, damping: 26 };
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  // The app's home screen. A thought is written above the notes, then falls into the one it
  // belongs in, as in the app's onboarding.
  var list = $('join-notes');
  if (list) {
    var NOTES = [
      { title: 'Shopping list', box: true, lines: ['Eggs', 'Coffee beans'], tag: '#shopping', ago: '1d ago' },
      { title: 'Books to read', lines: ['Dune', 'The Overstory'], tag: '#books', ago: '3d ago' },
      { title: 'Gate code 4417', lines: [], tag: '#home', ago: '2w ago' },
    ];
    var TRIES = [
      { text: 'oat milk', note: 0, line: 'oat milk', said: 'Added to “Shopping list”' },
      { text: 'gate code is 5520 now', note: 2, title: 'Gate code 5520', said: 'Updated “Gate code”' },
      { text: 'i should sort out the shed', back: 'I should sort out the shed.' },
      { text: 'wanna read piranesi', note: 1, line: 'Wanna read Piranesi.', said: 'Added to “Books to read”' },
    ];
    var slot = $('join-slot');
    var buttons = Array.from(document.querySelectorAll('[data-try]'));
    var EASE = 'cubic-bezier(.65, 0, .35, 1)';
    var OUT = 'cubic-bezier(.22, 1, .36, 1)';
    // Bumped to abandon whatever is playing.
    var turn = 0;
    var next = 0;
    var wait = function (ms) { return new Promise(function (done) { setTimeout(done, reduce.matches ? 0 : ms); }); };
    var move = function (node, frames, ms, ease) {
      if (reduce.matches || !node.animate) return Promise.resolve();
      return node.animate(frames, { duration: ms, easing: ease || OUT, fill: 'backwards' }).finished.catch(function () {});
    };
    var rise = function (node) { return move(node, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 520); };
    var lineOf = function (n, text) { return el('span', n.box ? 'ps-line box' : 'ps-line', text); };
    var draw = function () {
      list.replaceChildren.apply(list, NOTES.map(function (n) {
        var card = el('div', 'ps-note');
        card.append(el('b', '', n.title), el('small', 'ps-ago', n.ago));
        n.lines.forEach(function (l) { card.append(lineOf(n, l)); });
        card.append(el('small', 'ps-tag', n.tag));
        return card;
      }));
      slot.replaceChildren();
      list.classList.remove('filed');
    };
    var play = async function (i) {
      var mine = ++turn;
      var gone = function () { return mine !== turn; };
      var t = TRIES[i];
      buttons.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      draw();
      move($('join-compose'), [{ transform: 'none' }, { transform: 'scale(.86)' }, { transform: 'none' }], 380);
      await wait(260);
      if (gone()) return;

      var paper = el('div', 'ps-paper');
      var words = el('span', 'ps-words');
      paper.append(words, el('span', 'magic-caret'));
      slot.append(paper);
      rise(paper);
      await wait(420);
      for (var c = 1; c <= t.text.length; c++) {
        if (gone()) return;
        words.textContent = t.text.slice(0, c);
        await wait(45);
      }
      await wait(700);
      if (gone()) return;
      paper.lastChild.remove();

      if (t.back) {
        await move(paper, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-12px)' }], 420, EASE);
        if (gone()) return;
        var later = el('small', 'ps-later', 'Two weeks later');
        slot.replaceChildren(later);
        rise(later);
        await wait(1300);
        if (gone()) return;
        var again = el('div', 'ps-back');
        var answers = el('span', 'ps-answers');
        ['Done', 'Later', 'Let it go'].forEach(function (a) { answers.append(el('em', '', a)); });
        again.append(el('small', '', 'Worth another look'), el('b', '', t.back), answers);
        slot.replaceChildren(again);
        rise(again);
      } else {
        // Drawn where it ends up, and moved from where it was written.
        var home = list.children[t.note];
        var from = words.getBoundingClientRect();
        var target = t.title ? home.querySelector('b') : lineOf(NOTES[t.note], t.line);
        if (!t.title) home.insertBefore(target, home.querySelector('.ps-tag'));
        var flying = t.title ? el('span', 'ps-flying', t.text) : target;
        if (t.title) home.append(flying);
        var to = flying.getBoundingClientRect();
        // A line starts with its bullet or box; the words are what should line up.
        var x = from.left - to.left - (t.title ? 0 : 22);
        var y = from.top - to.top;
        flying.classList.add('moving');
        paper.classList.add('left');
        move(paper, [{ opacity: 1 }, { opacity: 0 }], 260);
        list.classList.add('filed');
        home.classList.add('home-note');
        await move(flying, [
          { transform: 'translate(' + x + 'px,' + y + 'px)' },
          { transform: 'translate(' + x / 2 + 'px,' + y / 2 + 'px) rotate(-3deg)' },
          { transform: 'none' },
        ], 800, EASE);
        if (gone()) return;
        flying.classList.remove('moving');
        if (t.title) { flying.remove(); target.textContent = t.title; }
        home.classList.add('hit');
        var card = el('div', 'ps-filed');
        card.append(el('i', '', '↓'), el('b', '', '“' + t.text + '”'), el('small', '', t.said), el('em', '', 'Undo'));
        slot.replaceChildren(card);
        rise(card);
      }
      next = (i + 1) % TRIES.length;
      await wait(3400);
      if (!gone() && !reduce.matches) play(next);
    };
    draw();
    buttons.forEach(function (b) { b.addEventListener('click', function () { play(Number(b.dataset.try)); }); });
    // Only while it can be seen.
    if (reduce.matches || !window.IntersectionObserver) play(0);
    else new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) play(next);
      else turn++;
    }, { threshold: 0.4 }).observe($('join-demo'));
  }

  document.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () {
      $('back-feedback').textContent = b.dataset.back;
      animate($('back-feedback'), { opacity: [0, 1], y: [6, 0] }, spring);
    });
  });
  if ($('went-undo')) $('went-undo').addEventListener('click', function () {
    var undone = $('went-undo').textContent === 'Undo';
    $('went-text').textContent = undone ? 'Its own note again' : 'Added to “Books to read”';
    $('went-undo').textContent = undone ? 'Put it back' : 'Undo';
  });
  document.querySelectorAll('[data-ask]').forEach(function (b) {
    b.addEventListener('click', function () { $('ask-text').textContent = b.dataset.ask; });
  });
  document.querySelectorAll('[data-reminder-action]').forEach(function (control) {
    control.addEventListener('click', function () {
      var done = control.dataset.reminderAction === 'done';
      $('reminder-time').textContent = done ? 'Done' : 'In 1 hour';
      $('reminder-feedback').textContent = done ? '✓ Reminder completed' : '✓ Snoozed for an hour';
      animate($('reminder-example'), { scale: [1, .96, 1] }, { duration: .3 });
    });
  });

  if (motion && !reduce.matches) {
    motion.inView('.feature-art', function (element) {
      animate(element, { opacity: [.5, 1], y: [20, 0] }, { duration: .5, ease: 'easeOut' });
    }, { amount: .25 });
    // The new line arrives in the one list; the forgotten to-do is shown again.
    motion.inView('.compare', function (element) {
      element.querySelectorAll('.pile .demo-note').forEach(function (n, i) { animate(n, { opacity: [0, 1], y: [-16, 0] }, { duration: .4, delay: i * .22 }); });
      animate(element.querySelector('.fresh'), { opacity: [0, 1], x: [-60, 0] }, { duration: .6, delay: .9, ease: 'easeOut' });
    }, { amount: .5 });
    motion.inView('#comeback-demo', function (element) {
      animate(element.querySelector('.later-label'), { opacity: [0, 1] }, { duration: .5, delay: .6 });
      animate(element.querySelector('.back'), { opacity: [0, 1], y: [30, 0] }, { duration: .6, delay: 1.2, ease: 'easeOut' });
    }, { amount: .5 });
  }
})();

// The app's onboarding, on the page: headings come into focus a word at a time, and loose
// thoughts fall into the notes they belong in. Without this script everything is simply there.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  function whenSeen(node, amount, run) {
    var seen = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      seen.disconnect();
      run();
    }, { threshold: amount });
    seen.observe(node);
  }

  document.querySelectorAll('main h1, main h2').forEach(function (title) {
    if (title.children.length) return;
    var words = title.textContent.trim().split(/\s+/);
    title.replaceChildren();
    words.forEach(function (word, i) {
      var span = document.createElement('span');
      span.className = 'word';
      span.style.setProperty('--i', i);
      span.textContent = word;
      title.append(span, ' ');
    });
    whenSeen(title, 0.4, function () { title.classList.add('said'); });
  });

  var stage = document.querySelector('.stage');
  if (!stage) return;
  var DRIFT = 1500;
  var EACH = 420;
  var FALL = 800;
  var air = stage.querySelector('.air');
  var code = stage.querySelector('[data-was]');
  var now = code.textContent;
  var thoughts = Array.from(stage.querySelectorAll('.thought')).map(function (node) {
    return { node: node, lands: node.textContent, home: node.closest('.home'), placed: false };
  });
  code.textContent = code.dataset.was;
  thoughts.forEach(function (t) { t.node.textContent = t.node.dataset.wrote; });
  // Each floats somewhere over the notes, measured from its place in one.
  function scatter() {
    var sky = air.getBoundingClientRect();
    thoughts.forEach(function (t) {
      if (t.placed) return;
      var d = t.node.dataset;
      var spot = sky.width < 600 ? d.small.split(',') : [d.x, d.y];
      t.node.style.transform = 'none';
      var at = t.node.getBoundingClientRect();
      var left = Math.min(sky.left + sky.width * spot[0] / 100, sky.right - at.width * 1.25);
      t.node.style.transform = 'translate(' + (left - at.left) + 'px,' + (sky.top + sky.height * spot[1] / 100 - at.top) + 'px) rotate(' + d.turn + 'deg) scale(1.2)';
    });
  }
  stage.classList.add('loose');
  scatter();
  if (document.fonts) document.fonts.ready.then(scatter);
  window.addEventListener('resize', scatter);
  whenSeen(stage, 0.55, function () {
    stage.classList.add('adrift');
    thoughts.forEach(function (t, i) {
      setTimeout(function () {
        t.placed = true;
        t.node.classList.add('falling');
        t.node.textContent = t.lands;
        t.node.style.transform = 'none';
        setTimeout(function () {
          t.home.classList.add('landed');
          if (t.home.contains(code)) code.textContent = now;
          if (i === thoughts.length - 1) stage.classList.add('settled');
        }, FALL);
      }, DRIFT + i * EACH);
    });
  });
})();
