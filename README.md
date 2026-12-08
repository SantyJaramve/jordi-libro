# Jordi · Libro de recuerdos

Web-regalo de cumpleaños para Jordi: **23 fotos, 9 vídeos y una cronología** con comentarios escritos por sus amigos.

- **Web publicada:** https://santyjaramve.github.io/jordi-libro/
- **Edición:** 08 · 12 · 2026
- **Formato:** HTML, CSS y JavaScript sin dependencias ni build. Todo funciona con archivos estáticos.

## Ver en local

Desde esta carpeta:

```bash
python -m http.server 8765
```

Y abrir <http://127.0.0.1:8765/>.

> Conviene usar un servidor local (no abrir `index.html` con doble clic) para que los vídeos y las fuentes carguen correctamente.

## Editar los textos

Todos los textos viven en **`recuerdos.js`**:

- `hero`: collage y subtítulo de portada.
- `carta`: la carta de apertura.
- `fotos`: título, comentario y nota de cada una de las 23 fotos.
- `videos`: título, comentario y nota de cada uno de los 9 vídeos.
- `cronologia`: las 10 paradas de la línea del tiempo.
- `cierre`: tarta, deseo y texto final.

También se puede activar el **modo edición** dentro de la web: los cambios se guardan en el navegador y se pueden descargar como un `recuerdos.js` actualizado. Para publicarlos, reemplaza el archivo y haz commit.

## Estructura

```text
web/
├─ index.html
├─ styles.css
├─ app.js
├─ recuerdos.js
├─ assets/
│  ├─ fotos/     # 23 fotos optimizadas (p01–p23.jpg)
│  ├─ posters/   # 9 portadas de vídeo (v01–v09.jpg)
│  ├─ video/     # 9 vídeos comprimidos (v01–v09.mp4)
│  └─ fonts/     # tipografías locales
├─ robots.txt    # no indexar en buscadores
└─ .nojekyll     # publicar assets tal cual en GitHub Pages
```

## Publicación

El sitio se publica con **GitHub Pages** desde la rama `main`, carpeta raíz. Cualquier push a `main` actualiza la web automáticamente en unos minutos.

## Nota

Es un proyecto personal y el repositorio es público para que el enlace se pueda compartir. Las fotos y los vídeos pertenecen a sus protagonistas: no se han incluido en buscadores (`noindex`) y `robots.txt` bloquea el rastreo, pero cualquiera con el enlace puede ver el contenido.
