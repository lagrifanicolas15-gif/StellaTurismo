# Guía: publicar Stella Turismo desde tu computadora

Esta guía explica cómo poner la página en internet desde tu PC, cómo la editan tus clientes y cómo actualizarla más adelante.

## Cómo funciona

```
Visitante ──HTTPS──▶ Cloudflare ──túnel cifrado──▶ cloudflared (tu PC) ──▶ servidor Stella (127.0.0.1:8080)
                                                                                  │
                                                                          data\ (viajes, usuarios, copias)
```

- **El servidor solo escucha dentro de tu PC** (`127.0.0.1`). No hay que abrir puertos en el router y nadie llega a tu PC directamente.
- **Cloudflare Tunnel** conecta tu PC con internet. Es gratis, pone el candado HTTPS y no muestra tu IP de casa.
- **El código** (`src\`, `server\`) y **los datos** (`data\`) están separados. Cuando actualizás el código, los viajes que cargaron tus clientes no se tocan.

---

## 1. Instalar el servidor (una sola vez)

1. Instalá **Python 3.12 o más nuevo** desde python.org (tildá "Add python.exe to PATH").
2. Copiá la carpeta `Stella-Turismo` a la PC que va a hacer de servidor (por ejemplo `C:\Stella-Turismo`).
3. Doble clic en **`Instalar.bat`**.
4. Doble clic en **`Crear-usuario.bat`** y creá un usuario para cada persona que vaya a editar (contraseña de 10 caracteres o más). **Cada persona debe tener su propio usuario**: así el registro muestra quién cambió qué.
5. Probalo: abrí `Iniciar-servidor.bat --prueba` desde una terminal (o `Iniciar-servidor.bat` a secas) y entrá en <http://localhost:8080>. Para editar, andá a <http://localhost:8080/admin>.

> Con `--prueba` funciona sin HTTPS, solo para probar en la misma PC. Sin `--prueba` las cookies de sesión exigen HTTPS, que es lo que da Cloudflare.

## 2. Dejarlo andando siempre

Abrí PowerShell **como administrador** dentro de la carpeta y corré:

```powershell
powershell -ExecutionPolicy Bypass -File .\Instalar-servicio.ps1
```

Así el servidor arranca solo al prender la PC (aunque nadie inicie sesión), se reinicia solo si se cae y corre sin permisos de administrador.

En la PC servidor también conviene:

- **Energía:** que no se suspenda nunca (Configuración → Sistema → Energía → Suspender: *Nunca*).
- **Windows Update** activado, y reinicio automático fuera del horario de atención.
- **Antivirus** (Microsoft Defender alcanza) y **BitLocker** activado si la PC lo permite.
- Si se corta la luz seguido, una UPS chica.

## 3. Publicarla en internet con Cloudflare (gratis)

1. **Comprá un dominio.** Por ejemplo `stellaturismo.com.ar` en NIC Argentina (nic.ar) o `.com` en cualquier registrador.
2. Creá una cuenta en **cloudflare.com**, agregá el dominio (plan *Free*) y cambiá los "servidores DNS" del dominio por los que te da Cloudflare. En NIC Argentina se cambia en *Delegaciones*.
3. Instalá **cloudflared** en la PC servidor:
   ```powershell
   winget install --id Cloudflare.cloudflared
   ```
4. En el panel de Cloudflare: **Zero Trust → Networks → Tunnels → Create a tunnel → Cloudflared**. Ponele de nombre `stella`, elegí **Windows** y copiá el comando `cloudflared.exe service install ...`. Pegalo en PowerShell **como administrador**: el túnel queda instalado como servicio.
5. En la pestaña **Public Hostname** del túnel agregá:
   - Subdominio vacío y dominio `stellaturismo.com.ar` → Service **HTTP** → `localhost:8080`
   - (opcional) `www` → lo mismo
6. Editá `data\config.json` y poné tu dominio, para que el servidor rechace otros nombres:
   ```json
   { "host": "127.0.0.1", "port": 8080, "https": true, "detras_de_cloudflare": true,
     "dominios": ["stellaturismo.com.ar", "www.stellaturismo.com.ar"] }
   ```
   Después reiniciá el servidor.

### Ajustes de seguridad en Cloudflare (recomendados)

| Dónde | Qué poner |
|---|---|
| SSL/TLS → Edge Certificates | **Always Use HTTPS**: activado. **Minimum TLS**: 1.2 |
| Security → Bots | **Bot Fight Mode**: activado |
| Security → WAF → Rate limiting rules | Regla: si la URL contiene `/api/login`, máximo 10 pedidos por minuto por IP → *Block* |
| **Zero Trust → Access → Applications** | **Muy recomendable:** creá una aplicación *Self-hosted* para `stellaturismo.com.ar/admin` y otra para `stellaturismo.com.ar/api`, con la regla "Emails" que incluya solo los mails de tus clientes. Así, antes de ver la pantalla de contraseña, Cloudflare les manda un código al mail: un segundo candado gratis. |

---

## 4. Cómo editan la página tus clientes

1. Entran en **`https://tu-dominio/admin`** con su usuario y contraseña.
2. Vuelven a la página con el botón **"Administrar página"** abajo a la derecha.
3. Ahí pueden agregar, editar, ocultar u ordenar **viajes**, **categorías** y **reseñas**, cambiar **logos e imágenes** y modificar los **datos del sitio** (WhatsApp, horario, redes, textos de portada).
4. Con **"Ver cómo queda"** ven una vista previa sin publicar. Con **"Guardar y publicar"** los cambios quedan en vivo al instante.
5. Al terminar, usan **"Salir"**. Igual la sesión se cierra sola después de 2 horas sin uso.

**Si se equivocan:** cada publicación guarda una copia de cómo estaba antes. Desde la PC servidor:

```powershell
.venv\Scripts\python server\admin.py copias
```

```powershell
.venv\Scripts\python server\admin.py restaurar 1
```

(`1` es la más reciente; la lista muestra fecha, hora y quién publicó.)

**Otras tareas de usuarios:** `admin.py cambiar-clave`, `admin.py borrar-usuario` y `admin.py usuarios`. Después de cambiar o borrar un usuario, reiniciá el servidor para cerrar sus sesiones abiertas.

**Registro:** en `data\registro.log` queda cada inicio de sesión (bueno o fallido) y cada publicación, con fecha, IP y usuario.

---

## 5. Qué protege el servidor

- **Contraseñas** guardadas con *scrypt* (nunca en texto). Un usuario o una IP con muchos intentos fallidos queda bloqueado 15 minutos.
- **Sesión** en cookie `HttpOnly` + `Secure` + `SameSite=Strict`, que vence a las 2 h sin uso o a las 12 h en total.
- **CSRF:** para publicar hace falta un token secreto de la sesión, y el pedido tiene que venir del mismo sitio.
- **XSS:** hay una política de seguridad de contenido (CSP) estricta. Solo se ejecuta el código de la página (verificado por su huella *sha256*), así que aunque alguien escribiera código en un campo, no correría.
- **Validación de lo que se publica:** solo se aceptan imágenes JPG, PNG, WebP o GIF (no SVG), enlaces `https://`, textos de hasta 5000 caracteres y direcciones de categoría sin caracteres raros. El tamaño total también tiene un límite.
- **Conflictos:** si dos personas editan a la vez, la segunda recibe un aviso en lugar de borrar los cambios de la primera.
- Además: protección contra *clickjacking*, `nosniff`, HSTS, `/admin` fuera de Google, rechazo de dominios que no son el tuyo, y escritura de datos que no se corrompe si se corta la luz.

---

## 6. Respaldos

- `Respaldar.bat` comprime la carpeta `data\` en `respaldos\`. **Copiá esos .zip a un pendrive o a Google Drive** una vez por semana. Si la PC se rompe, instalás todo de nuevo (pasos 1 a 3) y copiás `data\` adentro.
- `data\` tiene los usuarios: tratalo como algo privado y no lo compartas.

---

## 7. Actualizar la página en el futuro

La idea es guardar el **código** en un repositorio privado de GitHub. Los **datos** nunca van ahí (ya están excluidos en `.gitignore`).

**Una sola vez (en tu PC de trabajo):**

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "Primera versión"
```

Después creá un repositorio **privado** en github.com y seguí las instrucciones que te da para subirlo (`git remote add origin ...` y `git push -u origin main`). En la PC servidor, en lugar de copiar la carpeta a mano, hacé `git clone` de ese repositorio.

**Cada vez que quieras cambiar el diseño o agregar funciones:**

1. En tu PC de trabajo, cambiá lo que quieras en `src\` o `server\` (o pedímelo a mí).
2. Probalo con `Iniciar-servidor.bat --prueba`.
3. Subilo: `git add .`, después `git commit -m "qué cambié"` y `git push`.
4. En la PC servidor: doble clic en **`Actualizar.bat`** (como administrador). Baja el código nuevo y reinicia el servidor. Los viajes y usuarios no se tocan.

**Si alguna vez cambia la forma de los datos** (por ejemplo, un campo nuevo en los viajes), el código nuevo tiene que tolerar datos viejos. La página ya completa sola lo que falta con `ensureCats`.

---

## 8. Si tenés más de un cliente con su propia página

Hacé una copia de la carpeta por cliente, cada una con su `data\` propio y un puerto distinto en `data\config.json` (8080, 8081…). Agregá un *Public Hostname* por dominio en el mismo túnel de Cloudflare, apuntando al puerto de cada uno, y registrá una tarea por cliente (cambiando `StellaTurismo` en `Instalar-servicio.ps1`).

---

## Archivos

| Archivo | Para qué |
|---|---|
| `Instalar.bat` | Instala lo necesario (una vez) |
| `Crear-usuario.bat` | Crea un usuario editor |
| `Iniciar-servidor.bat` | Arranca el servidor a mano (con `--prueba` para probar) |
| `Instalar-servicio.ps1` | Deja el servidor arrancando solo con Windows |
| `Actualizar.bat` | Baja la última versión del código y reinicia |
| `Respaldar.bat` | Hace un .zip con los datos |
| `server\admin.py` | Usuarios, copias y restauración |
| `data\` | Viajes publicados, usuarios, copias y registro (no se sube a GitHub) |
| `build.py` | Arma `dist\index.html` para ver la página sin servidor |
