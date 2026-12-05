// Prueba el Worker sin Cloudflare ni GitHub: simula el KV y la API de GitHub en memoria.
//   node test/prueba.mjs
import { pbkdf2Sync, randomBytes, createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import worker from '../src/index.js';

let pass = 0, failCount = 0;
const ok = (cond, name) => { if (cond) { pass++; console.log('  ✔ ' + name); } else { failCount++; console.log('  ✘ ' + name); } };

// ---- KV falso
const kv = new Map();
const STELLA = {
  async get(k, type) { const v = kv.get(k); return v === undefined ? null : type === 'json' ? JSON.parse(v) : v; },
  async put(k, v) { kv.set(k, v); },
  async delete(k) { kv.delete(k); },
};
const salt = randomBytes(16);
const ITER = 30000;
kv.set('user:prueba', JSON.stringify({ hash: 'pbkdf2$' + ITER + '$' + salt.toString('base64') + '$' + pbkdf2Sync('ClaveDePrueba-2026', salt, ITER, 32, 'sha256').toString('base64'), pwv: 1 }));
const env = { STELLA, GITHUB_TOKEN: 'x', SESSION_SECRET: 'secreto-de-prueba-123', GITHUB_REPO: 'yo/stella', GITHUB_BRANCH: 'main', STATE_PATH: 'src/state.json' };

// ---- GitHub falso: un repo con un solo archivo
const blobSha = (t) => createHash('sha1').update('blob ' + Buffer.byteLength(t) + '\0').update(t).digest('hex');
const initial = readFileSync(new URL('../../src/state.json', import.meta.url), 'utf8');
const repo = { head: 'c0', commits: { c0: { tree: 't0', file: blobSha(initial) } }, blobs: { [blobSha(initial)]: initial }, trees: {}, n: 0 };
let lastCommitMsg = '', actionsOk = true, dispatched = 0, marker = null;
const treeFile = (t) => (t in repo.trees ? repo.trees[t] : t === 't0' ? blobSha(initial) : undefined);
globalThis.fetch = async (url, opt = {}) => {
  const u = new URL(url), p = u.pathname.replace('/repos/yo/stella', ''), m = opt.method || 'GET';
  const body = opt.body ? JSON.parse(opt.body) : null;
  const res = (d, s = 200) => new Response(JSON.stringify(d), { status: s });
  if (m === 'POST' && p === '/git/blobs') { const s = blobSha(body.content); repo.blobs[s] = body.content; return res({ sha: s }, 201); }
  if (m === 'GET' && p === '/git/ref/heads/main') return res({ object: { sha: repo.head } });
  if (m === 'GET' && p === '/contents/src/state.json') return res({ sha: repo.commits[u.searchParams.get('ref')].file });
  if (m === 'GET' && p.startsWith('/git/commits/')) return res({ tree: { sha: repo.commits[p.split('/').pop()].tree } });
  if (m === 'POST' && p === '/git/trees') { const s = 't' + ++repo.n, e = body.tree[0]; if (e.path === 'src/state.json') repo.trees[s] = e.sha; else { repo.trees[s] = treeFile(body.base_tree); marker = e; } return res({ sha: s }, 201); }
  if (m === 'GET' && p === '/commits') return res([{ commit: { committer: { date: '2026-12-04T00:16:50Z' } } }]);
  if (m === 'GET' && p === '/actions/workflows/pages.yml/runs') return actionsOk ? res({ workflow_runs: [{ status: 'completed', conclusion: 'failure', updated_at: '2026-12-04T00:17:07Z' }] }) : res({ message: 'Resource not accessible' }, 403);
  if (m === 'POST' && p === '/actions/workflows/pages.yml/dispatches') { if (!actionsOk) return res({ message: 'Resource not accessible' }, 403); dispatched++; return new Response(null, { status: 204 }); }
  if (m === 'POST' && p === '/git/commits') { const s = 'c' + ++repo.n; repo.commits[s] = { tree: body.tree, file: repo.trees[body.tree] }; lastCommitMsg = body.message; return res({ sha: s }, 201); }
  if (m === 'PATCH' && p === '/git/refs/heads/main') { repo.head = body.sha; return res({}); }
  return res({ message: 'no simulado ' + m + ' ' + p }, 500);
};

const B = 'https://stellaturismo.com';
let jar = {};
async function call(path, { method = 'GET', body, headers = {}, raw } = {}) {
  const h = { 'CF-Connecting-IP': '1.2.3.4', Origin: B, ...headers };
  const ck = Object.entries(jar).map(([k, v]) => k + '=' + v).join('; ');
  if (ck) h.Cookie = ck;
  if (body !== undefined) h['Content-Type'] = 'application/json';
  const r = await worker.fetch(new Request(B + path, { method, headers: h, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined) }), env);
  for (const c of r.headers.getSetCookie()) { const [kv0] = c.split(';'); const [k, v] = kv0.split('='); if (v) jar[k] = v; else delete jar[k]; }
  const text = await r.text();
  let j = null; try { j = JSON.parse(text); } catch (e) {}
  return { status: r.status, j, text, headers: r.headers };
}

console.log('Login y sesión');
let r = await call('/admin');
ok(r.status === 200 && r.text.includes('Administrar la página') && r.headers.get('content-security-policy').includes("script-src 'sha256-"), 'la pantalla /admin carga con CSP estricta');
r = await call('/api/me');
ok(r.status === 401, '/api/me sin sesión → 401');
r = await call('/api/login', { method: 'POST', body: { usuario: 'prueba', clave: 'mal' } });
ok(r.status === 401, 'contraseña equivocada → rechazada');
r = await call('/api/login', { method: 'POST', body: { usuario: 'prueba', clave: 'ClaveDePrueba-2026' }, headers: { Origin: 'https://malo.com' } });
ok(r.status === 403, 'login desde otra web → rechazado');
r = await call('/api/login', { method: 'POST', body: { usuario: 'prueba', clave: 'ClaveDePrueba-2026' } });
ok(r.status === 200 && jar['__Host-stella'] && jar.stella_admin === '1', 'login correcto → cookie de sesión');
r = await call('/api/me');
ok(r.status === 200 && r.j.usuario === 'prueba' && r.j.csrf, '/api/me con sesión → usuario y token CSRF');
const csrf = r.j.csrf;

console.log('Publicar');
const state = JSON.parse(initial);
state.rev = blobSha(initial);
state.site.heroTitle = 'Título cambiado por la prueba';
r = await call('/api/publicar', { method: 'POST', body: state });
ok(r.status === 403, 'sin token CSRF → rechazado');
r = await call('/api/publicar', { method: 'POST', body: state, headers: { 'X-CSRF-Token': csrf, Origin: 'https://malo.com' } });
ok(r.status === 403, 'desde otra web → rechazado');
const bad = JSON.parse(JSON.stringify(state)); bad.site.social.fb = 'javascript:alert(1)';
r = await call('/api/publicar', { method: 'POST', body: bad, headers: { 'X-CSRF-Token': csrf } });
ok(r.status === 400 && /https/.test(r.j.error), 'enlace peligroso → rechazado con mensaje claro');
const bad2 = JSON.parse(JSON.stringify(state)); bad2.logos.claro = 'data:image/svg+xml;base64,PHN2Zz4=';
r = await call('/api/publicar', { method: 'POST', body: bad2, headers: { 'X-CSRF-Token': csrf } });
ok(r.status === 400, 'imagen SVG → rechazada');
r = await call('/api/publicar', { method: 'POST', body: state, headers: { 'X-CSRF-Token': csrf } });
const saved = repo.blobs[repo.commits[repo.head].file];
ok(r.status === 200 && r.j.rev === repo.commits[repo.head].file && /1 o 2 minutos/.test(r.j.mensaje), 'publicación correcta → commit en GitHub');
ok(saved.includes('Título cambiado por la prueba') && !saved.includes('"rev"') && /panel por prueba/.test(lastCommitMsg), 'el archivo guardado tiene el cambio, sin "rev", y el commit dice quién fue');
const again = JSON.parse(JSON.stringify(state)); again.site.heroTitle = 'Otro cambio con la versión vieja';
r = await call('/api/publicar', { method: 'POST', body: again, headers: { 'X-CSRF-Token': csrf } });
ok(r.status === 409 && r.j.code === 'conflict', 'publicar sobre una versión vieja → aviso de conflicto (no pisa)');
state.rev = repo.commits[repo.head].file; state.site.heroTitle = 'Segundo cambio';
r = await call('/api/publicar', { method: 'POST', body: state, headers: { 'X-CSRF-Token': csrf } });
ok(r.status === 200, 'segunda publicación con la versión nueva → ok');

console.log('Estado de la página y botón "Actualizar la página"');
const jarSaved = jar; jar = {};
r = await call('/api/estado');
ok(r.status === 401, 'estado sin sesión → 401');
jar = jarSaved;
r = await call('/api/estado');
ok(r.status === 200 && r.j.rev === repo.commits[repo.head].file && r.j.fecha && r.j.deploy && r.j.deploy.resultado === 'failure', 'estado → versión guardada, fecha y resultado de la última publicación');
r = await call('/api/actualizar', { method: 'POST' });
ok(r.status === 403, 'actualizar sin token CSRF → rechazado');
r = await call('/api/actualizar', { method: 'POST', headers: { 'X-CSRF-Token': csrf } });
ok(r.status === 200 && dispatched === 1, 'actualizar → pide a GitHub Actions que arme la página');
r = await call('/api/actualizar', { method: 'POST', headers: { 'X-CSRF-Token': csrf } });
ok(r.status === 200 && dispatched === 1 && /ya se está actualizando/.test(r.j.mensaje), 'tocar dos veces seguidas no repite el pedido');
kv.delete('redeploy'); actionsOk = false;
const fileBefore = repo.commits[repo.head].file, headBefore = repo.head;
r = await call('/api/actualizar', { method: 'POST', headers: { 'X-CSRF-Token': csrf } });
ok(r.status === 200 && repo.head !== headBefore && marker && marker.path === '.github/actualizar-pagina.txt' && repo.commits[repo.head].file === fileBefore,
  'token sin permiso de Actions → guarda el archivo que dispara la publicación, sin tocar los viajes');
r = await call('/api/estado');
ok(r.status === 200 && r.j.deploy === null && r.j.rev === fileBefore, 'token sin permiso de Actions → el estado igual responde');
state.rev = fileBefore; state.site.heroTitle = 'Cambio después de actualizar';
r = await call('/api/publicar', { method: 'POST', body: state, headers: { 'X-CSRF-Token': csrf } });
ok(r.status === 200, 'después de actualizar se puede publicar con la misma versión (sin conflicto)');

console.log('Cierre de sesión y revocación');
const savedJar = { ...jar };
r = await call('/api/logout', { method: 'POST', headers: { 'X-CSRF-Token': csrf } });
ok(!jar['__Host-stella'], 'salir borra la cookie');
jar = { ...savedJar };
const rec = JSON.parse(kv.get('user:prueba')); rec.pwv = 2; kv.set('user:prueba', JSON.stringify(rec));
r = await call('/api/me');
ok(r.status === 401, 'al cambiar la contraseña, las sesiones viejas dejan de valer');
jar = { '__Host-stella': savedJar['__Host-stella'].replace(/.$/, (c) => (c === 'A' ? 'B' : 'A')) };
r = await call('/api/me');
ok(r.status === 401, 'cookie falsificada → rechazada');

console.log('Bloqueo por intentos');
jar = {};
for (let i = 0; i < 5; i++) await call('/api/login', { method: 'POST', body: { usuario: 'prueba', clave: 'x' + i } });
r = await call('/api/login', { method: 'POST', body: { usuario: 'prueba', clave: 'ClaveDePrueba-2026' } });
ok(r.status === 429, '5 contraseñas mal → bloqueado 15 minutos aunque después ponga la correcta');

console.log('\n' + pass + ' pruebas bien, ' + failCount + ' mal');
process.exit(failCount ? 1 : 0);
