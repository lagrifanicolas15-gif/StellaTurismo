// Valida lo que se publica desde el panel (misma lógica que server/seguridad.py).
export class Invalid extends Error {}

const DATA_IMG = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;
const ID = /^[A-Za-z0-9_-]{1,40}$/;
const WORD = /^[a-z0-9-]{0,30}$/;
const SLUG = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/;
const URL_RX = /^https?:\/\/[^\s"<>'`\\]{1,500}$/i;
const KEY = /^[A-Za-z0-9_]{1,40}$/;
const MAX_IMG = 4 * 1024 * 1024;
const MAX_TXT = 5000;

function walk(o, path, depth) {
  if (depth > 8) throw new Invalid('Los datos tienen una forma inesperada.');
  if (Array.isArray(o)) {
    if (o.length > 400) throw new Invalid('Demasiados elementos en ' + path);
    for (const v of o) walk(v, path + '[]', depth + 1);
  } else if (o && typeof o === 'object') {
    const ks = Object.keys(o);
    if (ks.length > 60) throw new Invalid('Demasiados campos en ' + path);
    for (const k of ks) {
      if (!KEY.test(k)) throw new Invalid('Nombre de campo no válido.');
      walk(o[k], path + '.' + k, depth + 1);
    }
  } else if (typeof o === 'string') {
    if (o.startsWith('data:')) {
      if (o.length > MAX_IMG || !DATA_IMG.test(o)) throw new Invalid('Hay una imagen que no es válida o es demasiado grande (' + path + ').');
    } else if (o.length > MAX_TXT) throw new Invalid('Hay un texto demasiado largo (' + path + ').');
  } else if (!(o === null || typeof o === 'boolean' || typeof o === 'number')) {
    throw new Invalid('Tipo de dato no válido.');
  }
}

const empty = (v) => v === '' || v === null || v === undefined;
function img(v, where) {
  if (empty(v)) return;
  if (typeof v !== 'string' || !DATA_IMG.test(v)) throw new Invalid('La imagen de ' + where + ' no es válida. Subila de nuevo desde el panel.');
}
function rx(r, v, where, allowEmpty = true) {
  if (allowEmpty && empty(v)) return;
  if (typeof v !== 'string' || !r.test(v)) throw new Invalid('Valor no válido en ' + where + '.');
}
const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);

export function validateState(s) {
  if (!obj(s)) throw new Invalid('Los datos no tienen el formato esperado.');
  walk(s, 'datos', 0);
  for (const k of ['logos', 'site']) if (!obj(s[k])) throw new Invalid('Faltan datos de “' + k + '”.');
  for (const k of ['trips', 'reviews', 'categories']) if (s[k] !== undefined && !Array.isArray(s[k])) throw new Invalid('Faltan datos de “' + k + '”.');
  for (const v of Object.values(s.logos)) img(v, 'los logos');
  for (const [k, v] of Object.entries(s.site.social || {})) {
    if (!empty(v) && !(typeof v === 'string' && URL_RX.test(v.trim()))) throw new Invalid('El enlace de redes sociales “' + k + '” tiene que empezar con https://');
  }
  const an = s.site.analytics || {};
  if (!obj(an)) throw new Invalid('Datos de estadísticas no válidos.');
  rx(/^G-[A-Z0-9]{4,16}$/, an.ga4, 'el código de Google Analytics');
  rx(/^[a-z0-9]{6,16}$/, an.clarity, 'el código de Microsoft Clarity');
  for (const c of s.categories || []) {
    if (!obj(c)) throw new Invalid('Categoría no válida.');
    rx(ID, c.id, 'una categoría', false);
    rx(WORD, c.tone, 'el color de una categoría');
    rx(WORD, c.icon, 'el ícono de una categoría');
    const sl = String(c.slug || '').replace(/^\/+|\/+$/g, '');
    if (sl) rx(SLUG, sl, 'la dirección de una categoría', false);
    for (const a of c.aliases || []) rx(SLUG, String(a).replace(/^\/+|\/+$/g, ''), 'la dirección de una categoría', false);
    img(c.img, 'la categoría “' + String(c.name || '') + '”');
  }
  for (const t of s.trips || []) {
    if (!obj(t)) throw new Invalid('Viaje no válido.');
    const name = '“' + String(t.title || '').slice(0, 40) + '”';
    rx(ID, t.id, 'un viaje', false);
    rx(ID, t.cat, 'la categoría del viaje ' + name);
    if (![undefined, null, '', 'warm', 'blue'].includes(t.statusStyle)) throw new Invalid('Color de cartel no válido en ' + name + '.');
    img(t.img, 'el folleto de ' + name);
    img(t.photo, 'la foto de ' + name);
  }
  for (const r of s.reviews || []) {
    if (!obj(r)) throw new Invalid('Reseña no válida.');
    rx(ID, r.id, 'una reseña', false);
    const st = r.stars === undefined ? 5 : r.stars;
    if (typeof st !== 'number' || st < 1 || st > 5) throw new Invalid('Las estrellas tienen que ir de 1 a 5.');
  }
  return s;
}
