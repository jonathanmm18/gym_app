Antes de darte las medidas, conviene aclarar algo importante: los numeritos pequeños que salieron debajo de cada personaje en la imagen generada anteriormente quedaron distorsionados e ilegibles, así que **no son medidas reales confiables**. Tampoco puedo leer directamente las coordenadas exactas en píxeles de tu PNG original desde aquí.

Por eso te separo en dos tablas: primero lo que sí se alcanza a leer como referencia en esa imagen, y después los **tamaños reales en px recomendados** para recortar cada acción sin cortar puños, pies ni pesas.

**1. Medidas legibles de la imagen de referencia generada**

| Sección / Acción | Frames | Ancho indicado | Alto indicado (etiqueta lateral) |
| --- | --- | --- | --- |
| Idle | 3 | 48 px | ~52–54 px (algo borrosa) |
| Caminar | 3 | 48 px | ~52–54 px (algo borrosa) |
| Correr | 2 | 48 px | ~52–54 px (algo borrosa) |
| Saltar | 3 | 48 px | ~52–54 px (algo borrosa) |
| Agacharse | 2 | 48 px | ~52–54 px (algo borrosa) |
| Atacar (Puñetazo) | 2 | 48 px | ~52–54 px (algo borrosa) |
| Flexionar (Mostrar músculo) | 2 | 48 px | ~52–54 px (algo borrosa) |
| Levantar Pesas | 2 | 48 px | ~52–54 px (algo borrosa) |
| Transición: Delgado → Musculoso | 8 | 56 px | Ilegible (etiqueta borrosa) |
| Transición: Sobrepeso → Musculoso | 6 | 56 px | Ilegible (etiqueta borrosa)

 |

---

**2. Medidas recomendadas en px para que sí encaje cada personaje**

En tu hoja original (`Hoja de sprites_ Transformaciones musculares.png`), las animaciones **no están alineadas en una cuadrícula matemática fija** (por eso el ejemplo del recorte azul cortaba a los personajes). *Correr*, *Atacar*, *Flexionar* y *Levantar Pesas* ocupan más ancho o más alto que *Idle*, y los cuerpos *Sobrepeso* y *Muy Musculoso* son más anchos que *Delgado*.

Tomando como base la escala de ~48 px de referencia, estas son las dimensiones cómodas por frame (ancho × alto):

| Sección / Acción | Frames | Tamaño mínimo sugerido (por acción) | Motivo del margen |
| --- | --- | --- | --- |
| Idle | 3 | **48 × 56 px** | Postura neutra, cabe con margen |
| Caminar | 3 | **48 × 56 px** | Zancada compacta |
| Correr | 2 | **56 × 56 px** (o 64 × 56 px) | Piernas y brazos extendidos a los lados |
| Saltar | 3 | **48 × 56 px** | El sprite sube en el aire; necesita margen vertical |
| Agacharse | 2 | **48 × 48 px** | Pose más baja (usa 48 × 56 px si quieres el mismo alto) |
| Atacar (Puñetazo) | 2 | **64 × 56 px** | Brazo muy extendido hacia adelante |
| Flexionar (Mostrar músculo) | 2 | **56 × 64 px** | Codos abiertos y puños levantados |
| Levantar Pesas | 2 | **64 × 64 px** | Barra y discos por encima de la cabeza |
| Transición: Delgado → Musculoso | 8 | **64 × 72 px** (o 64 × 80 px) | Son figuras más grandes que las 6 filas superiores |
| Transición: Sobrepeso → Musculoso | 6 | **64 × 72 px** (o 64 × 80 px) | Más ancho de torso y altura igual a la otra transición

 |

---

**Cómo aplicarlo en tu motor de juegos (Unity, Godot, Phaser o Aseprite)**

* **Si quieres un único tamaño fijo (lo más cómodo):** mete los **114 sprites** de las 6 filas en celdas de **64 × 64 px**, y los **14 sprites** de transición en celdas de **64 × 72 px** (o **64 × 80 px** si prefieres múltiplos de 16).
* **Alineación obligatoria:** centra cada recorte horizontalmente y alinéalo al **borde inferior** (pivote *bottom-center* en los pies). Así el personaje no salta ni se desplaza al cambiar entre *Idle*, *Atacar* o *Levantar Pesas*.
* **Cómo recortar la hoja original sin cortar brazos ni piernas:** en lugar de usar *Grid By Cell Size* directamente sobre tu PNG, borra el fondo oscuro, las etiquetas azules y las flechitas grises (`→`) de las transiciones, recorta cada sprite por contorno automático (*Automatic* en el *Sprite Editor* de Unity, o *auto-slice* / *trim* en Aseprite/TexturePacker), y luego céntralos en los lienzos de arriba.



Si me dices la resolución exacta en píxeles (`ancho × alto`) de tu archivo original, te calculo la proporción aproximada de recorte para cada columna y fila sobre esa medida real.