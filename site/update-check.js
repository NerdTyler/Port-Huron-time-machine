// Port Huron Time Machine — update check for downloaded / self-hosted copies.
//
// The live web copy at argutus.party/PortHuron is always the latest, so it
// never checks. A downloaded zip copy carries its version stamped into
// PHTM_VERSION below by package_download.py (the placeholder in this source
// file means "not a packaged copy" and also never checks). Packaged copies
// ask the live manifest for the newest version and, if newer, show a
// dismissible banner linking the new zip. Silent on any failure (offline
// copies must keep working exactly as before).
//
// version.json is fetched first. It is served without a CORS header, so a
// cross-origin fetch (localhost, a NAS, another host) is blocked by the
// browser; the fallback loads the version.js mirror the packager writes
// beside it via a script tag, which is not CORS-bound.
(function () {
  'use strict';
  var PHTM_VERSION = '__PHTM_VERSION__';
  var MANIFEST = 'https://argutus.party/PortHuron/version.json';
  var MIRROR = 'https://argutus.party/PortHuron/version.js';
  var HOME = 'https://argutus.party/PortHuron/';

  function cmpVersion(a, b) {
    var pa = String(a).replace(/^v/, '').split('.');
    var pb = String(b).replace(/^v/, '').split('.');
    for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
      var d = (parseInt(pa[i], 10) || 0) - (parseInt(pb[i], 10) || 0);
      if (d) return d;
    }
    return 0;
  }

  function showBanner(latest, url) {
    try {
      if (window.localStorage &&
          window.localStorage.getItem('phtm-update-dismissed') === latest) return;
    } catch (e) { /* storage unavailable: still show */ }
    var bar = document.createElement('div');
    bar.id = 'phtm-update-banner';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;' +
      'background:#123a5c;color:#fff;font:14px/1.4 system-ui,sans-serif;' +
      'padding:10px 44px 10px 14px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.35)';
    var text = document.createElement('span');
    text.textContent = 'A newer Port Huron Time Machine is available: v' +
      latest + ' (you have v' + PHTM_VERSION + '). ';
    var link = document.createElement('a');
    link.href = url || HOME;
    link.textContent = 'Download the update';
    link.style.cssText = 'color:#ffd97a;font-weight:600';
    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Dismiss update notice');
    close.style.cssText = 'position:absolute;right:8px;top:50%;transform:translateY(-50%);' +
      'background:none;border:0;color:#fff;font-size:20px;line-height:1;' +
      'cursor:pointer;padding:6px 10px';
    close.onclick = function () {
      try { window.localStorage.setItem('phtm-update-dismissed', latest); } catch (e) {}
      bar.remove();
    };
    bar.appendChild(text);
    bar.appendChild(link);
    bar.appendChild(close);
    document.body.appendChild(bar);
  }

  function consider(manifest) {
    if (!manifest || !manifest.version) return;
    if (cmpVersion(manifest.version, PHTM_VERSION) <= 0) return;
    var url = manifest.builds && manifest.builds.zip && manifest.builds.zip.url;
    if (document.body) showBanner(manifest.version, url);
    else document.addEventListener('DOMContentLoaded', function () {
      showBanner(manifest.version, url);
    });
  }

  function checkViaMirror() {
    var s = document.createElement('script');
    s.src = MIRROR + '?t=' + Date.now();
    s.onload = function () { consider(window.__PHTM_LATEST_VERSION__); };
    s.onerror = function () { /* offline: stay silent */ };
    document.head.appendChild(s);
  }

  function check() {
    if (PHTM_VERSION.indexOf('__') === 0) return; // unpackaged source copy
    if (window.location.hostname === 'argutus.party') return; // web = latest
    if (window.fetch) {
      window.fetch(MANIFEST, { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(consider)
        .catch(checkViaMirror); // CORS-blocked cross-origin: script mirror
    } else {
      checkViaMirror();
    }
  }

  window.__phtmUpdateCheck = { version: PHTM_VERSION, cmpVersion: cmpVersion, check: check };
  check();
})();
