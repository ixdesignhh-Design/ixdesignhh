#!/usr/bin/env python3
"""Strony projektów dla wyszukiwarek i podglądów linków, z data/content.json.

Tworzy projekt/, pl/projekt/, en/projekt/, media/og/ i sitemap.xml oraz dopisuje podgląd linku
do apps/*/index.html. Tych plików nie edytować ręcznie. Uruchom: python3 tools/seiten.py (potrzebny Pillow).
"""
import hashlib, html, json, re, shutil
from pathlib import Path
from urllib.parse import quote
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
BASE = 'https://ix-studio.de'
LANGS = ('de', 'pl', 'en')
PRE = {'de': '', 'pl': '/pl', 'en': '/en'}
CSSV = 1
# pliki z „Do pobrania" na stronach projektów (oprócz pól dl w projekcie i aplikacji)
FILES = {'lena': ['lena-mac', 'lena-pakiet'], 'ix-call': ['ixcall-apk', 'ixcall-mac'], 'cyberdeck-soft': ['cyberdeck-web', 'cyberdeck-zip'],
         'cyberdeck': ['x07-stl'], 'rlcd-soft': ['rlcd-pakiete'], 'voicedock': ['voicedock-fw'], 'ai-talk': ['ai-talk-apk'],
         'esp-flasher': ['ix-core'], 'wall-studio': ['wall-src'], 'heizung': ['heizung-src'], 'touchdesk': ['touchdesk-src'], 'touchbar': ['touchbar-mac', 'touchbar-src'], 'ix-3d-frame': ['ix3dframe']}
RUN = {'bikemount': {'de': 'Anpassen und Druckdateien laden', 'pl': 'Dopasuj i pobierz pliki do druku', 'en': 'Customise and get print files'}}
T = {
 'de': dict(all='Alle Projekte', run='Im Browser starten', play='Jetzt spielen', see3d='In 3D ansehen', site='Website ansehen', get='Herunterladen', web='Im Browser öffnen',
            code='Kostenloser Code', lock='Mit Passwort herunterladen', ask='Per WhatsApp fragen', mail='E-Mail schreiben', msg='Hallo IX Design, ich interessiere mich für: ', pics='Bilder und Videos',
            feat='Das kann es', rel='Ähnliche Projekte', home='Zur Startseite', want='Möchtest du so etwas auch?', wantp='Wir entwickeln Prototypen, Software und 3D-Druck-Teile in Hamburg. Schreib uns kurz, was du brauchst.',
            h='Projekte von IX Design Hamburg', d='Alle Projekte von IX Design Hamburg: 3D-Druck, Software, Elektronik, Prototypen, Laser und Websites. Mit Bildern, Apps zum Ausprobieren und Downloads.',
            imp='Impressum', pol='Datenschutz', agb='AGB', lang='Sprache', stat=dict(done='Fertig, wird erweitert', wip='In Arbeit', plan='Geplant'),
            cats=dict(rlcd='RLCD', prototype='Prototypen', print3d='3D-Druck', software='Software', electronics='Elektronik', laser='Laser & Holz', web='Websites', print='Druck & Werbung', other='Weiteres')),
 'pl': dict(all='Wszystkie projekty', run='Uruchom w przeglądarce', play='Zagraj', see3d='Zobacz w 3D', site='Zobacz stronę', get='Pobierz', web='Otwórz w przeglądarce',
            code='Bezpłatny kod', lock='Pobierz na hasło', ask='Zapytaj na WhatsAppie', mail='Napisz e-mail', msg='Dzień dobry, interesuje mnie: ', pics='Zdjęcia i filmy',
            feat='Co potrafi', rel='Podobne projekty', home='Strona główna', want='Chcesz coś podobnego?', wantp='Tworzymy prototypy, oprogramowanie i części z drukarki 3D w Hamburgu. Napisz krótko, czego potrzebujesz.',
            h='Projekty IX Design Hamburg', d='Wszystkie projekty IX Design Hamburg: druk 3D, oprogramowanie, elektronika, prototypy, laser i strony WWW. Ze zdjęciami, aplikacjami do wypróbowania i plikami do pobrania.',
            imp='Impressum', pol='Prywatność', agb='Regulamin', lang='Język', stat=dict(done='Działa, dalej rozwijany', wip='W toku', plan='Plan'),
            cats=dict(rlcd='RLCD', prototype='Prototypy', print3d='Druk 3D', software='Oprogramowanie', electronics='Elektronika', laser='Laser i drewno', web='Strony WWW', print='Nadruki i reklama', other='Inne')),
 'en': dict(all='All projects', run='Run in your browser', play='Play now', see3d='View in 3D', site='Visit website', get='Download', web='Open in browser',
            code='Free code', lock='Download with password', ask='Ask on WhatsApp', mail='Send an email', msg='Hello IX Design, I am interested in: ', pics='Pictures and videos',
            feat='What it does', rel='Similar projects', home='Home page', want='Would you like something similar?', wantp='We build prototypes, software and 3D-printed parts in Hamburg. Tell us briefly what you need.',
            h='Projects by IX Design Hamburg', d='All projects by IX Design Hamburg: 3D printing, software, electronics, prototypes, laser work and websites. With pictures, apps to try and downloads.',
            imp='Legal notice', pol='Privacy', agb='Terms', lang='Language', stat=dict(done='Working, still growing', wip='In progress', plan='Planned'),
            cats=dict(rlcd='RLCD', prototype='Prototypes', print3d='3D printing', software='Software', electronics='Electronics', laser='Laser & wood', web='Websites', print='Print & promotion', other='Other')),
}
data = json.loads((ROOT / 'data/content.json').read_text('utf-8'))
APPS = {a['id']: a for a in data['apps']}
DLS = {d['id']: d for d in data['downloads']}
PROJ = data['projects']
for p in PROJ:
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', p['id']):
        raise SystemExit(f"Zły identyfikator projektu: {p['id']}")

e = lambda s: html.escape(str(s), quote=True)
pick = lambda o, l: o if isinstance(o, str) else (o or {}).get(l) or (o or {}).get('de') or (o or {}).get('pl') or (o or {}).get('en') or ''
http = lambda u: bool(re.match(r'https?://', u or ''))
def href(u):
    """Adres z danych: pełny https albo ścieżka na stronie. Inne protokoły odpadają."""
    if http(u): return u
    return '' if not u or ':' in u.split('/')[0] else '/' + re.sub(r'(^|/)index\.html(?=$|[?#])', r'\1', u.lstrip('/'))
url = lambda l, i='': f"{PRE[l]}/projekt/" + (i + '/' if i else '')
withlang = lambda u, l: u + ('&' if '?' in u else '?') + 'lang=' + l

def short(s, n=158):
    s = ' '.join(s.split()); out = ''
    if len(s) <= n: return s
    for x in re.split(r'(?<=[.!?]) ', s):
        if len(out) + len(x) + 1 > n: break
        out = (out + ' ' + x).strip()
    return out if len(out) > 60 else s[:n - 1].rsplit(' ', 1)[0].rstrip(',;:–-') + '…'

written = set()
def put(path, text):
    f = ROOT / path; written.add(f)
    if f.exists() and f.read_text('utf-8') == text: return
    f.parent.mkdir(parents=True, exist_ok=True); f.write_text(text, 'utf-8')

sizes = {}
def size(path):
    if path not in sizes:
        try:
            with Image.open(ROOT / path) as im: sizes[path] = ImageOps.exif_transpose(im).size
        except Exception: sizes[path] = None
    return sizes[path]

def local(m):
    """Obraz do pokazania: duży dla zdjęć, miniatura dla filmów."""
    for s in ([m.get('src'), m.get('thumb')] if m.get('type') == 'image' else [m.get('thumb')]):
        if s and not http(s) and (ROOT / s.split('?')[0]).is_file(): return s.split('?')[0]

def share(p):
    """Podgląd linku 1200 × 630: całe zdjęcie na rozmytym tle."""
    src = next((x for x in map(local, p.get('media') or []) if x), None)
    if not src: return 'media/og-ix-design.jpg'
    raw = (ROOT / src).read_bytes(); out = f"media/og/{p['id']}-{hashlib.sha1(raw).hexdigest()[:8]}.jpg"; f = ROOT / out; written.add(f)
    if not f.exists():
        f.parent.mkdir(parents=True, exist_ok=True)
        im = ImageOps.exif_transpose(Image.open(ROOT / src)).convert('RGB')
        bg = ImageOps.fit(im, (1200, 630)).filter(ImageFilter.GaussianBlur(40)).point(lambda v: int(v * .7))
        fg = ImageOps.fit(im, (1200, 630), Image.LANCZOS) if 1.6 <= im.width / im.height <= 2.2 else ImageOps.contain(im, (1200, 630), Image.LANCZOS)
        bg.paste(fg, ((1200 - fg.width) // 2, (630 - fg.height) // 2)); bg.save(f, quality=82, optimize=True)
    return out

def page(l, path, title, desc, img, body, ld, alt):
    t = T[l]; c = BASE + path
    sw = ''.join(f'<a href="{alt[x]}" hreflang="{x}"' + (' aria-current="true"' if x == l else '') + f'>{x.upper()}</a>' for x in LANGS)
    hl = ''.join(f'<link rel="alternate" hreflang="{x}" href="{BASE}{alt[x]}">\n' for x in LANGS) + f'<link rel="alternate" hreflang="x-default" href="{BASE}{alt["en"]}">'
    js = json.dumps(ld, ensure_ascii=False).replace('<', '\\u003c')
    return f'''<!doctype html>
<!-- Plik tworzy tools/seiten.py, nie edytować ręcznie -->
<html lang="{l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{c}">
{hl}
<meta property="og:type" content="website">
<meta property="og:site_name" content="IX Design Hamburg">
<meta property="og:title" content="{e(title.split(' | ')[0])}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{c}">
<meta property="og:image" content="{BASE}/{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#e4e6eb" media="(prefers-color-scheme:light)">
<meta name="theme-color" content="#1f2127" media="(prefers-color-scheme:dark)">
<link rel="icon" href="/ix-logo.png">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="stylesheet" href="/ix-ui.css?v=8">
<link rel="stylesheet" href="/seiten.css?v={CSSV}">
<script>try{{const t=JSON.parse(localStorage.getItem('ix-theme'));if(t&&t!=='auto')document.documentElement.dataset.theme=t}}catch(e){{}}</script>
<script type="application/ld+json">{js}</script>
</head>
<body>
<header class="top"><a class="brand" href="/" data-home><img src="/ix-logo.png" alt="" width="40" height="40"><div><b>IX Design</b><span>Hamburg</span></div></a>
<nav class="langs" aria-label="{t['lang']}">{sw}</nav></header>
<main>
{body}
</main>
<footer><span>© IX Design Hamburg</span><a href="/" data-home>{t['home']}</a><a href="{url(l)}">{t['all']}</a><a href="/recht?lang={l}#impressum">{t['imp']}</a><a href="/recht?lang={l}#datenschutz">{t['pol']}</a><a href="/recht?lang={l}#agb">{t['agb']}</a></footer>
<script src="/count.js?v=COUNTV"></script>
<script src="/seiten.js?v={CSSV}"></script>
</body>
</html>
'''.replace('COUNTV', COUNTV)
COUNTV = re.search(r'count\.js\?v=(\d+)', (ROOT / 'index.html').read_text('utf-8')).group(1)

def btn(u, label, sub='', gh=False, extra=''):
    return f'<a class="btn{" gh" if gh else ""}" href="{e(u)}"{extra}><b>{e(label)}</b><span>{e(sub) if sub else "→"}</span></a>'
OUT = ' target="_blank" rel="noopener"'

def actions(p, l):
    t = T[l]; b = []; app = APPS.get(p.get('app') or '')
    if p.get('live'): b.append(btn(f"/#{quote(p['live'])}", t['see3d'], extra=' data-home'))
    if app and href(app.get('url')) and not p.get('live'):
        u = href(app['url']); u = withlang(u, l) if app.get('i18n') else u
        b.append(btn(u, pick(RUN[p['id']], l) if p['id'] in RUN else t['play'] if app.get('game') else t['run']))
    ids = list(dict.fromkeys(FILES.get(p['id'], []) or [p.get('dl')])) + [app.get('dl') if app else None]
    for d in (DLS[i] for i in dict.fromkeys(ids) if i in DLS):
        info = ' · '.join(x for x in (d.get('version'), d.get('size')) if x); gh = bool(b); k = d.get('kind')
        if k == 'lock': b.append(btn(f"/#download-{d['id']}", d['name'], t['code'] if d['id'] == 'lena-mac' else t['lock'], gh, ' data-home'))
        elif k == 'install': b.append(btn(href(d['url']), d['name'], t['web'], gh, OUT))
        elif k == 'file' or not k: b.append(btn(href(d['url']), f"{t['get']}: {d['name']}", info, gh, f' data-dl="{e(d["id"])}"' + (OUT if http(d['url']) else ' download')))
    s = href(p.get('site'))
    if s: b.append(btn(withlang(s.replace('.html', ''), l) if not http(s) else withlang(s, l) if '//frame.ix-studio.de/' in s else s, pick(p.get('siteText'), l) or t['site'], '', bool(b), OUT if http(s) else ''))
    tel = re.sub(r'\D', '', data['contact'].get('phone') or '')
    if tel: b.append(btn(f"https://wa.me/{tel}?text=" + quote(t['msg'] + pick(p['title'], l)), t['ask'], '', True, OUT))
    return ''.join(b)

def media(p, l):
    out = []; name = pick(p['title'], l)
    for i, m in enumerate(p.get('media') or []):
        im = local(m); cap = pick(m.get('cap'), l) or pick(m.get('step'), l); wh = size(im) if im else None
        dim = f' width="{wh[0]}" height="{wh[1]}"' if wh else ''; fc = f'<figcaption>{e(cap)}</figcaption>' if cap else ''; alt = e(f'{name}: {cap}' if cap else name)
        pic = f'<img src="/{e(im)}" alt="{alt}"{dim} loading="{"eager" if i == 0 else "lazy"}">' if im else ''
        k = m.get('type')
        if k == 'image' and im: out.append(f'<figure><a href="/{e(im)}">{pic}</a>{fc}</figure>')
        elif k == 'video' and m.get('src'):
            out.append(f'<figure><video controls playsinline preload="none" src="{e(href((m.get("srcs") or {}).get(l) or m["src"]))}"' + (f' poster="/{e(im)}"{dim}' if im else '') + f' aria-label="{alt}"></video>{fc}</figure>')
        elif k == 'anim' and im and m.get('src'):
            out.append(f'<figure class="play"><a href="{e(withlang(href(m["src"]).replace(".html", ""), l))}">{pic}</a>{fc}</figure>')
        elif im and http(m.get('url')): out.append(f'<figure class="play"><a href="{e(m["url"])}"{OUT}>{pic}</a>{fc}</figure>')
    return out

def card(p, l):
    im = next((m.get('thumb') for m in p.get('media') or [] if m.get('thumb') and (ROOT / m['thumb'].split('?')[0]).is_file()), None) or next((x for x in map(local, p.get('media') or []) if x), None)
    pic = f'<img class="img" src="/{e(im)}" alt="" loading="lazy">' if im else '<span class="img none"><img src="/ix-logo.png" alt="" loading="lazy"></span>'
    return f'<a class="card" href="{url(l, p["id"])}">{pic}<b>{e(pick(p["title"], l))}</b><span>{e(pick(p["kind"], l))}</span></a>'

imgs = {p['id']: share(p) for p in PROJ}; urls = []
for p in PROJ:
    alt = {l: url(l, p['id']) for l in LANGS}; urls.append(alt)
    for l in LANGS:
        t = T[l]; name = pick(p['title'], l); kind = pick(p['kind'], l); text = pick(p['text'], l)
        title = f'{name} – {kind} | IX Design Hamburg'
        if len(title) > 70: title = f'{name} – {kind} | IX Design'
        pts = [x.strip() for x in pick(p.get('points'), l).split('|') if x.strip()]
        ul = lambda xs: '<ul class="dots">' + ''.join(f'<li>{e(x)}</li>' for x in xs) + '</ul>'
        more = ''.join(f'<section class="panel"><h2>{e(pick(s["h"], l))}</h2>{ul([x for x in pick(s["p"], l).split("|") if x.strip()])}</section>' for s in p.get('more') or [])
        md = media(p, l); st = t['stat'].get(p.get('status'))
        rest = PROJ[PROJ.index(p) + 1:] + PROJ[:PROJ.index(p)]; rel = ([x for x in rest if x['cat'] == p['cat']] + [x for x in rest if x['cat'] != p['cat']])[:4]
        mail = (data['contact'].get('email') or '').strip()
        body = f'''<nav class="crumb"><a href="{url(l)}">{t['all']}</a> / <a href="{url(l)}#{p['cat']}">{e(t['cats'].get(p['cat'], t['cats']['other']))}</a></nav>
<div class="head{'' if md else ' solo'}">{'<div class="lead">' + md[0] + '</div>' if md else ''}
<div class="panel"><h1><small>{e(kind)}</small>{e(name)}</h1>{f'<span class="st {p["status"]}">{e(st)}</span>' if st else ''}
<p>{e(text)}</p>
<div class="acts2">{actions(p, l)}</div></div></div>
<div class="cols">{f'<section class="panel"><h2>{t["feat"]}</h2>{ul(pts)}</section>' if pts else ''}{more}</div>
{f'<section><h2>{t["pics"]}</h2><div class="gal">{"".join(md[1:])}</div></section>' if len(md) > 1 else ''}
<section class="panel want"><div><h2>{t['want']}</h2><p>{t['wantp']}</p></div>{btn(f'mailto:{mail}?subject=' + quote('IX Design: ' + name), t['mail'], '', True) if mail else ''}</section>
<section><h2>{t['rel']}</h2><div class="cards">{''.join(card(x, l) for x in rel)}</div></section>
{f'<p class="credit">{e(p["credit"])}</p>' if p.get('credit') else ''}'''
        ld = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'CreativeWork', '@id': BASE + alt[l], 'url': BASE + alt[l], 'name': name, 'headline': f'{name} – {kind}', 'description': short(text, 300), 'inLanguage': l, 'image': f"{BASE}/{imgs[p['id']]}",
             'creator': {'@type': 'Organization', 'name': 'IX Design Hamburg', 'url': BASE + '/', 'logo': BASE + '/icon-512.png'}},
            {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': t['all'], 'item': BASE + url(l)}, {'@type': 'ListItem', 'position': 2, 'name': name}]}]}
        put(alt[l][1:] + 'index.html', page(l, alt[l], title, short(text), imgs[p['id']], body, ld, alt))

alt = {l: url(l) for l in LANGS}
for l in LANGS:
    t = T[l]; order = list(dict.fromkeys(p['cat'] for p in PROJ))
    body = f"<h1>{t['h']}</h1><p class=\"intro\">{t['d']}</p>" + ''.join(
        f'<section id="{c}"><h2>{e(t["cats"].get(c, c))}</h2><div class="cards">{"".join(card(p, l) for p in PROJ if p["cat"] == c)}</div></section>' for c in order)
    ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': t['h'], 'url': BASE + alt[l], 'inLanguage': l, 'description': t['d']}
    put(alt[l][1:] + 'index.html', page(l, alt[l], t['h'], short(t['d']), 'media/og-ix-design.jpg', body, ld, alt))

# podgląd linku w aplikacjach, które go nie mają
M0, M1 = '<!-- ix-share: tools/seiten.py -->', '<!-- /ix-share -->'
applinks = []
for a in data['apps']:
    u = a.get('url') or ''; own = http(u) and a.get('dir'); f = ROOT / (own + '/index.html' if own else u.split('?')[0])   # dir: aplikacja z tego repo pod własną subdomeną
    if (http(u) and not own) or not u or '?' in u or not f.is_file(): continue
    full = u if own else BASE + href(u)
    if not own: applinks.append(href(u))
    s = f.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in s[:2000] else '\n'
    clean = re.sub(r'\r?\n?' + re.escape(M0) + '.*?' + re.escape(M1), '', s, flags=re.S)
    head = clean[:clean.lower().find('</head>')]
    if clean.lower().find('</head>') < 0 or 'og:image' in head: new = clean
    else:
        p = next((x for x in PROJ if x.get('app') == a['id']), None); im = imgs[p['id']] if p else share({'id': 'app-' + a['id'], 'media': [{'type': 'image', 'src': a.get('img')}]})
        g = [] if 'og:title' in head else [f'<meta property="og:title" content="{e(a["name"])}">', f'<meta property="og:description" content="{e(short(pick(a.get("text"), "de")))}">']
        if 'name="description"' not in head: g.append(f'<meta name="description" content="{e(short(pick(a.get("text"), "de")))}">')
        if 'rel="canonical"' not in head: g.append(f'<link rel="canonical" href="{full}">')
        g += [f'<meta property="og:image" content="{BASE}/{im}">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">']
        m = re.search(r'<title>.*?</title>', head, re.S | re.I); at = m.end() if m else len(head)
        new = clean[:at] + nl + nl.join([M0, *g, M1]) + clean[at:]
    if new != s: f.write_bytes(new.encode('utf-8'))

x = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">', f'<url><loc>{BASE}/</loc></url>']
for a in [alt] + urls:
    h = ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{BASE}{a[l]}"/>' for l in LANGS) + f'<xhtml:link rel="alternate" hreflang="x-default" href="{BASE}{a["en"]}"/>'
    x += [f'<url><loc>{BASE}{a[l]}</loc>{h}</url>' for l in LANGS]
x += [f'<url><loc>{BASE}{u}</loc></url>' for u in dict.fromkeys(applinks)] + ['</urlset>', '']
put('sitemap.xml', '\n'.join(x))

# sprzątanie: tylko foldery i obrazy, które tworzy ten skrypt
for l in LANGS:
    for d in (ROOT / (url(l)[1:])).iterdir():
        if d.is_dir() and d / 'index.html' not in written: shutil.rmtree(d)
for f in (ROOT / 'media/og').glob('*.jpg'):
    if f not in written: f.unlink()
print(f'{len(PROJ)} projektów, {len(PROJ) * 3 + 3} stron, {len(set(applinks))} aplikacji w mapie')
