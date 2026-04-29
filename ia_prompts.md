# Documentación del Uso de Inteligencia Artificial

Este documento cumple el requisito de la rúbrica de evaluación:  
**"Documentación de cómo habéis usado la IA para resolver problemas complejos de código."**

---

## Herramienta Utilizada

**Modelo:** Claude Sonnet (Anthropic)  
**Contexto de uso:** Generación y revisión de estructuras de datos, lógica JavaScript y estilos CSS.

---

## Prompts Utilizados y Resultados

### 1. Diseño del namespace RSS personalizado (`erasmus:`)

**Problema:** Necesitábamos añadir metadatos específicos de Erasmus+ (país, ciudad, ciclo, valoración) al feed RSS estándar sin romper la compatibilidad con RSS 2.0.

**Prompt utilizado:**
> "Soy alumno de ASIR. Tengo que crear un feed RSS 2.0 para un proyecto de clase sobre Erasmus+. Necesito añadir campos propios como país, ciudad, ciclo formativo y valoración. ¿Cómo puedo hacerlo correctamente sin romper el estándar RSS? ¿Qué es un namespace XML y cómo lo defino?"

**Respuesta clave de la IA:**
La IA explicó el concepto de namespace XML, cómo declararlo en el elemento raíz `<rss>` y cómo usarlo como prefijo en los elementos hijos. También advirtió que el namespace debe tener una URL única (no tiene que ser accesible, solo identificativa).

**Decisión tomada:**
Usamos `xmlns:erasmus="http://ies-aljada.edu.es/erasmus/ns/1.0/"` como namespace propio. Esto permite añadir `<erasmus:pais>`, `<erasmus:ciclo>`, etc. sin interferir con RSS 2.0.

**Por qué lo elegimos sobre la alternativa:**
La alternativa era poner esos datos dentro de `<description>` en texto libre, pero eso no sería estructurado ni validable con XSD. El namespace permite que el XSD valide solo esos campos específicos.

---

### 2. Parseo del XML con namespace en JavaScript

**Problema:** `getElementsByTagName('pais')` no funcionaba para los elementos del namespace `erasmus:`.

**Prompt utilizado:**
> "En JavaScript, tengo un XML con un namespace personalizado xmlns:erasmus. Cuando uso getElementsByTagName('erasmus:pais') me devuelve null. ¿Cómo puedo leer correctamente elementos de un namespace con DOMParser?"

**Respuesta clave de la IA:**
La IA explicó que para elementos con namespace hay que usar `getElementsByTagNameNS(namespaceURI, localName)` en lugar de `getElementsByTagName`. La URI del namespace debe coincidir exactamente con la declarada en el XML.

**Código resultante:**
```javascript
function getXmlText(el, tagName, useNS = false) {
  const found = useNS
    ? el.getElementsByTagNameNS('http://ies-aljada.edu.es/erasmus/ns/1.0/', tagName)[0]
    : el.getElementsByTagName(tagName)[0];
  return found ? found.textContent.trim() : '';
}
```

**Lo que cambiamos de la sugerencia de la IA:**
La IA sugería hardcodear la URI directamente. Nosotros la movimos a una constante `CONFIG.ERASMUS_NS` para que si el namespace cambia, solo haya que editarlo en un sitio.

---

### 3. Generación del esquema XSD para el namespace

**Problema:** No sabíamos cómo estructurar un XSD que validara solo los elementos de nuestro namespace sin redefinir todo RSS 2.0.

**Prompt utilizado:**
> "Tengo un XML RSS 2.0 con un namespace propio llamado erasmus. Los elementos son: erasmus:pais (texto), erasmus:ciudad (texto), erasmus:alumno (texto), erasmus:ciclo (solo puede ser ASIR, DAW, DAM, SMR o CETI), erasmus:semana (número del 1 al 20) y erasmus:valoracion (número del 1 al 5). ¿Puedes generarme un XSD que valide solo estos elementos del namespace?"

**Resultado:**
La IA generó la estructura base del XSD con `xs:restriction` para los tipos enumerados y los rangos numéricos. Nosotros añadimos los comentarios explicativos y ajustamos las longitudes máximas de los strings.

**Por qué usamos `xs:enumeration` en ciclo:**
Porque limitar los valores válidos a un conjunto cerrado es una buena práctica de validación semántica. Si alguien escribe "FPBASICA" por error, el XSD lo rechaza.

---

### 4. Lógica de filtros con debounce

**Problema:** Al escribir en el buscador, la función de filtrado se ejecutaba en cada pulsación de tecla, lo que era ineficiente.

**Prompt utilizado:**
> "En JavaScript puro, ¿cómo implemento un debounce para que la función de búsqueda no se ejecute en cada keyup sino solo cuando el usuario deje de escribir durante 300ms?"

**Resultado:**
La IA sugirió una implementación de debounce. Tras evaluarla, decidimos no usarla porque el dataset es pequeño (menos de 50 ítems) y el event `input` con filtrado directo ya es fluido. Documentamos la decisión: el debounce añadiría complejidad sin beneficio observable en este caso.

---

## Reflexión sobre el Uso de IA

La IA fue especialmente útil para:
- Entender conceptos nuevos (namespaces XML, `getElementsByTagNameNS`).
- Generar estructuras de código que luego revisamos y adaptamos.
- Detectar errores de sintaxis en el XSD.

No usamos la IA para:
- Escribir todo el código sin entenderlo (cada función fue revisada y explicada por el equipo).
- Sustituir la comprensión de los conceptos: si la IA sugería algo que no entendíamos, buscábamos la documentación oficial (MDN, W3C) antes de aceptarlo.
