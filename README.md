<div align="center">

# STREET REIGN

### OPEN-WORLD 3D DRIVING & PARKING

**Conduce, aparca y explora una ciudad abierta.**

[▶ JUGAR STREET REIGN](https://sergiooficial.github.io/The-Grif/) · [⬇ INSTALAR EN ANDROID / PC](https://sergiooficial.github.io/The-Grif/)

</div>

---

## El proyecto

Street Reign está evolucionando hacia un simulador urbano 3D inspirado en juegos de conducción y estacionamiento de mundo abierto. Está construido para navegador con **HTML, CSS, JavaScript y Three.js**. No utiliza Godot.

## Base actual
- Ciudad 3D procedural con calles, manzanas, edificios, parque y farolas.
- Personaje humano 3D provisional y cámara en tercera persona.
- Movimiento, correr, saltar y controles táctiles.
- Interfaz inicial con botón de jugar e instalación PWA.
- Manifiesto y service worker para instalación y caché de la estructura web.

## Instalar
1. Abre [Street Reign](https://sergiooficial.github.io/The-Grif/) desde Chrome o Edge.
2. Pulsa **INSTALAR JUEGO** si aparece el botón, o utiliza el menú del navegador y selecciona «Instalar aplicación».
3. En iPhone/iPad, abre la página en Safari, toca Compartir y selecciona «Añadir a pantalla de inicio».

La instalación PWA crea un acceso como aplicación web; **no es un APK nativo**. Para que el botón de instalación aparezca, el sitio debe estar publicado mediante HTTPS y cumplir los requisitos del navegador. El primer arranque necesita conexión para descargar Three.js desde jsDelivr.

## Dirección de desarrollo: estilo Car Parking
- Coches 3D conducibles con dirección, acelerador, freno y marcha atrás.
- Volante táctil, botones de conducción y cambio de cámara.
- Cámara interior del conductor y cámaras exteriores.
- Misiones de estacionamiento con plazas, conos, límites y puntuación.
- Garaje, selección y personalización de vehículos.
- Ciudad ampliada con tráfico, peatones, gasolineras y zonas comerciales.
- Personajes 3D personalizables y modo multijugador cuando la base de conducción esté estable.

## Controles actuales
| Control | Acción |
|---|---|
| W A S D / Flechas | Mover personaje |
| Shift | Correr |
| Espacio | Saltar |
| Ratón | Mirar |
| Móvil | Joystick y deslizar para mirar |

Los controles de conducción se incorporarán en la siguiente etapa; todavía no hay vehículos conducibles ni misiones de aparcamiento implementadas.

## Tecnología y licencias
- Three.js 0.160.0 — MIT: https://github.com/mrdoob/three.js
- HTML5, CSS3, JavaScript ES Modules.
- Los elementos 3D actuales se generan proceduralmente.
- Consulta [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md) para los créditos de terceros.
