# 🚂 JUANCA — El tren de las 3:33

Juego 2D de terror y puzzles, estilo Undertale. Atravesás un tren que no para, vagón por vagón.
Algunos vagones son un puzzle contra reloj; otros, gente con la que hablar. Si se te acaba el tiempo
o fallás, perdés **cordura**. Con poca cordura aparecen alucinaciones, y después **demonios** que te
acosan hasta que ya no podés jugar.

**Lo que elegís decir cambia el camino y el final.** Hay 6 finales.

## Cómo jugar

Abrí `index.html` en el navegador (no hace falta instalar nada). También se puede publicar en GitHub Pages.

| Tecla | Acción |
|---|---|
| Flechas / WASD | Moverte (y mover cursores en los puzzles) |
| E / Enter / Espacio | Interactuar, aceptar, avanzar el texto |
| X / Esc | Salir de un puzzle |
| L / Q | Abrir la libreta (objetivo y pistas; el tiempo se detiene) |
| M | Activar o silenciar el sonido |
| N (en el título) | Empezar de nuevo (dos veces, si hay una partida guardada) |

La partida se guarda sola al entrar a cada vagón (en el navegador). Desde el título se continúa ahí.

**Tip:** el vagón está oscuro, solo ves alrededor tuyo. Revisá los asientos (E) y hablá con la gente.
Lo importante queda anotado en la libreta.

## Estructura

```
index.html        página + canvas 320x240
src/sprites.js    sprites dibujados por código (respaldo si el atlas no carga)
src/assets.js     arte del protagonista y de los demonios (atlas PNG embebido, hecho con ChatGPT)
tools/build_atlas.py   genera src/assets.js a partir de las dos hojas de sprites
src/seats.js      asientos y pasajeros sentados (atlas PNG embebido, hecho con ChatGPT)
tools/build_seats.py   genera src/seats.js a partir de la hoja de asientos y los 12 pasajeros
src/cry.js, src/faces.js, src/items.js, src/props.js   los que lloran, los retratos, objetos y tableros (atlas embebidos)
src/audio.js      sonido procedural (Web Audio)
src/puzzles.js    piezas comunes de los puzzles (texto, teclas, Simon, candado y otros)
src/story.js      vagones 5 en adelante, decisiones, finales y sus textos
src/scenes.js     el ambiente de cada vagón y los dibujos de los finales
src/game.js       motor, cordura, demonios, vagones 1 a 4, interfaz y guardado
PLAN.md           plan, estado y registro de trabajo (LEER ANTES DE TOCAR)
```

## Colaborar

Leé `PLAN.md`: ahí están las reglas, el bloque de traspaso y la lista de tareas.
