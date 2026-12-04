# Llave Huella · Banco Bot de pruebas

Dos webs estáticas, gratuitas y conectadas, que demuestran el esquema de acceso de Pedro Sánchez Gómez: huella simulada, clave de un solo uso, IA personal, segunda puerta, pocos intentos, clave de respaldo y palabra de coacción.

**Demo educativa, no es un banco real, no introduzcas datos reales.**

Tras fusionar el PR, las direcciones previstas son:

- Índice y «Cómo funciona»: <https://osnewspedrosg-glitch.github.io/osnews/llave-huella/>
- Usuario: <https://osnewspedrosg-glitch.github.io/osnews/llave-huella/usuario/>
- Banco / Bot: <https://osnewspedrosg-glitch.github.io/osnews/llave-huella/banco/>

Autores: Pedro Sánchez Gómez (Mar Menor) y su bot de Grok.

## Las dos webs

- **Usuario:** registras la huella simulada, eliges las dos palabras y la **palabra clave del banco** (la buena y la de coacción se guardan solo como resumen en `localStorage`, nunca se envían), generas la clave de un solo uso y pides entrar. Antes de enviar tu palabra, el banco debe decir la suya; si no coincide, la web avisa «¡No es tu banco, no sigas!» y corta.
- **Banco / Bot:** recibe las peticiones, las valida con la IA simulada, enseña el registro de intentos, los bloqueos y los avisos de coacción. El botón «Probar a Grok / atacante» intenta entrar sin huella ni claves y **siempre** devuelve «ACCESO NO PERMITIDO» (sin huella válida, clave caducada, IA detecta intento ajeno). «Simular banco impostor» hace que el banco diga una palabra que no es la tuya, para ver el corte. También incluye «Restablecer servicio por llamada de teléfono», una pantalla de llamada simulada.

Se comunican en vivo en el **mismo origen** con `BroadcastChannel` y `localStorage`. Abre las dos en pestañas del mismo navegador. No hay servidor ni claves en el código.

## Llamada de restablecimiento (simulada)

En el Banco, el usuario «llama». Primero el banco dice su palabra clave (la que registraste al darte de alta). Si no coincide, la web de Usuario avisa «¡No es tu banco, no sigas!» y corta: no se piden ni se envían DNI, nombre ni tu palabra. Si coincide, entonces indicas un DNI y un nombre **ficticios de ejemplo** (aviso visible: no escribas tu DNI real; la demo no los guarda ni los envía) y la palabra clave elegida en la web de Usuario. Así se evita una suplantación o un phishing en la llamada.

- Si la palabra es la **buena**, se restablece el servicio (se levanta el bloqueo).
- Si es la de **coacción**, parece restablecerse, pero el banco avisa en silencio y el servicio queda limitado.
- Si falla, cuenta como intento y puede haber bloqueo.

El DNI y el nombre no bastan por sí solos: no son secretos. Lo que cuenta es la palabra clave. En un sistema real, lo seguro es además devolver la llamada al número registrado.

## Conexión entre aparatos distintos (no implementada)

Una forma gratuita y simple sería un código de sala de un solo uso, que el usuario copia o enseña con un QR, y un canal cifrado entre los dos aparatos (por ejemplo WebRTC con un relé gratuito de señalización). Por ese canal solo viajarían pruebas (resúmenes) y respuestas sí/no, nunca la palabra, la clave de un solo uso, la huella ni un DNI. No está implementado: haría falta el sí de Pedro.

## Pruebas

Desde la raíz del repositorio:

```bash
node llave-huella/pruebas/llave-huella.test.js
```

## Archivos

- `index.html`: índice y «Cómo funciona».
- `usuario/`, `banco/`: las dos webs.
- `comun.js`: la lógica compartida (también se puede cargar en Node).
- `style.css`, `icon.svg`: aspecto e icono (dibujo, sin personas).

Contador anónimo GoatCounter (`osnews-may`). Sin anuncios ni rastreadores de pago.
