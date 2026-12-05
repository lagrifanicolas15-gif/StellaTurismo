# Stella Turismo — landing page

Agencia de turismo argentina ("Stella Turismo viaja con vos"). Sitio de una sola página, en español rioplatense (voseo), pensado para personas mayores: letra grande, alto contraste, botones grandes, estilo moderno y fácil de entender. Las reservas se hacen por WhatsApp: +54 9 11 5489-5675 (wa.me/5491154895675).

## Estructura
- `src/state.json` — todo el contenido editable: logos (data URI), `site`, `trips`, `reviews`, `categories`. Cada viaje tiene `cat` (id de categoría).
- `src/shell.html` — estructura HTML de la página.
- `src/app.js` — renderiza todo desde el estado; panel de administración, categorías (filtro Nacionales/Internacionales), animaciones, modo claro/oscuro.
- `src/*.css` — base, admin, anim (animaciones), mobile, cat (cuadrados de categorías).
- `build.py` — junta todo en `dist/index.html` (un solo archivo). Correr `python3 build.py`.
- `assets/` — copias de logos y flyers para verlos (la fuente real es `state.json`).

## Notas de diseño
- Animaciones: `.reveal` + IntersectionObserver, parallax con la propiedad CSS `translate`, ondas al hacer clic, fundido al cambiar de modo, encabezado que se oculta al bajar. Respetar `prefers-reduced-motion`.
- Compatibilidad: evitar `aspect-ratio` (se usa padding-bottom), dar fallbacks a `clamp()`/`min()`, hover solo dentro de `@media (hover:hover)`.
- El panel de admin publica con la API del entorno de Claude (`window.claude`) o, servida por `server/app.py`, con el servidor propio.

## Servidor propio (hosting en una PC + Cloudflare Tunnel) — ver `GUIA.md`
- `server/app.py` (Flask + Waitress, escucha en 127.0.0.1) arma la página en memoria con `build.render_doc()` y los datos de `data/state.json` (copiado de `src/state.json` la primera vez).
- Edición: login en `/admin` → cookie de sesión + token CSRF; `app.js` detecta el modo servidor (`SRV`) y publica con `POST /api/publicar`.
- `server/seguridad.py` valida todo lo publicado (solo imágenes data: png/jpeg/webp/gif, enlaces https, ids y slugs seguros). Si agregás campos con imágenes o enlaces, sumalos ahí.
- CSP con hash sha256 de `app.js`: no agregar scripts inline ni `onclick=` en el HTML.
- `state.rev` evita que dos personas se pisen; el servidor lo incrementa en cada publicación.
- `data/` (datos en vivo, usuarios, copias, registro) nunca va al repositorio.

## Hosting en GitHub Pages + panel en Cloudflare Worker — ver `GUIA-GITHUB-PAGES.md`
- Dominio: stellaturismo.com (en Cloudflare). La página pública la sirve GitHub Pages (`.github/workflows/pages.yml` corre `python build.py --pages`).
- `worker/` atiende `/admin` y `/api/*`: mismo contrato que `server/app.py` (login, me, logout, publicar), así `app.js` no distingue. Publicar = commit de `src/state.json` vía API de GitHub (git data API, sin base64).
- `rev` en Pages = sha del blob de git de `src/state.json` (lo calcula build.py); el Worker lo compara para detectar conflictos y no guarda `rev` en el archivo. `.gitattributes` marca el archivo como binario para que no cambie el sha.
- `worker/src/validar.js` replica `server/seguridad.py`: si cambiás una, cambiá la otra. Lo mismo `worker/src/login.js` con `server/login.html`.
- Pruebas del Worker: `cd worker && node test/prueba.mjs`.
- Página atrasada: `build.py --pages` escribe `dist/version.json` (`rev` publicado). El panel lo compara con `GET /api/estado` (sha guardado en GitHub, fecha y última corrida de Actions) y, si GitHub Pages no se actualizó, muestra un aviso con el botón "Actualizar la página" → `POST /api/actualizar` (workflow_dispatch; si el token no tiene permiso de Actions, commitea `.github/actualizar-pagina.txt`, que también dispara el workflow).
- Autorreparación (`pages.yml`): reintenta `deploy-pages` 2 veces si falla, y cada 15 min (cron) compara el sha del último deployment exitoso de `github-pages` (API de GitHub; Cloudflare bloquea a los robots, por eso no se lee stellaturismo.com) con el último commit de main; si no coinciden, vuelve a publicar. Probar a mano: Actions → Publicar página → Run workflow con "Solo revisar".

## Viajes
- `hideInfo: true` en un viaje: la tarjeta muestra el folleto limpio (sin nombre, precio ni datos encima; quedan para lectores de pantalla). El detalle del viaje no cambia.
