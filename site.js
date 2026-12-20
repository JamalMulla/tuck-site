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

// Switch between the illustrated app screens.
document.querySelectorAll('[data-demo]').forEach(function (button) {
  button.addEventListener('click', function () {
    document.querySelectorAll('[data-demo]').forEach(function (tab) {
      var active = tab === button;
      tab.setAttribute('aria-pressed', String(active));
      document.getElementById('demo-' + tab.dataset.demo).hidden = !active;
    });
  });
});

// The preview uses Motion's vanilla browser build of the same spring engine as Motion for React.
// All demo content is local HTML and remains available if the animation library fails to load.
(function () {
  var motion = window.Motion;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function animate(node, keyframes, options) {
    if (!reduce.matches && motion && node) return motion.animate(node, keyframes, options);
  }
  var spring = { type: 'spring', stiffness: 260, damping: 24 };
  var original = document.getElementById('magic-original');
  var result = document.getElementById('magic-result');
  var button = document.getElementById('magic-tidy');
  var feedback = document.getElementById('magic-feedback');
  var busy = false;
  var finished = false;
  function status(symbol, text) {
    feedback.querySelector('.magic-spark').textContent = symbol;
    feedback.querySelector('span:last-child').textContent = text;
    animate(feedback, { opacity: [0.5, 1], y: [5, 0] }, { duration: .22 });
  }
  function tidy() {
    if (busy) return;
    if (finished) {
      finished = false;
      result.hidden = true;
      original.hidden = false;
      status('✧', 'One thought. No organising.');
      button.innerHTML = 'Tidy this note <span aria-hidden="true">✧</span>';
      animate(original, { opacity: [0, 1], y: [6, 0] }, spring);
      return;
    }
    busy = true;
    button.disabled = true;
    button.textContent = 'Tidying…';
    status('✧', 'Adding tags and a reminder…');
    animate(feedback.querySelector('.magic-spark'), { scale: [1, 1.3, 1] }, { duration: .5, repeat: 1 });
    setTimeout(function () {
      original.hidden = true;
      result.hidden = false;
      status('✓', 'Note tidied. Reminder set.');
      animate(result, { opacity: [0, 1], y: [14, 0], scale: [.98, 1] }, spring);
      Array.from(result.children).forEach(function (child, i) {
        animate(child, { opacity: [0, 1], y: [8, 0] }, { duration: .25, delay: i * .035 });
      });
      button.disabled = false;
      button.innerHTML = 'See original <span aria-hidden="true">↻</span>';
      finished = true;
      busy = false;
    }, reduce.matches ? 0 : 750);
  }
  if (button) button.addEventListener('click', tidy);
  document.querySelectorAll('[data-demo]').forEach(function (tab) {
    tab.addEventListener('click', function () {
      animate(document.getElementById('demo-' + tab.dataset.demo), { opacity: [0, 1], y: [8, 0] }, spring);
    });
  });
  var widget = document.getElementById('widget-demo');
  var composer = document.getElementById('widget-composer');
  if (widget) widget.addEventListener('click', function () {
    composer.hidden = !composer.hidden;
    widget.setAttribute('aria-expanded', String(!composer.hidden));
    if (!composer.hidden) animate(composer, { opacity: [0, 1], y: [-8, 0], scale: [.98, 1] }, spring);
  });
  document.querySelectorAll('[data-reminder-action]').forEach(function (control) {
    control.addEventListener('click', function () {
      var done = control.dataset.reminderAction === 'done';
      document.getElementById('reminder-time').textContent = done ? 'Done' : 'In 1 hour';
      document.getElementById('reminder-feedback').textContent = done ? '✓ Reminder completed' : '✓ Snoozed for an hour';
      animate(document.getElementById('reminder-example'), { scale: [1, .96, 1] }, { duration: .3 });
      animate(document.getElementById('reminder-feedback'), { opacity: [0, 1], y: [6, 0] }, spring);
    });
  });
  if (motion && !reduce.matches) {
    motion.inView('.feature-art', function (element) {
      animate(element, { opacity: [.5, 1], y: [20, 0] }, { duration: .5, ease: 'easeOut' });
    }, { amount: .25 });
    if (button) motion.inView('.demo-phone', function () {
      setTimeout(function () { if (!busy && !finished && !document.getElementById('demo-magic').hidden) tidy(); }, 1300);
    }, { amount: .6 });
  }
})();
