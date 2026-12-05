(function () {
'use strict';
var RESET = ':root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}';
var FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&display=swap">';
var root = document.documentElement;
(function () { try { var d = document.createElement('div'); d.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden'; d.appendChild(document.createElement('i')); d.appendChild(document.createElement('i')); document.body.appendChild(d); var ok = d.scrollHeight === 1; document.body.removeChild(d); if (!ok) root.classList.add('no-flex-gap'); } catch (e) {} })();
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

/* ---------- Contenido ---------- */
var LIVE = ensureCats(JSON.parse($('stella-state').textContent));
var view = LIVE;
$('app').innerHTML = $('stella-shell').textContent;

var ICONS = {
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>',
  tk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.27 6.27 0 0 0 1.95-4.52V8.41a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-.95.16z"/></svg>'
};
var WAICO = '<svg class="ico ico-wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-4A8 8 0 1 1 20 11.5z"/><path d="M9 9.5c.3 2 2.5 4.2 5 5l1.2-1.3-1.8-1-.8.7c-.7-.3-1.4-1-1.7-1.7l.7-.8-1-1.8z"/></svg>';
var SOCIAL = [['fb', 'Facebook'], ['ig', 'Instagram'], ['tk', 'TikTok']];
/* Categorías de viajes: íconos y colores disponibles */
var CATICO = {
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.6-4-9s1.4-6.5 4-9z"/>',
  plane: '<path d="M21 4L3 11l6.5 2.5L12 20l2.2-5.3L21 4z"/><path d="M9.5 13.5L21 4"/>',
  bus: '<rect x="4" y="3.5" width="16" height="13" rx="2.5"/><path d="M4 11h16M7 16.5V19M17 16.5V19"/><circle cx="8" cy="14" r=".8"/><circle cx="16" cy="14" r=".8"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>',
  beach: '<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M12 12v8M9 20h6"/>',
  mountain: '<path d="M3 20l6.5-11 4 6.5L16 12l5 8H3z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>'
};
var CAT_ICONS = [['pin', 'Ubicación'], ['globe', 'Mundo'], ['plane', 'Avión'], ['bus', 'Micro'], ['sun', 'Sol'], ['beach', 'Playa'], ['mountain', 'Montaña'], ['star', 'Estrella']];
var CAT_TONES = [['azul', 'Azul'], ['verde', 'Verde'], ['naranja', 'Naranja'], ['violeta', 'Violeta']];
var ARROW = '<svg class="ico go-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
var CHECK = '<svg class="ico go-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function catSvg(k) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (CATICO[k] || CATICO.pin) + '</svg>'; }
function ensureCats(s) {
  if (!Array.isArray(s.categories)) s.categories = [
    { id: 'bus', visible: true, name: 'Paquetes en bus', short: 'En bus', slug: 'paquetes/bus', aliases: ['bus', 'paquetes-en-bus'], tagline: 'Micros semicama y cama, con coordinador', icon: 'bus', tone: 'azul', img: '' },
    { id: 'aereos', visible: true, name: 'Paquetes aéreos', short: 'Aéreos', slug: 'paquetes/avion', aliases: ['paquetes-aereos'], tagline: 'Volá cómodo, con traslados y hotel', icon: 'plane', tone: 'violeta', img: '' },
    { id: 'dia', visible: true, name: 'En el día', short: 'En el día', slug: 'paquetes/en-el-dia', aliases: ['excursiones-en-el-dia'], tagline: 'Excursiones de ida y vuelta, volvés a dormir a casa', icon: 'sun', tone: 'naranja', img: '' }];
  var ids = s.categories.map(function (c) { return c.id; });
  s.trips.forEach(function (t) { if (ids.indexOf(t.cat) < 0) t.cat = ids.length ? ids[0] : ''; });
  return s;
}

function waDigits() { return String(view.site.whatsapp || '').replace(/\D/g, ''); }
function waLink(text) { return 'https://wa.me/' + waDigits() + '?text=' + encodeURIComponent(text); }
function wire(a, text) { a.href = waLink(text); a.target = '_blank'; a.rel = 'noopener'; }
function safeUrl(u) { u = String(u || '').trim(); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; return u; }
function initials(n) { var p = String(n || '').trim().split(/\s+/).filter(Boolean); if (!p.length) return '·'; return (p[0][0] + (p.length > 1 ? p[p.length > 2 ? 2 : 1][0] : '')).toUpperCase(); }
function lines(a) { return (a || []).filter(function (x) { return String(x).trim(); }); }

/* ---------- Tarjeta de viaje: foto + lo esencial (precio, transporte, duración). El resto, en el detalle ---------- */
function svgIco(inner) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg>'; }
var TI = {
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>'
};
function transportIco(t) { return svgIco(/avi[oó]n|a[eé]reo|vuelo/i.test(t.transport || '') ? CATICO.plane : CATICO.bus); }
function tripSlug(t) { return t.slug || slugify(t.title || t.id); }
function tripPhoto(t) { return t.photo || t.img || ''; }
function catOf(t) { return (view.categories || []).filter(function (x) { return x.id === t.cat; })[0] || {}; }
/* Viaje sin foto: fondo con el color y el ícono de su categoría */
function emptyCover(t) {
  var c = catOf(t);
  return '<span class="flyer-empty tone-' + esc(c.tone || 'azul') + '"><span class="flyer-empty-ico" aria-hidden="true">' + catSvg(c.icon) + '</span></span>';
}
function tripHref(t) {
  var base = routeHref(curSlug); var sep = base.indexOf('?') < 0 ? '?' : '&';
  return base + sep + 'viaje=' + encodeURIComponent(tripSlug(t));
}
function pillsHTML(t, cls) {
  return (t.transport ? '<span class="' + cls + '">' + transportIco(t) + esc(t.transport) + '</span>' : '') +
    (t.duration ? '<span class="' + cls + '">' + svgIco(/d[ií]a completo|nocturn/i.test(t.duration) ? TI.clock : TI.cal) + esc(t.duration) + '</span>' : '');
}
function tripHTML(t) {
  var ph = tripPhoto(t), clean = !!t.hideInfo; /* hideInfo: el folleto ya trae el nombre escrito → no se tapa con textos */
  return '<article class="trip reveal' + (clean ? ' trip-clean' : '') + '"><a class="tc" href="' + esc(tripHref(t)) + '" data-trip-open="' + esc(t.id) + '">' +
    '<span class="tc-media">' + (ph ? '<img class="tc-img" src="' + esc(ph) + '" alt="" width="800" height="600" loading="lazy" decoding="async">' : emptyCover(t)) +
    (clean ? '' : '<span class="tc-shade" aria-hidden="true"></span>') +
    '<span class="tc-top">' + (t.status ? '<span class="badge-status' + (t.statusStyle === 'blue' ? ' badge-confirm' : '') + '">' + esc(t.status) + '</span>' : '') +
    '<span class="' + (clean ? 'sr-only' : 'tc-title') + '">' + esc(t.title) + '</span></span>' +
    (clean ? (t.price ? '<span class="sr-only">, ' + esc(t.price) + '</span>' : '') :
      '<span class="tc-pills">' + (t.price ? '<span class="tc-price">' + esc(t.price) + '</span>' : '') + pillsHTML(t, 'tc-pill') + '</span>') +
    '</span><span class="tc-foot">' + (t.date ? '<span class="tc-date">' + svgIco(TI.cal) + esc(t.date) + '</span>' : '') +
    '<span class="tc-more">Ver detalles' + ARROW + '</span></span></a></article>';
}

/* ---------- Detalle del viaje (ventana encima de la página, con su propia dirección ?viaje=…) ---------- */
function tripDetailHTML(t) {
  var c = catOf(t), ph = tripPhoto(t), inc = lines(t.incluye);
  return '<div class="td-media">' + (ph ? '<img src="' + esc(ph) + '" alt="' + esc('Foto de ' + t.title) + '" width="800" height="600">' : emptyCover(t)) +
    (t.status ? '<span class="badge-status' + (t.statusStyle === 'blue' ? ' badge-confirm' : '') + '">' + esc(t.status) + '</span>' : '') + '</div>' +
    '<div class="td-in">' +
    (c.name ? '<p class="td-cat tone-' + esc(c.tone || 'azul') + '"><span class="td-cat-ico" aria-hidden="true">' + catSvg(c.icon) + '</span>' + esc(c.name) + '</p>' : '') +
    '<h2 id="td-title">' + esc(t.title) + '</h2>' + (t.meta ? '<p class="meta">' + esc(t.meta) + '</p>' : '') +
    '<div class="td-pills">' + pillsHTML(t, 'td-pill') + (t.date ? '<span class="td-pill">' + svgIco(TI.cal) + esc(t.date) + '</span>' : '') + '</div>' +
    (t.salidas ? '<p class="departures"><span aria-hidden="true">📍</span> <strong>Salidas:</strong> ' + esc(t.salidas) + '</p>' : '') +
    (inc.length ? '<h3>Qué incluye</h3><ul class="td-inc">' + inc.map(function (x) { return '<li>' + svgIco(TI.check) + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' : '') +
    (t.note ? '<p class="note">' + esc(t.note) + '</p>' : '') +
    (t.price ? '<div class="pricebox"><span class="plabel">' + esc(t.priceLabel || 'Precio') + '</span><strong class="pnum">' + esc(t.price) + '</strong>' +
      (t.listPrice ? '<span class="plist">Precio de lista: ' + esc(t.listPrice) + '</span>' : '') +
      (t.cuotas ? '<span class="pinstallments"><span aria-hidden="true">💳</span> ' + esc(t.cuotas) + '</span>' : '') + '</div>' : '') +
    '<div class="trip-actions"><a class="btn btn-wa btn-big" href="https://wa.me/' + waDigits() + '" id="td-wa">' + WAICO + 'Reservar por WhatsApp</a>' +
    (t.img ? '<button class="btn btn-ghost" type="button" data-flyer data-flyer-src="' + esc(t.img) + '" data-flyer-alt="' + esc('Folleto de ' + t.title) + '">Ver folleto completo</button>' : '') +
    '</div></div>';
}

function reviewHTML(r, i, n) {
  var st = Math.max(1, Math.min(5, +r.stars || 5));
  var stars = new Array(st + 1).join('★') + new Array(6 - st).join('☆');
  return '<div class="review-slide" role="group" aria-roledescription="diapositiva" aria-label="Reseña ' + (i + 1) + ' de ' + n + '">' +
    '<article class="review-card"><div class="review-top"><span class="review-stars" aria-label="' + st + ' de 5 estrellas">' + stars + '</span>' +
    (r.verified ? '<span class="review-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>Verificado</span>' : '') +
    '</div><p class="review-text">“' + esc(r.text) + '”</p>' +
    '<div class="review-author"><div class="review-avatar" aria-hidden="true">' + esc(initials(r.name)) + '</div><div class="author-info"><strong>' + esc(r.name) + '</strong>' +
    (r.detail ? '<span>' + esc(r.detail) + '</span>' : '') + '</div></div></article></div>';
}

function render(s) {
  view = s;
  var L = s.logos, S = s.site;
  $('img-logo-claro').src = L.claro; $('img-logo-oscuro').src = L.oscuro;
  $('img-logo-hero').src = L.circulo; $('img-logo-foot').src = L.circulo;
  if (L.equipo) $('img-equipo').src = L.equipo;
  $('team-wrap').hidden = !L.equipo;

  /* Viajes */
  ensureCats(s);
  renderCats();

  /* Reseñas */
  var revs = s.reviews.filter(function (r) { return r.visible && String(r.text).trim(); });
  $('reviews-section').hidden = !revs.length;
  $('reviews-track').innerHTML = revs.map(function (r, i) { return reviewHTML(r, i, revs.length); }).join('');
  if (revs.length) {
    var avg = revs.reduce(function (a, r) { return a + (+r.stars || 5); }, 0) / revs.length;
    $('reviews-badge').innerHTML = '<span class="stars" aria-hidden="true">★★★★★</span><span><strong>' + avg.toFixed(1).replace('.', ',') + '</strong> · ' + revs.length + (revs.length === 1 ? ' opinión' : ' opiniones') + '</span>';
    $('reviews-badge').setAttribute('aria-label', 'Calificación promedio ' + avg.toFixed(1) + ' de 5, ' + revs.length + ' opiniones');
  }

  /* Redes */
  var soc = SOCIAL.filter(function (x) { return safeUrl(S.social && S.social[x[0]]); });
  var sh = soc.map(function (x) {
    return '<a class="social-btn ' + x[0] + '" href="' + esc(safeUrl(S.social[x[0]])) + '" target="_blank" rel="noopener" aria-label="' + x[1] + ' de Stella Turismo">' + ICONS[x[0]] + '<span>' + x[1] + '</span></a>';
  }).join('');
  $('social-foot').innerHTML = sh; $('foot-social').hidden = !soc.length;

  /* Pie */
  $('foot-badges').innerHTML = lines(S.legalBadges).map(function (b) { return '<span class="foot-badge">' + esc(b) + '</span>'; }).join('');
  $('foot-badges').hidden = !lines(S.legalBadges).length;
  /* Horario de atención a la izquierda; el texto legal a la derecha */
  $('foot-legal').innerHTML = '<div class="foot-hours" id="horario"><h3>Horario de atención</h3><p class="foot-hours-time"><span data-bind="hoursDays"></span>, <span data-bind="hoursTime"></span></p><p data-bind="footWa"></p></div>' +
    '<div><p><strong>Stella Turismo</strong></p>' + lines(S.legalLines).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') +
    '<p>Los precios publicados son por persona en base doble o triple según corresponda. Cada salida detalla expresamente sus inclusiones y condiciones.</p></div>';

  /* Textos */
  var T = {
    heroTitle: S.heroTitle, heroLead: S.heroLead, waDisplay: S.whatsapp,
    hoursDays: S.hoursDays, hoursTime: S.hoursTime,
    hoursSentence: 'Atendemos ' + String(S.hoursDays || '').toLowerCase() + ', ' + S.hoursTime + '.',
    footWa: 'Consultas y reservas directas por WhatsApp: ' + S.whatsapp
  };
  document.querySelectorAll('[data-bind]').forEach(function (el) { var k = el.getAttribute('data-bind'); if (k in T) el.textContent = T[k]; });

  /* WhatsApp */
  document.querySelectorAll('[data-wa]').forEach(function (a) { wire(a, 'Hola, quiero reservar un viaje con Stella Turismo.'); });
  document.querySelectorAll('[data-wa-trip]').forEach(function (a) {
    var card = a.closest('.trip');
    wire(a, 'Hola, quiero reservar este viaje con Stella Turismo: ' + (card ? card.getAttribute('data-trip') : '') + '.');
  });
  carReset();
  observeReveal();
  if (typeof refreshTargets === 'function') { refreshTargets(); requestFrame(); }
}


/* ---------- Categorías de viajes (cuadrados que filtran) ---------- */
var curCat = null, swapT = null, cleanT = null;
function visCats() { return (view.categories || []).filter(function (c) { return c.visible !== false; }); }
function catList(id) { return view.trips.filter(function (t) { return t.visible !== false && (!id || t.cat === id); }); }
function countLabel(n) { return n ? n + (n === 1 ? ' viaje' : ' viajes') : 'Próximamente'; }
function tileHTML(c) {
  var n = catList(c.id).length;
  return '<div class="cat-tile tone-' + esc(c.tone || 'azul') + ' reveal reveal-pop"><a class="cat-btn" id="cat-tab-' + esc(c.id) + '" data-cat="' + esc(c.id) + '" data-route="' + esc(slugOf(c)) + '" href="' + esc(routeHref(slugOf(c))) + '">' +
    (c.img ? '<img class="cat-cover" src="' + esc(c.img) + '" alt="" width="600" height="600" loading="lazy" decoding="async">' : '') +
    '<span class="cat-deco" aria-hidden="true"></span><span class="cat-mark" aria-hidden="true">' + catSvg(c.icon) + '</span>' +
    '<span class="cat-in"><span class="cat-badge">' + catSvg(c.icon) + '</span><span class="cat-info"><span class="cat-name" lang="es">' + esc(c.name) + '</span>' +
    (c.tagline ? '<span class="cat-tag">' + esc(c.tagline) + '</span>' : '') +
    '<span class="cat-foot"><span class="cat-count">' + (n ? countLabel(n) : 'Pronto') + '</span><span class="cat-go" aria-hidden="true">' + ARROW + CHECK + '</span></span></span></span></a></div>';
}
function wireTrips() {
  Array.prototype.forEach.call(document.querySelectorAll('#trips-grid [data-wa-trip]'), function (a) {
    var card = a.closest('.trip'); wire(a, 'Hola, quiero reservar este viaje con Stella Turismo: ' + (card ? card.getAttribute('data-trip') : '') + '.');
  });
}
function paintStage(id) {
  var grid = $('trips-grid'), head = $('cat-head'), emp = $('cat-empty'), cat = null;
  (view.categories || []).forEach(function (c) { if (c.id === id) cat = c; });
  var list = cat ? catList(id) : featured();
  head.hidden = !cat;
  if (cat) {
    $('cat-title').textContent = cat.name; $('cat-sub').textContent = cat.tagline || ''; $('cat-count').textContent = countLabel(list.length);
    $('cat-head-ico').className = 'cat-head-ico tone-' + (cat.tone || 'azul'); $('cat-head-ico').innerHTML = catSvg(cat.icon);
  }
  emp.querySelector('.cat-empty-ico').innerHTML = catSvg(cat ? cat.icon : 'pin');
  grid.innerHTML = list.map(tripHTML).join(''); grid.hidden = !list.length; emp.hidden = !!list.length;
  wireTrips();
  observeReveal(); if (typeof refreshTargets === 'function') { refreshTargets(); requestFrame(); }
}
/* Inicio: el primer viaje de cada categoría, como destacados */
function featured() {
  var out = [];
  visCats().forEach(function (c) { var l = catList(c.id); if (l.length) out.push(l[0]); });
  return out;
}

/* ---------- Páginas por categoría (sitio.com/paquetes-aereos) ----------
   Con dominio propio usa direcciones reales (history.pushState) y build.py crea una carpeta por categoría,
   así recargar o compartir el enlace funciona. Abierto como archivo o dentro de otro marco usa #/paquetes-aereos. */
function slugify(s) {
  s = String(s || '').toLowerCase(); if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function slugOf(c) { return c.slug || slugify(c.name || c.id); }
function shortOf(c) { return c.short || c.name; }
/* Una categoría responde a su dirección (slug) y a direcciones viejas (aliases), así los enlaces ya compartidos siguen andando */
function slugMatches(c, s) { return slugOf(c) === s || (c.aliases || []).indexOf(s) >= 0; }
function catBySlug(s) { return s ? visCats().filter(function (c) { return slugMatches(c, s); })[0] || null : null; }
var IN_FRAME = false; try { IN_FRAME = window.self !== window.top; } catch (e) { IN_FRAME = true; }
var PATH_MODE = /^https?:$/.test(location.protocol) && !IN_FRAME && !window.claude && !!(window.history && history.pushState);
var BASE = '/', curSlug = '';
/* Las direcciones pueden tener varias partes: sitio.com/paquetes/bus, /paquetes/avion, /paquetes/en-el-dia.
   BASE es la carpeta donde está publicada la página (normalmente "/"); se calcula sacando la ruta conocida del final. */
var HOME_ALIASES = ['paquetes']; /* sitio.com/paquetes sola: inicio, en la parte de los paquetes */
function allRoutes() {
  var r = HOME_ALIASES.slice();
  (LIVE.categories || []).forEach(function (c) { r.push(slugOf(c)); r = r.concat(c.aliases || []); });
  return r;
}
function cleanPath() { var p = location.pathname.replace(/index\.html?$/i, '').replace(/\/+$/, ''); try { p = decodeURIComponent(p); } catch (e) {} return p; }
function detectBase() {
  if (!PATH_MODE) return;
  var p = cleanPath(), best = '';
  allRoutes().forEach(function (r) { if (r && r.length > best.length && p.slice(-(r.length + 1)) === '/' + r) best = r; });
  BASE = best ? p.slice(0, p.length - best.length) : p + '/';
}
detectBase();
function relPath() { var p = cleanPath() + '/'; return p.indexOf(BASE) === 0 ? p.slice(BASE.length).replace(/\/+$/, '') : ''; }
function routeHref(slug) { return PATH_MODE ? BASE + (slug || '') : (slug ? '#/' + slug : '#/'); }
function parseRoute() {
  if (PATH_MODE) { var r = relPath(); return catBySlug(r) || HOME_ALIASES.indexOf(r) >= 0 ? r : ''; }
  var m = /^#\/([^#?]*)/.exec(location.hash); return m ? decodeURIComponent(m[1]).replace(/\/+$/, '') : null;
}
var painted = false;
function applyRoute(slug, scroll, force) {
  var cat = catBySlug(slug), next = cat ? slugOf(cat) : '', changed = next !== curSlug || !painted || force;
  curSlug = next;
  root.setAttribute('data-route', cat ? 'cat' : 'home');
  curCat = cat ? cat.id : null;
  if (changed) {
    $('crumb-cur').textContent = cat ? cat.name : '';
    paintStage(curCat); paintOthers(); closeMenu(); painted = true;
    if (scroll) window.scrollTo(0, 0);
  }
  /* Si se entró por una dirección vieja (/bus, /paquetes-en-bus…), se muestra la nueva (/paquetes/bus) sin recargar */
  var toPacks = !cat && HOME_ALIASES.indexOf(slug) >= 0;
  if (PATH_MODE && relPath() !== curSlug) { try { history.replaceState(history.state, '', routeHref(curSlug) + location.search + (toPacks ? '#viajes' : location.hash)); } catch (e) {} }
  if (toPacks) {
    var goPacks = function () { var v = $('viajes'); if (v) v.scrollIntoView(); };
    if (document.readyState === 'complete') setTimeout(goPacks, 60); else window.addEventListener('load', function () { setTimeout(goPacks, 60); });
  }
  syncTrip();
  document.title = (openTripObj ? openTripObj.title + ' · ' : '') + (cat ? cat.name + ' · Stella Turismo' : 'Stella Turismo · Viaja con vos');
  requestFrame();
}

/* Ventana de detalle: se abre al tocar una tarjeta y la dirección guarda ?viaje=… (se puede compartir) */
var dlg = $('trip-dlg'), openTripObj = null, tdPushed = false, tdOpener = null;
function tripParam() {
  var q = PATH_MODE ? location.search : (location.hash.split('?')[1] ? '?' + location.hash.split('?')[1] : '');
  var m = /[?&]viaje=([^&#]*)/.exec(q); return m ? decodeURIComponent(m[1]) : '';
}
function tripBySlug(s) { return s ? view.trips.filter(function (t) { return t.visible !== false && tripSlug(t) === s; })[0] || null : null; }
function showTrip(t) {
  openTripObj = t; $('td-body').innerHTML = tripDetailHTML(t);
  wire($('td-wa'), 'Hola, quiero reservar este viaje con Stella Turismo: ' + (t.waName || t.title) + '.');
  dlg.hidden = false; root.classList.add('dlg-open'); dlg.querySelector('.td-panel').scrollTop = 0;
  try { dlg.querySelector('.td-close').focus({ preventScroll: true }); } catch (e) {}
}
function hideTrip() {
  if (dlg.hidden) return;
  dlg.hidden = true; root.classList.remove('dlg-open'); openTripObj = null; $('td-body').innerHTML = '';
  if (tdOpener && document.contains(tdOpener)) { try { tdOpener.focus({ preventScroll: true }); } catch (e) {} }
  tdOpener = null;
}
function syncTrip() { var t = tripBySlug(tripParam()); if (t) { if (openTripObj !== t) showTrip(t); } else { tdPushed = false; hideTrip(); } }
function openTrip(t, opener) {
  tdOpener = opener || null; var href = tripHref(t);
  if (PATH_MODE) { history.pushState({ trip: tripSlug(t) }, '', href); tdPushed = true; applyRoute(curSlug, false); }
  else { tdPushed = true; location.hash = href.replace(/^[^#]*/, ''); }
}
function closeTrip() {
  if (tdPushed) { tdPushed = false; history.back(); return; }
  var clean = routeHref(curSlug);
  try { history.replaceState(null, '', PATH_MODE ? clean : location.pathname + location.search + clean); } catch (e) {}
  hideTrip(); document.title = curCat ? catOf({ cat: curCat }).name + ' · Stella Turismo' : 'Stella Turismo · Viaja con vos';
}
document.addEventListener('click', function (e) {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  var a = e.target.closest && e.target.closest('[data-trip-open]'); if (!a) return;
  var t = view.trips.filter(function (x) { return x.id === a.getAttribute('data-trip-open'); })[0]; if (!t) return;
  e.preventDefault(); openTrip(t, a);
});
dlg.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-td-close]')) closeTrip(); });
document.addEventListener('keydown', function (e) {
  if (dlg.hidden || !$('lightbox').hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeTrip(); return; }
  if (e.key !== 'Tab') return; /* el foco queda dentro de la ventana */
  var f = Array.prototype.filter.call(dlg.querySelectorAll('a[href], button:not([disabled])'), function (x) { return x.offsetParent; });
  if (!f.length) return; var first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
function navigate(slug) {
  if (!PATH_MODE) { location.hash = routeHref(slug); return; }
  if ((slug || '') !== curSlug) history.pushState({ slug: slug || '' }, '', routeHref(slug));
  applyRoute(slug, true);
  var h = document.querySelector(curSlug ? '#cat-title' : '#inicio h1'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} }
}
window.addEventListener('popstate', function () { if (PATH_MODE) { tdPushed = false; applyRoute(parseRoute(), true); } });
window.addEventListener('hashchange', function () {
  if (PATH_MODE) return; var r = parseRoute(); if (r === null) return;
  if (!tripParam()) tdPushed = false; applyRoute(r, true);
});
document.addEventListener('click', function (e) {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  var a = e.target.closest && e.target.closest('a[data-route]'); if (!a) return;
  e.preventDefault(); navigate(a.getAttribute('data-route'));
});

/* Menú de arriba: Inicio, cada categoría, Preguntas y Contacto */
function buildNav() {
  var h = '<a href="' + esc(routeHref('')) + '" data-route="">Inicio</a>' +
    visCats().map(function (c) { return '<a href="' + esc(routeHref(slugOf(c))) + '" data-route="' + esc(slugOf(c)) + '">' + esc(shortOf(c)) + '</a>'; }).join('') +
    '<a href="#preguntas">Preguntas</a><a href="#horario">Horario</a>';
  $('main-nav').innerHTML = h;
  navLinks = Array.prototype.slice.call(document.querySelectorAll('#main-nav a'));
  spySecs = navLinks.map(function (a) { var r = a.getAttribute('href'); return r.charAt(0) === '#' && r.charAt(1) !== '/' ? document.querySelector(r) : null; });
}
function closeMenu() { var b = $('menu-btn'); if (b) { b.setAttribute('aria-expanded', 'false'); hdrEl().classList.remove('menu-open'); } }
function hdrEl() { return document.querySelector('.top'); }
$('menu-btn').addEventListener('click', function () {
  var open = this.getAttribute('aria-expanded') !== 'true';
  this.setAttribute('aria-expanded', String(open)); hdrEl().classList.toggle('menu-open', open); hdrEl().classList.remove('hide');
});
$('main-nav').addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hdrEl().classList.contains('menu-open')) { closeMenu(); $('menu-btn').focus(); } });

/* Accesos grandes de la portada y "otras categorías" al pie de cada página */
function quickHTML(c) {
  var n = catList(c.id).length;
  return '<a class="quick-btn tone-' + esc(c.tone || 'azul') + '" href="' + esc(routeHref(slugOf(c))) + '" data-route="' + esc(slugOf(c)) + '">' +
    '<span class="quick-ico" aria-hidden="true">' + catSvg(c.icon) + '</span>' +
    '<span class="quick-txt"><strong>' + esc(shortOf(c)) + '</strong><small>' + (n ? countLabel(n) : 'Próximamente') + '</small></span></a>';
}
function paintOthers() {
  var o = visCats().filter(function (c) { return c.id !== curCat; });
  $('other-cats').innerHTML = o.map(quickHTML).join('');
}
function renderCats() {
  var cats = visCats();
  $('cats').innerHTML = cats.map(tileHTML).join(''); $('cats').classList.toggle('one', cats.length === 1);
  $('cats-wrap').hidden = !cats.length; $('cats-wrap').classList.add('no-caret');
  buildNav();
  Array.prototype.forEach.call(document.querySelectorAll('.page-top a[data-route]'), function (a) { a.href = routeHref(''); });
  var r = parseRoute(); applyRoute(r === null ? curSlug : r, false, true);
}

/* ---------- Modo claro y oscuro ---------- */
var bLight = $('theme-light'), bDark = $('theme-dark');
var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function currentTheme() { var t = root.getAttribute('data-theme'); if (t === 'dark' || t === 'light') return t; return (mq && mq.matches) ? 'dark' : 'light'; }
function syncTheme() {
  var t = currentTheme(); bLight.setAttribute('aria-pressed', String(t === 'light')); bDark.setAttribute('aria-pressed', String(t === 'dark'));
  try { var m = document.querySelector('meta[name="theme-color"]'); if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'theme-color'); document.head.appendChild(m); } m.setAttribute('content', t === 'dark' ? '#0B1A30' : '#F4F9FD'); } catch (e) {}
}
function setTheme(t) {
  /* Mientras cambia el tono se apagan todas las transiciones propias: así nada cambia "a destiempo" */
  root.classList.add('theme-switching');
  function done() { root.classList.remove('theme-switching'); }
  function apply() { root.setAttribute('data-theme', t); syncTheme(); }
  /* El cambio de tono se hace como un fundido de toda la página a la vez (así no se ve ningún corte entre fondos) */
  if (document.startViewTransition && !REDUCED) {
    try { var vt = document.startViewTransition(apply); if (vt && vt.finished) { vt.finished.then(done, done); } else setTimeout(done, 700); setTimeout(done, 1200); }
    catch (e) { apply(); setTimeout(done, 80); }
  } else { apply(); setTimeout(done, 80); }
  try { localStorage.setItem('stella-theme', t); } catch (e) {}
}
try { var saved = localStorage.getItem('stella-theme'); if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved); } catch (e) {}
syncTheme();
if (mq) { if (mq.addEventListener) mq.addEventListener('change', syncTheme); else if (mq.addListener) mq.addListener(syncTheme); }
bLight.addEventListener('click', function () { setTheme('light'); });
bDark.addEventListener('click', function () { setTheme('dark'); });

/* ---------- Copiar número ---------- */
document.addEventListener('click', function (e) {
  var btn = e.target.closest && e.target.closest('[data-copy]'); if (!btn) return;
  var src = $(btn.getAttribute('data-copy')), note = $(btn.getAttribute('data-note'));
  function fallback() { var r = document.createRange(); r.selectNodeContents(src); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); note.textContent = 'Seleccionado. Mantené presionado para copiar.'; }
  function ok() { note.textContent = '¡Copiado!'; btn.classList.add('is-done'); var lb = btn.getAttribute('data-label') || btn.textContent; btn.setAttribute('data-label', lb); btn.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg> ¡Copiado!'; setTimeout(function () { btn.classList.remove('is-done'); btn.textContent = lb; }, 1800); }
  try { navigator.clipboard.writeText(src.textContent.trim()).then(ok, fallback); } catch (err) { fallback(); }
});

/* ---------- Folleto ampliado ---------- */
var box = $('lightbox'), boxImg = $('lightbox-img'), boxClose = $('lightbox-close'), opener = null;
function openFlyer(trigger) {
  var src = trigger.getAttribute('data-flyer-src'); if (!src) return;
  opener = trigger; boxImg.src = src; boxImg.alt = trigger.getAttribute('data-flyer-alt') || ''; box.hidden = false; boxClose.focus();
}
function closeFlyer() { box.hidden = true; boxImg.removeAttribute('src'); if (opener) { opener.focus(); opener = null; } }
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-flyer]'); if (b) openFlyer(b); });
boxClose.addEventListener('click', closeFlyer);
box.addEventListener('click', function (e) { if (e.target === box) closeFlyer(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) closeFlyer(); });

/* ---------- Carrusel de reseñas ---------- */
var track = $('reviews-track'), prevBtn = $('reviews-prev'), nextBtn = $('reviews-next'), dots = $('reviews-dots'), carousel = $('reviews-carousel');
var cIdx = 0, cTimer = null;
function cCount() { return track.children.length; }
function cPer() { return window.innerWidth >= 832 ? 2 : 1; }
function cMax() { return Math.max(0, cCount() - cPer()); }
function cDots() {
  dots.innerHTML = '';
  for (var i = 0; i <= cMax(); i++) (function (idx) {
    var d = document.createElement('button'); d.type = 'button'; d.className = 'carousel-dot' + (idx === cIdx ? ' active' : ''); d.setAttribute('aria-label', 'Ir a la reseña ' + (idx + 1));
    d.addEventListener('click', function () { cIdx = idx; cUpdate(); cStart(); }); dots.appendChild(d);
  })(i);
  document.querySelector('.carousel-nav').hidden = cMax() === 0;
}
function cUpdate() {
  if (cIdx > cMax()) cIdx = cMax(); if (cIdx < 0) cIdx = 0;
  track.style.transform = 'translateX(-' + (cIdx * 100 / cPer()) + '%)';
  dots.querySelectorAll('.carousel-dot').forEach(function (d, i) { d.classList.toggle('active', i === cIdx); });
}
function cNext() { cIdx = cIdx >= cMax() ? 0 : cIdx + 1; cUpdate(); }
function cPrev() { cIdx = cIdx <= 0 ? cMax() : cIdx - 1; cUpdate(); }
function cStop() { if (cTimer) { clearInterval(cTimer); cTimer = null; } }
/* Pasa solo cada 4,5 s; se puede pausar con el botón y queda quieto si la persona pidió reducir el movimiento */
var cUser = null, pauseBtn = $('reviews-pause');
function cPaused() { return cUser !== null ? cUser : !!REDUCED; }
function cSyncPause() {
  var p = cPaused(); pauseBtn.setAttribute('aria-pressed', String(p));
  pauseBtn.setAttribute('aria-label', p ? 'Reanudar el pase automático de reseñas' : 'Pausar el pase automático de reseñas');
  pauseBtn.classList.toggle('is-paused', p);
}
function cStart() { cStop(); cSyncPause(); if (cMax() > 0 && !cPaused()) cTimer = setInterval(cNext, 4500); }
function carReset() { cIdx = 0; cDots(); cUpdate(); cStart(); }
pauseBtn.addEventListener('click', function () { cUser = !cPaused(); cStart(); });
prevBtn.addEventListener('click', function () { cPrev(); cStart(); });
nextBtn.addEventListener('click', function () { cNext(); cStart(); });
carousel.addEventListener('mouseenter', cStop); carousel.addEventListener('mouseleave', cStart);
carousel.addEventListener('focusin', cStop); carousel.addEventListener('focusout', cStart);
carousel.addEventListener('touchstart', cStop, { passive: true });
window.addEventListener('resize', function () { cDots(); cUpdate(); });

/* ---------- Animaciones al hacer scroll ---------- */
var io = null, REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function finishReveal(el) {
  /* Cuando termina de aparecer, el elemento deja de ser "reveal": así sus efectos al pasar el cursor responden al instante */
  el.classList.remove('reveal', 'active', 'reveal-pop', 'reveal-left', 'reveal-right', 'reveal-zoom'); el.style.transitionDelay = '';
}
function observeReveal() {
  var els = document.querySelectorAll('.reveal:not(.active)');
  if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('active'); finishReveal(el); }); return; }
  if (!io) io = new IntersectionObserver(function (entries, o) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target, p = el.parentElement, i = 0;
      if (p && p.classList.contains('stagger')) i = Math.min(Array.prototype.indexOf.call(p.children, el), 6);
      if (i) el.style.transitionDelay = (i * 90) + 'ms';
      el.classList.add('active'); o.unobserve(el);
      setTimeout(function () { finishReveal(el); }, 1000 + i * 90);
    });
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0.01 });
  els.forEach(function (el) { io.observe(el); });
}

/* Encabezado, botón para volver arriba y sección activa del menú */
var topBtn = $('to-top'), hdr = document.querySelector('.top');
var navLinks = navLinks || [], spySecs = spySecs || [];
/* Volver arriba. Mientras la página sube, la flecha sigue visible y un segundo toque (o el dedo que quedó apoyado)
   no puede caer en lo que pasa por debajo, por ejemplo los cuadrados de paquetes, y abrirlos sin querer. */
var topGuard = 0, topWatch = null;
function topBusy() { return Date.now() < topGuard; }
topBtn.addEventListener('click', function () {
  topGuard = Date.now() + 1200;
  clearInterval(topWatch); /* se libera apenas llega arriba */
  topWatch = setInterval(function () {
    if ((window.pageYOffset || root.scrollTop) > 2) return;
    clearInterval(topWatch); topGuard = Date.now() + 350; setTimeout(requestFrame, 400);
  }, 80);
  setTimeout(requestFrame, 1250);
  try { window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
});
document.addEventListener('click', function (e) {
  if (!topBusy() || (e.target.closest && e.target.closest('#to-top'))) return;
  e.preventDefault(); e.stopPropagation();
}, true);
['wheel', 'keydown'].forEach(function (n) { /* si la persona toma el control con la rueda o el teclado, se libera */
  window.addEventListener(n, function (e) { if (topBusy() && !(e.target.closest && e.target.closest('#to-top'))) { topGuard = 0; clearInterval(topWatch); } }, { passive: true, capture: true });
});

/* ---- Animaciones ligadas al desplazamiento (parallax y pasos que se encienden) ---- */
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
var CAN_TRANSLATE = !!(window.CSS && CSS.supports && CSS.supports('translate', '0 1px'));
var LITE = false;
try {
  var nav = navigator, cn = nav.connection || {};
  LITE = (nav.deviceMemory && nav.deviceMemory <= 4) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || cn.saveData === true;
} catch (e) {}
if (LITE) root.classList.add('lite');
var PARALLAX = CAN_TRANSLATE && !REDUCED && !LITE;
var ticking = false, TG = { ribbons: [], lis: [], flyers: [] };
function refreshTargets() {
  TG.ribbons = Array.prototype.slice.call(document.querySelectorAll('.ribbon'));
  TG.lis = Array.prototype.slice.call(document.querySelectorAll('.steps li'));
  TG.flyers = Array.prototype.slice.call(document.querySelectorAll('.trip .flyer-img'));
}
var lastY = 0;
function frame() {
  ticking = false;
  var y = window.pageYOffset || root.scrollTop, vh = window.innerHeight, i, r;
  var hero = document.querySelector('.hero');
  /* 1) leer medidas (todo junto, sin escribir en el medio) */
  var spy = -1;
  for (i = 0; i < spySecs.length; i++) { if (spySecs[i] && spySecs[i].getBoundingClientRect().top < vh * 0.4) spy = i; }
  var lisTop = TG.lis.map(function (li) { return li.getBoundingClientRect().top; });
  var rib = [], fl = [], heroH = hero ? hero.offsetHeight : 0;
  if (PARALLAX) {
    rib = TG.ribbons.map(function (el) { var rr = el.parentElement.getBoundingClientRect(); return rr; });
    fl = TG.flyers.map(function (im) { return im.getBoundingClientRect(); });
  }
  /* 2) escribir */
  hdr.classList.toggle('scrolled', y > 8);
  /* La barra de arriba se esconde al bajar y vuelve al subir */
  if (y <= 60) { hdr.classList.remove('hide'); lastY = Math.max(y, 0); }
  else if (hdr.classList.contains('menu-open')) { hdr.classList.remove('hide'); lastY = y; }
  else if (Math.abs(y - lastY) > 6) {
    if (y > lastY && !(hdr.contains(document.activeElement) && document.activeElement !== document.body)) hdr.classList.add('hide'); else if (y < lastY) hdr.classList.remove('hide');
    lastY = y;
  }
  if (!topBusy()) topBtn.hidden = y < 700;
  navLinks.forEach(function (a, k) {
    var r = a.getAttribute('data-route'), on = spy >= 0 ? k === spy : (r !== null && r === curSlug);
    if (on) a.setAttribute('aria-current', r !== null && spy < 0 ? 'page' : 'true'); else a.removeAttribute('aria-current');
  });
  var st = document.querySelector('.steps'); if (st) st.classList.add('steps-scroll');
  TG.lis.forEach(function (li, k) { if (lisTop[k] < vh * 0.78) li.classList.add('lit'); else li.classList.remove('lit'); });
  if (!PARALLAX) return;
  TG.ribbons.forEach(function (el, k) {
    r = rib[k]; if (r.bottom < -300 || r.top > vh + 300) return;
    var sp = el.classList.contains('ribbon--hero') ? 0.22 : (el.classList.contains('ribbon--faint') ? 0.3 : 0.16);
    el.style.translate = '0 ' + ((r.top + r.height / 2 - vh / 2) * -sp).toFixed(1) + 'px';
  });
  if (hero && y < heroH + 200) {
    var hl = hero.querySelector('.hero-logo'), ht = hero.querySelector('.hero-in > div');
    if (hl) hl.style.translate = '0 ' + (y * 0.16).toFixed(1) + 'px';
    if (ht) ht.style.translate = '0 ' + (y * 0.06).toFixed(1) + 'px';
  }
  TG.flyers.forEach(function (im, k) {
    r = fl[k]; if (r.bottom < -50 || r.top > vh + 50) return;
    im.style.objectPosition = '50% ' + (clamp((vh - r.top) / (vh + r.height), 0, 1) * 55).toFixed(1) + '%';
  });
}
function requestFrame() { if (!ticking) { ticking = true; (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(frame); } }
window.addEventListener('scroll', requestFrame, false);
window.addEventListener('resize', requestFrame, false);
refreshTargets(); frame();

/* Números que suben al aparecer */
var cnt = null;
function countUp() {
  var els = document.querySelectorAll('.metric-num:not([data-done])');
  if (!('IntersectionObserver' in window) || REDUCED) return;
  if (!cnt) cnt = new IntersectionObserver(function (es, o) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return; var el = en.target; o.unobserve(el); el.setAttribute('data-done', '1');
      var m = /^(\+?)(\d+)(%?)$/.exec(el.textContent.trim()); if (!m) return;
      var to = +m[2], t0 = null;
      function step(t) { if (!t0) t0 = t; var k = clamp((t - t0) / 1200, 0, 1); el.textContent = m[1] + Math.round(to * (1 - Math.pow(1 - k, 3))) + m[3]; if (k < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  els.forEach(function (el) { cnt.observe(el); });
}
countUp();

/* ---- Microinteracciones: onda al tocar un botón ---- */
var PRESS_SEL = '.cat-btn, .btn, .social-btn, .carousel-btn, .adm-btn, .adm-tab, .size button, .to-top, .adm-fab';
var held = null;
function pressStart(e) {
  var pt = (e.touches && e.touches[0]) || e;
  var b = e.target && e.target.closest && e.target.closest(PRESS_SEL);
  if (!b || b.disabled) return;
  pressEnd();
  held = b; b.classList.add('is-pressed');
  var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, sp = document.createElement('span');
  sp.className = 'ripple'; sp.style.width = sp.style.height = d + 'px';
  sp.style.left = ((pt.clientX || r.left + r.width / 2) - r.left - d / 2) + 'px'; sp.style.top = ((pt.clientY || r.top + r.height / 2) - r.top - d / 2) + 'px';
  b.appendChild(sp);
}
function pressEnd() {
  if (!held) return;
  var b = held; held = null; b.classList.remove('is-pressed');
  Array.prototype.forEach.call(b.querySelectorAll('.ripple'), function (sp) {
    sp.classList.add('out'); sp.addEventListener('animationend', function () { if (sp.parentNode) sp.parentNode.removeChild(sp); });
    setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 800);
  });
}
if (window.PointerEvent) {
  document.addEventListener('pointerdown', pressStart, false);
  ['pointerup', 'pointercancel', 'dragend'].forEach(function (n) { document.addEventListener(n, pressEnd, false); });
  window.addEventListener('blur', pressEnd, false);
} else {
  document.addEventListener('touchstart', pressStart, false); document.addEventListener('mousedown', pressStart, false);
  ['touchend', 'touchcancel', 'mouseup'].forEach(function (n) { document.addEventListener(n, pressEnd, false); });
}
/* iOS solo activa el estado "apretado" si la página escucha el toque */
document.addEventListener('touchstart', function () {}, { passive: true });

render(LIVE);

/* =====================================================================
   ADMINISTRACIÓN — solo aparece para quien tiene permiso de edición
   sobre esta página (lo decide la plataforma, no la página).
   ===================================================================== */
var draft = null, dirty = false, panel = null, bar = null, tab = 'viajes', saving = false;
var SRV = !window.claude && /^https?:$/.test(location.protocol), CSRF = '', okMsg = '';
var openIds = {}, msgState = null, armedTimer = null, saveT = null, pendingUp = null;

function getP(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
function setP(o, p, v) { var k = p.split('.'), last = k.pop(); var t = k.reduce(function (a, x) { return a[x]; }, o); t[last] = v; }
function stashDraft() { try { sessionStorage.setItem('stella-draft', JSON.stringify(draft)); } catch (e) {} }
function markDirty() { dirty = true; clearTimeout(saveT); saveT = setTimeout(stashDraft, 1000); }
/* Aviso del navegador si se cierra o recarga con cambios sin publicar */
window.addEventListener('beforeunload', function (e) { if (dirty && draft) { e.preventDefault(); e.returnValue = ''; return ''; } });

function buildDoc(s) {
  var json = JSON.stringify(s).replace(/</g, '\\u003c');
  return '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>' + RESET + '</style></head><body>\n' +
    '<title>Stella Turismo</title>\n' + FONTS + '\n<style id="main-css">' + $('main-css').textContent + '</style>\n<div id="app"></div>\n' +
    '<script type="application/json" id="stella-state">' + json + '<\/script>\n' +
    '<script type="text/template" id="stella-shell">' + $('stella-shell').textContent + '<\/script>\n' +
    '<script id="stella-js">' + $('stella-js').textContent + '<\/script>\n</body></html>';
}

function F(label, path, o) {
  o = o || {}; var v = getP(draft, path), id = 'f-' + path.replace(/\./g, '-');
  var hint = o.hint ? '<small id="' + id + '-h">' + esc(o.hint) + '</small>' : '';
  var d = o.hint ? ' aria-describedby="' + id + '-h"' : '';
  if (o.type === 'bool') return '<div class="adm-f"><label class="adm-check"><input type="checkbox" data-f="' + path + '" data-t="bool"' + (v ? ' checked' : '') + '> ' + esc(label) + '</label>' + hint + '</div>';
  var ctl;
  if (o.type === 'area') ctl = '<textarea id="' + id + '" name="' + id + '" autocomplete="off" data-f="' + path + '" data-t="text" rows="' + (o.rows || 4) + '"' + (o.ph ? ' placeholder="' + esc(String(o.ph).replace(/[.…]*$/, '…')) + '"' : '') + d + '>' + esc(v) + '</textarea>';
  else if (o.type === 'lines') ctl = '<textarea id="' + id + '" name="' + id + '" autocomplete="off" data-f="' + path + '" data-t="lines" rows="' + (o.rows || 5) + '"' + d + '>' + esc((v || []).join('\n')) + '</textarea>';
  else if (o.type === 'select') ctl = '<select id="' + id + '" name="' + id + '" data-f="' + path + '" data-t="' + (o.num ? 'num' : 'text') + '"' + d + '>' + o.options.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(v) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>';
  else {
    /* Teléfono y enlaces con el teclado justo en el celular; sin autocompletar del navegador; ejemplos terminan en "…" */
    var kind = /whatsapp/i.test(path) ? 'tel' : /^site\.social\./.test(path) ? 'url' : 'text';
    var ph = o.ph ? String(o.ph).replace(/[.…]*$/, '…') : '';
    ctl = '<input type="' + kind + '" id="' + id + '" name="' + id + '" autocomplete="off"' + (kind === 'text' ? '' : ' spellcheck="false" inputmode="' + kind + '"') +
      ' data-f="' + path + '" data-t="text" value="' + esc(v) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + d + '>';
  }
  return '<div class="adm-f"><label for="' + id + '">' + esc(label) + '</label>' + ctl + hint + '</div>';
}
function IMG(label, path, o) {
  o = o || {}; var v = getP(draft, path);
  return '<div class="adm-f"><span class="lbl">' + esc(label) + '</span><div class="adm-imgrow">' +
    (v ? '<img class="adm-preview' + (o.dark ? ' dark' : '') + (o.flyer ? ' flyer' : '') + '" src="' + esc(v) + '" alt="Imagen actual: ' + esc(label) + '">' : '<div class="adm-empty">Sin imagen</div>') +
    '<div style="display:grid;gap:.5rem"><button type="button" class="adm-btn primary" data-act="upload" data-path="' + path + '" data-kind="' + (o.kind || 'flyer') + '">' + (v ? 'Cambiar imagen' : 'Subir imagen') + '</button>' +
    (v && o.removable ? '<button type="button" class="adm-btn" data-act="img-clear" data-path="' + path + '">Quitar imagen</button>' : '') + '</div></div>' +
    (o.hint ? '<small>' + esc(o.hint) + '</small>' : '') + '</div>';
}

function catName(id) { var n = ''; draft.categories.forEach(function (c) { if (c.id === id) n = c.name; }); return n ? n + ' · ' : ''; }
function tripForm(t, i) {
  var p = 'trips.' + i + '.';
  return '<details class="adm-card" data-id="' + t.id + '"' + (openIds[t.id] ? ' open' : '') + '><summary>' +
    (tripPhoto(t) ? '<img class="adm-thumb" src="' + esc(tripPhoto(t)) + '" alt="">' : '<span class="adm-thumb"></span>') +
    '<span class="adm-sum"><strong>' + esc(t.title || 'Viaje sin título') + '</strong><span>' + esc(catName(t.cat)) + esc(t.date || 'Sin fecha') + ' · ' + esc(t.price || 'Sin precio') + '</span></span>' +
    (t.visible === false ? '<span class="adm-tag">Oculto</span>' : '') +
    '<span class="adm-mini"><button type="button" data-act="trip-up" data-i="' + i + '" aria-label="Subir este viaje"' + (i === 0 ? ' disabled' : '') + '>↑</button><button type="button" data-act="trip-down" data-i="' + i + '" aria-label="Bajar este viaje"' + (i === draft.trips.length - 1 ? ' disabled' : '') + '>↓</button></span></summary>' +
    '<div class="adm-form">' +
    F('Mostrar este viaje en la página', p + 'visible', { type: 'bool', hint: 'Si lo desmarcás, el viaje se oculta pero no se borra.' }) +
    (draft.categories.length ? F('Categoría (en qué cuadrado se muestra)', p + 'cat', { type: 'select', options: draft.categories.map(function (c) { return [c.id, c.name || 'Sin nombre']; }), hint: 'Los cuadrados se editan en la pestaña “Categorías”.' }) : '') +
    '<div class="adm-grid">' + F('Nombre del viaje', p + 'title') + F('Subtítulo', p + 'meta', { ph: 'Ej: Excursión de un día · Ritmo libre' }) + '</div>' +
    '<div class="adm-grid">' + F('Fecha de salida', p + 'date', { ph: 'Ej: Sale el 25 de octubre', hint: 'Aparece en la franja verde de la foto.' }) +
    F('Cartel de la foto (opcional)', p + 'status', { ph: 'Ej: ¡Últimos lugares!', hint: 'Podés usar un emoji. Dejalo vacío para no mostrar cartel.' }) +
    F('Color del cartel', p + 'statusStyle', { type: 'select', options: [['warm', 'Naranja (llama la atención)'], ['blue', 'Azul (informativo)']] }) + '</div>' +
    '<div class="adm-grid">' + F('Transporte (se ve en la tarjeta)', p + 'transport', { ph: 'Ej: Bus semi cama' }) +
    F('Duración (se ve en la tarjeta)', p + 'duration', { ph: 'Ej: 4 días · 3 noches' }) + '</div>' +
    IMG('Foto de la tarjeta', p + 'photo', { kind: 'photo', removable: true, hint: 'Una foto linda del destino, sin textos. Si no ponés foto se usa el folleto.' }) +
    F('Ocultar el nombre, el precio y los datos que van encima de la foto', p + 'hideInfo', { type: 'bool', hint: 'Marcalo si el folleto ya trae el nombre del viaje escrito. La tarjeta muestra la imagen limpia, y el precio y los datos se siguen viendo al tocar “Ver detalles”.' }) +
    IMG('Folleto del viaje (opcional)', p + 'img', { flyer: true, removable: true, hint: 'Se ve completo al tocar “Ver folleto completo” en el detalle del viaje.' }) +
    F('Salidas desde', p + 'salidas', { ph: 'Ej: Morón, Liniers, Obelisco' }) +
    F('Qué incluye (una línea por cada ítem)', p + 'incluye', { type: 'lines', rows: 5 }) +
    F('Aclaración (opcional)', p + 'note', { type: 'area', rows: 2, ph: 'Ej: No incluye gastronomía.' }) +
    '<div class="adm-grid">' + F('Precio', p + 'price', { ph: 'Ej: $ 35.000' }) + F('Texto sobre el precio', p + 'priceLabel', { ph: 'Ej: Efectivo / Transferencia' }) +
    F('Precio de lista (tachado, opcional)', p + 'listPrice', { ph: 'Ej: $ 245.000' }) + F('Cuotas / tarjeta (opcional)', p + 'cuotas', { ph: 'Ej: Consultar pago en cuotas' }) + '</div>' +
    F('Nombre del viaje en el mensaje de WhatsApp', p + 'waName', { hint: 'Es lo que se escribe solo cuando el cliente toca “Reservar”. Si lo dejás vacío se usa el nombre del viaje.' }) +
    '<div><button type="button" class="adm-btn danger" data-act="trip-del" data-i="' + i + '">Eliminar este viaje</button></div></div></details>';
}
function catForm(c, i) {
  var p = 'categories.' + i + '.', n = draft.trips.filter(function (t) { return t.cat === c.id; }).length;
  return '<details class="adm-card" data-id="' + c.id + '"' + (openIds[c.id] ? ' open' : '') + '><summary>' +
    '<span class="cat-swatch tone-' + esc(c.tone || 'azul') + '">' + catSvg(c.icon) + '</span>' +
    '<span class="adm-sum"><strong>' + esc(c.name || 'Sin nombre') + '</strong><span>' + n + (n === 1 ? ' viaje' : ' viajes') + ' en esta categoría</span></span>' +
    (c.visible === false ? '<span class="adm-tag">Oculta</span>' : '') +
    '<span class="adm-mini"><button type="button" data-act="cat-up" data-i="' + i + '" aria-label="Mover esta categoría antes"' + (i === 0 ? ' disabled' : '') + '>↑</button><button type="button" data-act="cat-down" data-i="' + i + '" aria-label="Mover esta categoría después"' + (i === draft.categories.length - 1 ? ' disabled' : '') + '>↓</button></span></summary>' +
    '<div class="adm-form">' +
    F('Mostrar esta categoría en la página', p + 'visible', { type: 'bool', hint: 'Si la ocultás, sus viajes dejan de verse pero no se borran.' }) +
    '<div class="adm-grid">' + F('Nombre del cuadrado', p + 'name', { ph: 'Ej: Nacionales' }) + F('Texto corto (opcional)', p + 'tagline', { ph: 'Ej: Escapadas por Argentina', hint: 'Se ve en el cuadrado y arriba de los viajes.' }) + '</div>' +
    '<div class="adm-grid">' + F('Ícono', p + 'icon', { type: 'select', options: CAT_ICONS }) + F('Color', p + 'tone', { type: 'select', options: CAT_TONES }) + '</div>' +
    IMG('Foto de fondo del cuadrado (opcional)', p + 'img', { kind: 'cover', removable: true, hint: 'Si no ponés foto, el cuadrado usa el color y el ícono elegidos.' }) +
    '<div><button type="button" class="adm-btn danger" data-act="cat-del" data-i="' + i + '">Eliminar esta categoría</button></div></div></details>';
}
function revForm(r, i) {
  var p = 'reviews.' + i + '.';
  return '<details class="adm-card" data-id="' + r.id + '"' + (openIds[r.id] ? ' open' : '') + '><summary>' +
    '<span class="adm-sum"><strong>' + esc(r.name || 'Sin nombre') + '</strong><span>' + esc(String(r.text || '').slice(0, 70)) + (String(r.text || '').length > 70 ? '…' : '') + '</span></span>' +
    (r.visible ? '' : '<span class="adm-tag">No publicada</span>') +
    '<span class="adm-mini"><button type="button" data-act="rev-up" data-i="' + i + '" aria-label="Subir esta reseña"' + (i === 0 ? ' disabled' : '') + '>↑</button><button type="button" data-act="rev-down" data-i="' + i + '" aria-label="Bajar esta reseña"' + (i === draft.reviews.length - 1 ? ' disabled' : '') + '>↓</button></span></summary>' +
    '<div class="adm-form">' +
    F('Publicar esta reseña en la página', p + 'visible', { type: 'bool', hint: 'Publicá solo opiniones reales de pasajeros, con su permiso.' }) +
    F('Opinión', p + 'text', { type: 'area', rows: 4 }) +
    '<div class="adm-grid">' + F('Nombre del pasajero', p + 'name') + F('Datos (edad, barrio, viaje)', p + 'detail', { ph: 'Ej: 58 años · Villa Urquiza (Salida a Tigre)' }) +
    F('Estrellas', p + 'stars', { type: 'select', num: true, options: [[5, '5 estrellas'], [4, '4 estrellas'], [3, '3 estrellas'], [2, '2 estrellas'], [1, '1 estrella']] }) + '</div>' +
    F('Mostrar la insignia “Verificado”', p + 'verified', { type: 'bool', hint: 'Activala solo si comprobaste que la persona viajó con ustedes.' }) +
    '<div><button type="button" class="adm-btn danger" data-act="rev-del" data-i="' + i + '">Eliminar esta reseña</button></div></div></details>';
}

function panelBody() {
  var h = '';
  if (tab === 'viajes') {
    h += '<p class="adm-intro">Tocá un viaje para editarlo. Con las flechas ↑ ↓ cambiás el orden en que aparecen en la página.</p>';
    h += draft.trips.map(tripForm).join('') || '<div class="adm-empty">Todavía no hay viajes.</div>';
    h += '<div><button type="button" class="adm-btn primary" data-act="trip-add">+ Agregar un viaje</button></div>';
  } else if (tab === 'categorias') {
    h += '<p class="adm-intro">Son los cuadrados que se ven en la página arriba de los viajes (por ejemplo “Nacionales” e “Internacionales”). Podés agregar, quitar, renombrar y cambiarles el ícono, el color o la foto. Cada viaje se asigna a una categoría desde la pestaña “Viajes”.</p>';
    h += draft.categories.map(catForm).join('') || '<div class="adm-empty">No hay categorías: la página muestra todos los viajes juntos, sin cuadrados.</div>';
    h += '<div><button type="button" class="adm-btn primary" data-act="cat-add">+ Agregar una categoría</button></div>';
  } else if (tab === 'resenas') {
    h += '<p class="adm-intro">Las reseñas aparecen en la sección “Nosotros”. Solo se muestran las que estén marcadas como publicadas; si no hay ninguna publicada, la sección se oculta sola.</p>';
    h += draft.reviews.map(revForm).join('') || '<div class="adm-empty">Todavía no hay reseñas.</div>';
    h += '<div><button type="button" class="adm-btn primary" data-act="rev-add">+ Agregar una reseña</button></div>';
  } else if (tab === 'imagenes') {
    h += '<p class="adm-intro">Subí imágenes desde tu computadora o celular. Se achican solas para que la página cargue rápido.</p>';
    h += '<div class="adm-card"><div class="adm-form">' +
      IMG('Logo horizontal (encabezado, modo claro)', 'logos.claro', { kind: 'logo', hint: 'Mejor si tiene fondo blanco.' }) +
      IMG('Logo horizontal (encabezado, modo oscuro)', 'logos.oscuro', { kind: 'logo', dark: true, hint: 'Versión con letras claras y fondo transparente.' }) +
      IMG('Logo circular (portada y pie de página)', 'logos.circulo', { kind: 'logo' }) +
      IMG('Foto del equipo (sección Nosotros)', 'logos.equipo', { kind: 'photo', removable: true, hint: 'Si no hay foto, esa parte no se muestra.' }) + '</div></div>';
  } else {
    var S = 'site.';
    h += '<p class="adm-intro">Datos generales que se repiten en distintas partes de la página.</p>';
    h += '<div class="adm-card"><div class="adm-form"><h3 style="font-size:1.3rem">Horario de atención</h3>' +
      '<div class="adm-grid">' + F('Días de atención', S + 'hoursDays', { ph: 'Lunes a viernes' }) + F('Horario', S + 'hoursTime', { ph: 'de 9 a 18 hs' }) + '</div>' +
      '<p class="adm-intro" style="margin:0">Se muestra en “Cómo reservar”, en “Contacto” y en el pie de la página. Ejemplo: “Lunes a viernes” y “de 9 a 18 hs”.</p></div></div>' +
      '<div class="adm-card"><div class="adm-form">' +
      F('Título de la portada', S + 'heroTitle') + F('Texto de la portada', S + 'heroLead', { type: 'area', rows: 3 }) +
      '<div class="adm-grid">' + F('WhatsApp para reservas', S + 'whatsapp', { ph: '+54 9 11 5489-5675', hint: 'Con código de país. A este número llegan todas las reservas.' }) +
      '</div>' +
      '<div class="adm-grid">' + F('Facebook (enlace)', S + 'social.fb', { ph: 'https://facebook.com/tu-pagina' }) + F('Instagram (enlace)', S + 'social.ig', { ph: 'https://instagram.com/tu-usuario' }) + F('TikTok (enlace)', S + 'social.tk', { ph: 'https://tiktok.com/@tu-usuario' }) + '</div>' +
      '<p class="adm-intro" style="margin:0">Las redes sin enlace no se muestran.</p>' +
      F('Sellos del pie de página (uno por línea)', S + 'legalBadges', { type: 'lines', rows: 4, hint: 'Ej: número de legajo de agencia, habilitaciones, etc. Escribí solo datos reales.' }) +
      F('Datos legales del pie (uno por línea)', S + 'legalLines', { type: 'lines', rows: 4, hint: 'Ej: razón social, CUIT, registro oficial.' }) + '</div></div>';
  }
  return h;
}

function paintPanel() {
  if (!panel) return;
  var body = panel.querySelector('.adm-body'), keep = panel.scrollTop, oldTabs = panel.querySelector('.adm-tabs'), keepX = oldTabs ? oldTabs.scrollLeft : 0;
  var tabs = [['viajes', 'Viajes'], ['categorias', 'Categorías'], ['resenas', 'Reseñas'], ['imagenes', 'Logo e imágenes'], ['datos', 'Datos del sitio']];
  var kb = Math.round(buildDoc(draft).length / 1024);
  panel.innerHTML = '<div class="adm-head"><div class="adm-head-in"><h2>Administrar<span class="adm-h-long"> Stella Turismo</span></h2><div class="adm-actions">' +
    '<button type="button" class="btn btn-ghost" data-act="preview">Ver cómo queda</button>' +
    '<button type="button" class="btn btn-brand' + (saving ? ' is-loading' : '') + '" data-act="publish"' + (saving ? ' disabled' : '') + '>' + (saving ? 'Publicando…' : 'Guardar y publicar') + '</button></div>' +
    '<div class="adm-exit"><button type="button" class="btn btn-ghost" data-act="close">Cerrar</button>' +
    (SRV ? '<button type="button" class="btn btn-ghost" data-act="logout">Salir</button>' : '') + '</div></div>' +
    '<div class="adm-tabs" role="tablist" aria-label="Secciones del panel">' + tabs.map(function (x) { return '<button type="button" role="tab" class="adm-tab" data-act="tab" data-tab="' + x[0] + '" aria-selected="' + (tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
    '<div class="adm-body">' + (msgState ? '<div class="adm-msg ' + msgState.k + '" role="status">' + esc(msgState.t) + '</div>' : '') +
    '<div id="adm-site" role="status">' + siteHTML() + '</div>' + panelBody() +
    '<p class="adm-size">Tamaño de la página: ' + (kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : kb + ' KB') + (kb > 12000 ? ' — está llegando al límite, usá imágenes más chicas.' : '') + '</p></div>';
  panel.scrollTop = keep;
  // Pestañas deslizables: mantiene dónde estaban y asegura que la elegida se vea entera
  var tb = panel.querySelector('.adm-tabs'), cur = tb && tb.querySelector('[aria-selected="true"]');
  if (tb) {
    tb.scrollLeft = keepX;
    if (cur && (cur.offsetLeft < tb.scrollLeft || cur.offsetLeft + cur.offsetWidth > tb.scrollLeft + tb.clientWidth)) tb.scrollLeft = cur.offsetLeft - (tb.clientWidth - cur.offsetWidth) / 2;
    var atEnd = function () { tb.classList.toggle('at-end', tb.scrollLeft + tb.clientWidth >= tb.scrollWidth - 4); };
    tb.addEventListener('scroll', atEnd, { passive: true }); atEnd();
  }
}
function msg(t, k) { msgState = t ? { t: t, k: k || 'ok' } : null; }

function ensureDraft() { if (!draft) { draft = clone(LIVE); dirty = false; } }
function openPanel() {
  ensureDraft();
  if (!panel) { panel = document.createElement('div'); panel.className = 'adm-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Administrar la página'); document.body.appendChild(panel); wirePanel(); }
  if (bar) bar.hidden = true; fab.hidden = true; panel.hidden = false; paintPanel();
  var h = panel.querySelector('.adm-head h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
}
function closePanel() { panel.hidden = true; if (!bar || bar.hidden) fab.hidden = false; }
function discard() { draft = null; dirty = false; msg(null); try { sessionStorage.removeItem('stella-draft'); } catch (e) {} if (panel) panel.hidden = true; if (bar) bar.hidden = true; fab.hidden = false; render(LIVE); }
function showBar() {
  if (!bar) { bar = document.createElement('div'); bar.className = 'adm-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Vista previa de cambios'); document.body.appendChild(bar);
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (!b) return; var a = b.getAttribute('data-act'); if (a === 'edit') openPanel(); else if (a === 'publish') doPublish(); else if (a === 'discard') discard(); }); }
  bar.innerHTML = '<span>Vista previa: estos cambios todavía no están publicados.</span><button type="button" class="btn btn-ghost" data-act="edit">Seguir editando</button><button type="button" class="btn btn-wa" data-act="publish">Guardar y publicar</button><button type="button" class="btn btn-ghost" data-act="discard">Descartar cambios</button>';
  bar.hidden = false; fab.hidden = true;
}

function compress(file, kind) {
  return new Promise(function (res, rej) {
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var mx = kind === 'logo' ? 900 : (kind === 'photo' ? 1200 : (kind === 'cover' ? 800 : 1000)), w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, mx / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      var x = c.getContext('2d'); var out;
      if (kind === 'logo') { x.drawImage(im, 0, 0, c.width, c.height); out = c.toDataURL('image/webp', 0.9); if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/png'); }
      else { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', 0.8); }
      URL.revokeObjectURL(url); res(out);
    };
    im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('No se pudo leer la imagen')); };
    im.src = url;
  });
}

function wirePanel() {
  var fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.hidden = true; panel.parentNode.appendChild(fi);
  fi.addEventListener('change', function () {
    var f = fi.files && fi.files[0]; fi.value = ''; if (!f || !pendingUp) return; var pu = pendingUp; pendingUp = null;
    if (!/^image\//.test(f.type)) { msg('Ese archivo no es una imagen. Probá con JPG, PNG o WebP.', 'err'); paintPanel(); return; }
    compress(f, pu.kind).then(function (d) { setP(draft, pu.path, d); markDirty(); msg('Imagen cargada. Recordá tocar “Guardar y publicar”.', 'ok'); snap(); paintPanel(); }, function (e) { msg(e.message, 'err'); paintPanel(); });
  });
  panel.addEventListener('input', fieldChange); panel.addEventListener('change', fieldChange);
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return; e.preventDefault();
    var a = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
    if (a === 'tab') { snap(); tab = b.getAttribute('data-tab'); msg(null); panel.scrollTop = 0; paintPanel(); }
    else if (a === 'close') { if (dirty && !b.hasAttribute('data-armed')) { b.setAttribute('data-armed', '1'); b.textContent = 'Hay cambios sin publicar: tocá de nuevo para salir'; clearTimeout(armedTimer); armedTimer = setTimeout(function () { b.removeAttribute('data-armed'); b.textContent = 'Cerrar'; }, 5000); } else discard(); }
    else if (a === 'preview') { snap(); render(draft); closePanel(); showBar(); }
    else if (a === 'publish') doPublish();
    else if (a === 'site-update') siteUpdate();
    else if (a === 'site-reload') { if (dirty) stashDraft(); dirty = false; location.reload(); }
    else if (a === 'logout') { if (dirty && !b.hasAttribute('data-armed')) { b.setAttribute('data-armed', '1'); b.textContent = 'Hay cambios sin publicar: tocá de nuevo para salir'; return; } srvLogout(); }
    else if (a === 'upload') { pendingUp = { path: b.getAttribute('data-path'), kind: b.getAttribute('data-kind') }; panel.parentNode.querySelector('input[type=file]').click(); }
    else if (a === 'img-clear') { setP(draft, b.getAttribute('data-path'), ''); markDirty(); snap(); paintPanel(); }
    else if (/^(trip|rev|cat)-/.test(a)) listAct(a, i, b);
  });
}
function snap() { panel.querySelectorAll('details.adm-card').forEach(function (d) { openIds[d.getAttribute('data-id')] = d.open; }); }
function fieldChange(e) {
  var el = e.target.closest && e.target.closest('[data-f]'); if (!el) return; var t = el.getAttribute('data-t'), v;
  if (t === 'bool') v = el.checked; else if (t === 'num') v = +el.value; else if (t === 'lines') v = el.value.split('\n'); else v = el.value;
  setP(draft, el.getAttribute('data-f'), v); markDirty();
  var box = el.closest('.adm-f'); if (box) box.classList.add('touched');
  if (el.type === 'checkbox' || el.tagName === 'SELECT') { snap(); paintPanel(); }
}
function listAct(a, i, b) {
  var pre = a.split('-')[0], kind = pre === 'trip' ? 'trips' : pre === 'cat' ? 'categories' : 'reviews', arr = draft[kind], op = a.split('-')[1];
  var LABEL = { trips: 'Eliminar este viaje', categories: 'Eliminar esta categoría', reviews: 'Eliminar esta reseña' };
  snap();
  if (op === 'add') {
    var id = (kind === 'trips' ? 't' : kind === 'categories' ? 'c' : 'r') + Date.now().toString(36);
    var firstCat = draft.categories[0] ? draft.categories[0].id : '';
    if (kind === 'trips') arr.push({ id: id, visible: true, cat: firstCat, title: 'Nuevo viaje', meta: '', date: '', status: '', statusStyle: 'warm', img: '', photo: '', transport: '', duration: '', salidas: '', incluye: [''], note: '', price: '', priceLabel: 'Efectivo / Transferencia', listPrice: '', cuotas: '', waName: '' });
    else if (kind === 'categories') arr.push({ id: id, visible: true, name: 'Nueva categoría', tagline: '', icon: 'star', tone: 'naranja', img: '' });
    else arr.push({ id: id, visible: false, text: '', name: '', detail: '', stars: 5, verified: false });
    openIds[id] = true;
  } else if (op === 'del') {
    if (!b.hasAttribute('data-armed')) { b.setAttribute('data-armed', '1'); b.textContent = 'Tocá de nuevo para eliminar'; clearTimeout(armedTimer); armedTimer = setTimeout(function () { b.removeAttribute('data-armed'); b.textContent = LABEL[kind]; }, 4000); return; }
    var gone = arr.splice(i, 1)[0];
    if (kind === 'categories') {
      var dest = draft.categories[0], moved = 0;
      draft.trips.forEach(function (t) { if (t.cat === gone.id) { t.cat = dest ? dest.id : ''; moved++; } });
      if (moved) msg(dest ? 'Categoría eliminada. Sus ' + moved + ' viaje(s) pasaron a “' + dest.name + '”: podés cambiarlos desde la pestaña Viajes.' : 'Categoría eliminada.', 'ok');
    }
  } else if (op === 'up' && i > 0) { var x = arr[i]; arr[i] = arr[i - 1]; arr[i - 1] = x; }
  else if (op === 'down' && i < arr.length - 1) { var y = arr[i]; arr[i] = arr[i + 1]; arr[i + 1] = y; }
  markDirty(); paintPanel();
}

function doPublish() {
  if (saving) return; saving = true; msg('Publicando los cambios…', 'ok'); if (panel && !panel.hidden) { snap(); paintPanel(); }
  var html; try { ensureCats(draft); html = buildDoc(draft); } catch (e) { saving = false; msg('No se pudo preparar la página.', 'err'); openPanel(); return; }
  stashDraft();
  (SRV ? srvPublish() : Promise.resolve(window.claude && window.claude.use('artifact')).then(function (art) {
    if (!art) throw { code: 'not_granted' };
    return art.publish(html);
  })).then(function () {
    try { sessionStorage.removeItem('stella-draft'); } catch (e) {}
    dirty = false; msg(okMsg || '¡Listo! La página se está actualizando con tus cambios.', 'ok'); okMsg = ''; saving = false;
    if (PAGES) { site = null; clearTimeout(siteT); siteT = setTimeout(checkSite, 20000); }
    if (panel && !panel.hidden) paintPanel();
  }, function (err) {
    saving = false; var c = err && err.code, t;
    if (c === 'conflict' && SRV) { t = 'No se pudo publicar porque la página cambió mientras editabas (puede que otra persona haya publicado, o que la página todavía no muestre los últimos cambios). Tus cambios quedaron guardados en este navegador. Mirá el aviso de abajo; si no aparece ninguno, esperá 2 minutos, recargá la página y volvé a abrir el panel.'; checkSite(); }
    else if (c === 'conflict') t = 'Otra persona publicó cambios mientras editabas, así que la página se va a recargar con la última versión. Tus cambios quedaron guardados como borrador en este navegador: al volver a entrar podés recuperarlos.';
    else if (c === 'not_writer' || c === 'not_granted' || c === 'consent_required' || c === 'capability_disabled' || c === 'not_declared') t = 'Tu cuenta no tiene permiso para publicar cambios. Pedile a quien administra la página que te agregue como editor desde el botón “Compartir”.';
    else if (c === 'too_large') t = 'La página quedó demasiado pesada. Probá con imágenes más chicas o quitá alguna.';
    else if (c === 'rate_limited') t = 'Estás publicando muy seguido. Esperá un momento y volvé a intentar.';
    else if (c === 'auth') t = 'Tu sesión se cerró por seguridad. Tus cambios quedaron guardados en este navegador: entrá de nuevo en ' + location.origin + '/admin y vas a poder publicarlos.';
    else if (err && err.text) t = err.text;
    else t = 'No se pudo publicar. Probá de nuevo en un momento.';
    msg(t, 'err'); openPanel();
  });
}

/* Botón flotante y detección de permisos */
var fab = document.createElement('button'); fab.type = 'button'; fab.className = 'adm-fab'; fab.hidden = true;
fab.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>Administrar página';
fab.addEventListener('click', openPanel); document.body.appendChild(fab);

function enableAdmin() {
  fab.hidden = false;
  var st = null; try { st = JSON.parse(sessionStorage.getItem('stella-draft') || 'null'); } catch (e) {}
  if (st && JSON.stringify(st) !== JSON.stringify(LIVE)) {
    draft = ensureCats(st); dirty = true;
    if (typeof st.rev === 'string' && typeof LIVE.rev === 'string' && st.rev !== LIVE.rev) msg('Encontramos cambios sin publicar de tu sesión anterior, pero se hicieron sobre una versión vieja de la página y no se pueden publicar (borrarían lo que se publicó después). Fijate qué habías cambiado, tocá “Cerrar” dos veces para descartarlos y volvé a hacerlos.', 'err');
    else msg('Encontramos cambios sin publicar de tu sesión anterior. Podés seguir editándolos o descartarlos con “Cerrar”.', 'ok');
  } else { try { sessionStorage.removeItem('stella-draft'); } catch (e) {} }
}
/* Con servidor propio (server/app.py): la sesión se abre en /admin y acá solo se confirma. */
function srvPublish() {
  return fetch('/api/publicar', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': CSRF }, body: JSON.stringify(draft) })
    .then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw { code: j.code || (r.status === 401 ? 'auth' : r.status === 413 ? 'too_large' : ''), text: j.error };
        draft.rev = j.rev; okMsg = j.mensaje || ''; LIVE = ensureCats(clone(draft));
      });
    });
}
/* ---- ¿La página pública muestra lo último que se guardó? ----
   Solo con GitHub Pages + Worker (ahí rev es el identificador de git de state.json). Si GitHub falla al armar la página,
   lo guardado y lo publicado quedan distintos y todo intento de publicar da "conflicto": este aviso lo explica y ofrece arreglarlo. */
var PAGE_REV = LIVE.rev, PAGES = SRV && typeof PAGE_REV === 'string' && /^[0-9a-f]{40}$/.test(PAGE_REV);
var site = null, siteT = null, siteAsked = 0, siteBusy = false;
function siteHTML() {
  if (!site) return '';
  var btn = site.btn === 'update' ? '<button type="button" class="btn btn-brand' + (siteBusy ? ' is-loading' : '') + '" data-act="site-update"' + (siteBusy ? ' disabled' : '') + '>' + (siteBusy ? 'Pidiendo…' : 'Actualizar la página') + '</button>'
    : site.btn === 'reload' ? '<button type="button" class="btn btn-brand" data-act="site-reload">Recargar la página</button>' : '';
  return '<div class="adm-msg adm-site ' + site.k + '"><p>' + esc(site.t) + '</p>' + btn + '</div>';
}
function setSite(v) {
  site = v; var box = panel && document.getElementById('adm-site');
  if (box) box.innerHTML = siteHTML();
}
function getJSON(u) {
  return fetch(u, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
}
function checkSite() {
  if (!PAGES) return;
  clearTimeout(siteT);
  Promise.all([getJSON('/api/estado'), getJSON('/version.json?t=' + Date.now())]).then(function (r) {
    var st = r[0], pub = r[1] && r[1].rev;
    if (!st || !st.rev) { setSite(null); return; } // panel sin actualizar o sin conexión: no se muestra nada
    var want = st.rev, mine = draft ? draft.rev : PAGE_REV, again = function () { siteT = setTimeout(checkSite, 30000); };
    if (pub === want || (!pub && PAGE_REV === want)) { // la página pública está al día
      if (mine !== want && site && site.k.indexOf('wait') >= 0) setSite({ k: 'ok', btn: 'reload', t: '¡Listo! La página ya está al día. Recargala para seguir haciendo cambios sobre la última versión.' });
      else if (mine !== want) setSite({ k: 'err', btn: 'reload', t: 'Hay una versión más nueva de la página que la que tenés abierta. Recargá la página antes de hacer cambios (si ya habías cambiado algo, vas a tener que volver a hacerlo).' });
      else if (site && site.k.indexOf('wait') >= 0) setSite({ k: 'ok', t: '¡Listo! La página ya muestra los últimos cambios.' });
      else setSite(null);
      return;
    }
    var d = st.deploy, now = Date.now();
    var busy = d && d.estado && d.estado !== 'completed';
    var failed = d && d.estado === 'completed' && d.resultado && d.resultado !== 'success' && Date.parse(d.fecha) >= Date.parse(st.fecha || 0);
    var recent = (st.fecha && now - Date.parse(st.fecha) < 4 * 60000) || now - siteAsked < 5 * 60000;
    if (busy || (recent && !failed)) { setSite({ k: 'ok wait', t: 'La página se está actualizando con los últimos cambios. Puede tardar 1 o 2 minutos; esto se revisa solo.' }); again(); }
    else setSite({ k: 'err', btn: 'update', t: 'La página que ven tus clientes no está mostrando los últimos cambios guardados (GitHub no terminó de actualizarla). Tocá “Actualizar la página”: en 1 o 2 minutos se pone al día y después vas a poder publicar sin problemas.' });
  });
}
function siteUpdate() {
  if (siteBusy) return; siteBusy = true; setSite(site);
  fetch('/api/actualizar', { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-Token': CSRF } })
    .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw j; return j; }); })
    .then(function (j) {
      siteBusy = false; siteAsked = Date.now();
      setSite({ k: 'ok wait', t: j.mensaje || 'La página se está actualizando. En 1 o 2 minutos se ven los últimos cambios.' });
      clearTimeout(siteT); siteT = setTimeout(checkSite, 30000);
    }, function (j) {
      siteBusy = false;
      setSite({ k: 'err', btn: 'update', t: (j && j.code === 'auth') ? 'Tu sesión se cerró. Entrá de nuevo en ' + location.origin + '/admin.' : ((j && j.error) || 'No se pudo pedir la actualización. Probá de nuevo en unos minutos.') });
    });
}
function srvLogout() {
  fetch('/api/logout', { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-Token': CSRF } })
    .then(function () { dirty = false; location.replace('/'); }, function () { location.replace('/'); });
}
if (SRV) {
  if (/(^|;\s*)stella_admin=1/.test(document.cookie)) {
    fetch('/api/me', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.csrf) { CSRF = j.csrf; enableAdmin(); checkSite(); }
    }, function () {});
  }
} else try {
  Promise.resolve(window.claude && window.claude.use('user')).then(function (u) {
    if (u && typeof u.canEdit === 'function' && u.canEdit()) enableAdmin();
  }, function () {});
} catch (e) {}
/* Estadísticas: Google Analytics 4 y Microsoft Clarity (códigos en site.analytics).
   No se cargan en el entorno de Claude, en vista previa, ni para quien entró al panel (así no se cuentan ni graban las ediciones). */
(function () {
  var a = (LIVE.site && LIVE.site.analytics) || {};
  if (window.claude || IN_FRAME || !/^https?:$/.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  if (/(^|;\s*)stella_admin=1/.test(document.cookie)) return;
  function add(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
  if (/^G-[A-Z0-9]{4,16}$/.test(a.ga4 || '')) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', a.ga4);
    add('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(a.ga4));
  }
  if (/^[a-z0-9]{6,16}$/.test(a.clarity || '')) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    add('https://www.clarity.ms/tag/' + encodeURIComponent(a.clarity));
  }
})();
})();
