# 🚂 JUANCA — Plan del juego

> **Este archivo es el punto de encuentro entre todos los que trabajan en el repo**
> (personas y Claude). Si alguien se queda sin tiempo o sin tokens, la siguiente persona
> lee este archivo, mira el **Bloque de traspaso** y sigue desde ahí.

## 🤝 Cómo colaborar (leer antes de tocar nada)

1. **Antes de empezar:** hacer `git pull` / leer la última versión de `PLAN.md` y el **Registro de trabajo**.
2. **Reclamar una tarea:** poner `🔒 (@nombre)` al lado de la tarea en la lista antes de empezar. Si ya tiene candado de otra persona, elegir otra.
3. **Al terminar:** tachar la tarea (`- [x]`), quitar el candado y anotar una línea en el **Registro de trabajo**.
4. **Si se agrega algo que no estaba en el plan:** anotarlo en **"Agregados fuera del plan original"** (con fecha y quién).
5. **Si se cambia algo ya hecho por otro:** avisarlo en el Registro de trabajo para que no haya sorpresas.
6. **Antes de quedarse sin tokens/tiempo:** actualizar el **Bloque de traspaso** (qué quedó a medias, qué sigue, qué archivos se tocaron).
7. **Evitar conflictos:** un archivo = una persona a la vez. Si dos personas necesitan el mismo archivo, coordinarlo en el Registro. Cada uno puede trabajar en su propia rama (`feature/<nombre>-<tema>`) y hacer Pull Request a `main`.
8. **Commits:** mensajes cortos y claros en español, empezando con la fase (ej: `Fase 3: barra de cordura`).

**Leyenda:** `- [ ]` pendiente · `- [x]` hecho · `🔒 (@nombre)` alguien lo está haciendo · `⚠️` bloqueado/necesita decisión

## 📌 Bloque de traspaso (actualizar siempre al terminar de trabajar)

- **Última actualización:** 2026-12-22 · Claude (sesión de @teamblue4ever677-star) · pulido general, directo en `main`
- **Estado actual:** juego completo de punta a punta: título → 9 vagones (en cada partida se pasa por 8 como máximo) → **6 finales**. Probado en Chromium con un jugador automático (recorrido entero, los 6 finales, guardar/continuar, game over y reintentar), sin errores. **No es la versión final.**
- **Lo próximo que hay que hacer:**
  1. Jugarlo una persona de punta a punta y anotar qué aburre, qué no se entiende y qué está muy fácil o muy difícil (el jugador automático no puede juzgar eso).
  2. Ajustar tiempos y textos con esas notas (vagones 1-4 en `src/game.js` → `buildCars`; del 5 en adelante en `src/story.js`).
  3. Publicar en GitHub Pages (Settings → Pages → rama `main`, carpeta `/root`).
- **Dibujos de finales:** los 6 usan los sprites del juego (`src/scenes.js`). `consejero` aprobado; `asiento`, `avisa`, `vuelta`, `dos` y `solo` pendientes de revisión.
- **Dónde está cada cosa:** historia, decisiones y finales en `src/story.js` · ambiente de cada vagón y dibujos de finales en `src/scenes.js` · motor, libreta, guardado y vagones 1-4 en `src/game.js` · piezas de puzzles en `src/puzzles.js` · sonido en `src/audio.js` · arte en los atlas (`assets.js`, `seats.js`, `cry.js`, `faces.js`, `items.js`, `props.js`, no editar a mano).
- **Cómo agregar un vagón:** en `src/story.js`, un objeto más en `cars()` con `title`, `goal`, `objs`, `intro` y, si hace falta, `interact(o)`, `reset()`, `mood` (ambiente en `scenes.js`) y `next()` para elegir a cuál se pasa.
- **Notas importantes:** el amigo de @teamblue4ever677-star también trabaja en este repo. Las pistas se generan al azar en cada partida. La partida y los finales descubiertos se guardan en `localStorage` (clave `juanca`).

## Concepto

Juego 2D de vista cenital, estilo Undertale (cajas de diálogo, texto que se escribe letra por letra,
paleta oscura, movimiento libre), ambientado en un **tren misterioso y aterrador**.

- El jugador avanza **vagón por vagón**.
- Cada vagón tiene **un puzzle** que hay que resolver **contra reloj**.
- Si el tiempo se agota o se falla, el jugador **pierde cordura**.
- A menor cordura: alucinaciones, ruido visual, sonidos raros, controles que fallan.
- Con cordura muy baja aparecen **demonios que acosan** al jugador hasta que **es imposible jugar** (game over).

## Decisiones técnicas

- **Stack:** HTML5 + JavaScript puro + Canvas 2D (sin build; se abre `index.html` y se puede publicar en GitHub Pages).
- **Resolución:** 320×240 escalada con `image-rendering: pixelated`.
- **Arte:** sprites pixel-art dibujados por código (matrices de píxeles). Higgsfield no está conectado a esta sesión; si se conecta, se pueden reemplazar los sprites.
- **Audio:** Web Audio API (sonidos generados proceduralmente, sin archivos externos).
- **Estructura:** `index.html`, `src/sprites.js`, `src/audio.js`, `src/puzzles.js`, `src/game.js` (scripts clásicos, sin módulos, para que abra con doble clic).

## Lista de pasos

### Fase 0 — Preparación
- [x] Ubicar el repo `juanca` (teamblue4ever677-star/juanca)
- [x] Crear este `PLAN.md` y subirlo al repo
- [x] Agregar reglas de colaboración y bloque de traspaso al plan
- [x] Crear `README.md` con cómo jugar y cómo correrlo
- [x] Estructura de carpetas (`src/`) — *`assets/` no hizo falta: todo se genera por código*

### Fase 1 — Motor base
- [x] `index.html` + canvas escalado pixel-perfect
- [x] Game loop (update/render con delta time)
- [x] Entrada de teclado (flechas/WASD, E/Enter/Espacio = interactuar, X/Esc = cancelar)
- [x] Máquina de estados (título, transición, juego, diálogo, puzzle, game over, final)
- [x] Colisiones con paredes/objetos

### Fase 2 — Interfaz estilo Undertale
- [x] Caja de diálogo con texto letra por letra
- [x] HUD: barra de cordura, temporizador del vagón, número de vagón
- [x] Pantalla de título y de game over

### Fase 3 — Sistema de cordura y terror
- [x] Variable de cordura (0–100) y reglas de pérdida/recuperación
- [x] Efectos por umbral: viñeta, ruido, temblor, texto corrupto, parpadeos
- [x] Demonios acosadores (aparecen, persiguen, bloquean el movimiento e interrumpen puzzles)
- [x] Game over por acoso (jugar se vuelve imposible)
- [x] Reinicio del vagón / de la partida

### Fase 4 — Vagones y puzzles
- [x] Vagón 1 — Tutorial: secuencia de luces/símbolos (tipo Simon)
- [x] Vagón 2 — Candado de combinación con pistas escondidas en el vagón
- [x] Vagón 3 — Ordenar asientos/pasajeros según pistas
- [x] Vagón 4 — Conectar cables/tuberías
- [x] Vagón 5 — Reloj: poner la hora correcta con pistas
- [x] Vagón 6 — Espejos: encontrar la diferencia con el reflejo
- [x] Vagón 7 — Final: el conductor (puzzle combinado: Simon 6 + candado + espejo) y desenlace
- [x] Transiciones entre vagones (pantalla con temblor "VAGÓN n")

### Fase 5 — Arte y sonido
- [x] Sprite del jugador (4 direcciones, 2 frames de caminata)
- [x] Sprites de demonios y pasajeros (demonio en sprite; pasajeros fantasma dibujados por código)
- [x] Tiles del tren (piso, paredes, asientos, ventanas con paisaje en movimiento, puertas) — dibujados por código
- [x] Ambiente sonoro: traqueteo del tren, drone, sonidos de susto
- [x] Sonido que se distorsiona con la cordura

### Fase 6 — Pulido y publicación
- [ ] Jugarlo entero en un navegador real y anotar bugs
- [ ] Balance de tiempos y dificultad
- [ ] Pruebas de cada puzzle (que sean resolubles) — *hecho solo por código (lógica de ganar/fallar); falta probarlos jugando*
- [ ] Publicar en GitHub Pages
- [ ] Actualizar README final (capturas, link al juego publicado)

## Agregados fuera del plan original

- 2026-12-19 · Claude: sección **"Cómo colaborar"**, **Bloque de traspaso** y **Registro de trabajo** para coordinar con el amigo de @teamblue4ever677-star y poder retomar si Claude se queda sin tokens.
- 2026-12-19 · Claude: **luz tipo linterna** (el vagón está a oscuras y solo se ve alrededor del jugador; el radio se achica con la cordura). Hay que explorar para encontrar las pistas.
- 2026-12-19 · Claude: indicador `[Z]` sobre lo que se puede interactuar y brillo verde en la terminal del puzzle.
- 2026-12-19 · Claude: **pasajeros fantasma** que aparecen en los asientos desde el vagón 2.
- 2026-12-19 · Claude: alucinaciones (siluetas que aparecen un instante), **susurros** en pantalla, ojos rojos en las ventanas, controles invertidos con cordura muy baja.
- 2026-12-19 · Claude: **sustos durante los puzzles** (los demonios te bloquean los controles un momento y te restan cordura).
- 2026-12-19 · Claude: pantalla de **final** (el tren se detiene) con la cordura final.
- 2026-12-19 · Claude: puzzle **`Chain`** (encadena varios puzzles) para el vagón final.
- 2026-12-19 · Claude: pruebas de humo automáticas (chequeo de sintaxis + simulación sin navegador). No hay tests en el repo, solo se hicieron en la sesión.

- 2026-12-20 · Claude: **arte del protagonista** (modelos de ChatGPT, segundo diseño) integrado: caminata de lado de 8 frames, de frente y de espaldas con balanceo (la hoja no trae esas caminatas; si se generan con fondo de un solo color, se pueden sumar), contorno claro para verlo en la oscuridad, retrato en las cajas de diálogo con expresión según cordura (boca que habla, miedo, sonrisa al resolver), corazón en el HUD, íconos `!` (golpe de demonio) y `?` (susurro), pose en título, game over y final.
- 2026-12-20 · Claude: **nuevas hojas de sprites** (protagonista y demonios). Protagonista con caminata real de 4 cuadros en las 4 direcciones y parado animado; 8 retratos con marcas de emoción en claro (en la hoja venían en negro y sobre el cuadro de diálogo no se veían); el retrato rebota 1 px mientras habla (la hoja no trae boca que se mueva). **Demonios**: caminata de 5 cuadros que se espeja según de qué lado está el jugador, contorno rojizo (el del protagonista es lila claro), cuatro caras grandes para los sustos (mundo, puzzle y game over) y siluetas para las alucinaciones. Se dibuja primero lo que está más arriba en la pantalla (profundidad). El corazón del HUD y los íconos `!`/`?` pasaron a dibujarse por código (la hoja nueva no los trae).
- 2026-12-21 · Claude: **asientos y pasajeros sentados con arte nuevo** (hojas de ChatGPT de @teamblue4ever677-star): 7 asientos (sillón doble, silla, banco de 3, banco de 2, banco con portaequipajes, 2 de perfil) y 12 pasajeros. En el juego, cada asiento vacío es un sillón doble o una silla al azar y cada **pasajero fantasma** es uno de los 12 (sin repetir en el vagón; en un sillón doble se sienta de un lado). Los asientos se ordenan por profundidad con el jugador y los demonios. Atlas propio en `src/seats.js` (se regenera con `tools/build_seats.py`); si no carga, el juego usa el dibujo viejo por código.

## 💡 Ideas pendientes (no están en el plan, para quien quiera sumar)

- [ ] Controles táctiles para celular (sacados: por ahora nadie juega en el teléfono)
- [ ] Música/ambiente más elaborado
- [ ] Arte de los vagones con el mismo estilo del protagonista y los demonios (**pasajeros y asientos: hecho**; faltan piso, paredes, ventanas y puertas)
- [ ] Usar los asientos de la hoja que quedaron sin usar (banco de 3, banco de 2, banco con portaequipajes, asientos de perfil) y que los pasajeros reaccionen (giran la cabeza, respiran, desaparecen con la cordura baja)
- [ ] Usar más cosas de las hojas que quedaron sin usar: cuadros de demonio de la fila 2 (ataque/embestida), cabeza "charco" del demonio, protagonista acostado y de espaldas sentado, globo de diálogo `...`
- [ ] Más puzzles por vagón o variantes aleatorias
- [ ] Récord de cordura (el progreso ya se guarda)

## 📝 Registro de trabajo (lo más nuevo arriba)

| Fecha | Quién | Qué hizo | Archivos |
|---|---|---|---|
| 2026-12-24 | Claude (@teamblue4ever677-star) | **Revisión del guion:** el control remoto y tu celular ahora son dos aparatos (en el vagón 7 se deja el control); el recital y los mensajes ya no se contradicen; Juanca recuerda por qué subió; la chica habla menos; después de "¿Viste eso?" la chica contesta "No mires"; las frases del anciano invitan a quedarse; vagones 3 y 4 con texto ligado a la historia; epílogos más cortos | `src/game.js`, `src/story.js`, `PLAN.md` |
| 2026-12-23 | Claude (@teamblue4ever677-star) | **Piso, paredes, ventanillas y barandas nuevas**, con variantes por vagón (las puertas no cambian). **Pasajero de pie** nuevo en `avisa` | `src/train.js`, `tools/build_train.py` (nuevos), `src/game.js`, `src/standing.js`, `index.html`, `PLAN.md` |
| 2026-12-23 | Claude (@teamblue4ever677-star) | **Arte de objetos**: muñeco, sombrero, boleto, lista y entradas se ven al inspeccionar; nota, cordón, taza y bastón reemplazan los dibujos simples | `src/things.js`, `tools/build_things.py` (nuevos), `src/game.js`, `src/scenes.js`, `index.html`, `PLAN.md` |
| 2026-12-23 | Claude (@teamblue4ever677-star) | **Juanca y la chica de pie** con arte nuevo de ChatGPT, usados en `dos`, `solo` (de espaldas) y `vuelta` | `src/standing.js`, `tools/build_standing.py` (nuevos), `src/scenes.js`, `index.html`, `PLAN.md` |
| 2026-12-23 | Claude (@teamblue4ever677-star) | **Finales `asiento`, `avisa`, `vuelta`, `dos` y `solo` redibujados** con los sprites, luz tenue y movimiento. Figuras de pie armadas a partir de los sentados (`dePie`). Capturados en Chromium headless, sin errores de JS. Falta revisión | `src/scenes.js`, `PLAN.md` |
| 2026-12-23 | Claude (@teamblue4ever677-star) | **Final "El consejero" redibujado** con los sprites del juego (aprobado). Sirve de modelo para los otros cinco | `src/scenes.js`, `PLAN.md` |
| 2026-12-23 | Claude (@teamblue4ever677-star) | **Vagón 7:** se sacó el panel de colores (no tenía que ver con la historia). Ahora, después de aconsejar, hay que **dejar las pistas** para el próximo como las encontraste: celular en el piso, nota en su asiento y los 3 números del vagón 1 (se guardan en la partida). El asiento del anciano recuerda dos números; el primero aparece tras 2 errores | `src/story.js`, `src/game.js`, `src/scenes.js`, `src/puzzles.js`, `PLAN.md` |
| 2026-12-22 | Claude (@teamblue4ever677-star) | **Pulido general.** **Decisiones que pesan:** lo que se contesta en los vagones 2, 3, 5 y 6 cambia diálogos, respuestas y el epílogo de cada final. **Ayudas:** libreta de pistas (L, detiene el tiempo), partida guardada por vagón, contador de finales, las opciones no se eligen solas por apretar E de más, confirmar antes de borrar la partida. **Ambiente:** cada vagón nuevo se ve distinto, finales ilustrados, sonidos de pasos, puerta, freno y estaciones, M silencia. **Arreglos:** quién habla en cada línea, el vagón 6 ahora usa tu celular, textos legibles con poca cordura | `src/scenes.js` (nuevo), `src/story.js`, `src/game.js`, `src/audio.js`, `index.html`, `README.md`, `PLAN.md` |
| 2026-12-22 | Claude (@teamblue4ever677-star) | **Nueva historia (reemplaza la del choque, que se sacó):** el tren no para y cada vagón tiene gente que lleva más tiempo arriba y se fue olvidando cosas. Vagones 1-4 como antes + decisiones con la chica y con quien llora. Nuevos: **5 El cómodo**, **6 Los mensajes**, **7 El repetido**, y según las respuestas propias **La chica, otra vez** o **El asiento vacío**. **6 finales.** Textos en `src/story.js`. No es la versión final: falta pulir | `src/story.js` (nuevo), `src/game.js`, `src/puzzles.js`, `index.html`, `PLAN.md` |
| 2026-12-22 | Claude (@teamblue4ever677-star) | **Historia y vagones 5 a 7.** Historia: hubo un choque en el viaje de todos los días; Juanca sobrevivió, la chica no, y el tren es el recuerdo que repite (culpa de sobreviviente). **5 "La hora":** deducir la hora del choque con tres pistas (reloj de un pasajero, cuánto adelanta, minutos hasta el golpe). **6 "El espejo":** 3 diferencias entre lo que recuerda y lo que pasó (`Puzzles.Memory`). **7 "El conductor":** código del anciano + hora + freno que no alcanza (`Puzzles.Brake`). **Final:** se despierta en su cuarto y contesta un mensaje. Probado en Chromium resolviendo con las pistas del juego | `src/game.js`, `src/puzzles.js`, `PLAN.md` |
| 2026-12-21 | Claude (@teamblue4ever677-star) | **Puertas:** se sacó el sprite del marco gris con luz roja; ahora son un hueco oscuro chico (12×40) en la pared de cada punta del vagón, centrado en el pasillo y enmarcado con una barra metálica dibujada por código. La de la derecha, al resolver el puzzle, se llena de una luz verde tenue (con un leve derrame sobre el piso). Cerrada: sin luz. **Cambió el paso:** el personaje cruza la puerta con los pies en y≈156 (antes 128; se encamina solo ahí), aparece a esa altura al entrar al vagón y el choque con la puerta cerrada usa esa franja | `src/game.js` (`drawWorld`, `blocked`, spawn, auto-centrado), `PLAN.md` |
| 2026-12-21 | Claude (@teamblue4ever677-star) | Integró los **asientos** y los **12 pasajeros sentados** (arte nuevo): asientos vacíos = sillón doble o silla al azar; fantasmas = pasajero al azar sin repetir, sentado de un lado en los sillones dobles; profundidad ordenada con jugador y demonios. Atlas nuevo en `src/seats.js` (no toca `assets.js`). Probado en Chromium headless (vagones con y sin fantasmas, sillones dobles, y con `seats.js` roto para ver el respaldo; sin errores de JS); falta jugarlo en un navegador real | `src/seats.js` (nuevo), `tools/build_seats.py` (nuevo), `src/game.js`, `index.html`, `README.md`, `PLAN.md` |
| 2026-12-20 | Claude (@teamblue4ever677-star) | **Arreglo:** no se podía pasar por la puerta verde al terminar un vagón (los pies tenían que estar entre y=114 y 142 y el sprite nuevo, más alto, hacía parecer que se estaba alineado); ahora el paso es más ancho y, con la puerta abierta y yendo a la derecha, el personaje se encamina solo al centro. **Tecla de interactuar: Z → E** (Enter y Espacio siguen). Probado en Chromium headless desde 6 alturas distintas | `src/game.js`, `src/puzzles.js`, `README.md`, `PLAN.md` |
| 2026-12-20 | Claude (@teamblue4ever677-star) | Integró las hojas nuevas del protagonista (caminata 4×4, parado, 8 retratos) y de los demonios (caminata, sustos). Rama `feature/claude-arte-demonios` + Pull Request. Probado en Chromium headless (capturas de título, 4 direcciones, 8 expresiones, demonios, sustos, game over, final; sin errores de JS, también con el atlas desactivado); falta jugarlo entero en un navegador real | `src/assets.js`, `src/game.js`, `tools/build_atlas.py` (nuevo), `README.md`, `PLAN.md` |
| 2026-12-20 | Claude (@teamblue4ever677-star) | Cambió el arte al segundo diseño de ChatGPT (buzo negro): caminata de 8 frames, 7 retratos, poses nuevas. Subido directo a `main`. Probado en jsdom + canvas (sin errores); falta jugarlo en navegador real | `src/assets.js`, `src/game.js`, `PLAN.md` |
| 2026-12-19 | Claude (@teamblue4ever677-star) | Integró el primer diseño del protagonista (sprites, retratos, íconos, poses) vía Pull Request #1 | `src/assets.js` (nuevo), `src/game.js`, `index.html`, `README.md`, `PLAN.md` |
| 2026-12-19 | Claude (@teamblue4ever677-star) | Primera versión jugable: motor, cordura, demonios, 7 vagones con puzzles, sprites y sonido. Chequeo de sintaxis y prueba de humo OK. Plan actualizado | `index.html`, `README.md`, `src/*.js`, `PLAN.md` |
| 2026-12-19 | Claude (@teamblue4ever677-star) | Agregó reglas de colaboración, bloque de traspaso y registro al plan | `PLAN.md` |
| 2026-12-19 | Claude (@teamblue4ever677-star) | Creó `PLAN.md` con concepto, decisiones técnicas y lista de pasos | `PLAN.md` |


