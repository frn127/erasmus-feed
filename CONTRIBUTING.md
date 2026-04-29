# Guía de Contribución – Erasmus+ Feed

Esta guía establece las normas de trabajo en equipo para el repositorio.  
**Léela antes de hacer tu primer commit.**

---

## 🌿 Ramas de Trabajo

La rama `main` está **protegida**. Nadie sube código directamente a ella.

Crea siempre una rama nueva para tu tarea:

```bash
# Nomenclatura: tipo-descripcion-corta
git checkout -b feat-filtro-pais
git checkout -b fix-error-xml-viena
git checkout -b docs-actualizar-readme
git checkout -b style-tarjetas-css
```

---

## ✅ Pull Requests

Para fusionar tu trabajo en `main`:

1. Sube tu rama al repositorio remoto:
   ```bash
   git push origin feat-filtro-pais
   ```
2. Abre una **Pull Request** en GitHub.
3. Asigna a otro compañero como **revisor** (Reviewer).
4. El revisor debe aprobarla antes de hacer merge.
5. **Nunca hagas merge de tu propia PR sin aprobación.**

---

## 📝 Commits Semánticos

Usamos el estándar de commits semánticos:

| Prefijo | Cuándo usarlo | Ejemplo |
|---------|--------------|---------|
| `feat:` | Nueva funcionalidad | `feat: add filter by country` |
| `fix:` | Corrección de error | `fix: xml parse error on empty semana` |
| `docs:` | Cambios en documentación | `docs: add deployment instructions` |
| `style:` | Cambios de formato/CSS | `style: improve card hover animation` |
| `refactor:` | Refactorización sin cambio funcional | `refactor: extract renderCard function` |
| `test:` | Añadir o modificar tests | `test: validate xsd with w3c tool` |
| `chore:` | Tareas de mantenimiento | `chore: update gitignore` |

**Nunca:** `git commit -m "cambio"` o `git commit -m "asdf"`.

---

## 🔄 Regla de Oro

Antes de cada sesión de trabajo:

```bash
git pull origin main
```

Esto asegura que tienes la última versión del proyecto de tus compañeros.

---

## 🗂️ Gestión de Tareas con GitHub Issues

Cada tarea es un **Issue** en GitHub:
- Asigna el Issue a la persona responsable.
- Menciona el Issue en el mensaje de commit: `feat: add modal detail (closes #12)`.
- Cierra el Issue al hacer merge de la PR.

---

## 📌 Checklist antes de abrir una PR

- [ ] He hecho `git pull origin main` antes de empezar.
- [ ] Mi código no rompe nada existente.
- [ ] Si modifiqué `erasmus.xml`, lo he validado con el validador W3C.
- [ ] Si modifiqué el XSD, he comprobado que el XML sigue siendo válido.
- [ ] He escrito un commit semántico descriptivo.
- [ ] He actualizado `/docs` si corresponde.
