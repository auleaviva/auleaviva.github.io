#!/usr/bin/env python3
"""Verificación del sitio antes de publicar (se ejecuta en GitHub Actions y se puede correr local).

    python3 scripts/verificar.py

Comprueba lo que la política de seguridad del sitio da por sentado:
  - index.html conserva su política de seguridad (CSP) estricta: scripts y estilos solo de este
    dominio, sin inline, con Trusted Types, y sin tipografías ni recursos de terceros.
  - index.html no tiene scripts ni estilos inline, ni manejadores on*=, ni enlaces http://.
  - El JavaScript propio no usa innerHTML ni similares (Trusted Types), ni eval, ni guarda
    nada en el navegador (localStorage, cookies).
  - Ningún archivo del repositorio parece contener secretos (claves, tokens, llaves privadas).
  - No hay archivos .env ni llaves privadas versionados.
  - /.well-known/security.txt sigue vigente (Expires en el futuro) y existe .nojekyll para que
    GitHub Pages lo publique.
  - Existen robots.txt, sitemap.xml y los recursos que index.html referencia.

Diseño y desarrollo: Grupo Empresarial Guerrero Herrera (GEGH), Bucaramanga.
"""
import datetime as dt
import json
import os
import re
import sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
errores, avisos = [], []

def err(m): errores.append(m)
def aviso(m): avisos.append(m)

def leer(rel):
    with open(os.path.join(RAIZ, rel), encoding='utf-8', errors='replace') as f:
        return f.read()

# ---------- política de seguridad (CSP en <meta>, GitHub Pages no permite cabeceras propias) ----------
html = leer('index.html')
m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">', html)
if not m:
    err('index.html: falta la etiqueta <meta http-equiv="Content-Security-Policy">')
else:
    csp = m.group(1)
    if html.find('<meta http-equiv="Content-Security-Policy"') > html.find('<script'):
        err('index.html: la CSP debe ir antes del primer <script>')
    if "default-src 'self'" not in csp:
        err("index.html: la CSP debe mantener default-src 'self'")
    if "script-src 'self'" not in csp or "'unsafe-eval'" in csp or re.search(r"script-src[^;]*'unsafe-inline'", csp):
        err("index.html: la CSP debe mantener script-src 'self' sin unsafe-inline ni unsafe-eval")
    if "style-src 'self'" not in csp or re.search(r"style-src[^;]*'unsafe-inline'", csp):
        err("index.html: la CSP debe mantener style-src 'self' sin unsafe-inline")
    if "font-src 'self'" not in csp or re.search(r'fonts\.(googleapis|gstatic)\.com', csp):
        err("index.html: la CSP debe mantener font-src 'self' (tipografías propias, sin Google Fonts)")
    if "object-src 'none'" not in csp or "base-uri 'self'" not in csp:
        err("index.html: la CSP debe mantener object-src 'none' y base-uri 'self'")
    if 'require-trusted-types-for' not in csp:
        err("index.html: la CSP debe mantener require-trusted-types-for 'script'")
    permitidos = {'https://static.cloudflareinsights.com', 'https://cloudflareinsights.com', 'https://wa.me'}
    for host in set(re.findall(r'https?://[^\s;]+', csp)) - permitidos:
        err(f'index.html: la CSP permite un dominio que no está en la lista aprobada: {host}')

# ---------- index.html ----------
for m in re.finditer(r'<script\b([^>]*)>', html, re.I):
    attrs = m.group(1)
    if 'src=' not in attrs and 'application/ld+json' not in attrs:
        err('index.html: hay un <script> inline; la CSP solo permite scripts en assets/js')
if re.search(r'\son[a-z]+\s*=', html, re.I):
    err('index.html: hay manejadores on*= inline; muévelos a assets/js/app.js')
if re.search(r'<style\b', html, re.I) or re.search(r'\sstyle\s*=\s*["\']', html, re.I):
    err('index.html: hay estilos inline (<style> o style=""); la CSP solo permite hojas en assets/css')
if re.search(r'javascript:', html, re.I):
    err('index.html: hay URLs javascript:')
for m in re.finditer(r'(?:src|href)=["\'](https?://[^"\']+)', html, re.I):
    url = m.group(1)
    if url.startswith('http://') and not url.startswith('http://www.w3.org/'):
        err(f'index.html: recurso sin HTTPS: {url}')
    if re.search(r'\bfonts\.(googleapis|gstatic)\.com', url):
        err('index.html: vuelve a cargar tipografías de Google; usa assets/fonts')
for m in re.finditer(r'<(script|link)\b([^>]*)>', html, re.I):
    tag, attrs = m.group(1).lower(), m.group(2)
    remoto = re.search(r'(?:src|href)=["\'](https?://[^"\']+)', attrs, re.I)
    if not remoto:
        continue
    es_recurso = tag == 'script' or re.search(r'rel=["\'][^"\']*(?:stylesheet|preload|modulepreload)', attrs, re.I)
    if es_recurso:
        err(f'index.html: script, hoja de estilo o preload de otro dominio (la CSP lo bloquea): {remoto.group(1)}')
for m in re.finditer(r'<(?:a|form)\b[^>]*target=["\']_blank["\'][^>]*>', html, re.I):
    if 'noopener' not in m.group(0):
        err('index.html: enlace o formulario target="_blank" sin rel="noopener"')
# Cloudflare oculta los correos y los restaura con un script que la CSP (Trusted Types) bloquea:
# cada enlace de correo debe ir entre <!--email_off--> y <!--/email_off--> para que se vea tal cual.
for m in re.finditer(r'<a\b[^>]*href=["\']mailto:', html, re.I):
    antes = html[:m.start()]
    if antes.rfind('<!--email_off-->') <= antes.rfind('<!--/email_off-->'):
        err('index.html: hay un enlace de correo fuera de <!--email_off--> … <!--/email_off--> (se vería como "[email protected]")')
# recursos locales referenciados
for m in re.finditer(r'(?:src|href)=["\'](assets/[^"\'#?]+)', html):
    if not os.path.exists(os.path.join(RAIZ, m.group(1))):
        err(f'index.html referencia un archivo que no existe: {m.group(1)}')
for m in re.finditer(r'url\((assets/[^)\'"]+)\)', html):
    if not os.path.exists(os.path.join(RAIZ, m.group(1))):
        err(f'index.html (CSS) referencia un archivo que no existe: {m.group(1)}')

# hojas de estilo: los recursos que citan deben existir
css_dir = os.path.join(RAIZ, 'assets', 'css')
if os.path.isdir(css_dir):
    for nombre in os.listdir(css_dir):
        if not nombre.endswith('.css'):
            continue
        for m in re.finditer(r'url\(["\']?([^)"\']+)', leer(os.path.join('assets', 'css', nombre))):
            ref = m.group(1)
            if ref.startswith(('data:', 'http')):
                if ref.startswith('http'):
                    err(f'assets/css/{nombre}: recurso de otro dominio: {ref}')
                continue
            if not os.path.exists(os.path.normpath(os.path.join(css_dir, ref))):
                err(f'assets/css/{nombre} referencia un archivo que no existe: {ref}')

# ---------- JavaScript propio ----------
# Sin HTML armado con cadenas (XSS), sin eval y sin guardar nada en el navegador.
PROHIBIDO_JS = [
    (r'\.(?:innerHTML|outerHTML)\s*[+]?=', 'asigna innerHTML/outerHTML'),
    (r'\binsertAdjacentHTML\s*\(', 'usa insertAdjacentHTML'),
    (r'\bdocument\.write(?:ln)?\s*\(', 'usa document.write'),
    (r'\beval\s*\(|\bnew\s+Function\s*\(', 'usa eval o new Function'),
    (r'\b(?:localStorage|sessionStorage)\b', 'guarda datos en localStorage/sessionStorage'),
    (r'\bdocument\.cookie\b', 'lee o escribe cookies'),
]
js_dir = os.path.join(RAIZ, 'assets', 'js')
for nombre in sorted(os.listdir(js_dir)):
    if not nombre.endswith('.js') or nombre.startswith('three.'):
        continue
    codigo = leer(os.path.join('assets', 'js', nombre))
    for patron, que in PROHIBIDO_JS:
        if re.search(patron, codigo):
            err(f'assets/js/{nombre}: {que}')

# ---------- secretos y archivos sensibles ----------
PATRONES = [
    (r'AKIA[0-9A-Z]{16}', 'clave de acceso AWS'),
    (r'AIza[0-9A-Za-z_\-]{35}', 'clave de API de Google'),
    (r'sk_(?:live|test)_[0-9A-Za-z]{10,}', 'clave de Stripe'),
    (r'gh[pousr]_[0-9A-Za-z]{30,}', 'token de GitHub'),
    (r'xox[baprs]-[0-9A-Za-z\-]{10,}', 'token de Slack'),
    (r'-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----', 'llave privada'),
    (r'(?i)(?:password|contrase[ñn]a|secret|api[_-]?key)\s*[:=]\s*["\'][^"\']{6,}["\']', 'credencial escrita en el código'),
]
OMITIR_DIR = {'.git', 'node_modules'}
BINARIOS = ('.png', '.webp', '.jpg', '.jpeg', '.woff2', '.woff', '.ico', '.zip', '.mp3', '.ogg', '.m4a')
for carpeta, dirs, archivos in os.walk(RAIZ):
    dirs[:] = [d for d in dirs if d not in OMITIR_DIR]
    for nombre in archivos:
        rel = os.path.relpath(os.path.join(carpeta, nombre), RAIZ)
        if nombre == '.env' or nombre.startswith('.env.') or nombre.endswith(('.pem', '.key', '.p12')):
            err(f'archivo sensible versionado: {rel}')
            continue
        if nombre.endswith(BINARIOS) or rel == 'scripts/verificar.py':
            continue
        try:
            texto = leer(rel)
        except (UnicodeDecodeError, OSError):
            continue
        for patron, que in PATRONES:
            if re.search(patron, texto):
                err(f'{rel}: parece contener {que}')

# ---------- security.txt ----------
try:
    st = leer('.well-known/security.txt')
    m = re.search(r'^Expires:\s*(\S+)', st, re.M)
    if not m:
        err('security.txt: falta Expires')
    else:
        exp = dt.datetime.fromisoformat(m.group(1).replace('Z', '+00:00'))
        restante = exp - dt.datetime.now(dt.timezone.utc)
        if restante.days < 0:
            err('security.txt: la fecha Expires ya pasó; actualízala')
        elif restante.days < 30:
            aviso(f'security.txt: Expires vence en {restante.days} días; actualízala pronto')
    if 'Contact:' not in st:
        err('security.txt: falta Contact')
except FileNotFoundError:
    err('falta .well-known/security.txt')

# ---------- archivos básicos ----------
for rel in ('CNAME', '.nojekyll', 'robots.txt', 'sitemap.xml', 'assets/og.jpg', 'assets/js/pre.js', 'assets/js/app.js', 'assets/js/scene.js', 'assets/js/three.r160.min.js', 'assets/css/site.css'):
    if not os.path.exists(os.path.join(RAIZ, rel)):
        err(f'falta {rel}')
if leer('CNAME').strip() != 'auleaviva.com':
    err('CNAME debe contener solo auleaviva.com')

# ---------- resultado ----------
for a in avisos:
    print('AVISO  ', a)
for e in errores:
    print('ERROR  ', e)
if errores:
    print(f'\n{len(errores)} error(es).')
    sys.exit(1)
print('Verificación correcta: sin secretos, CSP respetada, recursos presentes.')
