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

  // Thoughts flying into the notes already there.
  var list = $('join-notes');
  if (list) {
    var NOTES = [
      { title: 'Shopping list', lines: ['☐ Eggs', '☐ Coffee beans'] },
      { title: 'Books to read', lines: ['• Dune', '• The Overstory'] },
      { title: 'Gate code 4417', lines: [] },
    ];
    var TRIES = [
      { text: 'oat milk', note: 0, line: '☐ oat milk', said: 'Added to “Shopping list”' },
      { text: 'gate code is 5520 now', note: 2, title: 'Gate code 5520', said: 'Updated “Gate code”' },
      { text: 'i should sort out the shed', back: 'I should sort out the shed.', said: 'You’ll see it again in two weeks' },
      { text: 'wanna read piranesi', note: 1, line: '• Wanna read Piranesi.', said: 'Added to “Books to read”' },
    ];
    var write = $('join-text');
    var toast = $('join-toast');
    var buttons = Array.from(document.querySelectorAll('[data-try]'));
    // Bumped to abandon whatever is playing.
    var turn = 0;
    var next = 0;
    var wait = function (ms) { return new Promise(function (done) { setTimeout(done, reduce.matches ? Math.min(ms, 60) : ms); }); };
    var draw = function () {
      list.replaceChildren.apply(list, NOTES.map(function (n) {
        var card = el('div', 'demo-note');
        card.append(el('b', '', n.title));
        n.lines.forEach(function (l) { card.append(el('span', '', l)); });
        return card;
      }));
      toast.hidden = true;
      write.textContent = '';
    };
    // From where it was typed to where it belongs.
    var fly = function (target, text) {
      if (reduce.matches || !motion) return Promise.resolve();
      var phone = $('join-demo').getBoundingClientRect();
      var from = write.getBoundingClientRect();
      var to = target.getBoundingClientRect();
      var ghost = el('span', 'join-ghost', text);
      ghost.style.left = from.left - phone.left + 'px';
      ghost.style.top = from.top - phone.top + 'px';
      $('join-demo').append(ghost);
      target.style.opacity = 0;
      return motion.animate(ghost, { x: [0, to.left - from.left], y: [0, to.top - from.top], rotate: [0, -3, 0] }, { duration: 0.75, ease: [0.5, 0, 0.2, 1] })
        .finished.then(function () { ghost.remove(); target.style.opacity = ''; });
    };
    var play = async function (i) {
      var mine = ++turn;
      var gone = function () { return mine !== turn; };
      var t = TRIES[i];
      document.querySelectorAll('.join-ghost').forEach(function (g) { g.remove(); });
      buttons.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      draw();
      for (var c = 1; c <= t.text.length; c++) {
        write.textContent = t.text.slice(0, c);
        await wait(38);
        if (gone()) return;
      }
      await wait(600);
      if (gone()) return;
      if (t.back) {
        animate(write, { opacity: [1, 0], y: [0, -14] }, { duration: 0.35 });
        await wait(380);
        if (gone()) return;
        write.textContent = '';
        animate(write, { opacity: 1, y: 0 }, { duration: 0 });
        toast.textContent = t.said;
        toast.hidden = false;
        await wait(1500);
        if (gone()) return;
        toast.textContent = 'Two weeks later';
        var card = el('div', 'demo-note back');
        card.append(el('small', '', 'Worth another look'), el('b', '', t.back), el('span', 'back-words', 'Done   Later   Let it go'));
        list.prepend(card);
        animate(card, { opacity: [0, 1], y: [-18, 0] }, spring);
      } else {
        var home = list.children[t.note];
        var target = t.title ? home.querySelector('b') : home.appendChild(el('span', 'fresh', t.line));
        var landing = fly(target, t.text);
        write.textContent = '';
        await landing;
        if (gone()) return;
        if (t.title) target.textContent = t.title;
        home.classList.add('hit');
        animate(home, { scale: [1, 1.025, 1] }, { duration: 0.4 });
        toast.textContent = t.said;
        toast.hidden = false;
      }
      animate(toast, { opacity: [0, 1], y: [8, 0] }, { duration: 0.25 });
      next = (i + 1) % TRIES.length;
      await wait(3200);
      if (!gone() && !reduce.matches) play(next);
    };
    draw();
    buttons.forEach(function (b) { b.addEventListener('click', function () { play(Number(b.dataset.try)); }); });
    // Only while it can be seen.
    if (motion && !reduce.matches) motion.inView('#join-demo', function () {
      play(next);
      return function () { turn++; };
    }, { amount: 0.4 });
    else { write.textContent = TRIES[0].text; }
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
