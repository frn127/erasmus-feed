# Manual de Usuario – Erasmus+ Feed

## ¿Qué es esta web?

El **Erasmus+ Feed** es un muro de noticias dinámico donde los alumnos del IES Aljada que realizan sus prácticas en el extranjero comparten sus experiencias. La web se actualiza automáticamente cada vez que un alumno añade una nueva entrada al archivo `erasmus.xml`.

---

## ¿Cómo navegar por la web?

### Noticia Destacada

La última noticia publicada aparece en la parte superior como tarjeta destacada. Muestra el título, el resumen, el país de destino, el nombre del alumno y su valoración.

Haz clic en la tarjeta para ver el detalle completo.

### Grid de Noticias

El resto de noticias aparecen en una cuadrícula de tarjetas. Cada tarjeta muestra:
- **País y bandera** del destino.
- **Ciclo formativo** del alumno (ASIR, DAW, DAM…).
- **Categorías** temáticas (Ciberseguridad, Desarrollo Web…).
- **Título** y resumen de la noticia.
- **Nombre del alumno**, fecha de publicación y valoración en estrellas.

### Panel de Detalle

Haz clic en cualquier tarjeta para abrir un panel modal con la información completa: descripción, ciudad, país, semana de estancia y valoración. Ciérralo con el botón ✕ o pulsando la tecla `Escape`.

---

## ¿Cómo filtrar las noticias?

En la barra de filtros (fija en la parte superior) tienes tres opciones:

- **País:** muestra solo las noticias de un país concreto.
- **Ciclo:** filtra por ciclo formativo.
- **Buscar:** búsqueda de texto libre por título, descripción, nombre del alumno o ciudad.

El contador de la derecha indica cuántas noticias coinciden con los filtros activos.

---

## ¿Cómo añadir una nueva noticia? (Para alumnos)

Edita el archivo `data/erasmus.xml` y añade un nuevo bloque `<item>` dentro del `<channel>`, siguiendo la estructura de los ítems existentes. Rellena todos los campos, especialmente los del namespace `erasmus:` (país, ciudad, alumno, ciclo, semana y valoración).

Valida el XML en [validator.w3.org/feed](https://validator.w3.org/feed/) antes de hacer push.

Haz commit con el mensaje: `feat: add noticia <ciudad> semana <N>`.

Abre una Pull Request. Tras la aprobación y el merge, la web se actualizará automáticamente.

---

## Accesibilidad

La web está diseñada para ser accesible:
- Navegación completa por teclado (Tab, Enter, Escape).
- Roles ARIA en todos los elementos interactivos.
- Contraste de colores conforme a WCAG AA.
- Respeta la preferencia del usuario de movimiento reducido (`prefers-reduced-motion`).
