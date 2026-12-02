"""Herramientas de administración (se usan desde la computadora donde corre el servidor).

  python server/admin.py nuevo-usuario          crea un usuario para editar la página
  python server/admin.py cambiar-clave          cambia la contraseña de un usuario
  python server/admin.py borrar-usuario         quita un usuario
  python server/admin.py usuarios               lista los usuarios
  python server/admin.py copias                 lista las copias guardadas de la página
  python server/admin.py restaurar <número>     vuelve a una copia anterior

Después de cambiar o borrar un usuario, reiniciá el servidor para cerrar sus sesiones abiertas.
"""
import datetime, getpass, glob, json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import seguridad as sec  # noqa: E402

ROOT = os.path.dirname(HERE)
DATA = os.environ.get('STELLA_DATA') or os.path.join(ROOT, 'data')
USERS = os.path.join(DATA, 'usuarios.json')
STATE = os.path.join(DATA, 'state.json')
BACKUPS = os.path.join(DATA, 'copias')


def load():
    os.makedirs(DATA, exist_ok=True)
    if not os.path.exists(USERS):
        return {}
    with open(USERS, encoding='utf-8') as fh:
        return json.load(fh)


def save(u):
    tmp = USERS + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as fh:
        json.dump(u, fh, indent=1, ensure_ascii=False)
    os.replace(tmp, USERS)


def ask_pw():
    while True:
        a = getpass.getpass('Contraseña (no se ve mientras escribís): ')
        prob = sec.password_problem(a)
        if prob:
            print('  ' + prob)
            continue
        if getpass.getpass('Repetila: ') != a:
            print('  No coinciden, probá de nuevo.')
            continue
        return a


def ask_user():
    u = input('Usuario (sin espacios, ej: stella): ').strip().lower()
    if not re.fullmatch(r'[a-z0-9._-]{3,40}', u):
        sys.exit('El usuario tiene que tener entre 3 y 40 letras, números, puntos o guiones.')
    return u


def main(argv):
    cmd = argv[1] if len(argv) > 1 else ''
    users = load()
    if cmd == 'nuevo-usuario':
        u = ask_user()
        if u in users:
            sys.exit('Ese usuario ya existe. Usá cambiar-clave.')
        users[u] = {'hash': sec.hash_password(ask_pw()), 'creado': datetime.date.today().isoformat()}
        save(users)
        print('Listo: usuario “%s” creado. Entrá en tu-sitio/admin' % u)
    elif cmd == 'cambiar-clave':
        u = ask_user()
        if u not in users:
            sys.exit('Ese usuario no existe.')
        users[u]['hash'] = sec.hash_password(ask_pw())
        save(users)
        print('Contraseña cambiada. Reiniciá el servidor para cerrar las sesiones abiertas.')
    elif cmd == 'borrar-usuario':
        u = ask_user()
        if users.pop(u, None) is None:
            sys.exit('Ese usuario no existe.')
        save(users)
        print('Usuario borrado. Reiniciá el servidor para cerrar sus sesiones abiertas.')
    elif cmd == 'usuarios':
        for u, v in sorted(users.items()):
            print('  %-20s creado %s' % (u, v.get('creado', '?')))
        if not users:
            print('  (no hay usuarios)')
    elif cmd == 'copias':
        files = sorted(glob.glob(os.path.join(BACKUPS, 'state-*.json')), reverse=True)
        for i, f in enumerate(files, 1):
            print('  %2d  %s' % (i, os.path.basename(f)[6:-5]))
        if not files:
            print('  (todavía no hay copias: se crean cada vez que alguien publica)')
    elif cmd == 'restaurar' and len(argv) > 2 and argv[2].isdigit():
        files = sorted(glob.glob(os.path.join(BACKUPS, 'state-*.json')), reverse=True)
        n = int(argv[2])
        if not 1 <= n <= len(files):
            sys.exit('No existe la copia %d. Mirá la lista con: python server/admin.py copias' % n)
        with open(files[n - 1], encoding='utf-8') as fh:
            old = json.load(fh)
        with open(STATE, encoding='utf-8') as fh:
            cur = json.load(fh)
        stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
        shutil.copyfile(STATE, os.path.join(BACKUPS, 'state-%s-antes-de-restaurar.json' % stamp))
        old['rev'] = cur.get('rev', 0) + 1
        with open(STATE + '.tmp', 'w', encoding='utf-8') as fh:
            fh.write(sec.dumps(old))
        os.replace(STATE + '.tmp', STATE)
        print('Página restaurada a la copia %s. Ya se ve en el sitio.' % os.path.basename(files[n - 1])[6:-5])
    else:
        print(__doc__)


if __name__ == '__main__':
    main(sys.argv)
