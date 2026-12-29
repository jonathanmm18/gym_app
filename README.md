# Plan 2026

PWA de entrenamiento y nutrición.

## Plan 2026

PWA móvil para seguir un plan nutricional y una rutina de entrenamiento. Permite registrar ejercicios, series, peso, repeticiones, hábitos diarios y medidas corporales desde el iPhone.

## Funciones

- Selección de entrenamientos por grupo muscular.
- Registro de peso y repeticiones por serie.
- Temporizador configurable de descanso.
- Deslizamiento sobre una tarjeta para iniciar el descanso del ejercicio.
- Panel visual con ejecución y consejos para cada ejercicio.
- Checklist diario de comidas y suplementos.
- Medidas de peso y cintura.
- Porcentaje diario de entrenamiento y nutrición.
- Calendario semanal y racha de días completados.
- Personaje pixelado con XP y niveles.
- Persistencia local en el navegador mediante `localStorage`.
- Interacciones animadas con vibración táctil cuando el iPhone lo permite.
- Barra inferior con iconos SVG consistentes y estados activos claros.

## Vista de la app

| Inicio | Nutrición |
|---|---|
| ![Pantalla de inicio](docs/screenshots/inicio.png) | ![Pantalla de nutrición](docs/screenshots/nutricion.png) |

| Ejercicios | Temporizador |
|---|---|
| ![Pantalla de ejercicios](docs/screenshots/ejercicios.png) | ![Temporizador de descanso](docs/screenshots/temporizador.png) |

## Evolución del personaje

El personaje representa el progreso del usuario y crece según las tareas completadas. La apariencia cambia mediante cinco dimensiones dinámicas:

- Hombros: nivel y XP acumulados.
- Brazos: series realizadas.
- Torso: hábitos nutricionales completados.
- Piernas: entrenamiento de tren inferior completado.
- Cintura: se estrecha visualmente a medida que avanzan los niveles.
- Racha: días consecutivos registrados.

### Cómo se gana XP

| Acción | XP |
|---|---:|
| Completar una serie | 5 XP |
| Completar una tarea nutricional | 3 XP |
| Completar un día completo | 100 XP |

El XP mostrado actualmente combina:

- Días completos: 100 XP por cada uno.
- Series completadas: 5 XP por serie.
- Hábitos nutricionales completados: 3 XP por hábito.

### Selección del sprite corporal

El personaje usa una silueta fija según las medidas actuales, no una deformación del sprite:

| Cuerpo seleccionado | Criterio inicial |
|---|---|
| Delgado | IMC menor de 24 o cintura menor de 85 cm |
| Normal | IMC de 24 a 27 o cintura de 85 a 94 cm |
| Sobrepeso | IMC de 27 a 30 o cintura de 94 a 100 cm |
| Musculoso | IMC de 30 a 32 o cintura de 100 a 105 cm |
| Muy musculoso | IMC 32 o mayor o cintura de 105 cm o mayor |

La app comienza con medidas de ejemplo que cada persona puede editar. El sprite se actualiza según las medidas registradas.

### Niveles

| Nivel | XP requerido | Estado |
|---|---:|---|
| 1 | Menos de 150 XP | Gordo |
| 2 | 150 XP | Tomando forma |
| 3 | 400 XP | En forma |
| 4 | 700 XP | Musculoso |
| 5 | 1000 XP | Definido |

La evolución visual tiene cinco estados:

1. Gordo: mayor volumen abdominal y cintura amplia.
2. Tomando forma: cintura más estrecha y comienzo de tono corporal.
3. En forma: torso definido y brazos más marcados.
4. Musculoso: hombros, pecho, abdomen y muslos más desarrollados.
5. Definido: máxima musculatura, short destacado e insignias.

Cada nivel también aumenta hombros, brazos y muslos, reduce visualmente la cintura y cambia el short según el progreso.

## Porcentajes

- Entrenamiento: series marcadas como completadas dividido entre el total de series del día.
- Nutrición: hábitos marcados dividido entre ocho tareas disponibles.
- Día: combinación de series y hábitos completados.
- El botón `Completar` se habilita cuando el entrenamiento alcanza el 100%.

## Datos guardados

La versión actual usa `localStorage` en el navegador del iPhone y guarda:

- `trainingRecords`: peso, repeticiones y series realizadas.
- `completedFood`: comidas y suplementos marcados.
- `completedSessions`: fechas y grupos musculares completos.
- `nutritionHistory`: alimentos y suplementos marcados por día.
- `currentWeight`: peso actual.
- `currentWaist`: medida de cintura actual.
- `currentHeight`: altura actual.

Los datos no usan una base de datos externa. Permanecen en el Safari o PWA donde se registraron. Se pueden perder al borrar los datos del sitio, Safari o restaurar el iPhone.

En la sección **Respaldo**, `Exportar respaldo` descarga un archivo JSON con el perfil y el progreso. `Importar respaldo` permite restaurarlo en otro navegador o dispositivo. El archivo puede contener datos personales; guárdalo y compártelo con cuidado. Los archivos JSON de respaldo no se incluyen en el código del proyecto.

## Requisitos

- Node.js y npm.
- Heroku CLI para publicar actualizaciones.
- Conexión a internet para las demostraciones remotas de ejercicios y para cargar la PWA desde Heroku.

## PWA para iPhone con Heroku

La app se publica como PWA y se sirve desde Heroku:

https://plan2026-pwa-e555db7d1f4f.herokuapp.com/

Los datos de entrenamiento, medidas y progreso permanecen en `localStorage` del Safari o PWA instalado en el iPhone; no se envían a una base de datos externa ni se sincronizan automáticamente entre dispositivos.

En la pestaña **Ajustes** se pueden configurar horarios locales para desayuno, almuerzo, merienda y cena. Las notificaciones disponibles dependen del soporte de Safari, del modo PWA y de los permisos concedidos en iOS; no usa Siri ni Apple Salud.

Para instalarla en iPhone:

1. Abre la dirección HTTPS de Heroku desde Safari.
2. Pulsa **Compartir**.
3. Selecciona **Añadir a pantalla de inicio**.
4. Usa el icono en la pantalla de inicio. Las demostraciones remotas de ejercicios siguen necesitando internet.

## Ejecutar localmente

```bash
npm install
npm run dev -- --host 0.0.0.0
```

Abre la dirección que indique Vite. En el iPhone, Safari puede abrirla si ambos dispositivos están en la misma red.

La IP puede cambiar entre sesiones de red.

## Instalar en iPhone

1. Abre la dirección desde Safari.
2. Pulsa **Compartir**.
3. Selecciona **Añadir a pantalla de inicio**.
4. Usa el icono para abrir la app sin barras de navegador.

## Compilar

```bash
npm run build
npm start
```

La salida publicada se genera en `dist/`. `npm start` sirve esa carpeta con el servidor estático usado por Heroku.

## Próximos pasos recomendados

- Mejorar estados vacíos, carga y confirmaciones.
- Agregar más microanimaciones a series, comidas y logros.
- Sincronizar datos entre iPhone y otros dispositivos solo si se decide agregar una base de datos.
- Guardar una medición histórica en lugar de reemplazar la actual.
- Añadir gráficos de peso, cintura y porcentaje corporal.
- Crear imágenes 8-bit propias para los niveles.
- Permitir descargar o restaurar una copia de seguridad.
- Agregar notificaciones para comidas, suplementos y entrenamiento.
