// Analytics (PostHog EU, the app's own project) without cookies: memory persistence means
// no consent banner is needed. The iOS waitlist is stored as a PostHog person with that email.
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
    if (a) call('capture', ['site_' + a.getAttribute('data-track')]);
  });

  var form = document.getElementById('waitlist');
  if (!form) return;
  var msg = document.getElementById('waitlist-msg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.textContent = 'That email doesn’t look right.';
      return;
    }
    call('identify', [email, { email: email, ios_waitlist: true }]);
    call('capture', ['ios_waitlist_joined', { email: email }]);
    form.reset();
    msg.textContent = 'You’re on the list. We’ll email you once, on launch day.';
  });
})();
