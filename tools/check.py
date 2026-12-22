"""Smoke test: python3 tools/check.py [--art] [axe.min.js path]
Needs Playwright for Python. --art also redraws the icons and the share picture."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'
AXE = next((a for a in sys.argv[1:] if a.endswith('.js')), None)
SHOTS = os.environ.get('SHOTS')
TWINKLE = '004455433221104433221443322100445543322110'
bad = []
def ok(name, cond, extra=''):
    print(('ok   ' if cond else 'FAIL ') + name, extra)
    if not cond: bad.append(name)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, lang in [('upright', 390, 844, 'en-US'), ('small', 320, 568, 'es-MX'), ('android', 360, 740, 'es-MX'), ('sideways', 844, 390, 'es-MX'), ('tablet', 1024, 768, 'en-US')]:
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale=lang, bypass_csp=False)
        g = c.new_page(); errs = []
        g.on('pageerror', lambda e: errs.append(str(e)))
        g.on('console', lambda m: m.type == 'error' and 'umami' not in (m.text + str(m.location)) and errs.append(m.text))
        g.route('https://cloud.umami.is/**', lambda r: r.abort())
        g.goto(URL); g.wait_for_timeout(200)
        K = g.locator('.key'); on = lambda: g.evaluate("[...document.querySelectorAll('.key')].map((k,i)=>k.classList.contains('on')?i:-1).filter(i=>i>=0)")
        bx = [K.nth(i).bounding_box() for i in range(8)]
        pt = lambda i, k: dict(x=bx[i]['x'] + bx[i]['width'] / 2, y=bx[i]['y'] + bx[i]['height'] / 2, id=k)
        if SHOTS: g.screenshot(path=f'{SHOTS}/{name}.png')
        ok(name + ' bar fits one row', g.evaluate("document.querySelector('.bar').offsetHeight") <= 54, g.evaluate("document.querySelector('.bar').offsetHeight"))
        cd = c.new_cdp_session(g); touch = lambda t, pts: cd.send('Input.dispatchTouchEvent', dict(type=t, touchPoints=pts))
        touch('touchStart', [pt(0, 1), pt(2, 2), pt(4, 3)]); ok(name + ' chord', on() == [0, 2, 4])
        touch('touchMove', [pt(1, 1), pt(2, 2), pt(4, 3)]); ok(name + ' slide', on() == [1, 2, 4])
        touch('touchEnd', []); ok(name + ' release', on() == [])
        K.nth(3).focus(); g.keyboard.press('Enter'); ok(name + ' keyboard', on() == [3]); g.wait_for_timeout(350)
        ok(name + ' no overflow', not g.evaluate('document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight'))
        if AXE:
            g2 = b.new_context(viewport={'width': w, 'height': h}, bypass_csp=True).new_page(); g2.route('https://cloud.umami.is/**', lambda r: r.abort()); g2.goto(URL); g2.add_script_tag(path=AXE)
            v = g2.evaluate('axe.run().then(r=>r.violations.map(v=>v.id))'); ok(name + ' axe free play', v == [], v)
            g2.click('#song'); v = g2.evaluate('axe.run().then(r=>r.violations.map(v=>v.id))'); ok(name + ' axe song', v == [], v)
        g.click('#song'); first = g.inner_text('#say'); K.nth(5).click()
        ok(name + ' other key keeps place', g.inner_text('#say') == first, first)
        if SHOTS: g.wait_for_timeout(400); g.screenshot(path=f'{SHOTS}/{name}-song.png')
        for k in TWINKLE: K.nth(int(k)).click()
        ok(name + ' song finishes', g.inner_text('#songTitle') in ('You did it!', '¡Lo lograste!'))
        g.click('#next'); g.click('#song'); ok(name + ' back to free play', g.is_visible('#sounds'))
        g.click('#names'); s = K.first.inner_text(); g.reload(); ok(name + ' names remembered', K.first.inner_text() == s, s)
        ok(name + ' no errors', not errs, errs)
    if '--art' in sys.argv:
        g = b.new_page(viewport={'width': 1200, 'height': 630}); g.route('https://cloud.umami.is/**', lambda r: r.abort()); g.goto(URL)
        g.add_style_tag(url=URL + 'assets/style.css')
        g.evaluate("document.querySelector('.bar').hidden=true"); g.wait_for_timeout(300); g.screenshot(path=ROOT + '/og/kidspiano.png')
        svg = g.evaluate("document.querySelectorAll('.face>svg:first-child')[2].outerHTML")
        for f, n in [('icon-512', 512), ('icon-192', 192), ('apple-touch-icon', 180)]:
            i = b.new_page(viewport={'width': n, 'height': n})
            i.set_content(f'<body style="margin:0;height:100vh;background:#FFD93B;display:grid;place-items:center"><style>.open{{display:none}}svg{{width:56vw;overflow:visible}}</style>{svg}')
            i.screenshot(path=f'{ROOT}/assets/icons/{f}.png')
    b.close()
print('ALL GOOD' if not bad else 'FAILED: ' + ', '.join(bad)); sys.exit(bool(bad))
