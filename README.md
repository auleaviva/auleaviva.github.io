# Aulea Viva — Gestión y calidad de aulas virtuales

Sitio de **Aulea Viva**, una marca de **Grupo Empresarial Guerrero Herrera S.A.S.** · [auleaviva.com](https://auleaviva.com/) · Bucaramanga.

Diseño y desarrollo: Grupo Empresarial Guerrero Herrera (GEGH).

## Concepto

La página es una sola escena 3D que ocupa toda la pantalla. Son **200 fichas, cada una un aula**. Empiezan a la deriva como un mar, pasan por la auditoría y toman su color de semáforo con su icono (✓ verde, ▲ amarillo, ✖ rojo). Al bajar con el scroll se reorganizan en una figura por capítulo:

| Capítulo | Figura |
| --- | --- |
| Inicio | Un mar de fichas; la auditoría pasa como una ola |
| El puntaje | Un aro de 100 fichas, 94 en verde, y los cuatro criterios |
| Seguimiento académico virtual | Un tablero: una fila por docente, una columna por semana |
| Auditoría de calidad del aula | Un semáforo |
| Capacitación docente | Las gradas de un aula |
| Docentes e instructores de apoyo | Columnas claras (el equipo que llega) entre las de la planta |
| Creación de contenidos | Una escalera de páginas |
| Gestión de la plataforma (LMS) | Ocho pisos en orden, todo en verde |
| Método | Cuatro escalones, del aula sin revisar al aula en verde |
| Informe de muestra | El informe con sus seis criterios |
| Contacto | El mar otra vez, en calma y en verde |

El texto es HTML real (nunca imagen), alineado a la izquierda; la escena queda a la derecha. En teléfonos la escena va arriba y el texto pasa por debajo. Una sola familia tipográfica: Bricolage Grotesque.

## Archivos

```
index.html                    Contenido (solo HTML: sin estilos ni scripts dentro)
assets/css/site.css           Todos los estilos y la tipografía (@font-face)
assets/js/pre.js              Marca que hay JavaScript antes de pintar
assets/js/app.js              Entrada, capítulos según el scroll, sonido de mar, pausa y checklist
assets/js/scene.js            La escena 3D: formaciones, colores, cámara y luces
assets/js/three.r160.min.js   Three.js r160 con sus complementos, en un solo archivo local
assets/fonts/                 Bricolage Grotesque servida desde el propio dominio
assets/og.jpg                 Imagen que aparece al compartir el enlace (1200 × 630)
robots.txt · sitemap.xml      Para buscadores
.well-known/security.txt      A quién avisar si alguien encuentra un fallo de seguridad
SECURITY.md                   Política de seguridad
LICENCIAS-TERCEROS.txt        Licencias de la tipografía (OFL) y de Three.js (MIT)
scripts/verificar.py          Verificación automática (corre en GitHub Actions en cada cambio)
CNAME                         Conecta el dominio auleaviva.com con GitHub Pages
.nojekyll                     Hace que GitHub Pages publique también la carpeta .well-known
```

## Dónde tocar

| Para cambiar… | Archivo |
| --- | --- |
| Textos, servicios, método, datos de contacto | `index.html` (cada capítulo es un `<section class="ch">`) |
| Colores del texto y de los fondos, tamaños | `assets/css/site.css` (arriba, en `:root` y en los tonos `.t-abyss`, `.t-tide`, `.t-foam`) |
| Las figuras 3D de cada capítulo | `assets/js/scene.js` (una función por figura; la lista `F` las ordena) |
| Cámara, luz y colores de las fichas por capítulo | `assets/js/scene.js` (lista `P`) |
| Sonido, pausa, formulario | `assets/js/app.js` |
| Número de WhatsApp | buscar `573025280632` en `index.html`, `assets/js/app.js` y `.well-known/security.txt` |
| Correo | buscar `admincomercial@auleaviva.com` en `index.html`, `SECURITY.md` y `.well-known/security.txt` |

Si se agrega o se quita un capítulo en `index.html`, hay que agregar o quitar su figura en `F` y su dirección en `P` (ambas listas en `scene.js`, en el mismo orden) y su enlace en el índice `<nav class="idx">`.

Reglas que la verificación exige (si se rompen, el cambio no pasa):

- **Nada de estilos ni scripts dentro del HTML.** Ni `<style>`, ni `style="…"`, ni `<script>` con código, ni `onclick="…"`.
- **Nada de recursos de otros dominios** (tipografías, librerías, imágenes). Todo se sirve desde `auleaviva.com`. La única excepción es la analítica de Cloudflare, que la añade Cloudflare.
- El JavaScript propio no usa `innerHTML`, `eval` ni guarda datos en el navegador.
- **Los correos van entre `<!--email_off-->` y `<!--/email_off-->`.** Cloudflare oculta los correos y los restaura con un script que esta política de seguridad bloquea; sin esas marcas el correo se ve como `[email protected]`.
- Al cambiar `site.css`, `pre.js`, `app.js` o `scene.js`, subir el número de `?v=2` en `index.html` para que los visitantes reciban la versión nueva de inmediato.

## Publicación

El sitio se publica con **GitHub Pages** desde la rama `main` y pasa por **Cloudflare** (DNS, HTTPS, caché y analítica). Al mezclar un cambio en `main`, GitHub Pages lo publica en uno o dos minutos.

Para probar antes de publicar:

```
python3 scripts/verificar.py
python3 -m http.server 8000     # y abrir http://localhost:8000
```

## Accesibilidad

El sitio declara cumplir **WCAG 2.2 nivel AA**. Lo que lo sostiene, y que hay que conservar al cambiar algo:

- **El texto es texto.** Los titulares no están dibujados dentro de la escena: son HTML, se pueden seleccionar, ampliar y leer con lector de pantalla. El `<canvas>` es decorativo (`aria-hidden`).
- **Contraste.** Las combinaciones de texto y fondo se midieron por encima de 4.5:1, incluido el peor caso del texto sobre la escena (hay un velo del color del fondo bajo la columna de texto y bajo el menú). Al cambiar un color, volver a medir.
- **El semáforo nunca depende solo del color:** cada estado lleva su icono y su palabra en el HTML, y su icono en las fichas 3D.
- **Movimiento.** Lo que se mueve solo se puede detener con el botón «Pausar movimiento». Con `prefers-reduced-motion` la escena arranca en pausa y los cambios de capítulo son inmediatos.
- **Sonido.** Es opcional, se elige al entrar y se apaga con el botón «Sonido de mar».
- **Teclado.** Foco visible sobre cualquier fondo, enlace «Saltar al contenido», y al enfocar algo de un capítulo que no está en pantalla la página va a ese capítulo.
- Sin WebGL o sin JavaScript todo el contenido sigue visible, con fondos de color.

Esto no reemplaza una auditoría: conviene revisar el sitio con lector de pantalla y con un evaluador automático después de cada cambio grande.

## Seguridad

| Medida | Dónde | Qué evita |
| --- | --- | --- |
| Política de seguridad de contenido (CSP) estricta: scripts y estilos solo del propio dominio, sin inline, con Trusted Types | `<meta>` en `index.html` | que un texto o un recurso inyectado ejecute código en la página |
| Tipografía y Three.js propios, sin CDN ni Google Fonts | `assets/` | que un tercero vea quién visita el sitio o pueda alterar lo que se carga |
| Sin almacenamiento en el navegador: ni cookies propias ni `localStorage` | `assets/js` | que haya datos de visitantes que robar |
| El formulario de la checklist solo abre WhatsApp; el sitio no recibe ni guarda el correo | `assets/js/app.js` | custodiar datos personales |
| `security.txt` y `SECURITY.md` | raíz | que alguien que encuentre un fallo no sepa a quién avisar |
| `scripts/verificar.py` en GitHub Actions | `.github/` | subir secretos, estilos o scripts inline, recursos de terceros, `innerHTML` o correos sin proteger por descuido |
| Dependabot para las acciones de GitHub | `.github/dependabot.yml` | que la verificación corra con acciones desactualizadas |
| `.gitignore` con `.env` y llaves | raíz | versionar secretos sin querer |

Three.js va fijado en r160 en un solo archivo local; solo se usa para dibujar, sin cargar archivos de terceros ni entrada del usuario. Actualizarlo es opcional.

GitHub Pages no permite definir cabeceras HTTP, por eso la CSP va en una etiqueta `<meta>`. HSTS, `X-Frame-Options`, `X-Content-Type-Options` y `Referrer-Policy` los pone Cloudflare.

**Pendientes que no se hacen desde el código** (se configuran en las cuentas):

- Verificación en dos pasos en la cuenta de GitHub `auleaviva`, en Cloudflare y en el correo.
- En GitHub: *Settings → Code security* → activar *Secret scanning* y *Push protection*; proteger la rama `main` para que todo cambio entre por pull request con la verificación en verde.
- En Cloudflare (*Rules → Transform Rules → Modify Response Header*): añadir `Permissions-Policy` y quitar `Access-Control-Allow-Origin: *`, que GitHub Pages envía por defecto.
- Correo: el dominio ya tiene SPF y DMARC (`p=none`). Confirmar que DKIM está activo en Google Workspace y, tras unas semanas, pasar DMARC a `p=quarantine`.
- Renovar la fecha `Expires` de `.well-known/security.txt` cada año (la verificación avisa 30 días antes).

## Contacto

- Llamadas: 322 920 4851
- WhatsApp: 302 528 0632
- Correo: admincomercial@auleaviva.com

© 2026 Aulea Viva · Una marca de Grupo Empresarial Guerrero Herrera S.A.S.
