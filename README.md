# 🚂 JUANCA — El tren de las 3:33

Juego 2D de terror y puzzles, estilo Undertale. Atravesás un tren maldito vagón por vagón.
En cada vagón hay un puzzle que resolver contra reloj. Si se te acaba el tiempo o fallás,
pedés **cordura**. Con poca cordura aparecen alucinaciones, y después **demonios** que te acosan
hasta que ya no podés jugar.

## Cómo jugar

Abrí `index.html` en el navegador (no hace falta instalar nada). También se puede publicar en GitHub Pages.

| Tecla | Acción |
|---|---|
| Flechas / WASD | Moverte (y mover cursores en los puzzles) |
| E / Enter / Espacio | Interactuar, aceptar, avanzar el texto |
| X / Esc | Salir de un puzzle |

**Tip:** el vagón está oscuro, solo ves alrededor tuyo. Revisá los asientos (E): las pistas están escondidas ahí.
La terminal verde es el puzzle.

## Estructura

```
index.html        página + canvas 320x240
src/sprites.js    sprites dibujados por código (respaldo si el atlas no carga)
src/assets.js     arte del protagonista y de los demonios (atlas PNG embebido, hecho con ChatGPT)
tools/build_atlas.py   genera src/assets.js a partir de las dos hojas de sprites
src/seats.js      asientos y pasajeros sentados (atlas PNG embebido, hecho con ChatGPT)
tools/build_seats.py   genera src/seats.js a partir de la hoja de asientos y los 12 pasajeros
src/audio.js      sonido procedural (Web Audio)
src/puzzles.js    los puzzles (Simon, candado, pasajeros, cables, reloj, espejo)
src/game.js       motor, cordura, demonios, vagones, interfaz
PLAN.md           plan, estado y registro de trabajo (LEER ANTES DE TOCAR)
```

## Colaborar

Leé `PLAN.md`: ahí están las reglas, el bloque de traspaso y la lista de tareas.
