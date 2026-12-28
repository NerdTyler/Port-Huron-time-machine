/* Port Huron Time Machine — then-and-now photo spots.
 *
 * Stand where the photographer stood: pick a spot, the diorama teleports
 * you to the (estimated) viewpoint, sets the era to the photo's year, and
 * opens a bottom-sheet panel with the historic photograph. Fade the photo
 * with the Then <-> Now slider to compare against the 3D scene behind it,
 * or flip the era between the photo year and 2026.
 *
 * All photographs: Detroit Publishing Co., Library of Congress Prints &
 * Photographs Division, c.1900-1910. Public domain / no known
 * restrictions on publication. Credit + item URL are carried per spot
 * and shown in the panel; see research-photo-spots.md for the rights
 * basis and coordinate grounding.
 *
 * Coordinates are map metres (x east, z south). yaw follows the host
 * convention (camera.rotation.y): 0 = looking north (-z), PI = south,
 * -PI/2 = east, PI/2 = west. Viewpoints are estimated from the photo
 * content against documented landmark coordinates — each spot's
 * confidence/note says how firm the stand-here point is.
 *
 * Usage (coordinator wires this in index.html; not self-wiring):
 *
 *   <script src="photo-spots.js?v=..."></script>
 *   // after teleport/player/era exist:
 *   if (window.PHTMPhotoSpots) PHTMPhotoSpots.init({
 *     teleport: function (x, z, label) { teleport(x, z, label); },
 *     setYear: function (y) {
 *       var el = document.getElementById('era');
 *       el.value = y; el.dispatchEvent(new Event('input'));
 *     },
 *     player: player,                 // yaw/pitch applied after teleport
 *     els: { sliders: document.getElementById('sliders') },
 *     THREE: window.THREE, scene: scene,   // optional stand-here markers
 *     groundY: groundY                     // optional, for marker height
 *   });
 *
 * Returns { openSpot(id), close(), destroy(), SPOTS }.
 * No external requests except the same-origin photos in data/photos/.
 */
(function () {
  'use strict';

  var CREDIT = 'Detroit Publishing Co., Library of Congress Prints & Photographs Division';
  var RIGHTS = 'Public domain / no known restrictions on publication';

  function spot(id, title, yearLabel, eraYear, x, z, yaw, pitch, file, locId, confidence, note) {
    return {
      id: id, title: title, yearLabel: yearLabel, eraYear: eraYear,
      x: x, z: z, yaw: yaw, pitch: pitch,
      img: 'data/photos/' + file,
      credit: CREDIT, rights: RIGHTS,
      sourceUrl: 'https://www.loc.gov/item/' + locId + '/',
      confidence: confidence, note: note
    };
  }

  var SPOTS = [
    spot('huron-ferry-landing', 'Huron Street and the ferry landing', 'c. 1900', 1900,
      2120, 2760, 0.11, -0.04,
      '2016815112-huron-st-ferry-landing.jpg', '2016815112', 'bracketed',
      'Viewpoint estimated: elevated original just south of the Black River ' +
      'draw (Military Street Bridge [2092,2708]), looking north up Huron ' +
      'Avenue past the ferry steamer. Ground level here approximates it.'),
    spot('military-street', 'Military Street', 'c. 1900', 1900,
      2080, 2980, -0.04, -0.02,
      '2016815113-military-street.jpg', '2016815113', 'estimated',
      'Viewpoint estimated: street level on Military Street looking north ' +
      'toward the Black River draw, storefronts and streetcar tracks as in ' +
      'the photograph. Exact stand-here block is not documented.'),
    spot('harrington-hotel', 'Harrington Hotel, 1026 Military St', 'c. 1901', 1901,
      2035, 3085, -0.90, 0.02,
      '2016800244-harrington-hotel.jpg', '2016800244', 'bracketed',
      'Hotel front centre [2127,3019] (heroes-placement.json); viewpoint ' +
      'estimated southwest across Military Street for the corner view in ' +
      'the photograph. The building still stands, closed.'),
    spot('post-office', 'Post Office (Federal Building), 526 Water St', 'c. 1905', 1905,
      2045, 2845, 0.75, 0.03,
      '2016805315-post-office.jpg', '2016805315', 'bracketed',
      'Federal Building address point [1970,2764] (index.json); viewpoint ' +
      'estimated southeast across Water Street for the corner view. ' +
      'Michigan\'s oldest federal building still occupied, from 1877.'),
    spot('black-river', 'Black River steamer', 'c. 1905', 1905,
      2060, 2725, -1.25, -0.03,
      '2016805318-black-river.jpg', '2016805318', 'estimated',
      'Viewpoint estimated at the Military Street draw [2092,2708] looking ' +
      'east down the Black River toward its mouth, as the steamer in the ' +
      'photograph is doing. Original was likely from a dock or vessel.'),
    spot('city-hall', 'City Hall', 'c. 1907', 1907,
      2130, 2430, 0.00, 0.03,
      '2016800151-city-hall.jpg', '2016800151', 'bracketed',
      'City Hall / County Courthouse [2130,2355] (demolished.js), gutted ' +
      'by fire 12 Feb 1949; McMorran Place stands on the ground today. ' +
      'Viewpoint estimated due south across the street, front elevation.'),
    spot('high-school', 'High School, Erie Street', 'c. 1908-1910', 1910,
      1830, 2430, 0.79, 0.02,
      '2016815111-high-school.jpg', '2016815111', 'estimated',
      'Viewpoint estimated southeast of the Erie Street school ground ' +
      '[1760,2360]. LOC catalogues the photo c.1900, but the building ' +
      'shown matches the 1908 successor (the 1874 high school burned in ' +
      '1906), so the era is set to 1910.'),
    spot('panorama', 'Panorama of Port Huron', 'c. 1900', 1900,
      2050, 2560, -1.00, -0.02,
      '2016810632-panorama.jpg', '2016810632', 'estimated',
      'Viewpoint estimated and elevated in the original: rooftops and a ' +
      'church tower with the river on the horizon. Placed at downtown ' +
      'Huron Avenue [2050,2560] looking northeast; fly up (F) to ' +
      'approximate the original height.')
  ];

  var CSS = [
    '.phtm-ps-list{margin-top:10px;border-top:1px solid rgba(255,255,255,.18);padding-top:8px}',
    '.phtm-ps-list h3{margin:0 0 6px;font-size:13px;display:flex;align-items:center;gap:6px}',
    '.phtm-ps-list h3 svg{width:16px;height:16px;flex:0 0 auto}',
    '.phtm-ps-list .phtm-ps-sub{opacity:.8;font-size:11.5px;margin:0 0 6px}',
    '.phtm-ps-btn{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;',
    'min-height:44px;margin:4px 0;padding:8px 10px;text-align:left;cursor:pointer;',
    'background:rgba(255,255,255,.08);color:inherit;border:1px solid rgba(255,255,255,.22);border-radius:8px;font:inherit}',
    '.phtm-ps-btn:hover{background:rgba(255,255,255,.16)}',
    '.phtm-ps-btn .phtm-ps-yr{opacity:.75;white-space:nowrap;font-size:11.5px}',
    '.phtm-ps-btn:focus-visible,.phtm-ps-panel button:focus-visible,',
    '.phtm-ps-panel input:focus-visible,.phtm-ps-panel a:focus-visible{outline:3px solid #ffd97a;outline-offset:2px}',
    /* Bottom sheet: never covers the whole screen; scene stays visible
       above it so the fade compares against the live 3D view. */
    '.phtm-ps-panel{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));',
    'z-index:70;max-width:560px;margin:0 auto;max-height:62vh;overflow:auto;',
    'background:rgba(18,20,24,.94);color:#f2efe8;border:1px solid rgba(255,255,255,.25);',
    'border-radius:14px;padding:12px;box-shadow:0 10px 34px rgba(0,0,0,.55);',
    'font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-size:13.5px}',
    '.phtm-ps-panel[hidden]{display:none}',
    '.phtm-ps-head{display:flex;align-items:flex-start;gap:8px}',
    '.phtm-ps-head h3{margin:0;font-size:16px;line-height:1.25;flex:1}',
    '.phtm-ps-close{flex:0 0 auto;min-width:44px;min-height:44px;cursor:pointer;border-radius:8px;',
    'background:rgba(255,255,255,.1);color:inherit;border:1px solid rgba(255,255,255,.25);font-size:18px;line-height:1}',
    '.phtm-ps-imgwrap{background:#000;border-radius:8px;overflow:hidden;margin:8px 0}',
    '.phtm-ps-imgwrap img{display:block;width:100%;height:auto;max-height:38vh;object-fit:contain}',
    '.phtm-ps-fade{display:flex;align-items:center;gap:10px;margin:6px 0}',
    '.phtm-ps-fade span{white-space:nowrap;font-weight:600}',
    '.phtm-ps-fade input[type=range]{flex:1;min-height:44px;width:100%}',
    '.phtm-ps-era{display:flex;gap:8px;margin:6px 0}',
    '.phtm-ps-era button{flex:1;min-height:44px;cursor:pointer;border-radius:8px;font:inherit;',
    'background:rgba(255,255,255,.1);color:inherit;border:1px solid rgba(255,255,255,.25)}',
    '.phtm-ps-era button[aria-pressed=true]{background:#ffd97a;color:#191408;border-color:#ffd97a;font-weight:700}',
    '.phtm-ps-note{opacity:.9;margin:6px 0}',
    '.phtm-ps-credit{opacity:.75;font-size:11.5px;margin:6px 0 0;line-height:1.45}',
    '.phtm-ps-credit a{color:#ffd97a}',
    '@media (min-width:900px){.phtm-ps-panel{left:auto;right:16px;margin:0;max-height:72vh}}'
  ].join('');

  var CAMERA_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function init(ctx) {
    ctx = ctx || {};
    var teleport = ctx.teleport || ctx.teleportTo;
    if (typeof teleport !== 'function' || typeof ctx.setYear !== 'function') {
      throw new Error('PHTMPhotoSpots.init: ctx must provide teleport(x,z,label) and setYear(year)');
    }
    var player = ctx.player || null;
    var host = (ctx.els && ctx.els.sliders) || document.getElementById('sliders') || document.body;

    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    /* ---- stand-here list injected into #sliders ---- */
    var list = document.createElement('div');
    list.className = 'phtm-ps-list';
    list.innerHTML = '<h3>' + CAMERA_SVG + 'Then-and-now photo spots</h3>' +
      '<p class="phtm-ps-sub">Stand where the photographer stood, ' +
      'c.1900-1910. Fade the photo against today\'s scene.</p>';
    var buttons = {};
    SPOTS.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'phtm-ps-btn';
      b.setAttribute('aria-label', 'Photo spot: ' + s.title + ', ' + s.yearLabel);
      b.innerHTML = '<span>' + esc(s.title) + '</span>' +
        '<span class="phtm-ps-yr">' + esc(s.yearLabel) + '</span>';
      b.addEventListener('click', function () { openSpot(s.id, b); });
      buttons[s.id] = b;
      list.appendChild(b);
    });
    host.appendChild(list);

    /* ---- bottom-sheet panel ---- */
    var panel = document.createElement('section');
    panel.className = 'phtm-ps-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', 'Historic photograph');
    panel.hidden = true;
    panel.innerHTML =
      '<div class="phtm-ps-head"><h3></h3>' +
      '<button type="button" class="phtm-ps-close" aria-label="Close photo (Esc)">&times;</button></div>' +
      '<div class="phtm-ps-imgwrap"><img alt=""></div>' +
      '<label class="phtm-ps-fade"><span>Then</span>' +
      '<input type="range" min="0" max="100" step="1" value="85" ' +
      'aria-label="Fade historic photo over the scene">' +
      '<span>Now</span></label>' +
      '<div class="phtm-ps-era">' +
      '<button type="button" data-era="then"></button>' +
      '<button type="button" data-era="now">Now &middot; 2026</button></div>' +
      '<p class="phtm-ps-note"></p>' +
      '<p class="phtm-ps-credit"></p>';
    document.body.appendChild(panel);

    var titleEl = panel.querySelector('h3');
    var imgEl = panel.querySelector('img');
    var fadeEl = panel.querySelector('.phtm-ps-fade input');
    var noteEl = panel.querySelector('.phtm-ps-note');
    var creditEl = panel.querySelector('.phtm-ps-credit');
    var thenBtn = panel.querySelector('[data-era="then"]');
    var nowBtn = panel.querySelector('[data-era="now"]');
    var closeBtn = panel.querySelector('.phtm-ps-close');

    var current = null;
    var lastFocus = null;

    function applyFade() {
      /* Slider left = Then (photo solid), right = Now (photo faded out). */
      imgEl.style.opacity = String(1 - Number(fadeEl.value) / 100);
    }
    fadeEl.addEventListener('input', applyFade);

    function setEraButtons(year) {
      thenBtn.setAttribute('aria-pressed', String(!!current && year === current.eraYear));
      nowBtn.setAttribute('aria-pressed', String(year === 2026));
    }
    thenBtn.addEventListener('click', function () {
      if (current) { ctx.setYear(current.eraYear); setEraButtons(current.eraYear); }
    });
    nowBtn.addEventListener('click', function () {
      ctx.setYear(2026); setEraButtons(2026);
    });

    function openSpot(id, fromEl) {
      var s = null;
      for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i].id === id) s = SPOTS[i];
      if (!s) return false;
      current = s;
      lastFocus = fromEl || document.activeElement;
      ctx.setYear(s.eraYear);
      teleport(s.x, s.z, 'Photo spot: ' + s.title);
      if (player) { player.yaw = s.yaw; player.pitch = s.pitch; }
      titleEl.textContent = s.title + ' — ' + s.yearLabel;
      imgEl.src = s.img;
      imgEl.alt = 'Historic photograph: ' + s.title + ', ' + s.yearLabel;
      fadeEl.value = '15'; /* mostly Then, scene just showing through */
      applyFade();
      thenBtn.textContent = 'Then · ' + s.eraYear;
      setEraButtons(s.eraYear);
      noteEl.textContent = s.note + ' (viewpoint confidence: ' + s.confidence + ')';
      creditEl.innerHTML = esc(s.credit) + '. ' + esc(s.rights) + '. ' +
        '<a href="' + esc(s.sourceUrl) + '" target="_blank" rel="noopener">Library of Congress item</a>';
      panel.hidden = false;
      closeBtn.focus();
      return true;
    }

    function close() {
      if (panel.hidden) return;
      panel.hidden = true;
      current = null;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    closeBtn.addEventListener('click', close);

    function onKey(e) {
      if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); close(); }
    }
    document.addEventListener('keydown', onKey);

    /* ---- optional 3D stand-here markers ---- */
    var markerGroup = null;
    if (ctx.THREE && ctx.scene) {
      var THREE = ctx.THREE;
      markerGroup = new THREE.Group();
      markerGroup.name = 'phtm-photo-spot-markers';
      var ringMat = new THREE.MeshBasicMaterial({ color: 0xffd97a, side: THREE.DoubleSide });
      var pinMat = new THREE.MeshBasicMaterial({ color: 0x2b6cb0 });
      SPOTS.forEach(function (s) {
        var gy = typeof ctx.groundY === 'function' ? ctx.groundY(s.x, s.z) : 0;
        var ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.5, 40), ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(s.x, gy + 0.15, s.z);
        var pin = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.6, 20), pinMat);
        pin.rotation.x = Math.PI; /* point down at the stand-here spot */
        pin.position.set(s.x, gy + 2.6, s.z);
        markerGroup.add(ring);
        markerGroup.add(pin);
      });
      ctx.scene.add(markerGroup);
    }

    function destroy() {
      document.removeEventListener('keydown', onKey);
      if (markerGroup && ctx.scene) ctx.scene.remove(markerGroup);
      panel.remove();
      list.remove();
      style.remove();
    }

    return { openSpot: openSpot, close: close, destroy: destroy, SPOTS: SPOTS };
  }

  window.PHTMPhotoSpots = { SPOTS: SPOTS, init: init };
})();
