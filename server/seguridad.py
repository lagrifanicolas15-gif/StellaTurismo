"""Contraseñas, sesiones, límites de intentos y validación de lo que se publica."""
import base64, hashlib, hmac, json, os, re, secrets, threading, time

# ---------------------------------------------------------------- contraseñas
_N, _R, _P = 2 ** 14, 8, 1


def hash_password(pw):
    salt = os.urandom(16)
    h = hashlib.scrypt(pw.encode('utf-8'), salt=salt, n=_N, r=_R, p=_P, dklen=32)
    return 'scrypt$%d$%d$%d$%s$%s' % (_N, _R, _P, base64.b64encode(salt).decode(), base64.b64encode(h).decode())


def check_password(pw, stored):
    try:
        _, n, r, p, salt, h = stored.split('$')
        got = hashlib.scrypt(pw.encode('utf-8'), salt=base64.b64decode(salt), n=int(n), r=int(r), p=int(p), dklen=32)
        return hmac.compare_digest(got, base64.b64decode(h))
    except Exception:
        return False


# Para que un usuario inexistente tarde lo mismo que uno con clave equivocada
DUMMY_HASH = hash_password(secrets.token_hex(8))


def password_problem(pw):
    if len(pw) < 10:
        return 'La contraseña tiene que tener al menos 10 caracteres.'
    if pw.lower() in {'stellaturismo', 'contraseña1', 'password123', '1234567890', 'qwertyuiop'}:
        return 'Esa contraseña es muy fácil de adivinar.'
    return None


# ---------------------------------------------------------------- sesiones
IDLE = 2 * 3600       # se cierra sola tras 2 horas sin usar
ABSOLUTE = 12 * 3600  # y siempre a las 12 horas


class Sessions:
    def __init__(self):
        self._s, self._lock = {}, threading.Lock()

    @staticmethod
    def _k(token):
        return hashlib.sha256(token.encode()).hexdigest()

    def create(self, user):
        token, now = secrets.token_urlsafe(32), time.time()
        with self._lock:
            self._s[self._k(token)] = {'user': user, 'csrf': secrets.token_urlsafe(24), 'created': now, 'last': now}
        return token

    def get(self, token):
        if not token:
            return None
        now = time.time()
        with self._lock:
            s = self._s.get(self._k(token))
            if not s:
                return None
            if now - s['last'] > IDLE or now - s['created'] > ABSOLUTE:
                del self._s[self._k(token)]
                return None
            s['last'] = now
            return dict(s)

    def drop(self, token):
        with self._lock:
            self._s.pop(self._k(token or ''), None)

    def drop_user(self, user):
        with self._lock:
            for k in [k for k, v in self._s.items() if v['user'] == user]:
                del self._s[k]


# ---------------------------------------------------------------- límite de intentos
class Limiter:
    """Cuenta fallos por clave (IP o usuario). Pasado el máximo, bloquea un rato."""

    def __init__(self, max_fails, window, lock_for):
        self.max, self.window, self.lock_for = max_fails, window, lock_for
        self._f, self._lock = {}, threading.Lock()

    def blocked(self, key):
        with self._lock:
            e = self._f.get(key)
            return bool(e and e.get('until', 0) > time.time())

    def fail(self, key):
        now = time.time()
        with self._lock:
            e = self._f.setdefault(key, {'t': []})
            e['t'] = [t for t in e['t'] if now - t < self.window] + [now]
            if len(e['t']) >= self.max:
                e['until'], e['t'] = now + self.lock_for, []

    def ok(self, key):
        with self._lock:
            self._f.pop(key, None)

    def hit(self, key):
        """Para acciones permitidas pero limitadas (ej: publicar). Devuelve False si se pasó."""
        now = time.time()
        with self._lock:
            e = self._f.setdefault(key, {'t': []})
            e['t'] = [t for t in e['t'] if now - t < self.window]
            if len(e['t']) >= self.max:
                return False
            e['t'].append(now)
            return True


# ---------------------------------------------------------------- validación del contenido
class Invalid(Exception):
    pass


DATA_IMG = re.compile(r'data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}')
ID = re.compile(r'[A-Za-z0-9_-]{1,40}')
WORD = re.compile(r'[a-z0-9-]{0,30}')
SLUG = re.compile(r'[a-z0-9-]+(/[a-z0-9-]+)*')
URL = re.compile(r'https?://[^\s"<>\'`\\]{1,500}', re.I)
MAX_IMG = 4 * 1024 * 1024
MAX_TXT = 5000


def _walk(o, path, depth=0):
    if depth > 8:
        raise Invalid('Los datos tienen una forma inesperada.')
    if isinstance(o, dict):
        if len(o) > 60:
            raise Invalid('Demasiados campos en ' + path)
        for k, v in o.items():
            if not isinstance(k, str) or not re.fullmatch(r'[A-Za-z0-9_]{1,40}', k):
                raise Invalid('Nombre de campo no válido.')
            _walk(v, path + '.' + k, depth + 1)
    elif isinstance(o, list):
        if len(o) > 400:
            raise Invalid('Demasiados elementos en ' + path)
        for v in o:
            _walk(v, path + '[]', depth + 1)
    elif isinstance(o, str):
        if o.startswith('data:'):
            if len(o) > MAX_IMG or not DATA_IMG.fullmatch(o):
                raise Invalid('Hay una imagen que no es válida o es demasiado grande (' + path + ').')
        elif len(o) > MAX_TXT:
            raise Invalid('Hay un texto demasiado largo (' + path + ').')
    elif o is None or isinstance(o, (bool, int, float)):
        pass
    else:
        raise Invalid('Tipo de dato no válido.')


def _img(v, where):
    if v in ('', None):
        return
    if not isinstance(v, str) or not DATA_IMG.fullmatch(v):
        raise Invalid('La imagen de ' + where + ' no es válida. Subila de nuevo desde el panel.')


def _re(rx, v, where, allow_empty=True):
    if (v in ('', None) and allow_empty):
        return
    if not isinstance(v, str) or not rx.fullmatch(v):
        raise Invalid('Valor no válido en ' + where + '.')


def validate_state(s):
    if not isinstance(s, dict):
        raise Invalid('Los datos no tienen el formato esperado.')
    _walk(s, 'datos')
    for k in ('logos', 'site'):
        if not isinstance(s.get(k), dict):
            raise Invalid('Faltan datos de “' + k + '”.')
    for k in ('trips', 'reviews', 'categories'):
        if not isinstance(s.get(k, []), list):
            raise Invalid('Faltan datos de “' + k + '”.')
    for k, v in s['logos'].items():
        _img(v, 'los logos')
    for k, v in (s['site'].get('social') or {}).items():
        if v not in ('', None) and not (isinstance(v, str) and URL.fullmatch(v.strip())):
            raise Invalid('El enlace de redes sociales “' + k + '” tiene que empezar con https://')
    an = s['site'].get('analytics') or {}
    if not isinstance(an, dict):
        raise Invalid('Datos de estadísticas no válidos.')
    _re(re.compile(r'G-[A-Z0-9]{4,16}'), an.get('ga4'), 'el código de Google Analytics')
    _re(re.compile(r'[a-z0-9]{6,16}'), an.get('clarity'), 'el código de Microsoft Clarity')
    seen = set()
    for c in s.get('categories', []):
        if not isinstance(c, dict):
            raise Invalid('Categoría no válida.')
        _re(ID, c.get('id'), 'una categoría', False)
        _re(WORD, c.get('tone'), 'el color de una categoría')
        _re(WORD, c.get('icon'), 'el ícono de una categoría')
        _re(SLUG, (c.get('slug') or '').strip('/') or None, 'la dirección de una categoría')
        for a in c.get('aliases') or []:
            _re(SLUG, str(a).strip('/'), 'la dirección de una categoría', False)
        _img(c.get('img'), 'la categoría “' + str(c.get('name', '')) + '”')
        seen.add(c['id'])
    for t in s.get('trips', []):
        if not isinstance(t, dict):
            raise Invalid('Viaje no válido.')
        name = '“' + str(t.get('title', ''))[:40] + '”'
        _re(ID, t.get('id'), 'un viaje', False)
        _re(ID, t.get('cat'), 'la categoría del viaje ' + name)
        if t.get('statusStyle') not in (None, '', 'warm', 'blue'):
            raise Invalid('Color de cartel no válido en ' + name + '.')
        _img(t.get('img'), 'el folleto de ' + name)
        _img(t.get('photo'), 'la foto de ' + name)
    for r in s.get('reviews', []):
        if not isinstance(r, dict):
            raise Invalid('Reseña no válida.')
        _re(ID, r.get('id'), 'una reseña', False)
        st = r.get('stars', 5)
        if not isinstance(st, (int, float)) or not 1 <= st <= 5:
            raise Invalid('Las estrellas tienen que ir de 1 a 5.')
    return s


def dumps(s):
    return json.dumps(s, ensure_ascii=False, indent=1)
