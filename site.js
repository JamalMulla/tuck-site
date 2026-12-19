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
    if (a) call('capture', ['site_' + a.getAttribute('data-track')]);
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
