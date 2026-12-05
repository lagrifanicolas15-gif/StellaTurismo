"""Arma la página (un solo archivo HTML) a partir de src/.

Uso a mano:  python build.py            -> dist/index.html + una carpeta por categoría
El servidor (server/app.py) importa render_doc() y page_slugs() para armar la página
en memoria con los datos actuales, sin tocar dist/.
"""
import base64, hashlib, json, os, re, unicodedata

D = os.path.dirname(os.path.abspath(__file__))
CSS_FILES = ['base.css', 'admin.css', 'anim.css', 'mobile.css', 'cat.css']


def _r(f):
    with open(os.path.join(D, 'src', f), encoding='utf-8') as fh:
        return fh.read()


def load_state(path=None):
    with open(path or os.path.join(D, 'src', 'state.json'), encoding='utf-8') as fh:
        return json.load(fh)


def render_doc(state):
    """Devuelve (html, csp_script_hash). El hash permite una Content-Security-Policy estricta."""
    css = ''.join(_r(f) for f in CSS_FILES)
    js = _r('app.js')
    st = json.dumps(state, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    body = ('<style id="main-css">' + css + '</style>\n<div id="app"></div>\n'
            '<script type="application/json" id="stella-state">' + st + '</script>\n'
            '<script type="text/template" id="stella-shell">' + _r('shell.html') + '</script>\n'
            '<script id="stella-js">' + js + '</script>\n')
    doc = ('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
           + _r('head.txt') + '<style>[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n' + body + '</body></html>')
    h = "'sha256-" + base64.b64encode(hashlib.sha256(js.encode('utf-8')).digest()).decode() + "'"
    return doc, h


def slugify(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def page_slugs(state):
    """Direcciones válidas de la página (ej: 'paquetes/bus'). La de inicio es ''."""
    slugs = {'', 'paquetes'}  # sitio.com/paquetes sola lleva al inicio, en la parte de los paquetes
    for c in state.get('categories', []):
        slugs.add((c.get('slug') or slugify(c.get('name') or c.get('id'))).strip('/'))
        slugs.update(str(a).strip('/') for a in c.get('aliases', []) if a)  # direcciones viejas
    # Solo letras, números, guiones y barras: nunca '..' ni rutas raras
    return {s for s in slugs if s == '' or re.fullmatch(r'[a-z0-9-]+(/[a-z0-9-]+)*', s)}


def git_blob_sha(path):
    """Mismo identificador que GitHub le da al archivo: sirve para detectar si alguien publicó en el medio."""
    with open(path, 'rb') as fh:
        data = fh.read()
    return hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest()


GA4_RX = re.compile(r'G-[A-Z0-9]{4,16}')
CLARITY_RX = re.compile(r'[a-z0-9]{6,16}')


def analytics_ids(state):
    """Códigos de Google Analytics 4 y Microsoft Clarity (site.analytics), solo si tienen formato válido."""
    a = (state.get('site') or {}).get('analytics') or {}
    ga4 = a.get('ga4') if isinstance(a.get('ga4'), str) and GA4_RX.fullmatch(a.get('ga4')) else ''
    cl = a.get('clarity') if isinstance(a.get('clarity'), str) and CLARITY_RX.fullmatch(a.get('clarity')) else ''
    return ga4, cl


def csp_policy(script_hash, state, frame_ancestors=True):
    """Política de seguridad de la página. Abre paso a GA4 / Clarity solo si sus códigos están cargados."""
    ga4, cl = analytics_ids(state)
    script, connect, img = [script_hash], ["'self'"], ["'self'", 'data:', 'blob:']
    if ga4:
        script.append('https://www.googletagmanager.com')
        connect += ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com']
        img += ['https://*.google-analytics.com', 'https://*.googletagmanager.com']
    if cl:
        script.append('https://*.clarity.ms')
        connect += ['https://*.clarity.ms', 'https://c.bing.com']
        img += ['https://*.clarity.ms', 'https://c.bing.com']
    return ("default-src 'none'; script-src " + ' '.join(script) +
            "; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
            "img-src " + ' '.join(img) + "; connect-src " + ' '.join(connect) +
            "; base-uri 'none'; form-action 'self'; manifest-src 'self'" + ("; frame-ancestors 'none'" if frame_ancestors else ''))


def pages_csp(script_hash, state):
    # frame-ancestors no se puede poner en <meta>
    return '<meta http-equiv="Content-Security-Policy" content="' + csp_policy(script_hash, state, False) + '">'


def build_dist(pages=False):
    """Versión estática en dist/. Con pages=True (GitHub Pages): agrega rev, CSP y 404.html."""
    path = os.path.join(D, 'src', 'state.json')
    state = load_state(path)
    if pages:
        state['rev'] = git_blob_sha(path)
    doc, script_hash = render_doc(state)
    if pages:
        doc = doc.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + pages_csp(script_hash, state), 1)
    dist = os.path.join(D, 'dist')
    os.makedirs(dist, exist_ok=True)
    with open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8') as fh:
        fh.write(doc)
    print('dist/index.html', len(doc), 'bytes')
    slugs = page_slugs(state)
    # Borra lo generado antes para direcciones que ya no existen (solo carpetas marcadas con .categoria)
    for root_dir, dirs, files in os.walk(dist, topdown=False):
        rel = os.path.relpath(root_dir, dist).replace(os.sep, '/')
        if rel != '.' and '.categoria' in files and rel not in slugs:
            for f in ('index.html', '.categoria'):
                os.remove(os.path.join(root_dir, f))
        if rel != '.' and not os.listdir(root_dir):
            os.rmdir(root_dir)
    for slug in sorted(s for s in slugs if s):
        os.makedirs(os.path.join(dist, slug), exist_ok=True)
        with open(os.path.join(dist, slug, 'index.html'), 'w', encoding='utf-8') as fh:
            fh.write(doc)
        with open(os.path.join(dist, slug, '.categoria'), 'w') as fh:
            fh.write('generado por build.py\n')
        print('dist/' + slug + '/index.html')
    if pages:
        # Enlaces directos a un viaje (/paquetes/bus/mar-del-plata): GitHub Pages muestra 404.html y la página resuelve la ruta
        with open(os.path.join(dist, '404.html'), 'w', encoding='utf-8') as fh:
            fh.write(doc)
        open(os.path.join(dist, '.nojekyll'), 'w').close()
        print('dist/404.html (GitHub Pages)')
        # Versión que está publicada: el panel la compara con la de GitHub para avisar si la página quedó atrasada
        with open(os.path.join(dist, 'version.json'), 'w', encoding='utf-8') as fh:
            # commit: lo usa la revisión automática de GitHub Actions para saber si la página quedó atrasada
            json.dump({'rev': state['rev'], 'commit': os.environ.get('GITHUB_SHA', '')}, fh)
        print('dist/version.json')


if __name__ == '__main__':
    import sys
    build_dist(pages='--pages' in sys.argv)
