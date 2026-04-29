# Guía de Instalación y Despliegue

## Requisitos Previos

- Cuenta en [GitHub](https://github.com)
- Git instalado en local (`git --version` para comprobarlo)
- Un servidor local HTTP (Python 3 o Node.js) para desarrollo

---

## 1. Clonar el Repositorio

```bash
git clone https://github.com/<usuario>/<repo>.git
cd <repo>
```

---

## 2. Desarrollo Local

Los navegadores modernos bloquean las peticiones `fetch()` cuando el archivo se abre directamente desde el sistema de archivos (protocolo `file://`). Es necesario usar un servidor HTTP local:

```bash
# Con Python 3 (desde la carpeta src/)
python3 -m http.server 8080 --directory src/

# Con Node.js / npx
npx serve src/

# Con VS Code: instala la extensión "Live Server" y haz clic en "Go Live"
```

Abre `http://localhost:8080` en el navegador.

---

## 3. Despliegue en GitHub Pages

1. Sube todos los archivos a la rama `main`.
2. En el repositorio de GitHub, ve a **Settings → Pages**.
3. En *Build and deployment > Source*, selecciona **Deploy from a branch**.
4. Selecciona la rama `main` y la carpeta `/src` como raíz.
5. Haz clic en **Save**.
6. En unos minutos, la web estará en `https://<usuario>.github.io/<repo>`.

---

## 4. Actualizar la URL del Feed en Producción

En producción, el archivo `erasmus.xml` se sirve desde GitHub. Abre `src/js/main.js` y actualiza la constante `FEED_URL`:

```javascript
// Desarrollo local
FEED_URL: '../data/erasmus.xml',

// Producción (sustituye <usuario> y <repo> por los tuyos)
FEED_URL: 'https://raw.githubusercontent.com/<usuario>/<repo>/main/data/erasmus.xml',
```

---

## 5. Validar el XML antes de publicar

Antes de hacer push de cambios en el XML, valídalo en:

- **W3C Feed Validator:** [validator.w3.org/feed](https://validator.w3.org/feed/)
- **xmllint (terminal):**
  ```bash
  xmllint --noout --schema schemas/schema.xsd data/erasmus.xml
  ```

El objetivo es **0 errores** en el validador oficial.

---

## 6. Estructura de Ramas

```
main          → Código estable y en producción
feat-*        → Nuevas funcionalidades
fix-*         → Correcciones de errores
docs-*        → Cambios en documentación
style-*       → Cambios de estilos CSS
```

Nunca hagas push directo a `main`. Usa Pull Requests.
