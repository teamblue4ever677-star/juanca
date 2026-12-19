# 🚂 JUANCA — Plan del juego

> **Regla de este archivo:** esta lista se actualiza en cada paso. Lo hecho se tacha (`- [x]`),
> lo pendiente queda sin tachar (`- [ ]`). Todo lo que se agregue o se cambie fuera del plan original
> se anota en la sección **"Agregados fuera del plan original"** al final.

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

## Lista de pasos

### Fase 0 — Preparación
- [x] Ubicar el repo `juanca` (teamblue4ever677-star/juanca)
- [x] Crear este `PLAN.md` y subirlo al repo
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

_(vacío por ahora; cada cosa que se agregue se anota acá)_
