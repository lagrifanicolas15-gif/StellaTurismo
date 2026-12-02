// Copia de server/login.html (misma pantalla de entrada). Si cambiás una, cambiá la otra.
export const LOGIN_HTML = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Entrar · Stella Turismo</title>
<style>
:root{--bg:#F4F9FD;--card:#fff;--ink:#0E2240;--muted:#4A5B73;--brand:#1F6FB5;--brand-ink:#fff;--line:#C9D8E8;--err:#B3261E;--err-bg:#FDECEA}
@media (prefers-color-scheme:dark){:root{--bg:#0E1A2E;--card:#16253D;--ink:#EEF3FB;--muted:#B5C3D6;--brand:#5CA8EC;--brand-ink:#08182C;--line:#2E4261;--err:#FFB4AB;--err-bg:#3A1714}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--ink);font:20px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:16px}
main{width:100%;max-width:26rem;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:2rem 1.6rem;box-shadow:0 10px 30px rgba(14,34,64,.12)}
h1{font-size:1.6rem;margin:0 0 .3rem}
p{margin:0 0 1.4rem;color:var(--muted);font-size:1.05rem}
label{display:block;font-weight:700;margin:1rem 0 .35rem}
input{width:100%;font:inherit;padding:.7rem .9rem;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink)}
input:focus{outline:3px solid var(--brand);outline-offset:1px;border-color:var(--brand)}
button{margin-top:1.6rem;width:100%;font:inherit;font-weight:700;padding:.85rem;border:0;border-radius:12px;background:var(--brand);color:var(--brand-ink);cursor:pointer}
button[disabled]{opacity:.6;cursor:wait}
.err{margin-top:1rem;padding:.7rem .9rem;border-radius:12px;background:var(--err-bg);color:var(--err);font-size:1rem}
a{color:var(--brand)}
.back{display:block;text-align:center;margin-top:1.2rem;font-size:1rem}
</style>
</head>
<body>
<main>
  <h1>Administrar la página</h1>
  <p>Entrá con tu usuario para agregar o cambiar viajes.</p>
  <form id="f" autocomplete="on">
    <label for="u">Usuario</label>
    <input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required>
    <label for="p">Contraseña</label>
    <input id="p" name="password" type="password" autocomplete="current-password" required>
    <button id="b" type="submit">Entrar</button>
    <div id="e" class="err" role="alert" hidden></div>
  </form>
  <a class="back" href="/">Volver a la página</a>
</main>
<script>
(function () {
  var f = document.getElementById('f'), b = document.getElementById('b'), e = document.getElementById('e');
  fetch('/api/me', { credentials: 'same-origin' }).then(function (r) { if (r.ok) location.replace('/'); });
  f.addEventListener('submit', function (ev) {
    ev.preventDefault(); e.hidden = true; b.disabled = true; b.textContent = 'Entrando…';
    fetch('/api/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: document.getElementById('u').value, clave: document.getElementById('p').value }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (x.ok) { location.replace('/'); return; }
        e.textContent = x.j.error || 'No se pudo entrar.'; e.hidden = false; b.disabled = false; b.textContent = 'Entrar';
      }, function () { e.textContent = 'No hay conexión con el servidor.'; e.hidden = false; b.disabled = false; b.textContent = 'Entrar'; });
  });
})();
</script>
</body>
</html>
`;
