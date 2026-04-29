# 🌍 Erasmus+ Feed — IES Aljada

> Muro de noticias dinámico con las experiencias en tiempo real de los alumnos del IES Aljada en el extranjero a través del programa Erasmus+.

![RSS 2.0](https://img.shields.io/badge/RSS-2.0-orange?style=flat-square&logo=rss)
![HTML5](https://img.shields.io/badge/HTML5-Semántico-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Grid%20%2B%20Flexbox-1572B6?style=flat-square&logo=css3)
![JavaScript](https://img.shields.io/badge/JavaScript-Fetch%20API-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![XML](https://img.shields.io/badge/XML-XSD%20Validado-8A2BE2?style=flat-square)

---

## 📌 Descripción del Proyecto

**Proyecto 4 – Erasmus+ Feed** del módulo de Lenguajes de Marcas (ASIR/DAW/DAM).

Los alumnos en el extranjero publican sus noticias en un archivo **RSS 2.0** (`erasmus.xml`). Una web estática consume ese XML usando la **Fetch API** de JavaScript y lo pinta en pantalla de forma dinámica con CSS Grid. El resultado es un widget de noticias actualizable desde GitHub sin tocar el código HTML.

**Flujo de datos:**
```
Alumno escribe noticia → edita erasmus.xml → push a GitHub → 
la web hace fetch → parsea el XML → renderiza la tarjeta
```

---

## 👥 Integrantes del Equipo

| Nombre | Rol |
|--------|-----|
| [Nombre 1] | **Data Manager** – Gestión del XML y validación XSD |
| [Nombre 2] | **Frontend Lead** – HTML5, CSS3 y diseño responsive |
| [Nombre 3] | **JS Developer** – Fetch API, parseo XML y lógica de filtros |
| [Nombre 4] | **QA & DevOps** – GitHub Actions, tests y despliegue Pages |

---

## 🛠️ Tecnologías

| Categoría | Tecnología | Uso |
|-----------|-----------|-----|
| **Datos** | XML / RSS 2.0 | Feed de noticias (`data/erasmus.xml`) |
| **Validación** | XSD (`schemas/schema.xsd`) | Validar el namespace `erasmus:` |
| **Presentación** | HTML5 semántico | Estructura de la interfaz |
| **Estilos** | CSS3 — Grid + Flexbox | Layout, responsive y animaciones |
| **Lógica** | JavaScript ES6+ (Fetch API) | Carga del XML y renderizado dinámico |
| **IA** | Claude (Anthropic) | Generación de estructuras y prompts |
| **Despliegue** | GitHub Pages | Publicación de la web |

---

## 🚀 Instrucciones de despliegue

### Opción A – GitHub Pages (Producción)

1. Ve a **Settings → Pages** en el repositorio.
2. En *Source*, selecciona la rama `main` y la carpeta `/src`.
3. GitHub Pages publicará el proyecto en `https://<usuario>.github.io/<repo>`.
4. La URL del feed en `main.js` se actualiza automáticamente.

### Opción B – Local (Desarrollo)

```bash
# Clonar el repositorio
git clone https://github.com/<usuario>/erasmus-feed.git
cd erasmus-feed

# Levantar un servidor local (necesario para fetch)
# Opción 1: Python
python3 -m http.server 8080 --directory src/

# Opción 2: Node.js / npx
npx serve src/

# Abrir en el navegador
open http://localhost:8080
```

> ⚠️ **No abrir `index.html` directamente con doble clic**: los navegadores bloquean `fetch` en el protocolo `file://`. Siempre usar un servidor local.

---

## 📁 Estructura del Repositorio

```
erasmus-feed/
├── .github/                  # Configuración de GitHub
│   └── ISSUE_TEMPLATE.md
├── data/
│   └── erasmus.xml           # Feed RSS 2.0 con noticias reales
├── src/
│   ├── index.html            # Interfaz principal
│   ├── css/
│   │   └── styles.css        # Estilos (Grid, Flexbox, animaciones)
│   └── js/
│       └── main.js           # Fetch API + parseo XML + filtros
├── schemas/
│   └── schema.xsd            # Validación del namespace erasmus:
├── docs/
│   ├── manual_usuario.md     # Cómo usar la web
│   ├── instalacion.md        # Cómo desplegar el proyecto
│   └── ia_prompts.md         # Documentación del uso de IA
├── README.md                 # Este archivo
├── CONTRIBUTING.md           # Normas de colaboración
└── .gitignore
```

---

## 📋 Rúbrica de Evaluación

| Criterio | Peso | Estado |
|----------|------|--------|
| Estructura y Validación XML/XSD | 35% | ✅ RSS 2.0 + namespace `erasmus:` + XSD |
| Maquetación HTML5/CSS3 | 20% | ✅ Semántico, responsive, accesible |
| Workflow Git/GitHub | 15% | ✅ Ramas, PRs, commits semánticos |
| Defensa y Presentación | 20% | 📋 Ver `/docs/manual_usuario.md` |
| Integración Técnica y IA | 10% | ✅ Fetch API + `/docs/ia_prompts.md` |

---

## 🔗 Links

- **Web en vivo:** `https://<usuario>.github.io/erasmus-feed`
- **Feed RSS:** `https://raw.githubusercontent.com/<usuario>/erasmus-feed/main/data/erasmus.xml`
- **Validador W3C:** [validator.w3.org/feed](https://validator.w3.org/feed/)
