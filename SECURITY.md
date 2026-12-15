# Política de seguridad

Sitio: [auleaviva.com](https://auleaviva.com/) · Aulea Viva, una marca de Grupo Empresarial Guerrero Herrera S.A.S.

## Reportar una vulnerabilidad

Si encuentras un problema de seguridad en el sitio, escríbenos **antes** de publicarlo:

- Correo: admincomercial@auleaviva.com
- WhatsApp: +57 302 528 0632

Incluye los pasos para reproducirlo y, si puedes, una captura. Respondemos en un máximo de 5 días hábiles y acordamos contigo la fecha de divulgación. No se necesita cuenta ni autorización previa para reportar. El mismo contacto está publicado en `/.well-known/security.txt` (RFC 9116).

## Alcance y superficie

Este sitio es **estático**: no tiene servidor propio, base de datos, cuentas de usuario ni API. No almacena datos personales de los visitantes ni usa cookies propias. El único formulario (la checklist) abre WhatsApp con el mensaje ya escrito; el sitio no recibe ni guarda el correo. Todo lo que se descarga (HTML, CSS, JS, imágenes y tipografías) sale del mismo dominio, salvo la analítica de Cloudflare.

Las medidas aplicadas y lo que evita cada una están en la sección *Seguridad* del `README.md`.
