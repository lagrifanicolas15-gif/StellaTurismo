# Guía: Stella Turismo en GitHub Pages + panel en Cloudflare

Con esta opción **no hace falta ninguna PC prendida** y todo es gratis. Tus clientes solo entran en
**https://stellaturismo.com/admin**, ponen usuario y contraseña, y editan con el panel de siempre.

## Cómo funciona

```
Visitante ─▶ stellaturismo.com ─▶ Cloudflare ─▶ GitHub Pages (la página)

Cliente ─▶ stellaturismo.com/admin y /api/* ─▶ Cloudflare Worker "stella-panel"
                                                 ├─ revisa usuario y contraseña
                                                 └─ guarda src/state.json en GitHub
                                                         └─▶ GitHub Actions rearma la página (1–2 min)
```

- **La llave de GitHub** queda guardada en Cloudflare como secreto: ni tus clientes ni el navegador la ven.
- **Los usuarios** se guardan con la contraseña cifrada, en Cloudflare.
- **Cada cambio** que publica un cliente queda en el historial de GitHub, con su nombre. Si alguien se equivoca, se deshace desde ahí.

Se configura **una sola vez** y lleva aproximadamente una hora. Hacelo en este orden.

---

## Paso 1 — Subir el proyecto a GitHub ✅ (hecho)

El proyecto está en **https://github.com/lagrifanicolas15-gif/StellaTurismo**. Esta carpeta ya está conectada con ese repositorio.

> Que sea público no expone nada privado: `.gitignore` deja afuera usuarios, datos del servidor local y secretos. Lo que queda visible es el mismo contenido que ya muestra la página.

## Paso 2 — Activar GitHub Pages

1. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Andá a la pestaña **Actions**. Si el primer intento falló porque Pages todavía no estaba activado, entrá en "Publicar página" y tocá **Run workflow**.
3. Cuando aparezca el tilde verde, la página queda en `https://lagrifanicolas15-gif.github.io/StellaTurismo/`.

## Paso 3 — Conectar el dominio stellaturismo.com

1. **Verificar el dominio** (evita que otra persona lo use en GitHub): en tu perfil de GitHub, **Settings → Pages → Add a domain** → `stellaturismo.com`. GitHub te da un registro **TXT**: cargalo en Cloudflare (**DNS → Records → Add record**) y volvé a GitHub a tocar **Verify**.
2. En Cloudflare, **DNS → Records**, agregá estos registros con la **nube en gris ("DNS only")** por ahora:

   | Tipo | Nombre | Contenido |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `lagrifanicolas15-gif.github.io` |

3. En el repositorio: **Settings → Pages → Custom domain** → `stellaturismo.com` → **Save**. Esperá a que diga que el DNS está bien y que se emitió el certificado (puede tardar desde minutos hasta unas horas). Después tildá **Enforce HTTPS**.
4. Recién ahí, en Cloudflare, pasá los registros A y CNAME a **nube naranja ("Proxied")**. **Esto es necesario** para que funcione el panel `/admin`.
5. En Cloudflare, **SSL/TLS → Overview → Full**, y en **SSL/TLS → Edge Certificates** activá **Always Use HTTPS**.

## Paso 4 — Crear la llave de GitHub para el panel

1. En GitHub: foto de perfil → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Completá así:
   - **Name:** `panel stella`
   - **Expiration:** 1 año. **Anotate la fecha**: cuando vence, el panel deja de poder publicar y hay que crear una llave nueva (repetir este paso y el 5.4).
   - **Repository access:** *Only select repositories* → `StellaTurismo`
   - **Permissions → Repository permissions → Contents:** *Read and write* (nada más)
3. Copiá la llave (empieza con `github_pat_...`). No se vuelve a mostrar y **no la compartas con nadie**.

## Paso 5 — Publicar el panel en Cloudflare

Necesitás **Node.js** (nodejs.org, versión LTS). En PowerShell, dentro de la carpeta `Stella-Turismo\worker`:

1. Instalar y entrar a tu cuenta de Cloudflare (se abre el navegador para autorizar):

```powershell
npm install
```

```powershell
npx wrangler login
```

2. Crear el lugar donde se guardan los usuarios:

```powershell
npx wrangler kv namespace create STELLA
```

   Copiá el `id` que aparece y pegalo en `worker\wrangler.toml`, en lugar de `PEGAR-ACA-EL-ID-DEL-KV`.

3. El repositorio en `wrangler.toml` ya quedó cargado (`lagrifanicolas15-gif/StellaTurismo`).

4. Cargar los dos secretos. Cada comando te pide el valor:

```powershell
npx wrangler secret put GITHUB_TOKEN
```

   (pegá la llave `github_pat_...` del paso 4)

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

```powershell
npx wrangler secret put SESSION_SECRET
```

   (pegá el texto al azar que generó el comando anterior)

5. Publicar el panel:

```powershell
npx wrangler deploy
```

## Paso 6 — Crear los usuarios de tus clientes

Dentro de `worker`:

```powershell
node usuarios.mjs nuevo
```

Si al pedir la contraseña tocás **Enter**, te sugiere una fácil de recordar (por ejemplo `mate-lago-sol-42`). Anotala y dásela a tu cliente **en persona o por teléfono**, no por mail.

Otros comandos: `node usuarios.mjs cambiar-clave`, `node usuarios.mjs borrar` y `node usuarios.mjs lista`. Cambiar la clave o borrar un usuario **cierra al instante** sus sesiones abiertas.

## Cuando hay cambios nuevos en el panel (Worker)

Si se actualizó el código de `worker/`, hay que volver a publicarlo desde tu PC (PowerShell):

```powershell
git pull
cd worker
npx wrangler deploy
```

**Botón "Actualizar la página":** si GitHub falla al armar la página, el panel avisa y ofrece ese botón. Funciona con el token tal como está. Opcional: si al token le agregás **Repository permissions → Actions: Read and write**, el panel además sabe si GitHub está trabajando o falló (avisa antes) y el botón no deja un archivo extra en el repositorio.

## Paso 7 — Protecciones extra en Cloudflare (recomendado, gratis)

- **Security → WAF → Rate limiting rules → Create rule:** si *URI Path* es igual a `/api/login`, más de **10 pedidos en 1 minuto** por IP → **Block** por 10 minutos.
- **Security → Bots → Bot Fight Mode:** activado.

---

## Cómo lo usan tus clientes

1. Entran en **https://stellaturismo.com/admin** y ponen usuario y contraseña.
2. Tocan **"Administrar página"** (abajo a la derecha) y agregan o cambian viajes, categorías, reseñas, imágenes o datos.
3. Tocan **"Guardar y publicar"**. En su pantalla ven los cambios al instante. Para el resto del mundo aparecen **en 1 o 2 minutos**.
4. Al terminar, tocan **"Salir"**. La sesión igual se cierra sola a las 8 horas.

**Si alguien se equivoca:** en GitHub, entrá en el repositorio → **Commits**. Cada publicación dice "Cambios publicados desde el panel por *usuario*". Abrí la anterior al error y, en el archivo `src/state.json`, usá **"..." → Revert** (o pedime ayuda y lo hacemos juntos).

**Si dos personas editan a la vez:** la segunda en publicar ve un aviso y no pisa lo que hizo la primera. Sus cambios quedan guardados en su navegador para recuperarlos después de recargar.

## Cómo actualizás vos el diseño

1. Cambiás lo que quieras en `src\` (o me lo pedís). Para probarlo en tu PC, corré `python build.py` y abrí `dist\index.html`.
2. **Antes de cambiar código, traé lo último que publicaron tus clientes:**

```powershell
git pull
```

3. Subí tus cambios:

```powershell
git add .
```

```powershell
git commit -m "Qué cambié"
```

```powershell
git push
```

   GitHub rearma la página sola. Si cambiaste algo del panel (carpeta `worker`), además corré `npx wrangler deploy` dentro de `worker`.

---

## Qué protege este sistema

- Contraseñas cifradas (PBKDF2), con bloqueo de 15 minutos tras 5 intentos fallidos por usuario o 10 por conexión.
- Sesión firmada en una cookie `HttpOnly` + `Secure` + `SameSite=Strict`, con token CSRF y verificación de que el pedido venga del mismo sitio.
- Solo se publican imágenes JPG, PNG, WebP o GIF (no SVG), enlaces `https://` y textos de largo razonable.
- La página tiene una política de seguridad (CSP) que solo deja correr su propio código.
- La llave de GitHub solo puede tocar este repositorio, solo su contenido, y vence en un año.

**Sobre el límite gratis de Cloudflare:** el plan gratis da 10 ms de cálculo por pedido. Por eso las contraseñas se cifran con una cantidad moderada de vueltas (30.000), compensada con el bloqueo por intentos, la regla de límite y contraseñas de 10 caracteres o más. Si algún día el login o la publicación tiran "Error inesperado" seguido, la solución es el plan **Workers Paid** (USD 5 por mes).

## Archivos de esta opción

| Archivo | Para qué |
|---|---|
| `.github/workflows/pages.yml` | Arma y publica la página en GitHub Pages en cada cambio |
| `build.py --pages` | Versión para GitHub Pages (agrega 404.html y la protección CSP) |
| `worker/src/index.js` | El panel en Cloudflare: login, sesiones y publicar en GitHub |
| `worker/src/validar.js` | Revisa que lo que se publica sea seguro |
| `worker/wrangler.toml` | Configuración del Worker (dominio, repositorio, KV) |
| `worker/usuarios.mjs` | Crear, cambiar o borrar usuarios |
| `worker/test/prueba.mjs` | Prueba automática del panel (`npm run probar`) |

> La opción con servidor en tu PC (`GUIA.md`, carpeta `server/`) sigue funcionando por si alguna vez la querés usar.
