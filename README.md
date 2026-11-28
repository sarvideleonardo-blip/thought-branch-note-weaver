# Thought Branch Note Weaver

Crear y poner en marcha la aplicación web noXcuro basada en el repositorio https://github.com/sarvideleonardo-blip/Obsidian-Text-Processor con las mejoras y el nuevo módulo de conversaciones:

1. Procesador noXcuro para Obsidian:
- Regla de oro: NUNCA cambiar, sustituir, eliminar, agregar ni reordenar palabras del texto original. Solo corrección ortográfica y acentuación, siempre en minúsculas.
- Resaltar visualmente en un tono sutil los acentos o correcciones aplicadas para ver el antes y después.
- Clasificación automática en las categorías del sistema: Método, Cosmogonía, Museo, Escritura, Identidad, Leyes.
- Generación completa de Frontmatter YAML para Obsidian con título, fecha, tags, categorías y conexiones semánticas sugeridas ([[enlaces]]).
- Botones de acción rápida: Copiar Markdown completo con 1 clic y Descargar archivo .md directo para Obsidian.
- Diccionario personal donde el usuario pueda ver y agregar sus propios términos para que el sistema los aprenda.

2. Módulo "Destilador de Hifas y Conversaciones" (Pensamiento Limino Marginal / Habitar la incertidumbre):
- Permite pegar conversaciones completas de chat o textos largos revueltos.
- Extrae y separa de forma limpia:
  * Hifas de pensamiento: cadenas de ramificación conceptual (ej: palabra/concepto A → B → C → pregunta).
  * Preguntas nucleares / preguntas-semilla abiertas generadas en la conversación.
  * Conceptos y términos para el glosario/diccionario.
  * Clasificación epistémica si aplica: conocimiento respaldado, hipótesis de trabajo, asociaciones exploratorias, metáforas/ficciones.
  * Ficha limpia resultante formateada para Obsidian.

3. Historial (Constelación) y Estadísticas:
- Guardado local / base de datos de las notas e hifas procesadas para consultarlas después.
- Diseño visual inmersivo, minimalista, modo oscuro, inspirado en micelio y constelaciones.

Texto y marco de referencia del proyecto proporcionado por el usuario:
---
HABITAR LA INCERTIDUMBRE
Laboratorio de exploración cognitiva y creativa mediante la interacción humano-IA
Marco de exploración: Pensamiento Limino Marginal (PLM).
4.1. Hifas de pensamiento: Son las ramificaciones que aparecen durante la exploración. Cada palabra, concepto, imagen o pregunta puede funcionar como un punto de crecimiento (ej: oso → clima → señal → información → comportamiento → relación → movimiento → fuerza → tiempo → lenguaje). Conservan el recorrido y permiten regresar a cualquier punto.
4.2. El espacio limino: zona de posibilidad antes de fijar una interpretación.
4.3. El pensamiento marginal: desplazarse hacia los bordes de una idea.
4.4. La creatividad para dudar: la duda como capacidad creativa para producir preguntas.
4.5. La deformación del lenguaje: jugar con el lenguaje, alterar sintaxis, inventar palabras.
4.6. La inefabilidad: permanecer alrededor de lo que excede las herramientas disponibles para nombrarlo.
4.7. La ficción especulativa: construir temporalmente mundos posibles ("¿y si...?").
4.8. El montón: archivo vivo donde todo lo producido queda disponible (ideas, errores, descubrimientos).
5. Fricción epistémica: distinguir entre Conocimiento respaldado, Hipótesis de trabajo, Asociaciones exploratorias, Metáforas y ficciones.
11. El movimiento central: preguntar → imaginar conexiones → ramificar → investigar → deformar → contrastar → dudar → descubrir nuevos límites → reformular → volver a preguntar.
---

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://thought-branch-note-weaver.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/035545e5-39e9-4c00-af29-f8b2d44dffec).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
