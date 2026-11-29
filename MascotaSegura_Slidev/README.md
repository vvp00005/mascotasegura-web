# MascotaSegura · Grupo 46

Conversión a Slidev de las 14 diapositivas de MascotaSegura_Defensa.pptx, con posiciones originales y todas las notas de presentación.

## Inicio (Windows, macOS o Linux)

1. Instala Node.js LTS (22 o posterior) desde https://nodejs.org/ si todavía no lo tienes.
2. Abre esta carpeta en VS Code y abre una terminal integrada.
3. Ejecuta `npm install` (requiere Internet la primera vez).
4. Ejecuta `npm run dev`.
5. Abre http://localhost:3030 (o la dirección que indique la terminal).

Para el guion y el cronómetro, abre http://localhost:3030/presenter en una segunda ventana. Proyecta solo la ventana normal. Para navegar, utiliza las flechas del teclado.

## Edición

- `slides.md`: contenido, posición de diagramas y guion en comentarios HTML al final de cada diapositiva.
- `assets/`: imágenes originales extraídas del PowerPoint, sin recompresión.
- `package.json`: dependencias y comandos.
- `MascotaSegura_Guion.pdf`: copia del guion de ensayo.

## Reparto

| Portavoz | Diapositivas | Tiempo |
|---|---|---|
| 1 | 1–5 | 3:00 |
| 2 | 6–10 | 3:05 |
| 3 | 11–14 | 3:10 |
| Margen | — | 0:45 |

`npm run build` genera una versión web estática en `dist/`.

Los diagramas siguen siendo imágenes, no objetos UML editables. Se conserva la nota de verificar con el profesor la clasificación del diagrama de colaboración (diapositiva 10).

Documentación: https://sli.dev/
