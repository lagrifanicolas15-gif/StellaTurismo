// Stella Turismo — panel de administración en Cloudflare Workers.
// La página pública vive en GitHub Pages; este Worker atiende solo /admin y /api/* del mismo dominio.
// Al publicar, guarda src/state.json en GitHub y GitHub Actions rearma la página sola (1–2 minutos).
import { validateState, Invalid } from './validar.js';
import { LOGIN_HTML } from './login.js';

const SESSION_HOURS = 8;
const COOKIE = '__Host-stella';
const USER_FAILS = 5;   // intentos por usuario...
const IP_FAILS = 10;    // ...y por IP, cada 15 minutos
const LOCK_SECONDS = 900;
const MAX_BODY = 40 * 1024 * 1024;

// ---------------------------------------------------------------- utilidades
const enc = new TextEncoder();
const b64 = (buf) => { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64url = (buf) => b64(buf).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s) => unb64(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}

// Formato: pbkdf2$<iteraciones>$<sal base64>$<hash base64>  (lo genera usuarios.mjs)
export async function checkPassword(pw, stored) {
  try {
    const [kind, it, salt, hash] = stored.split('$');
    if (kind !== 'pbkdf2') return false;
    const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations: +it }, key, 256);
    return safeEqual(b64(bits), hash);
  } catch (e) {
    return false;
  }
}
const DUMMY = 'pbkdf2$30000$c3RlbGxhLWR1bW15LXNhbHQ=$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...extra } });
}

function secure(resp, csp) {
  const h = new Headers(resp.headers);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('X-Frame-Options', 'DENY');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Strict-Transport-Security', 'max-age=31536000');
  h.set('Cache-Control', 'no-store');
  h.set('X-Robots-Tag', 'noindex, nofollow');
  h.set('Content-Security-Policy', csp || "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
  return new Response(resp.body, { status: resp.status, headers: h });
}

function cookies(req) {
  const out = {};
  for (const p of (req.headers.get('Cookie') || '').split(';')) {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  }
  return out;
}

function sameOrigin(req) {
  const o = req.headers.get('Origin');
  if (!o) return (req.headers.get('Sec-Fetch-Site') || 'same-origin') === 'same-origin';
  try { return new URL(o).host === new URL(req.url).host; } catch (e) { return false; }
}

// ---------------------------------------------------------------- usuarios y sesiones
const userKey = (u) => 'user:' + u;
async function getUser(env, u) {
  if (!/^[a-z0-9._-]{3,40}$/.test(u)) return null;
  const v = await env.STELLA.get(userKey(u));
  return v ? JSON.parse(v) : null;
}

async function makeSession(env, user, rec) {
  const now = Math.floor(Date.now() / 1000);
  const body = b64url(enc.encode(JSON.stringify({ u: user, v: rec.pwv || 1, iat: now, exp: now + SESSION_HOURS * 3600 })));
  return body + '.' + (await hmac(env.SESSION_SECRET, 'session|' + body));
}

async function readSession(env, req) {
  const tok = cookies(req)[COOKIE];
  if (!tok || tok.indexOf('.') < 0) return null;
  const [body, sig] = tok.split('.');
  if (!safeEqual(sig, await hmac(env.SESSION_SECRET, 'session|' + body))) return null;
  let p;
  try { p = JSON.parse(new TextDecoder().decode(fromB64url(body))); } catch (e) { return null; }
  if (!p || p.exp < Date.now() / 1000) return null;
  const rec = await getUser(env, p.u); // si borraste el usuario o le cambiaste la clave, la sesión deja de valer
  if (!rec || (rec.pwv || 1) !== p.v) return null;
  return { user: p.u, csrf: await hmac(env.SESSION_SECRET, 'csrf|' + tok) };
}

async function guard(env, req) {
  const s = await readSession(env, req);
  if (!s) return [null, json({ error: 'Tu sesión se cerró. Volvé a entrar en /admin.', code: 'auth' }, 401)];
  if (!sameOrigin(req) || !safeEqual(req.headers.get('X-CSRF-Token') || '', s.csrf)) return [null, json({ error: 'Pedido no permitido.', code: 'csrf' }, 403)];
  return [s, null];
}

// Bloqueo por intentos fallidos (KV, se borra solo a los 15 minutos)
async function locked(env, key) {
  const v = await env.STELLA.get(key, 'json');
  return !!(v && v.until && v.until > Date.now());
}
async function fail(env, key, max) {
  const v = (await env.STELLA.get(key, 'json')) || { n: 0 };
  v.n += 1;
  if (v.n >= max) v.until = Date.now() + LOCK_SECONDS * 1000;
  await env.STELLA.put(key, JSON.stringify(v), { expirationTtl: LOCK_SECONDS });
}

// ---------------------------------------------------------------- GitHub
function gh(env) {
  const base = 'https://api.github.com/repos/' + env.GITHUB_REPO;
  return async (path, opt = {}) => {
    const r = await fetch(base + path, {
      method: opt.method || 'GET',
      headers: {
        Authorization: 'Bearer ' + env.GITHUB_TOKEN,
        Accept: opt.accept || 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'stella-turismo-panel',
        ...(opt.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: opt.body ? JSON.stringify(opt.body) : undefined,
    });
    const data = r.status === 204 ? null : await r.json().catch(() => null);
    return { ok: r.ok, status: r.status, data };
  };
}

async function publishToGitHub(env, user, text, baseRev) {
  const api = gh(env);
  const branch = env.GITHUB_BRANCH || 'main';
  const path = env.STATE_PATH || 'src/state.json';
  const blob = await api('/git/blobs', { method: 'POST', body: { content: text, encoding: 'utf-8' } });
  if (!blob.ok) throw new Error('blob ' + blob.status);
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await api('/git/ref/heads/' + branch);
    if (!ref.ok) throw new Error('ref ' + ref.status);
    const head = ref.data.object.sha;
    const cur = await api('/contents/' + path + '?ref=' + head, { accept: 'application/vnd.github.object' });
    if (!cur.ok) throw new Error('contents ' + cur.status);
    if (cur.data.sha === blob.data.sha) return blob.data.sha; // ya estaba igual
    if (cur.data.sha !== baseRev) return { conflict: true };
    const commit = await api('/git/commits/' + head);
    if (!commit.ok) throw new Error('commit ' + commit.status);
    const tree = await api('/git/trees', { method: 'POST', body: { base_tree: commit.data.tree.sha, tree: [{ path, mode: '100644', type: 'blob', sha: blob.data.sha }] } });
    if (!tree.ok) throw new Error('tree ' + tree.status);
    const now = new Date().toISOString();
    const nc = await api('/git/commits', { method: 'POST', body: {
      message: 'Cambios publicados desde el panel por ' + user,
      tree: tree.data.sha, parents: [head],
      author: { name: user + ' (panel Stella)', email: 'panel@stellaturismo.invalid', date: now },
    } });
    if (!nc.ok) throw new Error('new commit ' + nc.status);
    const upd = await api('/git/refs/heads/' + branch, { method: 'PATCH', body: { sha: nc.data.sha, force: false } });
    if (upd.ok) return blob.data.sha;
    if (upd.status !== 422) throw new Error('update ref ' + upd.status);
    // 422: alguien subió algo justo en el medio → reintentar sobre lo último
  }
  throw new Error('no se pudo actualizar la rama');
}

// ---------------------------------------------------------------- estado de la página pública
// Compara lo guardado en GitHub con lo que muestra GitHub Pages (eso lo hace el panel con /version.json).
async function siteStatus(env) {
  const api = gh(env);
  const branch = env.GITHUB_BRANCH || 'main';
  const path = env.STATE_PATH || 'src/state.json';
  const ref = await api('/git/ref/heads/' + branch);
  if (!ref.ok) throw new Error('ref ' + ref.status);
  const head = ref.data.object.sha;
  const [cur, hist, runs] = await Promise.all([
    api('/contents/' + path + '?ref=' + head, { accept: 'application/vnd.github.object' }),
    api('/commits?sha=' + head + '&path=' + encodeURIComponent(path) + '&per_page=1'),
    api('/actions/workflows/' + (env.WORKFLOW || 'pages.yml') + '/runs?branch=' + branch + '&per_page=1'),
  ]);
  if (!cur.ok) throw new Error('contents ' + cur.status);
  const c = hist.ok && Array.isArray(hist.data) && hist.data[0];
  const run = runs.ok && runs.data && Array.isArray(runs.data.workflow_runs) && runs.data.workflow_runs[0];
  return {
    rev: cur.data.sha,
    fecha: c ? c.commit.committer.date : null,
    // Sin permiso de "Actions" en el token esto queda en null y el panel se guía por la fecha
    deploy: run ? { estado: run.status, resultado: run.conclusion, fecha: run.updated_at || run.created_at } : null,
  };
}

// Vuelve a armar la página pública. Primero pide a GitHub Actions que corra (token con permiso "Actions: Read and write");
// si el token no tiene ese permiso, guarda un archivo chico que también dispara la publicación (alcanza con "Contents").
async function redeploy(env, user) {
  const api = gh(env);
  const branch = env.GITHUB_BRANCH || 'main';
  const d = await api('/actions/workflows/' + (env.WORKFLOW || 'pages.yml') + '/dispatches', { method: 'POST', body: { ref: branch } });
  if (d.ok) return 'dispatch';
  const path = '.github/actualizar-pagina.txt';
  const text = 'Pedido de actualizar la página desde el panel.\nÚltimo pedido: ' + new Date().toISOString() + ' por ' + user + '\n';
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await api('/git/ref/heads/' + branch);
    if (!ref.ok) throw new Error('ref ' + ref.status);
    const head = ref.data.object.sha;
    const commit = await api('/git/commits/' + head);
    if (!commit.ok) throw new Error('commit ' + commit.status);
    const tree = await api('/git/trees', { method: 'POST', body: { base_tree: commit.data.tree.sha, tree: [{ path, mode: '100644', type: 'blob', content: text }] } });
    if (!tree.ok) throw new Error('tree ' + tree.status);
    const nc = await api('/git/commits', { method: 'POST', body: {
      message: 'Actualizar la página (pedido desde el panel por ' + user + ')',
      tree: tree.data.sha, parents: [head],
      author: { name: user + ' (panel Stella)', email: 'panel@stellaturismo.invalid', date: new Date().toISOString() },
    } });
    if (!nc.ok) throw new Error('new commit ' + nc.status);
    const upd = await api('/git/refs/heads/' + branch, { method: 'PATCH', body: { sha: nc.data.sha, force: false } });
    if (upd.ok) return 'commit';
    if (upd.status !== 422) throw new Error('update ref ' + upd.status);
  }
  throw new Error('no se pudo actualizar la rama');
}

async function status(env, req) {
  const s = await readSession(env, req);
  if (!s) return json({ error: 'auth', code: 'auth' }, 401);
  try {
    return json(await siteStatus(env));
  } catch (e) {
    console.log('Error al consultar GitHub:', e.message);
    return json({ error: 'No se pudo consultar el estado de la página.', code: 'upstream' }, 502);
  }
}

async function update(env, req) {
  const [s, err] = await guard(env, req);
  if (err) return err;
  if (await env.STELLA.get('redeploy')) return json({ ok: true, mensaje: 'La página ya se está actualizando. Esperá 1 o 2 minutos.' });
  try {
    await redeploy(env, s.user);
  } catch (e) {
    console.log('Error al actualizar la página:', e.message);
    return json({ error: 'No se pudo pedir la actualización. Probá de nuevo en unos minutos.', code: 'upstream' }, 502);
  }
  await env.STELLA.put('redeploy', '1', { expirationTtl: 60 }); // evita pedidos repetidos seguidos
  return json({ ok: true, mensaje: 'Listo: la página se está actualizando. En 1 o 2 minutos se ven los últimos cambios.' });
}

// ---------------------------------------------------------------- rutas
let loginCsp = null;
async function loginPage() {
  if (!loginCsp) {
    const js = LOGIN_HTML.split('<script>')[1].split('</script>')[0];
    const h = b64(await crypto.subtle.digest('SHA-256', enc.encode(js)));
    loginCsp = "default-src 'none'; script-src 'sha256-" + h + "'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
  }
  return secure(new Response(LOGIN_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }), loginCsp);
}

async function login(env, req) {
  if (!sameOrigin(req)) return json({ error: 'Pedido no permitido.' }, 403);
  let d = {};
  try { d = await req.json(); } catch (e) {}
  const user = String(d.usuario || '').trim().toLowerCase().slice(0, 60);
  const pw = String(d.clave || '').slice(0, 200);
  const ip = req.headers.get('CF-Connecting-IP') || 'local';
  const kU = 'fail:u:' + user, kI = 'fail:ip:' + ip;
  if ((await locked(env, kU)) || (await locked(env, kI))) {
    return json({ error: 'Demasiados intentos. Esperá 15 minutos y probá de nuevo.' }, 429);
  }
  const rec = await getUser(env, user);
  const good = (await checkPassword(pw, rec ? rec.hash : DUMMY)) && !!rec;
  if (!good) {
    await Promise.all([fail(env, kU, USER_FAILS), fail(env, kI, IP_FAILS)]);
    return json({ error: 'Usuario o contraseña incorrectos.' }, 401);
  }
  await Promise.all([env.STELLA.delete(kU), env.STELLA.delete(kI)]);
  const tok = await makeSession(env, user, rec);
  const h = new Headers({ 'Content-Type': 'application/json' });
  h.append('Set-Cookie', COOKIE + '=' + tok + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + SESSION_HOURS * 3600);
  h.append('Set-Cookie', 'stella_admin=1; Path=/; Secure; SameSite=Strict; Max-Age=' + SESSION_HOURS * 3600);
  return new Response(JSON.stringify({ ok: true }), { headers: h });
}

function clearCookies(resp) {
  const h = new Headers(resp.headers);
  h.append('Set-Cookie', COOKIE + '=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');
  h.append('Set-Cookie', 'stella_admin=; Path=/; Secure; SameSite=Strict; Max-Age=0');
  return new Response(resp.body, { status: resp.status, headers: h });
}

async function publish(env, req) {
  const [s, err] = await guard(env, req);
  if (err) return err;
  const len = +(req.headers.get('Content-Length') || 0);
  if (len > MAX_BODY) return json({ error: 'La página quedó demasiado pesada. Probá con imágenes más chicas.', code: 'too_large' }, 413);
  let data;
  try { data = JSON.parse(await req.text()); } catch (e) { return json({ error: 'Los datos llegaron incompletos. Probá de nuevo.', code: 'invalid' }, 400); }
  try { validateState(data); } catch (e) {
    if (e instanceof Invalid) return json({ error: e.message, code: 'invalid' }, 400);
    throw e;
  }
  const baseRev = data.rev;
  delete data.rev;
  let res;
  try {
    res = await publishToGitHub(env, s.user, JSON.stringify(data, null, 1) + '\n', baseRev);
  } catch (e) {
    console.log('Error al publicar en GitHub:', e.message);
    return json({ error: 'No se pudo guardar en este momento. Probá de nuevo en unos minutos.', code: 'upstream' }, 502);
  }
  if (res && res.conflict) return json({ error: 'conflict', code: 'conflict' }, 409);
  return json({ ok: true, rev: res, mensaje: '¡Listo! Tus cambios ya están guardados y aparecen en la página en 1 o 2 minutos.' });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    try {
      if (p === '/admin' && req.method === 'GET') return loginPage();
      if (p === '/api/login' && req.method === 'POST') return secure(await login(env, req));
      if (p === '/api/me' && req.method === 'GET') {
        const s = await readSession(env, req);
        return secure(s ? json({ usuario: s.user, csrf: s.csrf }) : clearCookies(json({ error: 'auth' }, 401)));
      }
      if (p === '/api/logout' && req.method === 'POST') return secure(clearCookies(json({ ok: true })));
      if (p === '/api/publicar' && req.method === 'POST') return secure(await publish(env, req));
      if (p === '/api/estado' && req.method === 'GET') return secure(await status(env, req));
      if (p === '/api/actualizar' && req.method === 'POST') return secure(await update(env, req));
      return secure(new Response('No encontrado', { status: 404 }));
    } catch (e) {
      console.log('Error:', e && e.stack);
      return secure(json({ error: 'Error inesperado. Probá de nuevo.' }, 500));
    }
  },
};
