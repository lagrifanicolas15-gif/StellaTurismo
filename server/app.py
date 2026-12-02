"""Servidor de Stella Turismo: muestra la página y permite editarla con usuario y contraseña.

Arrancar:   python server/app.py            (usa data/config.json)
Prueba:     python server/app.py --prueba   (http://localhost:8080, sin exigir HTTPS)
"""
import base64, datetime, glob, hashlib, hmac, ipaddress, json, os, shutil, sys, threading, time
from urllib.parse import urlparse

from flask import Flask, Response, jsonify, request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
sys.path.insert(0, HERE)
import build  # noqa: E402
import seguridad as sec  # noqa: E402

DATA = os.environ.get('STELLA_DATA') or os.path.join(ROOT, 'data')
STATE = os.path.join(DATA, 'state.json')
USERS = os.path.join(DATA, 'usuarios.json')
CONFIG = os.path.join(DATA, 'config.json')
BACKUPS = os.path.join(DATA, 'copias')
LOG = os.path.join(DATA, 'registro.log')
KEEP_BACKUPS = 60

DEFAULT_CONFIG = {
    "host": "127.0.0.1",
    "port": 8080,
    "https": True,
    "detras_de_cloudflare": True,
    "dominios": []
}
PRUEBA = '--prueba' in sys.argv


def ensure_data():
    os.makedirs(BACKUPS, exist_ok=True)
    if not os.path.exists(STATE):
        shutil.copyfile(os.path.join(ROOT, 'src', 'state.json'), STATE)
    if not os.path.exists(CONFIG):
        with open(CONFIG, 'w', encoding='utf-8') as fh:
            json.dump(DEFAULT_CONFIG, fh, indent=2)
    if not os.path.exists(USERS):
        with open(USERS, 'w', encoding='utf-8') as fh:
            fh.write('{}')


ensure_data()
with open(CONFIG, encoding='utf-8') as fh:
    CFG = {**DEFAULT_CONFIG, **json.load(fh)}
if PRUEBA:
    CFG.update(https=False, detras_de_cloudflare=False, host='127.0.0.1')
COOKIE_SECURE = bool(CFG['https'])
COOKIE = '__Host-stella' if COOKIE_SECURE else 'stella'

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 40 * 1024 * 1024
sessions = sec.Sessions()
login_ip = sec.Limiter(max_fails=10, window=900, lock_for=900)     # 10 fallos en 15 min por IP
login_user = sec.Limiter(max_fails=5, window=900, lock_for=900)    # 5 fallos en 15 min por usuario
publish_limit = sec.Limiter(max_fails=40, window=600, lock_for=0)  # 40 publicaciones cada 10 min
_lock = threading.Lock()


def log(msg):
    line = '%s  %s  %s\n' % (datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), client_ip(), msg)
    with open(LOG, 'a', encoding='utf-8') as fh:
        fh.write(line)


def client_ip():
    try:
        ip = request.remote_addr or ''
    except RuntimeError:
        return '-'
    if CFG['detras_de_cloudflare'] and ip in ('127.0.0.1', '::1'):
        cf = request.headers.get('CF-Connecting-IP', '')
        try:
            return str(ipaddress.ip_address(cf.strip()))
        except ValueError:
            pass
    return ip


def read_json(p):
    with open(p, encoding='utf-8') as fh:
        return json.load(fh)


def write_atomic(p, text):
    tmp = p + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as fh:
        fh.write(text)
        fh.flush()
        os.fsync(fh.fileno())
    os.replace(tmp, p)


# ---------------------------------------------------------------- página pública (en memoria)
_page = {'key': None}


def page():
    """Arma la página con los datos actuales. Se rehace sola si cambian los datos o el código."""
    files = [STATE] + [os.path.join(ROOT, 'src', f) for f in build.CSS_FILES + ['app.js', 'shell.html', 'head.txt']]
    key = tuple(os.path.getmtime(f) for f in files)
    if _page['key'] != key:
        st = read_json(STATE)
        doc, js_hash = build.render_doc(st)
        _page.update(key=key, doc=doc.encode('utf-8'), hash=js_hash, slugs=build.page_slugs(st), csp=build.csp_policy(js_hash, st),
                     etag=hashlib.sha256(doc.encode('utf-8')).hexdigest()[:32])
    return _page


def csp(script_hash):
    return ("default-src 'none'; script-src " + script_hash + "; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
            "img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'self'; "
            "frame-ancestors 'none'; manifest-src 'self'")


@app.after_request
def headers(resp):
    h = resp.headers
    h['X-Content-Type-Options'] = 'nosniff'
    h['X-Frame-Options'] = 'DENY'
    h['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    h['Permissions-Policy'] = 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
    h['Cross-Origin-Opener-Policy'] = 'same-origin'
    h['Cross-Origin-Resource-Policy'] = 'same-origin'
    if 'Content-Security-Policy' not in h:
        h['Content-Security-Policy'] = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'"
    if COOKIE_SECURE:
        h['Strict-Transport-Security'] = 'max-age=31536000'
    if request.path.startswith('/api/') or request.path.startswith('/admin'):
        h['Cache-Control'] = 'no-store'
        h['X-Robots-Tag'] = 'noindex, nofollow'
    return resp


@app.before_request
def check_host():
    doms = [d.lower() for d in CFG.get('dominios') or []]
    if doms and not PRUEBA:
        host = (request.host or '').split(':')[0].lower()
        if host not in doms and host not in ('localhost', '127.0.0.1'):
            return Response('Not found', 404)


def not_found():
    return Response('<!doctype html><meta charset="utf-8"><title>No encontrado</title>'
                    '<p style="font:20px system-ui;margin:3rem">Esta página no existe. <a href="/">Ir al inicio de Stella Turismo</a></p>',
                    404, mimetype='text/html')


@app.get('/')
@app.get('/<path:p>')
def public(p=''):
    pg = page()
    if p.strip('/') not in pg['slugs']:
        return not_found()
    if request.headers.get('If-None-Match') == '"' + pg['etag'] + '"':
        resp = Response(status=304)
    else:
        resp = Response(pg['doc'], mimetype='text/html')
    resp.headers['ETag'] = '"' + pg['etag'] + '"'
    resp.headers['Cache-Control'] = 'no-cache'
    resp.headers['Content-Security-Policy'] = pg['csp']
    return resp


@app.get('/robots.txt')
def robots():
    return Response('User-agent: *\nDisallow: /admin\nDisallow: /api/\n', mimetype='text/plain')


# ---------------------------------------------------------------- administración
def current():
    return sessions.get(request.cookies.get(COOKIE))


def same_origin():
    o = request.headers.get('Origin')
    if not o:  # algunos navegadores no la mandan en mismo origen; exigimos Sec-Fetch-Site
        return request.headers.get('Sec-Fetch-Site', 'same-origin') == 'same-origin'
    return urlparse(o).netloc.lower() == (request.host or '').lower()


def guard():
    """Sesión válida + CSRF + mismo origen. Devuelve (sesión, error)."""
    s = current()
    if not s:
        return None, (jsonify(error='Tu sesión se cerró. Volvé a entrar en /admin.', code='auth'), 401)
    if not same_origin() or not hmac.compare_digest(request.headers.get('X-CSRF-Token', ''), s['csrf']):
        return None, (jsonify(error='Pedido no permitido.', code='csrf'), 403)
    return s, None


LOGIN_HTML = open(os.path.join(HERE, 'login.html'), encoding='utf-8').read()
_lj = LOGIN_HTML.split('<script>')[1].split('</script>')[0]
LOGIN_HASH = "'sha256-" + base64.b64encode(hashlib.sha256(_lj.encode('utf-8')).digest()).decode() + "'"


@app.get('/admin')
def admin_page():
    resp = Response(LOGIN_HTML, mimetype='text/html')
    resp.headers['Content-Security-Policy'] = csp(LOGIN_HASH)
    return resp


@app.post('/api/login')
def login():
    if not same_origin():
        return jsonify(error='Pedido no permitido.'), 403
    d = request.get_json(silent=True) or {}
    user = str(d.get('usuario', '')).strip().lower()[:60]
    pw = str(d.get('clave', ''))[:200]
    ip = client_ip()
    if login_ip.blocked(ip) or login_user.blocked(user):
        log('login BLOQUEADO usuario=%s' % user)
        return jsonify(error='Demasiados intentos. Esperá 15 minutos y probá de nuevo.'), 429
    users = read_json(USERS)
    u = users.get(user)
    good = sec.check_password(pw, u['hash'] if u else sec.DUMMY_HASH) and bool(u)
    if not good:
        login_ip.fail(ip)
        login_user.fail(user)
        log('login FALLIDO usuario=%s' % user)
        time.sleep(0.5)
        return jsonify(error='Usuario o contraseña incorrectos.'), 401
    login_ip.ok(ip)
    login_user.ok(user)
    token = sessions.create(user)
    log('login OK usuario=%s' % user)
    resp = jsonify(ok=True)
    resp.set_cookie(COOKIE, token, httponly=True, secure=COOKIE_SECURE, samesite='Strict', path='/')
    # Marca visible (sin secretos) para que la página sepa que tiene que mostrar el botón de editar
    resp.set_cookie('stella_admin', '1', secure=COOKIE_SECURE, samesite='Strict', path='/', max_age=sec.ABSOLUTE)
    return resp


@app.get('/api/me')
def me():
    s = current()
    if not s:
        resp = jsonify(error='auth')
        resp.delete_cookie('stella_admin', path='/')
        return resp, 401
    return jsonify(usuario=s['user'], csrf=s['csrf'])


@app.post('/api/logout')
def logout():
    s, err = guard()
    if s:
        sessions.drop(request.cookies.get(COOKIE))
        log('logout usuario=%s' % s['user'])
    resp = jsonify(ok=True)
    resp.delete_cookie(COOKIE, path='/', secure=COOKIE_SECURE, samesite='Strict')
    resp.delete_cookie('stella_admin', path='/')
    return resp


@app.post('/api/publicar')
def publish():
    s, err = guard()
    if err:
        return err
    if not publish_limit.hit(s['user']):
        return jsonify(error='Estás publicando muy seguido. Esperá unos minutos.', code='rate_limited'), 429
    new = request.get_json(silent=True)
    try:
        sec.validate_state(new)
    except sec.Invalid as e:
        log('publicar RECHAZADO usuario=%s motivo=%s' % (s['user'], e))
        return jsonify(error=str(e), code='invalid'), 400
    with _lock:
        cur = read_json(STATE)
        if new.get('rev', 0) != cur.get('rev', 0):
            return jsonify(error='conflict', code='conflict'), 409
        new['rev'] = cur.get('rev', 0) + 1
        stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
        shutil.copyfile(STATE, os.path.join(BACKUPS, 'state-%s-%s.json' % (stamp, s['user'])))
        for old in sorted(glob.glob(os.path.join(BACKUPS, 'state-*.json')))[:-KEEP_BACKUPS]:
            os.remove(old)
        write_atomic(STATE, sec.dumps(new))
    log('publicar OK usuario=%s rev=%d' % (s['user'], new['rev']))
    return jsonify(ok=True, rev=new['rev'])


@app.errorhandler(413)
def too_large(e):
    return jsonify(error='La página quedó demasiado pesada. Probá con imágenes más chicas.', code='too_large'), 413


if __name__ == '__main__':
    from waitress import serve
    if not read_json(USERS):
        print('\n  AVISO: todavía no hay usuarios. Creá uno con:  python server/admin.py nuevo-usuario\n')
    print('Stella Turismo en http://%s:%d  %s' % (CFG['host'], CFG['port'], '(modo prueba)' if PRUEBA else ''))
    serve(app, host=CFG['host'], port=int(CFG['port']), threads=8, ident='')
