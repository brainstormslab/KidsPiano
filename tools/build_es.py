"""Makes `es` (served at /es) from index.html, so links shared in Spanish show a Spanish preview.
Run after every change to index.html: python3 tools/build_es.py   (--check only compares)"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOME = 'https://kidspiano.brainstormslab.com/'
T = 'Piano para niños: teclas grandes y canciones fáciles'
D = 'Un piano de colores para los más pequeños, con personajes que cantan y canciones fáciles de seguir. Gratis y sin instalar nada.'
s = open(f'{ROOT}/index.html', encoding='utf-8').read()
def sub(pattern, value):
    global s
    s, n = re.subn(pattern, lambda m: m[1] + value + m[2], s)
    assert n == 1, (n, pattern)
sub(r'(<html lang=")en(">)', 'es')
sub(r'(<title>).*?(</title>)', T)
sub(r'(<meta name="description" content=").*?(">)', D)
sub(r'(<link rel="canonical" href=").*?(">)', HOME + 'es')
sub(r'(<meta property="og:locale" content=").*?(">)', 'es_MX')
sub(r'(<meta property="og:site_name" content=").*?(">)', 'Piano para niños · BrainstormsLab')
sub(r'(<meta property="og:url" content=").*?(">)', HOME + 'es')
sub(r'(<meta property="og:title" content=").*?(">)', T)
sub(r'(<meta property="og:description" content=").*?(">)', D)
sub(r'(<meta property="og:image:alt" content=").*?(">)', 'Ocho teclas de piano de colores, cada una con un personaje sonriente')
if '--check' in sys.argv:
    same = open(f'{ROOT}/es', encoding='utf-8').read() == s
    print('es is up to date' if same else 'es is OLD: run tools/build_es.py'); sys.exit(not same)
open(f'{ROOT}/es', 'w', encoding='utf-8').write(s)
