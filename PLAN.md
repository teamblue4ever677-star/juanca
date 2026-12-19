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

- **Última actualización:** 2026-12-19 · Claude (sesión de @teamblue4ever677-star)
- **Estado actual:** solo existe `PLAN.md`. Todavía no hay código.
- **Lo próximo que hay que hacer:** Fase 0 → `README.md` y estructura de carpetas; después Fase 1 (motor base: `index.html`, game loop, controles).
- **Quedó a medias:** nada.
- **Notas importantes:** el amigo de @teamblue4ever677-star también trabaja en este repo (aún no subió nada a `main` al momento de esta actualización). Higgsfield no está conectado; los sprites se dibujan por código.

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
- **Estructura prevista:** `index.html`, `src/` (motor, cordura, vagones, puzzles), `assets/` (sprites/sonidos si hiciera falta).

## Lista de pasos

### Fase 0 — Preparación
- [x] Ubicar el repo `juanca` (teamblue4ever677-star/juanca)
- [x] Crear este `PLAN.md` y subirlo al repo
- [x] Agregar reglas de colaboración y bloque de traspaso al plan
- [ ] Crear `README.md` con cómo jugar y cómo correrlo
- [ ] Estructura de carpetas (`src/`, `assets/`)

### Fase 1 — Motor base
- [ ] `index.html` + canvas escalado pixel-perfect
- [ ] Game loop (update/render con delta time)
- [ ] Entrada de teclado (flechas/WASD, Z/Enter = interactuar, X/Esc = cancelar)
- [ ] Máquina de estados (título, juego, diálogo, puzzle, game over)
- [ ] Colisiones con paredes/objetos

### Fase 2 — Interfaz estilo Undertale
- [ ] Caja de diálogo con texto letra por letra
- [ ] HUD: barra de cordura, temporizador del vagón, número de vagón
- [ ] Pantalla de título y de game over

### Fase 3 — Sistema de cordura y terror
- [ ] Variable de cordura (0–100) y reglas de pérdida/recuperación
- [ ] Efectos por umbral: viñeta, ruido, temblor, texto corrupto, parpadeos
- [ ] Demonios acosadores (aparecen, persiguen, bloquean el movimiento e interrumpen puzzles)
- [ ] Game over por acoso (jugar se vuelve imposible)
- [ ] Reinicio del vagón / de la partida

### Fase 4 — Vagones y puzzles
- [ ] Vagón 1 — Tutorial: secuencia de luces/símbolos (tipo Simon)
- [ ] Vagón 2 — Candado de combinación con pistas escondidas en el vagón
- [ ] Vagón 3 — Ordenar asientos/pasajeros según pistas
- [ ] Vagón 4 — Conectar cables/tuberías
- [ ] Vagón 5 — Reloj: poner la hora correcta con pistas
- [ ] Vagón 6 — Espejos: encontrar la diferencia con el reflejo
- [ ] Vagón 7 — Final: el conductor (puzzle combinado) y desenlace
- [ ] Transiciones entre vagones (puerta, traqueteo)

### Fase 5 — Arte y sonido
- [ ] Sprite del jugador (4 direcciones, 2 frames de caminata)
- [ ] Sprites de demonios y pasajeros
- [ ] Tiles del tren (piso, paredes, asientos, ventanas, puertas)
- [ ] Ambiente sonoro: traqueteo del tren, drone, sonidos de susto
- [ ] Sonido que se distorsiona con la cordura

### Fase 6 — Pulido y publicación
- [ ] Balance de tiempos y dificultad
- [ ] Pruebas de cada puzzle (que sean resolubles)
- [ ] Publicar en GitHub Pages
- [ ] Actualizar README final

## Agregados fuera del plan original

- 2026-12-19 · Claude: sección **"Cómo colaborar"**, **Bloque de traspaso** y **Registro de trabajo** para coordinar con el amigo de @teamblue4ever677-star y poder retomar si Claude se queda sin tokens.

## 📝 Registro de trabajo (lo más nuevo arriba)

| Fecha | Quién | Qué hizo | Archivos |
|---|---|---|---|
| 2026-12-19 | Claude (@teamblue4ever677-star) | Agregó reglas de colaboración, bloque de traspaso y registro al plan | `PLAN.md` |
| 2026-12-19 | Claude (@teamblue4ever677-star) | Creó `PLAN.md` con concepto, decisiones técnicas y lista de pasos | `PLAN.md` |
