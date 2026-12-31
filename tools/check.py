"""Smoke test: python3 tools/check.py [--art] [axe.min.js path]
Needs Playwright for Python. --art also redraws the icons and the share picture."""
import functools, http.server, os, re, sys, threading
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def guess_type(self, path): return 'text/html' if path.endswith('/es') else super().guess_type(path)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'
OUTSIDE = re.compile(r'https://')  # nothing from other sites is loaded or counted while testing
AXE = next((a for a in sys.argv[1:] if a.endswith('.js')), None)
LIVE = 'https://kidspiano.brainstormslab.com/'
SHOTS = os.environ.get('SHOTS')
TWINKLE = '004455433221104433221443322100445543322110'
bad = []
def ok(name, cond, extra=''):
    print(('ok   ' if cond else 'FAIL ') + name, extra)
    if not cond: bad.append(name)
JS = open(f'{ROOT}/assets/piano.js', encoding='utf-8').read()
TUNES = re.findall(r"'([0-7]+)'", re.search(r'const TUNES = \[(.*?)\];', JS, re.S)[1])
SONGS = [re.findall(r"'((?:[^'\\]|\\.)*)'", x) for x in re.findall(r'songs: \[(.*?)\] }', JS)]
ok('songs: a title in each language for every tune', len(SONGS) == 2 and all(len(x) == len(TUNES) for x in SONGS), (len(TUNES), [len(x) for x in SONGS]))
ok('songs: each fits in a send link (64 notes)', TUNES[0] == TWINKLE and all(len(t) <= 64 for t in TUNES), [len(t) for t in TUNES])
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, lang in [('upright', 390, 844, 'en-US'), ('small', 320, 568, 'es-MX'), ('android', 360, 740, 'es-MX'), ('sideways', 844, 390, 'es-MX'), ('tablet', 1024, 768, 'en-US')]:
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale=lang, permissions=['clipboard-read', 'clipboard-write'])
        c.add_init_script('navigator.share = (d) => { window.shared = d; return Promise.resolve(); }')  # headless Chrome has no share menu
        g = c.new_page(); errs = []
        g.on('pageerror', lambda e: errs.append(str(e)))
        g.on('console', lambda m: m.type == 'error' and 'ERR_FAILED' not in m.text and errs.append(m.text))
        g.route(OUTSIDE, lambda r: r.abort())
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
            g2 = b.new_context(viewport={'width': w, 'height': h}, bypass_csp=True).new_page(); g2.route(OUTSIDE, lambda r: r.abort()); g2.goto(URL); g2.add_script_tag(path=AXE)
            v = g2.evaluate('axe.run().then(r=>r.violations.map(v=>v.id))'); ok(name + ' axe free play', v == [], v)
            g2.click('#send'); v = g2.evaluate('axe.run().then(r=>r.violations.map(v=>v.id))'); ok(name + ' axe sheet', v == [], v); g2.keyboard.press('Escape')
            g3 = g2.context.new_page(); g3.route(OUTSIDE, lambda r: r.abort()); g3.goto(URL + '#s=000505&w=cousin'); g3.add_script_tag(path=AXE); v = g3.evaluate('axe.run().then(r=>r.violations.map(v=>v.id))'); ok(name + ' axe gift', v == [], v)
            g2.click('#song'); v = g2.evaluate('axe.run().then(r=>r.violations.map(v=>v.id))'); ok(name + ' axe song', v == [], v)
        # sending it to someone
        g.reload(); g.click('#send'); ok(name + ' sheet opens', g.is_visible('#sheet'))
        g.locator('.person').first.click(); g.wait_for_timeout(200)
        if SHOTS: g.screenshot(path=f'{SHOTS}/{name}-send.png')
        wa = parse_qs(urlparse(g.get_attribute('#wa', 'href')).query)['text'][0]
        ok(name + ' WhatsApp message', ('para mi prima' if lang[:2] == 'es' else 'for my cousin') in wa and wa.split('\n')[-1] == LIVE + ('es' if lang[:2] == 'es' else ''), repr(wa))
        ok(name + ' sheet fits sideways', g.evaluate("(d=>d.scrollWidth<=d.clientWidth)(document.querySelector('#sheet'))"))
        ok(name + ' no song yet: piano only', g.is_visible('#tip') and not g.is_visible('#pick') and g.is_visible('#fb'))
        b2 = g.locator('#wa').bounding_box(); d = g.locator('#sheet').bounding_box()
        ok(name + ' WhatsApp visible without scrolling', b2['y'] + b2['height'] <= d['y'] + d['height'])
        g.keyboard.press('Escape'); ok(name + ' sheet closes', not g.is_visible('#sheet') and g.evaluate('document.activeElement.id') == 'send')
        # play a song, send it, open it as the cousin would, and answer
        g.wait_for_timeout(5100)
        for k in (0, 0, 4, 4, 5): K.nth(k).click(); g.wait_for_timeout(150)
        g.click('#send'); g.wait_for_timeout(150)
        if SHOTS: g.screenshot(path=f'{SHOTS}/{name}-mysong.png')
        wa = parse_qs(urlparse(g.get_attribute('#wa', 'href')).query)['text'][0]; url = wa.split('\n')[-1]
        ok(name + ' song link', re.fullmatch(re.escape(LIVE) + r'(es)?#s=0004?..4.4.5.&w=cousin|' + re.escape(LIVE) + r'(es)?#s=(\d\w){5}&w=cousin', url) and re.findall(r'(\d)\w', url.split('s=', 1)[1].split('&')[0]) == list('00445'), repr(wa))
        b2 = g.locator('#wa').bounding_box(); d = g.locator('#sheet').bounding_box()
        ok(name + ' WhatsApp visible with a song too', b2['y'] + b2['height'] <= d['y'] + d['height'], round(d['y'] + d['height'] - b2['y'] - b2['height']))
        g.click('#copy'); ok(name + ' copy', g.evaluate('navigator.clipboard.readText()') == wa and g.inner_text('#copy') in ('Copied', 'Copiado'))
        g.click('#more'); ok(name + ' phone share menu', g.evaluate("shared.text+'\\n'+shared.url") == wa)
        ok(name + ' song: no Facebook, can listen', not g.is_visible('#fb') and g.is_visible('#listen'))
        g.keyboard.press('Escape')
        c3 = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='es-MX' if lang == 'en-US' else 'en-US'); q = c3.new_page()
        q.on('pageerror', lambda e: errs.append(str(e))); q.route(OUTSIDE, lambda r: r.abort())
        q.goto(url.replace(LIVE, URL)); q.wait_for_timeout(200)
        ok(name + ' song arrives', q.inner_text('#giftTitle') in ('A little song for my cousin', 'Una cancioncita para mi prima') and '#' not in q.url, q.inner_text('#giftTitle'))
        if SHOTS: q.screenshot(path=f'{SHOTS}/{name}-gift.png')
        q.evaluate("window.lit=[];new MutationObserver(m=>m.forEach(x=>{const i=[...x.target.parentNode.children].indexOf(x.target);if(x.target.classList.contains('on')&&!x.oldValue.split(' ').includes('on'))lit.push(i)})).observe(document.querySelector('#keys'),{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true})")
        q.click('#giftPlay'); q.wait_for_timeout(120); ok(name + ' bar while it plays', q.is_visible('#songInfo') and not q.is_visible('#sounds'))
        q.wait_for_selector('#gift[open]', timeout=6000)
        seen = [x for x in q.evaluate("lit.filter(i=>i>=0)")]
        ok(name + ' plays the same keys', [x for n, x in enumerate(seen) if n == 0 or seen[n - 1] != x] == [0, 4, 5], seen)
        if SHOTS: q.screenshot(path=f'{SHOTS}/{name}-turn.png')
        q.click('#giftPlay')
        for k in (2, 1, 0, 1): q.locator('.key').nth(k).click()
        q.wait_for_timeout(1700); ok(name + ' Send waves for the answer', q.evaluate("document.querySelector('#send').classList.contains('nudge')"))
        q.evaluate("location.hash='#s=202224&w=sister'"); q.wait_for_timeout(500)
        ok(name + ' second song in the same tab', q.is_visible('#gift') and q.inner_text('#giftTitle') in ('A little song for my sister', 'Una cancioncita para mi hermana'))
        for junk in ('#s=99zz', '#s=0', '#s=%3Cimg%3E', '#s=000000&w=zzz', '#s=000000&w=constructor'):
            j = c3.new_page(); j.on('pageerror', lambda e: errs.append(junk + str(e))); j.route(OUTSIDE, lambda r: r.abort()); j.goto(URL + junk); j.wait_for_timeout(60)
            good = junk.startswith('#s=000000'); ok(f'{name} odd link {junk}', j.is_visible('#gift') == good and j.locator('.key').count() == 8, j.inner_text('#giftTitle') if good else ''); j.close()
        g.click('#song'); first = g.inner_text('#say'); K.nth(5).click()
        ok(name + ' other key keeps place', g.inner_text('#say') == first, first)
        if SHOTS: g.wait_for_timeout(400); g.screenshot(path=f'{SHOTS}/{name}-song.png')
        for k in TWINKLE: K.nth(int(k)).click()
        ok(name + ' song finishes', g.inner_text('#songTitle') in ('You did it!', '¡Lo lograste!'))
        ok(name + ' finished song can be sent', g.is_visible('#send')); g.click('#send'); ok(name + ' whole song in link', len(re.search(r'%23s%3D(\w+)', g.get_attribute('#wa', 'href'))[1]) >= 84); g.keyboard.press('Escape')
        g.click('#next'); g.click('#song'); ok(name + ' back to free play', g.is_visible('#sounds'))
        # every song is reachable with Next, and the last one plays to the end
        g.click('#song'); titles = [g.inner_text('#songTitle')]
        for _ in TUNES[1:]: g.click('#next'); titles.append(g.inner_text('#songTitle'))
        ok(name + ' every song reachable', len(set(titles)) == len(TUNES) and all(titles), titles)
        g.click('#next'); ok(name + ' Next goes round to the first song', g.inner_text('#songTitle') == titles[0])
        for _ in TUNES[1:]: g.click('#next')
        for k in TUNES[-1]: K.nth(int(k)).click()
        ok(name + ' last song finishes', g.inner_text('#songTitle') in ('You did it!', '¡Lo lograste!'))
        g.click('#song')
        g.click('#names'); s = K.first.inner_text(); g.reload(); ok(name + ' names remembered', K.first.inner_text() == s, s)
        ok(name + ' no errors', not errs, errs)
    if '--art' in sys.argv:
        g = b.new_page(viewport={'width': 1200, 'height': 630}); g.route(OUTSIDE, lambda r: r.abort()); g.goto(URL)
        g.add_style_tag(url=URL + 'assets/style.css')
        g.evaluate("document.querySelector('.bar').hidden=true"); g.wait_for_timeout(300); g.screenshot(path=ROOT + '/og/kidspiano.png')
        svg = g.evaluate("document.querySelectorAll('.face>svg:first-child')[2].outerHTML")
        for f, n in [('icon-512', 512), ('icon-192', 192), ('apple-touch-icon', 180)]:
            i = b.new_page(viewport={'width': n, 'height': n})
            i.set_content(f'<body style="margin:0;height:100vh;background:#FFD93B;display:grid;place-items:center"><style>.open{{display:none}}svg{{width:56vw;overflow:visible}}</style>{svg}')
            i.screenshot(path=f'{ROOT}/assets/icons/{f}.png')
    b.close()
print('ALL GOOD' if not bad else 'FAILED: ' + ', '.join(bad)); sys.exit(bool(bad))
