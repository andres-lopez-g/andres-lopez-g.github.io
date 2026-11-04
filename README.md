# Portafolio de Andrés Julián López

Sitio personal construido con **Astro** y TypeScript. Incluye portafolio, experiencia,
formación, certificaciones, actividad de GitHub y versión en inglés.

## Stack

- Astro 7 (salida estática)
- TypeScript
- CSS con tokens de diseño y tema claro/oscuro
- Font Awesome para iconografía
- GitHub Pages + GitHub Actions para el despliegue

## Comandos

```bash
npm install      # instalar dependencias
npm run dev      # servidor local en http://localhost:4321
npm run build    # generar el sitio en dist/
npm run preview  # previsualizar el build
npm run check    # validación de TypeScript/Astro
```

## Contenido

El contenido vive en dos archivos:

- `src/data/cv.es.json` — español
- `src/data/cv.en.json` — inglés

Ahí se editan perfil, experiencia, proyectos, certificaciones, idiomas y textos de la
interfaz. Los componentes de `src/components/` solo renderizan esos datos.

## Estructura

```text
src/
  components/   # Hero, Stats, About, Skills, Projects, Experience, Certifications, GitHub, Contact
  data/         # contenido del portafolio (ES/EN)
  layouts/      # BaseLayout e InnerLayout
  lib/          # utilidades de idioma
  pages/        # /, /aboutme, /en/, /en/aboutme, 404
  scripts/      # tema, navegación y microinteracciones
  styles/       # tokens globales y estilos del portafolio
public/
  assets/       # CV en PDF, imágenes y favicon
```

## Despliegue

El workflow `.github/workflows/deploy.yml` compila el sitio y lo publica en GitHub Pages
cuando hay un push a `master`.

En el repositorio, ve a **Settings → Pages → Build and deployment** y selecciona
**GitHub Actions** como fuente.

## Notas

El sitio es completamente estático y no expone la hoja de vida en PDF: las personas
interesadas llenan el formulario de solicitud y se abre su cliente de correo con el
mensaje listo para enviar.
