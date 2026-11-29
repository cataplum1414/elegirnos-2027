# Los muchachos se nos casan — Jeisson & Ornella

Invitación de boda en español colombiano, diseñada como un estuche de CD de los años noventa. Pulsa **Estamos listos** para ver la escena animada con música. Al final aparece el sobre con sello de lacre. Al abrir el disco se pueden hojear y escuchar los ocho capítulos del cancionero, organizados en lados A y B. La contraportada es un libreto de cuatro páginas (fecha y lugar, asistencia, lo que viene y backstage); cada menú activa su propio sencillo, incluido «Si te llegó el código, no cuentes el secreto» en el Backstage. La portada abre con el tema «Chapinero nos encontró».

## Enlace público

[Ver Los muchachos se nos casan](https://cataplum1414.github.io/elegirnos-2027/)

## Ejecutar en local

Sirve el directorio raíz con cualquier servidor estático. Por ejemplo:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abre `http://localhost:8000`. El servidor es necesario para cargar los módulos JavaScript desde `src/`.

## Estructura

- `index.html`: estructura y contenido de portada, capítulos, celebración y regalos.
- `favicon.svg`: monograma J&O para la pestaña del navegador.
- `styles.css`: identidad visual, responsive, foco visible y movimiento reducido.
- `back-cover.css`: contraportada paginada (índice, páginas, aviso +18 y backstage).
- `singles.css`: reproductor de una sola canción (portada y contraportada).
- `src/data/chapters.js`: catálogo musical y textos narrativos.
- `src/album.js`: apertura de la funda y navegación accesible por el cancionero.
- `src/deck.js`: animación del CD y controles de reproducción.
- `experience/`: escena animada, sobre, viñetas del cancionero y archivos de audio.
- `src/back-cover.js`: paginación de la contraportada con enlaces directos (`#asistencia`, `#regalos`, `#club-de-fans`).
- `src/singles.js`: reproductores de «Chapinero nos encontró» y «Once cuadras más allá»; suenan solo al pulsar Reproducir y ceden el turno al cancionero.
- `src/progress.js`: progreso de lectura.
- `src/main.js`: inicialización e interacción de portada.

Con el sonido activo se reproduce la canción de la página abierta. Al terminar una pista, el cancionero pasa a la página siguiente y reproduce su canción. La fecha, el lugar, la hora y la vestimenta siguen pendientes de confirmación. Las fotografías personales y los datos de regalos se incorporarán únicamente cuando estén autorizados y confirmados.

El orden musical y los textos narrativos son una propuesta editorial pendiente de validación por la pareja antes de la publicación definitiva.

La portada y el arte del cancionero se sirven desde `assets/`. La fotografía de Bogotá tiene sus créditos y licencia en la contraportada. Las fuentes Barlow Condensed y Source Serif 4 se sirven desde `assets/fonts/` con sus licencias OFL.

## Música de la zona del sobre

Mientras el sello del sobre sigue cerrado suena el tema principal de *Interstellar* (Hans Zimmer) desde el segundo 20 (`experience/interestelar-tema-principal.m4a`). Es una grabación con derechos de terceros; su uso en esta invitación lo autorizó el propietario del proyecto para uso privado y sin fines comerciales. Al romper el sello se detiene y empieza «Chapinero nos encontró» desde 0:00.

## Disco 02 — Backstage VIP

`club-de-fans.html` es «El libreto secreto de la banda»: canción de bienvenida, cinco lados (despedidas, cortejo, padrinos, entrada al escenario y «Que reviente el amplificador» para los Tour Managers de mesa) y una pista oculta: once canciones en total, con un reproductor fijo (reproducir, pausa, anterior, siguiente, progreso, volumen y silencio) que mantiene una sola reproducción a la vez y se detiene al cerrar el backstage.

- `src/data/vip-tracks.js`: catálogo público (lados, pistas, canciones). No contiene datos personales.
- `src/vip-access.js`: capa de acceso. **Es un prototipo**: el acceso maestro de pruebas se comprueba en el navegador y no es autenticación. Documenta el contrato para validar el código en el servidor (`accessEndpoint`), que devolverá solo las pistas y fichas de cada persona.
- `src/vip-booklet.js`, `src/vip-player.js`, `src/vip-page.js`: libreto, reproductor y orquestación.
- `vip-audio/`: audio del disco. Los `.m4a` están fuera del repositorio hasta resolver los derechos (ver `vip-audio/README.md`).
- Cada ficha muestra «Por confirmar» hasta que el servidor entregue invitado, dedicatoria, funciones, fecha, hora y lugar, instrucciones y estado.

## Disco 02 · libreto de CD

`club-de-fans.html` presenta el Backstage como un cancionero cuadrado (estilo libreto de CD de los años noventa): portada, notas de edición, Opening Track, lados A a E con portada propia, Hidden Track y contraportada con créditos. En escritorio se ven dos páginas enfrentadas con pliegue; en móvil, una página a la vez (botones, flechas del teclado o deslizar). Incluye índice y cierre, y la música sigue sonando al pasar páginas. Código: `src/vip-libreto.js` y `libreto.css`; el catálogo está en `src/data/vip-tracks.js`. Las fotografías son marcos «Foto por confirmar» hasta que haya imágenes autorizadas.
