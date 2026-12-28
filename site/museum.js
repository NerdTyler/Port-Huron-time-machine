/* Port Huron Time Machine - museum / kiosk UX module.
 *
 * Self-contained, no build step, no external requests. The only fetches are
 * same-origin relative paths for data/tours.json and data/labels.json
 * (overridable, or injectable via options.tours / options.labels).
 *
 * Usage (coordinator wires this in index.html; see MUSEUM.md):
 *
 *   <script src="museum.js"></script>
 *   <script>
 *     window.PHTMMuseum.init({
 *       // REQUIRED. Move the visitor. stop is the full tour-stop object
 *       // (or null for home / label jumps). year/timeOfDay are also
 *       // delivered separately via setYear/setTimeOfDay before this call.
 *       teleportTo: function (dest) { // dest: {x, z, year, timeOfDay, label, stop}
 *         teleport(dest.x, dest.z, dest.label);
 *       },
 *       // REQUIRED. Set the era year (host slider range is 1850-2026).
 *       setYear: function (year) {
 *         var el = document.getElementById('era');
 *         el.value = year; el.dispatchEvent(new Event('input'));
 *       },
 *       // REQUIRED. Set time of day, hours 0-24 (fractional allowed).
 *       setTimeOfDay: function (hours) {
 *         var el = document.getElementById('tod');
 *         el.value = hours; el.dispatchEvent(new Event('input'));
 *       },
 *       // REQUIRED. Report current state; any subset may be returned.
 *       getState: function () {
 *         return { x: player.x, z: player.z, year: eraYear, timeOfDay: todHour };
 *       },
 *       // OPTIONAL. Notified when attract mode starts/stops, so the host
 *       // can e.g. slow traffic or hide its own HUD.
 *       onAttractChange: function (attracting) {}
 *     }, {
 *       // OPTIONAL overrides; defaults shown in DEFAULTS below.
 *       // kiosk / lock default from ?kiosk=1 and ?lock=1 URL params.
 *     });
 *   </script>
 *
 * Returns a controller: { startAttract, stopAttract, startTour, exitTour,
 * openLabels, openCredits, destroy, isAttracting }.
 */
(function () {
  'use strict';

  var DEFAULTS = {
    toursUrl: 'data/tours.json',
    labelsUrl: 'data/labels.json',
    tours: null,            // inject parsed tours.json object to skip fetch
    labels: null,           // inject parsed labels.json object to skip fetch
    kiosk: null,            // null = read ?kiosk=1
    lock: null,             // null = read ?lock=1 (only meaningful with kiosk)
    idleMs: 90000,          // kiosk idle time before attract + home reset
    attractMs: 14000,       // dwell per attract stop
    tourAutoMs: 25000,      // dwell per stop when tour auto-play is on
    home: { x: 2050, z: 2560, year: 2026, timeOfDay: 10, label: 'Downtown - Huron Ave' }
  };

  var CONFIDENCE = {
    'documented': 'Documented',
    'bracketed': 'Bracketed',
    'estimated': 'Estimated',
    'oral-history': 'Oral history'
  };

  /* Professional inline SVG icons (stroke style, currentColor). No emojis. */
  function icon(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      paths + '</svg>';
  }
  var ICONS = {
    tour: icon('<circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="5" r="2.2"/><path d="M7 17.5C11 15 9 10 13 8.5c1.4-.5 2.8-.7 3.8-.8"/>'),
    label: icon('<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8.5" cy="8.5" r="1.6"/>'),
    credits: icon('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    prev: icon('<path d="M15 5l-7 7 7 7"/>'),
    next: icon('<path d="M9 5l7 7-7 7"/>'),
    close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
    play: icon('<path d="M7 4l13 8-13 8z"/>'),
    pause: icon('<path d="M7 4v16M17 4v16"/>'),
    home: icon('<path d="M4 11l8-7 8 7M6 10v10h12V10"/>'),
    text: icon('<path d="M5 19L12 5l7 14M7.6 14h8.8"/>'),
    motion: icon('<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'),
    check: icon('<path d="M4 12.5l5 5L20 6.5"/>')
  };

  var CSS = [
    '.phtm-root{position:fixed;inset:0;pointer-events:none;z-index:60;',
    'font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;',
    'color:#f4efe4;font-size:17px;line-height:1.45}',
    '.phtm-root *{box-sizing:border-box}',
    '.phtm-root.phtm-large{font-size:22px}',
    '.phtm-root button{font:inherit;color:inherit;background:rgba(24,30,36,.92);',
    'border:1px solid rgba(244,239,228,.45);border-radius:12px;cursor:pointer;',
    'min-height:52px;padding:.55em 1em;display:inline-flex;align-items:center;gap:.5em}',
    '.phtm-root button:hover{background:rgba(43,56,66,.95)}',
    '.phtm-root button:focus-visible,.phtm-root [tabindex]:focus-visible{',
    'outline:3px solid #e8b64c;outline-offset:2px}',
    '.phtm-root button svg{width:1.35em;height:1.35em;flex:0 0 auto}',
    '.phtm-root button[aria-pressed="true"]{background:#7a5a17;border-color:#e8b64c}',
    '.phtm-root button:disabled{opacity:.45;cursor:default}',
    /* launcher bar, bottom centre, touch-first */
    '.phtm-launcher{position:absolute;left:50%;transform:translateX(-50%);',
    'bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:10px;',
    'pointer-events:auto;flex-wrap:wrap;justify-content:center;max-width:96vw}',
    '.phtm-kiosk .phtm-launcher button{min-height:64px;font-size:1.12em;padding:.6em 1.25em}',
    /* panels */
    '.phtm-panel{position:absolute;pointer-events:auto;background:rgba(18,24,30,.96);',
    'border:1px solid rgba(244,239,228,.4);border-radius:16px;',
    'box-shadow:0 12px 40px rgba(0,0,0,.55);padding:20px 22px;',
    'max-height:min(82vh,760px);overflow:auto}',
    '.phtm-panel h2{margin:0 2.2em .35em 0;font-size:1.45em;line-height:1.2}',
    '.phtm-panel h3{margin:1em 0 .3em;font-size:1.08em}',
    '.phtm-panel p{margin:.45em 0}',
    '.phtm-close{position:absolute;top:10px;right:10px;min-height:48px;min-width:52px;',
    'justify-content:center;padding:.4em}',
    '.phtm-sheet{left:50%;top:50%;transform:translate(-50%,-50%);width:min(680px,94vw)}',
    '.phtm-list{display:flex;flex-direction:column;gap:10px;margin-top:14px}',
    '.phtm-list button{justify-content:flex-start;text-align:left;width:100%}',
    '.phtm-list .phtm-sub{display:block;font-size:.86em;opacity:.82;font-weight:400}',
    '.phtm-list .phtm-main{font-weight:650}',
    /* narration card: bottom-left above launcher on wide screens */
    '.phtm-narration{left:14px;bottom:calc(92px + env(safe-area-inset-bottom));',
    'width:min(560px,94vw)}',
    '@media (max-width:700px){.phtm-narration{left:50%;transform:translateX(-50%);',
    'bottom:calc(292px + env(safe-area-inset-bottom));max-height:38vh;overflow:auto}',
    '.phtm-launcher{left:10px;right:calc(76px + env(safe-area-inset-right));transform:none;',
    'bottom:calc(14px + env(safe-area-inset-bottom));flex-wrap:nowrap;overflow-x:auto;',
    'justify-content:flex-start;max-width:none;padding-bottom:2px}',
    '.phtm-launcher button{flex:0 0 auto}}',
    '@media (max-height:500px){.phtm-narration{max-height:56vh;overflow:auto;',
    'bottom:calc(84px + env(safe-area-inset-bottom))}}',
    '.phtm-kicker{text-transform:uppercase;letter-spacing:.12em;font-size:.78em;',
    'opacity:.85;margin:0 0 .2em}',
    '.phtm-progress{height:8px;border-radius:4px;background:rgba(244,239,228,.22);',
    'margin:12px 0 6px;overflow:hidden}',
    '.phtm-progress>div{height:100%;background:#e8b64c;transition:width .4s ease}',
    '.phtm-reduced .phtm-progress>div{transition:none}',
    '.phtm-nav{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;align-items:center}',
    '.phtm-nav .phtm-count{margin:0 auto;opacity:.9;font-variant-numeric:tabular-nums}',
    '.phtm-kiosk .phtm-nav button{min-height:64px;min-width:64px;justify-content:center}',
    /* confidence badge */
    '.phtm-badge{display:inline-block;border:1px solid;border-radius:999px;',
    'padding:.08em .7em;font-size:.82em;font-weight:650;vertical-align:middle}',
    '.phtm-badge-documented{color:#9fd8a8;border-color:#9fd8a8}',
    '.phtm-badge-bracketed{color:#a8c8e8;border-color:#a8c8e8}',
    '.phtm-badge-estimated{color:#e8c87a;border-color:#e8c87a}',
    '.phtm-badge-oral-history{color:#e0a8c8;border-color:#e0a8c8}',
    '.phtm-sources{font-size:.86em;opacity:.88;margin-top:.7em}',
    '.phtm-sources li{margin:.15em 0}',
    '.phtm-meta{opacity:.9;font-variant-numeric:tabular-nums}',
    /* attract overlay */
    '.phtm-attract{position:absolute;inset:0;pointer-events:auto;cursor:pointer;',
    'background:linear-gradient(to top,rgba(10,14,18,.88) 0%,rgba(10,14,18,.25) 42%,transparent 65%)}',
    '.phtm-attract-card{position:absolute;left:50%;transform:translateX(-50%);',
    'bottom:calc(6vh + env(safe-area-inset-bottom));width:min(820px,94vw);text-align:center}',
    '.phtm-attract-card h2{font-size:2.3em;margin:.1em 0;line-height:1.12;',
    'text-shadow:0 2px 14px rgba(0,0,0,.8)}',
    '.phtm-attract-card p{font-size:1.12em;text-shadow:0 1px 10px rgba(0,0,0,.85)}',
    '.phtm-touch{display:inline-block;margin-top:16px;border:2px solid #e8b64c;',
    'border-radius:999px;padding:.5em 1.4em;font-size:1.25em;font-weight:700;',
    'background:rgba(18,24,30,.85);animation:phtm-pulse 2.4s ease-in-out infinite}',
    '@keyframes phtm-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}',
    '.phtm-reduced .phtm-touch{animation:none}',
    '.phtm-dots{display:flex;gap:8px;justify-content:center;margin-top:14px}',
    '.phtm-dots span{width:11px;height:11px;border-radius:50%;',
    'background:rgba(244,239,228,.35)}',
    '.phtm-dots span.phtm-on{background:#e8b64c}',
    '.phtm-hidden{display:none !important}',
    /* locked kiosk: hide host dev/HUD extras. Host ids from index.html:
       #hud (search/chips/download), #bar + #barshow (controls/attribution),
       #where (compass/coords/perf), #sliders + #slidertoggle (era/time),
       #touchui stays: visitors still need to walk/fly. */
    'body.phtm-locked #hud,body.phtm-locked #bar,body.phtm-locked #barshow,',
    'body.phtm-locked #where,body.phtm-locked #sliders,',
    'body.phtm-locked #slidertoggle{display:none !important}'
  ].join('');

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function badge(confidence) {
    var key = CONFIDENCE[confidence] ? confidence : 'estimated';
    return '<span class="phtm-badge phtm-badge-' + key + '">' +
      esc(CONFIDENCE[key]) + '</span>';
  }
  function sourcesHtml(sources) {
    if (!sources || !sources.length) return '';
    return '<div class="phtm-sources"><strong>Sources</strong><ul>' +
      sources.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') +
      '</ul></div>';
  }
  function fmtTime(h) {
    if (typeof h !== 'number' || !isFinite(h)) return '';
    h = ((h % 24) + 24) % 24;
    var hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
    return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
  }

  function init(api, options) {
    if (!api || typeof api.teleportTo !== 'function' ||
        typeof api.setYear !== 'function' ||
        typeof api.setTimeOfDay !== 'function' ||
        typeof api.getState !== 'function') {
      throw new Error('PHTMMuseum.init: api must provide teleportTo, setYear, setTimeOfDay, getState');
    }
    var opts = {};
    Object.keys(DEFAULTS).forEach(function (k) { opts[k] = DEFAULTS[k]; });
    if (options) Object.keys(options).forEach(function (k) { opts[k] = options[k]; });

    var params = new URLSearchParams(location.search);
    var kiosk = opts.kiosk != null ? !!opts.kiosk : params.get('kiosk') === '1';
    var lock = opts.lock != null ? !!opts.lock : params.get('lock') === '1';
    if (kiosk && lock) document.body.classList.add('phtm-locked');
    if (kiosk) document.body.classList.add('phtm-kiosk');

    var style = el('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var root = el('div', 'phtm-root' + (kiosk ? ' phtm-kiosk' : ''));
    root.setAttribute('aria-label', 'Museum guide');
    document.body.appendChild(root);

    /* ---- preferences: large text, reduced motion ---- */
    var prefs = { large: false, reduced: false };
    try {
      prefs.large = localStorage.getItem('phtm-large-text') === '1';
      var stored = localStorage.getItem('phtm-reduced-motion');
      prefs.reduced = stored != null ? stored === '1'
        : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      prefs.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    function applyPrefs() {
      root.classList.toggle('phtm-large', prefs.large);
      root.classList.toggle('phtm-reduced', prefs.reduced);
      if (largeBtn) largeBtn.setAttribute('aria-pressed', String(prefs.large));
      if (motionBtn) motionBtn.setAttribute('aria-pressed', String(prefs.reduced));
      try {
        localStorage.setItem('phtm-large-text', prefs.large ? '1' : '0');
        localStorage.setItem('phtm-reduced-motion', prefs.reduced ? '1' : '0');
      } catch (e) { /* kiosk storage may be unavailable; prefs stay in memory */ }
    }

    /* ---- state ---- */
    var tours = [], labels = [], acknowledgment = '', credits = [];
    var tour = null, stopIndex = -1, tourAuto = false;
    var attracting = false, attractIndex = 0;
    var attractTimer = null, idleTimer = null, autoTimer = null;
    var lastFocus = null, destroyed = false;

    /* ---- launcher ---- */
    var launcher = el('nav', 'phtm-launcher');
    launcher.setAttribute('aria-label', 'Museum guide');
    function launcherBtn(iconSvg, text, label) {
      var b = el('button', '', iconSvg + '<span>' + esc(text) + '</span>');
      b.type = 'button';
      b.setAttribute('aria-label', label || text);
      launcher.appendChild(b);
      return b;
    }
    var toursBtn = launcherBtn(ICONS.tour, 'Guided tours');
    var labelsBtn = launcherBtn(ICONS.label, 'Exhibit labels');
    var largeBtn = launcherBtn(ICONS.text, 'Large text');
    largeBtn.setAttribute('aria-pressed', 'false');
    var motionBtn = launcherBtn(ICONS.motion, 'Reduced motion');
    motionBtn.setAttribute('aria-pressed', 'false');
    var creditsBtn = launcherBtn(ICONS.credits, 'About and sources');
    root.appendChild(launcher);

    /* ---- panels (one sheet reused; narration card separate) ---- */
    var sheet = el('section', 'phtm-panel phtm-sheet phtm-hidden');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'false');
    root.appendChild(sheet);

    var narration = el('section', 'phtm-panel phtm-narration phtm-hidden');
    narration.setAttribute('aria-live', 'polite');
    root.appendChild(narration);

    var attract = el('div', 'phtm-attract phtm-hidden');
    attract.setAttribute('role', 'button');
    attract.setAttribute('aria-label', 'Attract mode. Activate to explore.');
    attract.tabIndex = 0;
    root.appendChild(attract);

    function openSheet(html, labelledBy) {
      lastFocus = document.activeElement;
      sheet.innerHTML = html;
      if (labelledBy) sheet.setAttribute('aria-labelledby', labelledBy);
      sheet.classList.remove('phtm-hidden');
      var close = sheet.querySelector('.phtm-close');
      if (close) close.addEventListener('click', closeSheet);
      var first = sheet.querySelector('button:not(.phtm-close)') || close;
      if (first) first.focus();
    }
    function closeSheet() {
      sheet.classList.add('phtm-hidden');
      sheet.innerHTML = '';
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    }
    function sheetHead(id, title) {
      return '<button type="button" class="phtm-close" aria-label="Close">' +
        ICONS.close + '</button><h2 id="' + id + '">' + esc(title) + '</h2>';
    }

    /* ---- host calls, guarded so a host error never wedges the kiosk ---- */
    function goTo(dest) {
      try {
        if (typeof dest.year === 'number') api.setYear(dest.year);
        if (typeof dest.timeOfDay === 'number') api.setTimeOfDay(dest.timeOfDay);
        api.teleportTo(dest);
      } catch (e) { /* host decides; museum UI keeps running */ }
    }
    function goHome() {
      goTo({ x: opts.home.x, z: opts.home.z, year: opts.home.year,
             timeOfDay: opts.home.timeOfDay, label: opts.home.label, stop: null });
    }

    /* ---- tours ---- */
    function openTourList() {
      var html = sheetHead('phtm-tours-title', 'Guided tours') +
        '<p>Each stop sets the year and time of day for you. ' +
        'Use Previous and Next, or the arrow keys.</p><div class="phtm-list">';
      if (!tours.length) html += '<p>Tours are still loading, or could not be loaded.</p>';
      tours.forEach(function (t, i) {
        html += '<button type="button" data-tour="' + i + '">' + ICONS.tour +
          '<span><span class="phtm-main">' + esc(t.title) + '</span>' +
          '<span class="phtm-sub">' + esc(t.description || '') + ' (' +
          (t.stops ? t.stops.length : 0) + ' stops)</span></span></button>';
      });
      html += '</div>';
      openSheet(html, 'phtm-tours-title');
      sheet.querySelectorAll('[data-tour]').forEach(function (b) {
        b.addEventListener('click', function () {
          closeSheet();
          startTour(tours[Number(b.getAttribute('data-tour'))]);
        });
      });
    }

    function startTour(t) {
      if (!t || !t.stops || !t.stops.length) return;
      tour = t; tourAuto = false;
      showStop(0);
    }
    function exitTour() {
      tour = null; stopIndex = -1; tourAuto = false;
      clearTimeout(autoTimer);
      narration.classList.add('phtm-hidden');
      narration.innerHTML = '';
    }
    function showStop(i) {
      if (!tour) return;
      stopIndex = Math.max(0, Math.min(tour.stops.length - 1, i));
      var s = tour.stops[stopIndex];
      goTo({ x: s.x, z: s.z, year: s.year, timeOfDay: s.timeOfDay,
             label: s.name, stop: s });
      var pct = Math.round(((stopIndex + 1) / tour.stops.length) * 100);
      narration.innerHTML =
        '<p class="phtm-kicker">' + esc(tour.title) + '</p>' +
        '<h2>' + esc(s.name) + '</h2>' +
        '<p class="phtm-meta">' + esc(s.year) + ' &middot; ' + fmtTime(s.timeOfDay) +
        ' &nbsp;' + badge(s.confidence) + '</p>' +
        '<p>' + esc(s.narration) + '</p>' +
        sourcesHtml(s.sources) +
        '<div class="phtm-progress" role="progressbar" aria-valuemin="1" ' +
        'aria-valuemax="' + tour.stops.length + '" aria-valuenow="' + (stopIndex + 1) +
        '" aria-label="Tour progress"><div style="width:' + pct + '%"></div></div>' +
        '<div class="phtm-nav">' +
        '<button type="button" data-act="prev"' + (stopIndex === 0 ? ' disabled' : '') +
        ' aria-label="Previous stop">' + ICONS.prev + '<span>Previous</span></button>' +
        '<span class="phtm-count">Stop ' + (stopIndex + 1) + ' of ' +
        tour.stops.length + '</span>' +
        '<button type="button" data-act="auto" aria-pressed="' + tourAuto +
        '" aria-label="Auto-advance stops">' +
        (tourAuto ? ICONS.pause : ICONS.play) +
        '<span>' + (tourAuto ? 'Pause' : 'Auto-play') + '</span></button>' +
        '<button type="button" data-act="next"' +
        (stopIndex === tour.stops.length - 1 ? ' disabled' : '') +
        ' aria-label="Next stop"><span>Next</span>' + ICONS.next + '</button>' +
        '<button type="button" data-act="exit" aria-label="End tour">' +
        ICONS.close + '<span>End tour</span></button></div>';
      narration.classList.remove('phtm-hidden');
      narration.querySelectorAll('[data-act]').forEach(function (b) {
        b.addEventListener('click', function () {
          var act = b.getAttribute('data-act');
          if (act === 'prev') showStop(stopIndex - 1);
          else if (act === 'next') showStop(stopIndex + 1);
          else if (act === 'exit') exitTour();
          else if (act === 'auto') {
            tourAuto = !tourAuto && !prefs.reduced;
            showStop(stopIndex);
          }
        });
      });
      clearTimeout(autoTimer);
      if (tourAuto && !prefs.reduced && stopIndex < tour.stops.length - 1) {
        autoTimer = setTimeout(function () { showStop(stopIndex + 1); }, opts.tourAutoMs);
      }
    }

    /* ---- exhibit labels ---- */
    function openLabels() {
      var state = {};
      try { state = api.getState() || {}; } catch (e) { state = {}; }
      var sorted = labels.slice();
      if (typeof state.x === 'number' && typeof state.z === 'number') {
        sorted.sort(function (a, b) {
          var da = Math.hypot(a.x - state.x, a.z - state.z);
          var db = Math.hypot(b.x - state.x, b.z - state.z);
          return da - db;
        });
      }
      var html = sheetHead('phtm-labels-title', 'Exhibit labels') +
        '<p>Nearest first. Choose a label to read it and travel there. ' +
        'Badges say how sure we are: documented, bracketed, estimated, ' +
        'or oral history.</p><div class="phtm-list">';
      if (!sorted.length) html += '<p>Labels are still loading, or could not be loaded.</p>';
      sorted.forEach(function (l) {
        html += '<button type="button" data-label="' + esc(l.id) + '">' + ICONS.label +
          '<span><span class="phtm-main">' + esc(l.title) + '</span> ' +
          badge(l.confidence) +
          '<span class="phtm-sub">' + esc(l.era || '') + '</span></span></button>';
      });
      html += '</div>';
      openSheet(html, 'phtm-labels-title');
      sheet.querySelectorAll('[data-label]').forEach(function (b) {
        b.addEventListener('click', function () {
          var l = labels.filter(function (x) {
            return x.id === b.getAttribute('data-label');
          })[0];
          if (l) showLabel(l);
        });
      });
    }
    function showLabel(l) {
      var state = {};
      try { state = api.getState() || {}; } catch (e) { state = {}; }
      var eraCtx = '';
      if (window.PHTMEraLabels && typeof state.year === 'number') {
        var r = PHTMEraLabels.resolve(l.title, state.year);
        if (r === null) eraCtx = 'In ' + state.year + ', this place was not standing.';
        else if (r && r.name !== l.title)
          eraCtx = 'In ' + state.year + ' it was known as: ' + r.name + '.';
      }
      var html = sheetHead('phtm-label-title', l.title) +
        '<p class="phtm-meta">' + esc(l.era || '') + ' &nbsp;' + badge(l.confidence) + '</p>' +
        (eraCtx ? '<p class="phtm-meta">' + esc(eraCtx) + '</p>' : '') +
        '<p>' + esc(l.text) + '</p>' + sourcesHtml(l.sources) +
        '<div class="phtm-nav"><button type="button" data-act="go">' + ICONS.tour +
        '<span>Travel there</span></button>' +
        '<button type="button" data-act="back">' + ICONS.prev +
        '<span>All labels</span></button></div>';
      openSheet(html, 'phtm-label-title');
      sheet.querySelector('[data-act="go"]').addEventListener('click', function () {
        closeSheet();
        exitTour();
        goTo({ x: l.x, z: l.z, year: l.year, timeOfDay: l.timeOfDay,
               label: l.title, stop: null });
      });
      sheet.querySelector('[data-act="back"]').addEventListener('click', openLabels);
    }

    /* ---- credits / sources overlay ---- */
    function openCredits() {
      var html = sheetHead('phtm-credits-title', 'About this exhibit') +
        '<p>A walkable, true-scale replica of Port Huron, Michigan and ' +
        'Sarnia / Point Edward, Ontario, built from open map, terrain and ' +
        'aerial data. The year control rebuilds the city as it stood: ' +
        'buildings appear in the year they were built, where that year is known.</p>' +
        '<h3>How sure are we?</h3>' +
        '<p>' + badge('documented') + ' A dated record says so.</p>' +
        '<p>' + badge('bracketed') + ' Records bound it between two dates.</p>' +
        '<p>' + badge('estimated') + ' Our best reading of the evidence; treat as approximate.</p>' +
        '<p>' + badge('oral-history') + ' Remembered and retold locally; ' +
        'written corroboration is still being sought, and the label says whose account it is.</p>';
      if (acknowledgment) {
        html += '<h3>Acknowledgment</h3><p>' + esc(acknowledgment) + '</p>';
      }
      if (credits.length) {
        html += '<h3>Credits and data sources</h3><div class="phtm-sources"><ul>' +
          credits.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') +
          '</ul></div>';
      }
      html += '<h3>Keyboard</h3><p>T: guided tours. L: exhibit labels. ' +
        'Arrow keys: previous / next tour stop. Escape: close.</p>';
      openSheet(html, 'phtm-credits-title');
    }

    /* ---- attract mode ---- */
    function attractStops() {
      return tours.length && tours[0].stops ? tours[0].stops : [];
    }
    function renderAttract() {
      var stops = attractStops();
      var s = stops.length ? stops[attractIndex % stops.length] : null;
      var dots = stops.map(function (_, i) {
        return '<span class="' + (i === attractIndex % stops.length ? 'phtm-on' : '') +
          '"></span>';
      }).join('');
      attract.innerHTML = '<div class="phtm-attract-card">' +
        '<p class="phtm-kicker">Port Huron Time Machine</p>' +
        (s ? '<h2>' + esc(s.name) + '</h2><p class="phtm-meta">' + esc(s.year) +
             ' &nbsp;' + badge(s.confidence) + '</p><p>' + esc(s.narration) + '</p>'
           : '<h2>Port Huron, through time</h2>' +
             '<p>Walk the city as it stood, year by year.</p>') +
        '<div><span class="phtm-touch">Touch to explore</span></div>' +
        (stops.length ? '<div class="phtm-dots" aria-hidden="true">' + dots + '</div>' : '') +
        '</div>';
    }
    function attractStep() {
      var stops = attractStops();
      if (!stops.length) { renderAttract(); return; }
      var s = stops[attractIndex % stops.length];
      goTo({ x: s.x, z: s.z, year: s.year, timeOfDay: s.timeOfDay,
             label: s.name, stop: s });
      renderAttract();
      attractIndex += 1;
    }
    function startAttract() {
      if (attracting || destroyed) return;
      attracting = true;
      exitTour();
      closeSheet();
      attract.classList.remove('phtm-hidden');
      attractIndex = 0;
      /* Reduced motion: one still card, no camera moves, no auto-advance. */
      if (prefs.reduced) renderAttract();
      else {
        attractStep();
        attractTimer = setInterval(attractStep, opts.attractMs);
      }
      if (typeof api.onAttractChange === 'function') {
        try { api.onAttractChange(true); } catch (e) { /* host hook */ }
      }
    }
    function stopAttract() {
      if (!attracting) return;
      attracting = false;
      clearInterval(attractTimer);
      attract.classList.add('phtm-hidden');
      if (typeof api.onAttractChange === 'function') {
        try { api.onAttractChange(false); } catch (e) { /* host hook */ }
      }
      armIdle();
    }

    /* ---- idle reset (kiosk only): 90 s untouched -> home + attract ---- */
    function armIdle() {
      if (!kiosk || destroyed) return;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(function () {
        exitTour();
        closeSheet();
        goHome();
        startAttract();
      }, opts.idleMs);
    }
    function onActivity() {
      if (!attracting) armIdle();
    }

    /* Any input exits attract. The exiting gesture is swallowed so the
       visitor does not also drag the camera or press a button by accident. */
    function attractInput(e) {
      if (!attracting) return;
      e.preventDefault();
      e.stopPropagation();
      stopAttract();
      toursBtn.focus();
    }
    attract.addEventListener('pointerdown', attractInput);
    attract.addEventListener('touchstart', attractInput, { passive: false });
    attract.addEventListener('keydown', attractInput);

    /* ---- global input: idle tracking + keyboard navigation ---- */
    var activityEvents = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
    activityEvents.forEach(function (name) {
      window.addEventListener(name, onActivity, { passive: true, capture: true });
    });

    function onKeydown(e) {
      var t = e.target;
      var typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' ||
                         t.isContentEditable);
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (attracting) return; /* attract overlay handles its own keys */
      if (e.key === 'Escape') {
        if (!sheet.classList.contains('phtm-hidden')) closeSheet();
        else if (tour) exitTour();
      } else if (e.key === 'ArrowRight' && tour) {
        e.preventDefault(); showStop(stopIndex + 1);
      } else if (e.key === 'ArrowLeft' && tour) {
        e.preventDefault(); showStop(stopIndex - 1);
      } else if (e.key === 't' || e.key === 'T') {
        openTourList();
      } else if (e.key === 'l' || e.key === 'L') {
        openLabels();
      } else if (e.key === 'Tab' && !sheet.classList.contains('phtm-hidden')) {
        /* keep tab focus inside the open sheet */
        var focusables = sheet.querySelectorAll('button:not(:disabled)');
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
    }
    window.addEventListener('keydown', onKeydown);

    /* ---- launcher wiring ---- */
    toursBtn.addEventListener('click', openTourList);
    labelsBtn.addEventListener('click', openLabels);
    creditsBtn.addEventListener('click', openCredits);
    largeBtn.addEventListener('click', function () {
      prefs.large = !prefs.large; applyPrefs();
    });
    motionBtn.addEventListener('click', function () {
      prefs.reduced = !prefs.reduced;
      applyPrefs();
      if (prefs.reduced) {
        tourAuto = false;
        clearTimeout(autoTimer);
        if (tour) showStop(stopIndex);
      }
    });
    applyPrefs();

    /* ---- data load: same-origin relative paths only (offline-safe) ---- */
    function loadJson(injected, url) {
      if (injected) return Promise.resolve(injected);
      return fetch(url).then(function (r) {
        if (!r.ok) throw new Error(url + ' ' + r.status);
        return r.json();
      });
    }
    var ready = Promise.all([
      loadJson(opts.tours, opts.toursUrl).catch(function () { return null; }),
      loadJson(opts.labels, opts.labelsUrl).catch(function () { return null; })
    ]).then(function (results) {
      var toursData = results[0], labelsData = results[1];
      if (toursData) {
        tours = toursData.tours || [];
        acknowledgment = toursData.acknowledgment || acknowledgment;
        credits = toursData.credits || credits;
      }
      if (labelsData) {
        labels = labelsData.labels || [];
        acknowledgment = labelsData.acknowledgment || acknowledgment;
        credits = labelsData.credits || credits;
      }
      if (attracting && !prefs.reduced) {
        /* data arrived after attract started: restart the loop with stops */
        clearInterval(attractTimer);
        attractIndex = 0;
        attractStep();
        attractTimer = setInterval(attractStep, opts.attractMs);
      } else if (attracting) {
        renderAttract();
      }
      return { tours: tours, labels: labels };
    });

    if (kiosk) startAttract();
    else armIdle();

    return {
      ready: ready,
      startAttract: startAttract,
      stopAttract: stopAttract,
      isAttracting: function () { return attracting; },
      startTour: function (idOrIndex) {
        var t = typeof idOrIndex === 'number' ? tours[idOrIndex]
          : tours.filter(function (x) { return x.id === idOrIndex; })[0];
        if (t) startTour(t);
        return !!t;
      },
      exitTour: exitTour,
      openLabels: openLabels,
      openCredits: openCredits,
      destroy: function () {
        destroyed = true;
        clearInterval(attractTimer);
        clearTimeout(idleTimer);
        clearTimeout(autoTimer);
        activityEvents.forEach(function (name) {
          window.removeEventListener(name, onActivity, { capture: true });
        });
        window.removeEventListener('keydown', onKeydown);
        document.body.classList.remove('phtm-locked', 'phtm-kiosk');
        root.remove();
        style.remove();
      }
    };
  }

  window.PHTMMuseum = { init: init };
})();
