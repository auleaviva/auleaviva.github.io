# Aulea Viva — Gestión y calidad de aulas virtuales

Sitio de **Aulea Viva**, una marca de **Grupo Empresarial Guerrero Herrera S.A.S.** · [auleaviva.com](https://auleaviva.com/) · Bucaramanga.

Diseño y desarrollo: Grupo Empresarial Guerrero Herrera (GEGH).

## Archivos

```
index.html                  Contenido de la página (solo HTML: sin estilos ni scripts dentro)
assets/css/site.css         Todos los estilos y las tipografías (@font-face)
assets/js/pre.js            Marca que hay JavaScript antes de pintar (animaciones de entrada)
assets/js/app.js            Portada de entrada, sonido ambiente, animaciones y formulario de la checklist
assets/fonts/               Fraunces e Inter servidas desde el propio dominio (licencia OFL incluida)
assets/og.jpg               Imagen que aparece al compartir el enlace (1200 × 630)
robots.txt · sitemap.xml    Para buscadores
.well-known/security.txt    A quién avisar si alguien encuentra un fallo de seguridad
SECURITY.md                 Política de seguridad
scripts/verificar.py        Verificación automática (corre en GitHub Actions en cada cambio)
CNAME                       Conecta el dominio auleaviva.com con GitHub Pages
.nojekyll                   Hace que GitHub Pages publique también la carpeta .well-known
```

## Dónde tocar

| Para cambiar… | Archivo |
| --- | --- |
| Textos, servicios, método, datos de contacto | `index.html` |
| Colores, tamaños, espaciados | `assets/css/site.css` (los colores están arriba, en `:root`) |
| Comportamiento (portada, sonido, animaciones) | `assets/js/app.js` |
| Número de WhatsApp | buscar `573025280632` en `index.html`, `assets/js/app.js` y `.well-known/security.txt` |
| Correo | buscar `admincomercial@auleaviva.com` en `index.html`, `SECURITY.md` y `.well-known/security.txt` |

Reglas que la verificación exige (si se rompen, el cambio no pasa):

- **Nada de estilos ni scripts dentro del HTML.** Ni `<style>`, ni `style="…"`, ni `<script>` con código, ni `onclick="…"`. Los estilos van en `assets/css/site.css` y el código en `assets/js/`.
- **Nada de recursos de otros dominios** (tipografías, librerías, imágenes). Todo se sirve desde `auleaviva.com`. La única excepción es la analítica de Cloudflare, que la añade Cloudflare.
- El JavaScript no usa `innerHTML`, `eval` ni guarda datos en el navegador.
- **Los correos van entre `<!--email_off-->` y `<!--/email_off-->`.** Cloudflare oculta los correos y los restaura con un script que esta política de seguridad bloquea; sin esas marcas el correo se ve como `[email protected]`.
- Al cambiar `site.css`, `pre.js` o `app.js`, subir el número de `?v=1` en `index.html` (por ejemplo a `?v=2`) para que los visitantes reciban la versión nueva de inmediato.

## Publicación

El sitio se publica con **GitHub Pages** desde la rama `main` y pasa por **Cloudflare** (DNS, HTTPS, caché y analítica). Al mezclar un cambio en `main`, GitHub Pages lo publica en uno o dos minutos.

Para probar antes de publicar:

```
python3 scripts/verificar.py
python3 -m http.server 8000     # y abrir http://localhost:8000
```

## Seguridad

| Medida | Dónde | Qué evita |
| --- | --- | --- |
| Política de seguridad de contenido (CSP) estricta: scripts y estilos solo del propio dominio, sin inline, con Trusted Types | `<meta>` en `index.html` | que un texto o un recurso inyectado ejecute código en la página |
| Tipografías propias, sin Google Fonts | `assets/fonts` | que un tercero vea quién visita el sitio o pueda alterar lo que se carga |
| Sin almacenamiento en el navegador: ni cookies propias ni `localStorage` | `assets/js` | que haya datos de visitantes que robar |
| El formulario de la checklist solo abre WhatsApp; el sitio no recibe ni guarda el correo | `assets/js/app.js` | custodiar datos personales |
| `security.txt` y `SECURITY.md` | raíz | que alguien que encuentre un fallo no sepa a quién avisar |
| `scripts/verificar.py` en GitHub Actions | `.github/` | subir secretos, estilos o scripts inline, recursos de terceros o `innerHTML` por descuido |
| Dependabot para las acciones de GitHub | `.github/dependabot.yml` | que la verificación corra con acciones desactualizadas |
| `.gitignore` con `.env` y llaves | raíz | versionar secretos sin querer |

GitHub Pages no permite definir cabeceras HTTP, por eso la CSP va en una etiqueta `<meta>`. HSTS, `X-Frame-Options`, `X-Content-Type-Options` y `Referrer-Policy` los pone Cloudflare.

**Pendientes que no se hacen desde el código** (se configuran en las cuentas):

- Verificación en dos pasos en la cuenta de GitHub `auleaviva`, en Cloudflare y en el correo.
- En GitHub: *Settings → Code security* → activar *Secret scanning* y *Push protection*; proteger la rama `main` para que todo cambio entre por pull request con la verificación en verde.
- En Cloudflare (*Rules → Transform Rules → Modify Response Header*): añadir `Permissions-Policy` y quitar `Access-Control-Allow-Origin: *`, que GitHub Pages envía por defecto.
- Correo: el dominio ya tiene SPF y DMARC (`p=none`). Confirmar que DKIM está activo en Google Workspace y, tras unas semanas, pasar DMARC a `p=quarantine`.
- Renovar la fecha `Expires` de `.well-known/security.txt` cada año (la verificación avisa 30 días antes).

## Accesibilidad

El sitio declara cumplir **WCAG 2.2 nivel AA**. Al cambiar algo, conservar: contraste verificado, foco visible, cada color del semáforo acompañado de icono y texto, y respeto por `prefers-reduced-motion`. El sonido ambiente es opcional y se elige al entrar.

## Contacto

- Llamadas: 322 920 4851
- WhatsApp: 302 528 0632
- Correo: admincomercial@auleaviva.com

© 2026 Aulea Viva · Una marca de Grupo Empresarial Guerrero Herrera S.A.S.
