// Maneja los usuarios del panel (se guardan cifrados en Cloudflare).
//   node usuarios.mjs nuevo           crea un usuario
//   node usuarios.mjs cambiar-clave   cambia la contraseña (cierra sus sesiones abiertas)
//   node usuarios.mjs borrar          quita un usuario (cierra sus sesiones abiertas)
//   node usuarios.mjs lista           muestra los usuarios
// Se corre dentro de la carpeta worker/, después de "npx wrangler login".
import { pbkdf2Sync, randomBytes, randomInt } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import readline from 'node:readline';

const ITER = 30000; // Cloudflare gratis limita el tiempo de cálculo; ver GUIA-GITHUB-PAGES.md
const WORDS = ['mate', 'sol', 'rio', 'luna', 'playa', 'sierra', 'lago', 'monte', 'nube', 'tango', 'puente', 'bosque', 'valle', 'pampa', 'ruta', 'viento', 'faro', 'cielo', 'arena', 'glaciar', 'cerro', 'delta', 'ola', 'nieve'];

function wrangler(args, input) {
  const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  return execFileSync(cmd, ['wrangler', ...args, '--binding=STELLA', '--remote'], { encoding: 'utf8', input, shell: process.platform === 'win32', stdio: ['pipe', 'pipe', 'inherit'] });
}
const quote = (s) => (process.platform === 'win32' ? '"' + s.replace(/"/g, '\\"') + '"' : s);

function ask(q, hidden = false) {
  return new Promise((res) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = (s) => { if (s.includes(q)) rl.output.write(s); };
    rl.question(q, (a) => { rl.close(); if (hidden) process.stdout.write('\n'); res(a); });
  });
}

function hash(pw) {
  const salt = randomBytes(16);
  return 'pbkdf2$' + ITER + '$' + salt.toString('base64') + '$' + pbkdf2Sync(pw, salt, ITER, 32, 'sha256').toString('base64');
}

function suggest() {
  const w = () => WORDS[randomInt(WORDS.length)];
  return w() + '-' + w() + '-' + w() + '-' + randomInt(10, 100);
}

async function askUser() {
  const u = (await ask('Usuario (sin espacios, ej: stella): ')).trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(u)) { console.log('El usuario tiene que tener entre 3 y 40 letras, números, puntos o guiones.'); process.exit(1); }
  return u;
}

async function askPw() {
  for (;;) {
    const a = await ask('Contraseña (Enter = te sugiero una fácil de recordar): ', true);
    if (!a) {
      const s = suggest();
      console.log('\n  Contraseña sugerida:  ' + s + '\n  Anotala y dásela a tu cliente en persona o por teléfono.\n');
      return s;
    }
    if (a.length < 10) { console.log('  Tiene que tener al menos 10 caracteres.'); continue; }
    if ((await ask('Repetila: ', true)) !== a) { console.log('  No coinciden, probá de nuevo.'); continue; }
    return a;
  }
}

function getRec(u) {
  try { return JSON.parse(wrangler(['kv', 'key', 'get', quote('user:' + u)])); } catch (e) { return null; }
}
function putRec(u, rec) {
  wrangler(['kv', 'key', 'put', quote('user:' + u), quote(JSON.stringify(rec))]);
}

const cmd = process.argv[2];
if (cmd === 'nuevo') {
  const u = await askUser();
  if (getRec(u)) { console.log('Ese usuario ya existe. Usá: node usuarios.mjs cambiar-clave'); process.exit(1); }
  putRec(u, { hash: hash(await askPw()), pwv: 1, creado: new Date().toISOString().slice(0, 10) });
  console.log('Listo: usuario "' + u + '" creado. Entra en https://stellaturismo.com/admin');
} else if (cmd === 'cambiar-clave') {
  const u = await askUser();
  const rec = getRec(u);
  if (!rec) { console.log('Ese usuario no existe.'); process.exit(1); }
  rec.hash = hash(await askPw());
  rec.pwv = (rec.pwv || 1) + 1;
  putRec(u, rec);
  console.log('Contraseña cambiada. Las sesiones abiertas de "' + u + '" se cerraron.');
} else if (cmd === 'borrar') {
  const u = await askUser();
  wrangler(['kv', 'key', 'delete', quote('user:' + u)]);
  console.log('Usuario "' + u + '" borrado.');
} else if (cmd === 'lista') {
  const keys = JSON.parse(wrangler(['kv', 'key', 'list', '--prefix=user:']));
  console.log(keys.length ? keys.map((k) => '  ' + k.name.slice(5)).join('\n') : '  (no hay usuarios)');
} else {
  console.log('Uso: node usuarios.mjs nuevo | cambiar-clave | borrar | lista');
}
