import { useEffect, useMemo, useRef, useState } from 'react'
import { actualizarHistorial, exportarRespaldo, leerArchivoRespaldo, leerHistorial, localDateKey } from './historial'
import routeSobrepeso from './assets/sprite_con_progreso/ruta_sobrepeso.png'
import routeDelgado from './assets/sprite_con_progreso/ruta_delgado.png'
import './App.css'

type Exercise = {
  id: string
  name: string
  sets: number
  reps: string
  weight: string
  rest: number
  demoFolder?: string
  demoTips?: string[]
}

type Workout = {
  title: string
  subtitle: string
  exercises: Exercise[]
}

type SetRecord = {
  weight: string
  reps: string
  done: boolean
  durationSeconds?: number
  durationEstimated?: boolean
}

const workouts: Record<string, Workout> = {
  'Pecho y hombros': {
    title: 'Pecho, hombros y tríceps',
    subtitle: 'Día 1',
    exercises: [
      { id: 'press-banca', name: 'Press plano en máquina', sets: 4, reps: '25 / 20 / 15 / 12', weight: 'Ligero a máximo', rest: 180, demoFolder: 'Smith_Machine_Bench_Press', demoTips: ['Baja la barra a la línea media del pecho', 'Mantén hombros apoyados', 'Empuja sin perder el control'] },
      { id: 'press-plano', name: 'Press plano', sets: 4, reps: '12', weight: 'Moderado-pesado', rest: 180, demoFolder: 'Barbell_Bench_Press_-_Medium_Grip', demoTips: ['Retrae los hombros sobre el banco', 'Baja la barra con recorrido controlado', 'Empuja hacia arriba y ligeramente atrás'] },
      { id: 'press-inclinado', name: 'Press inclinado', sets: 4, reps: '20 / 15 / 12 / 10', weight: 'Ligero a máximo', rest: 150, demoFolder: 'Incline_Dumbbell_Press', demoTips: ['Mantén muñecas alineadas', 'Baja a nivel del pecho alto', 'Aprieta el pecho al subir'] },
      { id: 'lateral', name: 'Elevación lateral', sets: 4, reps: '30 / 25 / 20 / 15', weight: 'Ligero a medio', rest: 120, demoFolder: 'Cable_Seated_Lateral_Raise', demoTips: ['Mantén los codos ligeramente flexionados', 'Sube al nivel del hombro', 'No uses impulso del tronco'] },
      { id: 'posterior', name: 'Hombro posterior', sets: 4, reps: '20', weight: 'Peso medio', rest: 120, demoFolder: 'Cable_Rear_Delt_Fly', demoTips: ['Inclina el torso sin redondear', 'Abre los brazos desde el eje del hombro', 'Controla el retorno'] },
      { id: 'triceps', name: 'Extensión de codo con soga', sets: 5, reps: '30', weight: 'Ligero-moderado', rest: 180, demoFolder: 'Cable_Rope_Overhead_Triceps_Extension', demoTips: ['Mantén codos cerca de la cabeza', 'Extiende sin mover hombros', 'Contrae el tríceps arriba'] },
    ],
  },
  'Espalda': {
    title: 'Espalda, trapecio y bíceps',
    subtitle: 'Día 2',
    exercises: [
      { id: 'jalon-abierto', name: 'Jalón abierto pronado', sets: 4, reps: '20 / 15 / 12 / 10', weight: 'Medio a máximo', rest: 180, demoFolder: 'Wide-Grip_Lat_Pulldown', demoTips: ['Inicia llevando hombros hacia abajo', 'Lleva la barra al pecho alto', 'Evita inclinar demasiado el torso'] },
      { id: 'jalon-cerrado', name: 'Jalón cerrado supino', sets: 4, reps: '10', weight: 'Peso pesado', rest: 180, demoFolder: 'Close-Grip_Front_Lat_Pulldown', demoTips: ['Mantén el pecho erguido', 'Jala los codos hacia las costillas', 'Controla la extensión de brazos'] },
      { id: 'remo', name: 'Remo sentado en polea', sets: 4, reps: '30 / 25 / 20 / 15', weight: 'Ligero a máximo', rest: 120, demoFolder: 'Seated_Cable_Rows', demoTips: ['Mantén la columna neutra', 'Jala llevas los codos atrás', 'Aprieta escápulas sin encoger hombros'] },
      { id: 'trapecio', name: 'Encogimientos de hombros', sets: 6, reps: '20', weight: 'Moderado-pesado', rest: 120, demoFolder: 'Barbell_Shrug', demoTips: ['Mantén brazos rectos', 'Eleva hombros hacia las orejas', 'No ruede los hombros'] },
      { id: 'predicador', name: 'Curl predicador', sets: 6, reps: '20', weight: 'Peso moderado', rest: 150, demoFolder: 'Machine_Preacher_Curls', demoTips: ['Apoya completamente los brazos', 'Extiende sin despegar hombros', 'Contrae el bíceps arriba'] },
      { id: 'martillo', name: 'Curl martillo', sets: 6, reps: '10', weight: 'Moderado-pesado', rest: 150, demoFolder: 'Alternate_Hammer_Curl', demoTips: ['Mantén las palmas enfrentadas', 'Cierra los codos al costado', 'Baja lento y sin balanceo'] },
    ],
  },
  'Piernas': {
    title: 'Tren inferior',
    subtitle: 'Día 3',
    exercises: [
      { id: 'prensa', name: 'Prensa 45 grados', sets: 4, reps: '20 / 15 / 12 / 10', weight: 'Moderado a máximo', rest: 120, demoFolder: 'Leg_Press', demoTips: ['Coloca los pies sobre la plataforma', 'No bloquees las rodillas al subir', 'Mantén la zona lumbar pegada al respaldo'] },
      { id: 'smith', name: 'Sentadilla en máquina Smith', sets: 4, reps: '15', weight: 'Peso medio', rest: 120, demoFolder: 'Smith_Machine_Squat', demoTips: ['Ubica las barras sobre los trapecios', 'Desciende con rodillas alineadas', 'Empuja el suelo al subir'] },
      { id: 'femoral', name: 'Flexión de rodilla tumbado', sets: 4, reps: '30 / 25 / 20 / 15', weight: 'Ligero a medio', rest: 150, demoFolder: 'Lying_Leg_Curls', demoTips: ['Alinea la articulación con el eje', 'Flexiona controladamente', 'Evita levantar la cadera'] },
      { id: 'pelvis', name: 'Elevación de pelvis', sets: 4, reps: '15 / 12 / 10 / 8', weight: 'Mediano a máximo', rest: 120, demoFolder: 'Barbell_Hip_Thrust', demoTips: ['Apoya la escápula sobre el banco', 'Eleva hasta bloquear caderas', 'Aprieta los glúteos arriba'] },
      { id: 'abductor', name: 'Abductores', sets: 4, reps: '30', weight: 'Peso medio', rest: 90, demoFolder: 'Thigh_Adductor', demoTips: ['Mantén el torso estable', 'Abre las piernas sin balanceo', 'Controla el retorno'] },
      { id: 'pantorrilla', name: 'Elevación de talones', sets: 4, reps: '30 / 25 / 20 / 15', weight: 'Ligero a medio', rest: 90, demoFolder: 'Calf_Raise_On_A_Dumbbell', demoTips: ['Sube por el metatarso', 'Haz una pausa arriba', 'Baja hasta estirar bien'] },
    ],
  },
}

const bonusActivities = [
  { id: 'core', name: 'Core', description: 'Crunch en colchoneta 4×15 · Elevación de piernas 4×15 · Descanso 45–60 s', xp: 20, exerciseCount: 2 },
  { id: 'cardio', name: 'Cardio', description: 'Caminadora en pendiente · 30 min después de entrenar · 108–126 lpm', xp: 20, exerciseCount: 1 },
] as const

type BonusActivityId = typeof bonusActivities[number]['id']

const foodChecks = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena', 'Creatina', 'Omega 3', 'Vitamina D3', 'Magnesio y zinc']

type MealReminder = { id: string; label: string; time: string; enabled: boolean }

const defaultMealReminders: MealReminder[] = [
  { id: 'desayuno', label: 'Desayuno', time: '09:30', enabled: false },
  { id: 'almuerzo', label: 'Almuerzo', time: '13:30', enabled: false },
  { id: 'merienda', label: 'Merienda', time: '16:30', enabled: false },
  { id: 'cena', label: 'Cena', time: '20:00', enabled: false },
]

const mealReminderStorageKey = 'mealReminders'
const mealReminderNotificationBase = 4100

function readMealReminders(): MealReminder[] {
  try {
    const stored = JSON.parse(localStorage.getItem(mealReminderStorageKey) || 'null')
    if (!Array.isArray(stored)) return defaultMealReminders
    return defaultMealReminders.map(defaultReminder => {
      const saved = stored.find((item: Partial<MealReminder>) => item.id === defaultReminder.id)
      return {
        ...defaultReminder,
        time: typeof saved?.time === 'string' && /^\d{2}:\d{2}$/.test(saved.time) ? saved.time : defaultReminder.time,
        enabled: saved?.enabled === true,
      }
    })
  } catch {
    return defaultMealReminders
  }
}

function readDailyFormsDate() {
  const savedDate = localStorage.getItem('dailyFormsDate')
  if (savedDate) return savedDate

  const dates: string[] = []
  try {
    const history = JSON.parse(localStorage.getItem('nutritionHistory') || '{}')
    dates.push(...Object.keys(history).filter(key => /^\d{4}-\d{2}-\d{2}$/.test(key)))
  } catch {
    // Keep the current local date if the history cannot be read.
  }
  try {
    const sessions = JSON.parse(localStorage.getItem('completedSessions') || '[]')
    dates.push(...sessions.map((session: string) => session.split('|')[0]).filter((key: string) => /^\d{4}-\d{2}-\d{2}$/.test(key)))
  } catch {
    // Keep existing form data if the session list cannot be read.
  }
  return dates.sort().at(-1) || localDateKey()
}

function clearDailySetMarks(records: Record<string, Record<number, SetRecord>>) {
  return Object.fromEntries(Object.entries(records).map(([exerciseId, exerciseRecords]) => [
    exerciseId,
    Object.fromEntries(Object.entries(exerciseRecords).map(([setIndex, record]) => [
      setIndex,
      { ...record, done: false, durationSeconds: undefined, durationEstimated: undefined },
    ])),
  ])) as Record<string, Record<number, SetRecord>>
}

function readExerciseRestDurations(): Record<string, number> {
  try {
    const stored = JSON.parse(localStorage.getItem('exerciseRestDurations') || '{}')
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {}
    return Object.fromEntries(Object.entries(stored).filter(([, value]) => Number.isInteger(value) && Number(value) >= 0 && Number(value) <= 3600)) as Record<string, number>
  } catch {
    return {}
  }
}

const achievementDefinitions = [
  { id: 'primer_dia', name: 'Primer paso', description: 'Completa tu primer día.', target: 1 },
  { id: 'en_racha', name: 'En racha', description: 'Consigue 3 días completos seguidos.', target: 3 },
  { id: 'imparable', name: 'Imparable', description: 'Consigue 7 días completos seguidos.', target: 7 },
  { id: 'primera_semana', name: 'Primera semana', description: 'Cumple una semana con 5 días.', target: 5 },
  { id: 'buen_comer', name: 'Buen comer', description: 'Marca la alimentación 7 días.', target: 7 },
  { id: 'constante', name: 'Constante', description: 'Alcanza 10 días completos.', target: 10 },
  { id: 'evolucion', name: 'Evolución', description: 'Sube tu personaje de etapa por primera vez.', target: 1 },
  { id: 'plan_terminado', name: 'Plan terminado', description: 'Completa 20 días dentro de 30.', target: 20 },
] as const

 type AchievementId = typeof achievementDefinitions[number]['id']

function parseDateLocal(key: string) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function addDaysLocal(date: Date, days: number) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + days)
  return copy
}

function dateKeyLocal(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${rest.toString().padStart(2, '0')}`
}

function tactileFeedback(intensity: 'light' | 'medium' = 'light') {
  if ('vibrate' in navigator) navigator.vibrate(intensity === 'medium' ? 18 : 8)
}

function PixelHero({ level, celebrating = false }: { level: number; celebrating?: boolean }) {
  const stage = Math.max(1, Math.min(5, level))
  const shoulder = [0, 42, 50, 58, 68, 76][stage]
  const waist = [0, 66, 58, 50, 44, 38][stage]
  const hips = [0, 62, 58, 54, 52, 50][stage]
  const thigh = [0, 28, 26, 24, 22, 20][stage]
  const arm = [0, 18, 20, 24, 28, 30][stage]
  const belly = stage === 1
  const shorts = stage >= 5 ? '#ccff44' : stage >= 4 ? '#5fc6a1' : stage === 3 ? '#4d91aa' : '#d6ece7'
  const skin = '#d99167'
  const skinLight = '#efb58f'
  const outline = '#171817'

  const leftShoulder = 80 - shoulder / 2
  const rightShoulder = 80 + shoulder / 2
  const leftHip = 80 - hips / 2
  const rightHip = 80 + hips / 2

  return (
    <svg
      className={`pixel-hero ${celebrating ? 'celebrating' : ''}`}
      viewBox="0 0 160 190"
      role="img"
      aria-label={`Personaje nivel ${stage}: evolución física`}
      shapeRendering="crispEdges"
    >
      <rect x="34" y="180" width="92" height="5" fill="#080a08" opacity=".95" />

      {/* Cabeza */}
      <rect x="60" y="10" width="40" height="8" fill={outline} />
      <rect x="52" y="18" width="56" height="10" fill={outline} />
      <rect x="48" y="26" width="64" height="8" fill={outline} />
      <rect x="56" y="34" width="48" height="30" fill={outline} />
      <rect x="60" y="32" width="40" height="28" fill="#302016" />
      <rect x="60" y="36" width="40" height="24" fill={skin} />
      <rect x="64" y="40" width="32" height="4" fill={skinLight} />
      <rect x="64" y="44" width="8" height="8" fill="#f4f1e6" />
      <rect x="88" y="44" width="8" height="8" fill="#f4f1e6" />
      <rect x="68" y="46" width="4" height="4" fill="#171817" />
      <rect x="88" y="46" width="4" height="4" fill="#171817" />
      <rect x="76" y="54" width="8" height="4" fill="#7f4d38" />
      <rect x="68" y="58" width="24" height="8" fill={outline} />

      {/* Brazos flexionados */}
      <rect x={leftShoulder - 18} y="68" width={arm + 16} height="18" fill={outline} />
      <rect x={leftShoulder - 14} y="72" width={arm + 10} height="16" fill={skin} />
      <rect x={leftShoulder - 22} y="82" width={arm + 6} height="30" fill={outline} />
      <rect x={leftShoulder - 18} y="86" width={arm} height="24" fill={stage >= 3 ? skinLight : skin} />
      {stage >= 3 && <rect x={leftShoulder - 16} y="88" width="10" height="8" fill="#c98a64" />}

      <rect x={rightShoulder + 2} y="68" width={arm + 16} height="18" fill={outline} />
      <rect x={rightShoulder + 6} y="72" width={arm + 10} height="16" fill={skin} />
      <rect x={rightShoulder - 4} y="82" width={arm + 6} height="30" fill={outline} />
      <rect x={rightShoulder} y="86" width={arm} height="24" fill={stage >= 3 ? skinLight : skin} />
      {stage >= 3 && <rect x={rightShoulder + 2} y="88" width="10" height="8" fill="#c98a64" />}

      {/* Antebrazos y manos */}
      <rect x={leftShoulder - 30} y="106" width="18" height="24" fill={outline} />
      <rect x={leftShoulder - 26} y="108" width="14" height="18" fill={skin} />
      <rect x={rightShoulder + 12} y="106" width="18" height="24" fill={outline} />
      <rect x={rightShoulder + 16} y="108" width="14" height="18" fill={skin} />

      {/* Tronco */}
      <rect x={80 - shoulder / 2 - 4} y="64" width={shoulder + 8} height="18" fill={outline} />
      <rect x={80 - shoulder / 2} y="68" width={shoulder} height="58" fill={outline} />
      <rect x={80 - waist / 2} y="82" width={waist} height="44" fill={skin} />

      {stage === 1 ? (
        <>
          <rect x="48" y="72" width="64" height="52" fill={skin} />
          <rect x="52" y="84" width="56" height="36" fill={skinLight} />
          <rect x="76" y="88" width="8" height="4" fill="#a96b4c" />
          <rect x="56" y="116" width="48" height="12" fill={skin} />
        </>
      ) : stage === 2 ? (
        <>
          <rect x="58" y="72" width="44" height="50" fill={skin} />
          <rect x="62" y="76" width="36" height="20" fill={skinLight} />
          <rect x="80" y="78" width="4" height="44" fill="#9f674f" />
          <rect x="68" y="100" width="24" height="4" fill="#9f674f" />
          <rect x="72" y="106" width="16" height="10" fill={skinLight} />
        </>
      ) : (
        <>
          <rect x={80 - waist / 2 + 4} y="72" width={waist - 8} height="52" fill={skin} />
          <rect x="64" y="76" width="32" height="18" fill={skinLight} />
          <rect x="68" y="78" width="10" height="12" fill={stage >= 5 ? '#c58d69' : '#c79a7c'} />
          <rect x="82" y="78" width="10" height="12" fill={stage >= 5 ? '#c58d69' : '#c79a7c'} />
          <rect x="80" y="78" width="4" height="42" fill="#7f4d38" />
          {stage >= 4 && <rect x="68" y="100" width="24" height="4" fill="#7f4d38" />}
          {stage >= 4 ? (
            <>
              <rect x="68" y="106" width="10" height="12" fill={skinLight} />
              <rect x="82" y="106" width="10" height="12" fill={skinLight} />
              <rect x="68" y="120" width="10" height="8" fill="#c58d69" />
              <rect x="82" y="120" width="10" height="8" fill="#c58d69" />
            </>
          ) : (
            <rect x="72" y="104" width="16" height="16" fill={skinLight} />
          )}
        </>
      )}

      {/* Cadera y short */}
      <rect x={80 - hips / 2 - 4} y="124" width={hips + 8} height="8" fill={outline} />
      <rect x={80 - hips / 2} y="128" width={hips} height="24" fill={shorts} />
      <rect x="64" y="128" width="32" height="4" fill="#eef8d3" opacity=".8" />
      <rect x="78" y="132" width="4" height="20" fill={outline} opacity=".8" />

      {/* Piernas y muslos */}
      <rect x={80 - thigh - 10} y="148" width={thigh + 8} height="28" fill={outline} />
      <rect x={90} y="148" width={thigh + 8} height="28" fill={outline} />
      <rect x={80 - thigh - 6} y="152" width={thigh} height="22" fill={skin} />
      <rect x="94" y="152" width={thigh} height="22" fill={skin} />
      {stage >= 4 && (
        <>
          <rect x={80 - thigh - 4} y="154" width="8" height="16" fill={skinLight} />
          <rect x="96" y="154" width="8" height="16" fill="#c58d69" />
        </>
      )}

      <rect x="54" y="172" width="24" height="10" fill={outline} />
      <rect x="82" y="172" width="24" height="10" fill={outline} />
      <rect x="50" y="178" width="32" height="8" fill={outline} />
      <rect x="78" y="178" width="32" height="8" fill={outline} />
      <rect x="56" y="178" width="22" height="4" fill="#d7d9cf" />
      <rect x="82" y="178" width="22" height="4" fill="#d7d9cf" />

      {stage >= 5 && (
        <>
          <rect x="8" y="48" width="12" height="4" fill="#ccff44" />
          <rect x="140" y="48" width="12" height="4" fill="#ccff44" />
          <rect x="4" y="44" width="4" height="12" fill="#ccff44" />
          <rect x="152" y="44" width="4" height="12" fill="#ccff44" />
        </>
      )}
    </svg>
  )
}

function PixelSprite({ route, stage, celebrating = false, scale = 1 }: { route: 'sobrepeso' | 'delgado'; stage: number; celebrating?: boolean; scale?: number }) {
  const safeStage = Math.max(0, Math.min(3, stage))
  const imageUrl = route === 'sobrepeso' ? routeSobrepeso : routeDelgado

  return (
    <div
      className={`pixel-progress-sprite ${scale === 2 ? 'scaled' : ''} ${celebrating ? 'celebrating' : ''}`}
      role="img"
      aria-label={`Ruta ${route}, etapa ${safeStage + 1} de 4`}
      style={{
        width: 76,
        height: 111,
        overflow: 'hidden',
        backgroundImage: `url(${imageUrl})`,
        backgroundSize: 'auto',
        backgroundRepeat: 'no-repeat',
        backgroundPositionX: `${safeStage * -76}px`,
        imageRendering: 'pixelated',
      }}
    />
  )
}

function NavIcon({ name }: { name: 'inicio' | 'entreno' | 'comidas' | 'medidas' | 'ajustes' }) {
  if (name === 'inicio') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.7 12 4l8.5 6.7" /><path d="M5.5 9.5v10h13v-10M9.5 19.5v-6h5v6" /></svg>
  }
  if (name === 'entreno') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" /><path d="M9 12h6" /></svg>
  }
  if (name === 'comidas') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v7M4.5 3v4.5A2.5 2.5 0 0 0 7 10v11M9.5 3v18M15.5 3v18M15.5 3c3 2.2 3.2 7.2 0 9" /></svg>
  }
  if (name === 'medidas') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /><path d="M3 7l6-4 6 9 6-6" /></svg>
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L7.6 17l.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.5-1H6.3v-2.6h.2A1.7 1.7 0 0 0 8 10.3a1.7 1.7 0 0 0-.3-1.9L7.6 8l1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 12.4 5v-.2H15v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 8l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2A1.7 1.7 0 0 0 19.4 15Z" /></svg>
}

function App() {
  const [activeTab, setActiveTab] = useState<'inicio' | 'day' | 'nutrition' | 'progress' | 'settings'>('inicio')
  const [dateNow, setDateNow] = useState(() => new Date())
  const [dailyFormsDate, setDailyFormsDate] = useState(readDailyFormsDate)
  const [exerciseRestDurations, setExerciseRestDurations] = useState<Record<string, number>>(readExerciseRestDurations)
  const [mealReminders, setMealReminders] = useState<MealReminder[]>(readMealReminders)
  const [mealReminderMessage, setMealReminderMessage] = useState('')
  const [selectedDay, setSelectedDay] = useState('Piernas')
  const [timerSeconds, setTimerSeconds] = useState(120)
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerVisible, setTimerVisible] = useState(false)
  const [timerDurationSeconds, setTimerDurationSeconds] = useState(120)
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  )
  const [timerNotificationMessage, setTimerNotificationMessage] = useState('')
  const audioContextRef = useRef<AudioContext | null>(null)
  const timerCuesPlayedRef = useRef<Set<number>>(new Set())
  const [activeSetClock, setActiveSetClock] = useState<{ exerciseId: string; setIndex: number; startedAt: number } | null>(null)
  const [swipedExercise, setSwipedExercise] = useState<string | null>(null)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [touchStartY, setTouchStartY] = useState<number | null>(null)
  const [demoExercise, setDemoExercise] = useState<Exercise | null>(null)
  const [activeExercise, setActiveExercise] = useState(workouts.Piernas.exercises[0].id)
  const [records, setRecords] = useState<Record<string, Record<number, SetRecord>>>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('trainingRecords') || '{}')
      return dailyFormsDate !== localDateKey() ? clearDailySetMarks(stored) : stored
    } catch { return {} }
  })
  const setStartedAtRef = useRef<Record<string, number>>({})
  const pendingNextSetRef = useRef<{ exerciseId: string; setIndex: number } | null>(null)
  const [completedBonusActivities, setCompletedBonusActivities] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('completedBonusActivities') || '[]') } catch { return [] }
  })
  const [bossRewardClaimed, setBossRewardClaimed] = useState(() => localStorage.getItem('bossRewardClaimed') === 'true')
  const [completedFood, setCompletedFood] = useState<string[]>(() => {
    if (dailyFormsDate !== localDateKey()) return []
    try { return JSON.parse(localStorage.getItem('completedFood') || '[]') } catch { return [] }
  })
  const [nutritionHistory, setNutritionHistory] = useState<Record<string, string[]>>(() => {
    try { return JSON.parse(localStorage.getItem('nutritionHistory') || '{}') } catch { return {} }
  })
  const [achievements, setAchievements] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('achievements') || '{}') } catch { return {} }
  })
  const [showAllAchievements, setShowAllAchievements] = useState(false)
  const [missionToast, setMissionToast] = useState<string | null>(null)
  const [rewardPulseExercise, setRewardPulseExercise] = useState<string | null>(null)
  const [victorySummary, setVictorySummary] = useState<{ exercises: number; xp: number; coins: number; streak: number } | null>(null)
  const [weight, setWeight] = useState(() => localStorage.getItem('currentWeight') || '70')
  const [waist, setWaist] = useState(() => localStorage.getItem('currentWaist') || '80')
  const [height, setHeight] = useState(() => localStorage.getItem('currentHeight') || '170')
  const [completedSessions, setCompletedSessions] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('completedSessions') || '[]') } catch { return [] }
  })
  const [workoutSelectionHistory, setWorkoutSelectionHistory] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('workoutSelectionHistory') || '{}') } catch { return {} }
  })
  const [completedWorkoutDays, setCompletedWorkoutDays] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('completedWorkoutDays') || '{}') } catch { return {} }
  })
  const [planStartDate, setPlanStartDate] = useState(() => localStorage.getItem('planStartDate') || '')
  const [progressRoute, setProgressRoute] = useState<'sobrepeso' | 'delgado'>(() => {
    const stored = localStorage.getItem('progressRoute')
    if (stored === 'sobrepeso' || stored === 'delgado') return stored
    const parsedWeight = Number.parseFloat(localStorage.getItem('currentWeight') || '70')
    const parsedWaist = Number.parseFloat(localStorage.getItem('currentWaist') || '80')
    const parsedHeight = Number.parseFloat(localStorage.getItem('currentHeight') || '170') / 100
    const bmi = parsedWeight / (parsedHeight * parsedHeight)
    if (bmi >= 25 && parsedWaist / 100 / parsedHeight >= 0.5) return 'sobrepeso'
    if (bmi < 18.5) return 'delgado'
    return 'sobrepeso'
  })
  const [progressStage, setProgressStage] = useState(() => Number(localStorage.getItem('progressStage') || 0))
  const previousStage = useRef(progressStage)
  const [processedWeeks, setProcessedWeeks] = useState(() => Number(localStorage.getItem('processedWeeks') || 0))
  const [weeklyMeasurements, setWeeklyMeasurements] = useState<Record<string, { weight: number; waist: number }>>(() => {
    try { return JSON.parse(localStorage.getItem('weeklyMeasurements') || '{}') } catch { return {} }
  })
  const [initialMeasurements, setInitialMeasurements] = useState(() => {
    try { return JSON.parse(localStorage.getItem('initialMeasurements') || 'null') } catch { return null }
  })
  const [simulationCount, setSimulationCount] = useState<number | null>(null)
  const [pendingRoute, setPendingRoute] = useState<'sobrepeso' | 'delgado' | null>(null)
  const [backupInfo, setBackupInfo] = useState(() => leerHistorial())
  const backupAgeDays = backupInfo.ultimoRespaldo
    ? Math.floor((parseDateLocal(localDateKey()).getTime() - parseDateLocal(backupInfo.ultimoRespaldo).getTime()) / 86400000)
    : null
  const [importPreview, setImportPreview] = useState<ReturnType<typeof leerHistorial> | null>(null)
  const [backupMessage, setBackupMessage] = useState('')
  const [deviceId] = useState(() => {
    const stored = localStorage.getItem('plan2026DeviceId')
    if (stored) return stored
    const generated = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
    localStorage.setItem('plan2026DeviceId', generated)
    return generated
  })

  const uploadRemoteBackup = async () => {
    const appData = Object.fromEntries(Object.keys(localStorage).map(key => [key, localStorage.getItem(key)]))
    try {
      const response = await fetch(`/api/backups/${encodeURIComponent(deviceId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), appData }),
      })
      if (!response.ok) throw new Error()
      setBackupMessage('Respaldo subido a Heroku correctamente.')
    } catch {
      setBackupMessage('No se pudo subir el respaldo. Comprueba tu conexión.')
    }
  }

  const downloadRemoteBackup = async () => {
    try {
      const response = await fetch(`/api/backups/${encodeURIComponent(deviceId)}`)
      if (response.status === 404) {
        setBackupMessage('Todavía no hay un respaldo remoto para este iPhone.')
        return
      }
      if (!response.ok) throw new Error()
      const remote = await response.json()
      const appData = remote.payload?.appData
      if (!appData || typeof appData !== 'object') throw new Error()
      Object.entries(appData).forEach(([key, value]) => {
        if (typeof value === 'string') localStorage.setItem(key, value)
      })
      setBackupMessage('Respaldo remoto restaurado. Recarga la app para aplicar todo.')
    } catch {
      setBackupMessage('No se pudo descargar el respaldo remoto.')
    }
  }

  const workout = workouts[selectedDay]

  const parsedWeight = Number.parseFloat(weight) || 70
  const parsedWaist = Number.parseFloat(waist) || 80
  const parsedHeight = Number.parseFloat(height) || 170
  const heightInMeters = parsedHeight / 100
  const bmi = parsedWeight / (heightInMeters * heightInMeters)
  const bodyStage = bmi >= 35 || parsedWaist >= 110 ? 6
    : bmi >= 32 || parsedWaist >= 105 ? 5
    : bmi >= 30 || parsedWaist >= 100 ? 4
    : bmi >= 27 || parsedWaist >= 94 ? 3
    : bmi >= 24 || parsedWaist >= 85 ? 2
    : 1
  const today = dateNow
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  useEffect(() => {
    const refreshDate = () => setDateNow(new Date())
    const interval = window.setInterval(refreshDate, 60_000)
    document.addEventListener('visibilitychange', refreshDate)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', refreshDate)
    }
  }, [])
  useEffect(() => {
    if (dailyFormsDate === todayKey) return
    setRecords(clearDailySetMarks)
    setCompletedFood([])
    setTimerRunning(false)
    setTimerVisible(false)
    setActiveSetClock(null)
    pendingNextSetRef.current = null
    setDailyFormsDate(todayKey)
    localStorage.setItem('dailyFormsDate', todayKey)
  }, [dailyFormsDate, todayKey])
  const isRestDay = today.getDay() === 0
  const todaySessionId = `${todayKey}|${selectedDay}`
  const sessionComplete = completedSessions.some(session => session.startsWith(`${todayKey}|`))
  const previousDateKey = dateKeyLocal(addDaysLocal(parseDateLocal(todayKey), -1))
  const previousWorkoutGroup = workoutSelectionHistory[previousDateKey]
  const allowedWorkoutDays = Object.keys(workouts).filter(day => day !== previousWorkoutGroup)

  const doneSets = workout.exercises.reduce((total, exercise) => {
    return total + Array.from({ length: exercise.sets }, (_, index) => index + 1)
      .filter(setIndex => records[exercise.id]?.[setIndex]?.done).length
  }, 0)
  const totalSets = workout.exercises.reduce((total, exercise) => total + exercise.sets, 0)
  const trainingPercent = totalSets ? Math.round(doneSets / totalSets * 100) : 0
  const nutritionPercent = Math.round(completedFood.length / foodChecks.length * 100)
  const dailyPercent = Math.round((doneSets + completedFood.length) / (totalSets + foodChecks.length) * 100)
  const isFullPlanDay = trainingPercent === 100 && nutritionPercent === 100

  const allExercises = Object.values(workouts).flatMap(workoutItem => workoutItem.exercises)
  const completedExerciseCount = allExercises.filter(exercise => {
    const exerciseRecords = records[exercise.id]
    if (!exerciseRecords) return false
    const completedSets = Object.values(exerciseRecords).filter(record => record.done).length
    return completedSets >= exercise.sets
  }).length
  const completedBonusExerciseCount = completedBonusActivities.reduce((total, activityKey) => {
    const activity = bonusActivities.find(item => activityKey.endsWith(`|${item.id}`))
    return total + (activity?.exerciseCount || 0)
  }, 0)
  const bossMaxHealth = Math.round(allExercises.length * 0.8)
  const bossDamage = Math.min(bossMaxHealth, completedExerciseCount + completedBonusExerciseCount)
  const bossHealth = bossMaxHealth - bossDamage
  const bossDefeated = bossHealth === 0
  const coins = (completedExerciseCount + completedBonusExerciseCount) * 5 + (bossRewardClaimed ? 100 : 0)
  const completedUniqueDates = Array.from(new Set(completedSessions.map(session => session.split('|')[0])))
  const xp = completedUniqueDates.length * 50 + doneSets * 10 + (nutritionPercent === 100 ? 20 : 0) + completedBonusActivities.length * 20
  const characterLevel = Math.floor(xp / 500) + 1
  const levelNames = ['', 'Inicio', 'Constante', 'En forma', 'Atleta', 'Musculoso', 'Definido', 'Legendario']
  const levelProgress = Math.min(100, (xp % 500) / 5)
  const bodyNames = ['', 'Delgado', 'Flaco Musculoso', 'Normal', 'Sobrepeso', 'Musculoso', 'Muy Musculoso']

  const uniqueDates = new Set(completedUniqueDates)
  let streak = 0
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (!uniqueDates.has(todayKey)) cursor.setDate(cursor.getDate() - 1)
  while (true) {
    if (cursor.getDay() === 0) {
      cursor.setDate(cursor.getDate() - 1)
      continue
    }
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`
    if (!uniqueDates.has(key)) break
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  const completedDatesSorted = completedUniqueDates.sort()
  let bestWeekCount = 0
  for (let index = 0; index < completedDatesSorted.length; index += 1) {
    const start = parseDateLocal(completedDatesSorted[index])
    const end = addDaysLocal(start, 6)
    const endKey = dateKeyLocal(end)
    const count = completedDatesSorted.filter(key => key >= completedDatesSorted[index] && key <= endKey).length
    bestWeekCount = Math.max(bestWeekCount, count)
  }

  const completeNutritionDates = Object.entries(nutritionHistory).filter(([, items]) => items.length >= foodChecks.length).length
  const planStart = planStartDate ? parseDateLocal(planStartDate) : parseDateLocal(todayKey)
  const planEnd = addDaysLocal(planStart, 29)
  const planEndKey = dateKeyLocal(planEnd)
  const planCompleteCount = completedUniqueDates.filter(key => key >= planStartDate && key <= planEndKey).length

  const achievementProgress: Record<AchievementId, number> = {
    primer_dia: Math.min(completedUniqueDates.length, 1),
    en_racha: Math.min(streak, 3),
    imparable: Math.min(streak, 7),
    primera_semana: Math.min(bestWeekCount, 5),
    buen_comer: Math.min(completeNutritionDates, 7),
    constante: Math.min(completedUniqueDates.length, 10),
    evolucion: progressStage > 0 ? 1 : 0,
    plan_terminado: Math.min(planCompleteCount, 20),
  }
  const nextAchievement = achievementDefinitions.find(definition => !achievements[definition.id])

  const playTimerCue = (isFinal: boolean) => {
    try {
      const context = audioContextRef.current || new AudioContext()
      audioContextRef.current = context
      if (context.state === 'suspended') void context.resume().catch(() => undefined)

      const playTone = (frequency: number, delaySeconds: number) => {
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        const startAt = context.currentTime + delaySeconds
        oscillator.frequency.value = frequency
        oscillator.type = 'sine'
        gain.gain.setValueAtTime(0.001, startAt)
        gain.gain.exponentialRampToValueAtTime(0.16, startAt + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.2)
        oscillator.connect(gain)
        gain.connect(context.destination)
        oscillator.start(startAt)
        oscillator.stop(startAt + 0.21)
      }

      playTone(isFinal ? 1046 : 880, 0)
      if (isFinal) playTone(1318, 0.24)
    } catch {
      setTimerNotificationMessage('No se pudo iniciar el sonido. Toca Continuar para habilitar audio.')
    }
  }

  const showTimerNotification = async (message: string) => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    try {
      const options = { body: message, tag: `rest-timer-${Date.now()}`, renotify: true }
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration()
        if (registration) {
          await registration.showNotification('Temporizador de descanso', options)
          return
        }
      }
      new Notification('Temporizador de descanso', options)
    } catch {
      setTimerNotificationMessage('El navegador no pudo mostrar la notificación de descanso.')
    }
  }

  const enableTimerNotifications = async () => {
    if (typeof Notification === 'undefined' || !window.isSecureContext) {
      setTimerNotificationMessage('En iPhone, instala la app desde Safari y ábrela desde Inicio con HTTPS para solicitar notificaciones.')
      return
    }
    try {
      const permission = await Notification.requestPermission()
      setNotificationPermission(permission)
      setTimerNotificationMessage(permission === 'granted'
        ? 'Permiso concedido. iOS aún puede pausar el temporizador al bloquear la pantalla.'
        : 'No se concedió permiso para notificaciones.')
    } catch {
      setTimerNotificationMessage('No fue posible solicitar permiso para notificaciones en este navegador.')
    }
  }

  useEffect(() => {
    if (!timerRunning) return
    const interval = window.setInterval(() => {
      setTimerSeconds(current => {
        if (current <= 1) {
          setTimerRunning(false)
          return 0
        }
        return current - 1
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [timerRunning])

  useEffect(() => {
    if (timerDurationSeconds <= 0) return
    const elapsedSeconds = timerDurationSeconds - timerSeconds
    const milestones = [Math.ceil(timerDurationSeconds / 3), Math.ceil(timerDurationSeconds * 2 / 3)]

    milestones.forEach((milestone, index) => {
      const cueId = index + 1
      if (elapsedSeconds >= milestone && !timerCuesPlayedRef.current.has(cueId)) {
        timerCuesPlayedRef.current.add(cueId)
        playTimerCue(false)
        if (document.visibilityState === 'hidden') void showTimerNotification(`Descanso: ${index + 1}/3`)
      }
    })

    if (timerSeconds === 0 && !timerCuesPlayedRef.current.has(3)) {
      timerCuesPlayedRef.current.add(3)
      playTimerCue(true)
      void showTimerNotification('Descanso terminado')
    }
  }, [timerSeconds, timerDurationSeconds])

  useEffect(() => {
    const pendingSet = pendingNextSetRef.current
    if (timerSeconds !== 0 || !pendingSet) return
    pendingNextSetRef.current = null
    const startedAt = Date.now()
    setStartedAtRef.current[`${pendingSet.exerciseId}|${pendingSet.setIndex}`] = startedAt
    setActiveSetClock({ ...pendingSet, startedAt })
    setActiveExercise(pendingSet.exerciseId)
    setTimerVisible(false)
    setMissionToast(`DESCANSO TERMINADO · SERIE ${pendingSet.setIndex}`)
  }, [timerSeconds])

  useEffect(() => localStorage.setItem('trainingRecords', JSON.stringify(records)), [records])
  useEffect(() => localStorage.setItem('exerciseRestDurations', JSON.stringify(exerciseRestDurations)), [exerciseRestDurations])
  useEffect(() => localStorage.setItem('bossRewardClaimed', String(bossRewardClaimed)), [bossRewardClaimed])
  useEffect(() => localStorage.setItem('completedFood', JSON.stringify(completedFood)), [completedFood])
  useEffect(() => localStorage.setItem('nutritionHistory', JSON.stringify(nutritionHistory)), [nutritionHistory])
  useEffect(() => localStorage.setItem('achievements', JSON.stringify(achievements)), [achievements])
  useEffect(() => {
    if (dailyFormsDate !== todayKey) return
    setNutritionHistory(current => ({ ...current, [todayKey]: completedFood }))
  }, [completedFood, todayKey, dailyFormsDate])
  useEffect(() => localStorage.setItem('currentWeight', weight), [weight])
  useEffect(() => localStorage.setItem('currentWaist', waist), [waist])
  useEffect(() => localStorage.setItem('currentHeight', height), [height])
  useEffect(() => localStorage.setItem('completedSessions', JSON.stringify(completedSessions)), [completedSessions])
  useEffect(() => localStorage.setItem('workoutSelectionHistory', JSON.stringify(workoutSelectionHistory)), [workoutSelectionHistory])
  useEffect(() => localStorage.setItem('completedWorkoutDays', JSON.stringify(completedWorkoutDays)), [completedWorkoutDays])
  useEffect(() => {
    if (sessionComplete && !isFullPlanDay) {
      setCompletedSessions(current => current.filter(session => !session.startsWith(`${todayKey}|`)))
    }
  }, [sessionComplete, isFullPlanDay, todayKey])
  useEffect(() => {
    if (!planStartDate) setPlanStartDate(todayKey)
  }, [planStartDate, todayKey])
  useEffect(() => localStorage.setItem('planStartDate', planStartDate), [planStartDate])
  useEffect(() => localStorage.setItem('progressRoute', progressRoute), [progressRoute])
  useEffect(() => localStorage.setItem('progressStage', String(progressStage)), [progressStage])
  useEffect(() => localStorage.setItem('processedWeeks', String(processedWeeks)), [processedWeeks])
  useEffect(() => localStorage.setItem('weeklyMeasurements', JSON.stringify(weeklyMeasurements)), [weeklyMeasurements])
  useEffect(() => localStorage.setItem('initialMeasurements', JSON.stringify(initialMeasurements)), [initialMeasurements])
  useEffect(() => {
    const historial = leerHistorial()
    const ejercicios = Object.values(workouts).flatMap(workoutItem => workoutItem.exercises).map(exercise => {
      const exerciseRecords = records[exercise.id]
      const setCount = exerciseRecords ? Object.values(exerciseRecords).filter(record => record.done).length : 0
      const weightValue = exerciseRecords ? Object.values(exerciseRecords).map(record => Number(record.weight || 0)).find(value => value > 0) || 0 : 0
      return { nombre: exercise.name, hecho: setCount >= exercise.sets, peso_kg: weightValue }
    })
    const dias = {
      ...historial.dias,
      [todayKey]: {
        temporada: 1,
        plan: planStartDate ? 'Mes 1' : 'Inicio',
        alimentacion: nutritionPercent === 100,
        ejercicios: [
          ...ejercicios,
          ...bonusActivities.map(activity => ({
            nombre: `${activity.name} (bonus)`,
            hecho: completedBonusActivities.includes(`${todayKey}|${activity.id}`),
            peso_kg: 0,
          })),
        ],
      },
    }
    const medidasExistentes = historial.medidas.filter(medida => medida.fecha !== todayKey)
    actualizarHistorial({
      perfil: { pesoKg: parsedWeight, cinturaCm: parsedWaist, alturaCm: parsedHeight, bmi },
      personaje: {
        ruta: progressRoute,
        etapa: progressStage,
        racha: streak,
        xp,
        monedas: coins,
        vidaJefe: bossHealth,
        vidaJefeMaxima: bossMaxHealth,
        trofeoJefe: bossRewardClaimed,
        trainingRecords: records,
        completedBonusActivities,
        workoutSelectionHistory,
        completedWorkoutDays,
      },
      logros: Object.entries(achievements).map(([id, fecha]) => ({ id, fecha })),
      dias,
      medidas: [...medidasExistentes, { fecha: todayKey, peso_kg: parsedWeight, cintura_cm: parsedWaist }],
      nutricion: { ...nutritionHistory, [todayKey]: completedFood },
    })
  }, [parsedWeight, parsedWaist, bmi, progressRoute, progressStage, streak, xp, achievements, records, nutritionPercent, planStartDate, todayKey, completedSessions, completedBonusActivities, coins, bossHealth, bossMaxHealth, bossRewardClaimed, workoutSelectionHistory, completedWorkoutDays, nutritionHistory, completedFood])

  const handleImportFile = async (file: File) => {
    try {
      const imported = await leerArchivoRespaldo(file)
      setImportPreview(imported)
      setBackupMessage(`Respaldo válido: ${Object.keys(imported.dias).length} días y ${imported.medidas.length} medidas.`)
    } catch {
      setImportPreview(null)
      setBackupMessage('El archivo no es un respaldo válido. No se modificó ningún dato.')
    }
  }

  const confirmImport = () => {
    if (!importPreview) return
    const existing = leerHistorial()
    const merged = {
      ...importPreview,
      ultimoRespaldo: existing.ultimoRespaldo,
    }
    actualizarHistorial(merged)

    if (typeof merged.personaje?.ruta === 'string') localStorage.setItem('progressRoute', merged.personaje.ruta)
    if (typeof merged.personaje?.etapa === 'number') localStorage.setItem('progressStage', String(merged.personaje.etapa))
    if (typeof merged.personaje?.trofeoJefe === 'boolean') localStorage.setItem('bossRewardClaimed', String(merged.personaje.trofeoJefe))
    if (merged.personaje?.trainingRecords && typeof merged.personaje.trainingRecords === 'object' && !Array.isArray(merged.personaje.trainingRecords)) {
      localStorage.setItem('trainingRecords', JSON.stringify(merged.personaje.trainingRecords))
    }
    if (Array.isArray(merged.personaje?.completedBonusActivities) && merged.personaje.completedBonusActivities.every(item => typeof item === 'string')) {
      localStorage.setItem('completedBonusActivities', JSON.stringify(merged.personaje.completedBonusActivities))
    }
    if (merged.personaje?.workoutSelectionHistory && typeof merged.personaje.workoutSelectionHistory === 'object' && !Array.isArray(merged.personaje.workoutSelectionHistory)) {
      const importedSelections = Object.fromEntries(Object.entries(merged.personaje.workoutSelectionHistory).filter(([date, group]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) && typeof group === 'string' && Object.hasOwn(workouts, group)
      ))
      localStorage.setItem('workoutSelectionHistory', JSON.stringify(importedSelections))
    }
    if (merged.personaje?.completedWorkoutDays && typeof merged.personaje.completedWorkoutDays === 'object' && !Array.isArray(merged.personaje.completedWorkoutDays)) {
      const importedWorkoutDays = Object.fromEntries(Object.entries(merged.personaje.completedWorkoutDays).filter(([date, group]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) && typeof group === 'string' && Object.hasOwn(workouts, group)
      ))
      localStorage.setItem('completedWorkoutDays', JSON.stringify(importedWorkoutDays))
    }
    if (merged.nutricion) {
      localStorage.setItem('nutritionHistory', JSON.stringify(merged.nutricion))
      localStorage.setItem('completedFood', JSON.stringify(merged.nutricion[todayKey] || []))
    }
    if (typeof merged.perfil?.pesoKg === 'number') localStorage.setItem('currentWeight', String(merged.perfil.pesoKg))
    if (typeof merged.perfil?.cinturaCm === 'number') localStorage.setItem('currentWaist', String(merged.perfil.cinturaCm))
    if (typeof merged.perfil?.alturaCm === 'number') localStorage.setItem('currentHeight', String(merged.perfil.alturaCm))

    const importedAchievements: Record<string, string> = {}
    merged.logros.forEach(logro => { importedAchievements[logro.id] = logro.fecha })
    localStorage.setItem('achievements', JSON.stringify(importedAchievements))

    const completedSessionsFromBackup: string[] = []
    Object.entries(merged.dias).forEach(([fecha, dia]) => {
      if (dia.alimentacion || dia.ejercicios.some(ejercicio => ejercicio.hecho)) {
        completedSessionsFromBackup.push(`${fecha}|Día completo`)
      }
    })
    localStorage.setItem('completedSessions', JSON.stringify(completedSessionsFromBackup))

    setBackupInfo(merged)
    setImportPreview(null)
    setBackupMessage('Respaldo importado correctamente.')
    window.setTimeout(() => window.location.reload(), 180)
  }

  useEffect(() => {
    setAchievements(current => {
      const next = { ...current }
      let changed = false
      achievementDefinitions.forEach(definition => {
        if (!next[definition.id] && achievementProgress[definition.id] >= definition.target) {
          next[definition.id] = todayKey
          changed = true
        }
      })
      return changed ? next : current
    })
  }, [achievementProgress.primer_dia, achievementProgress.en_racha, achievementProgress.imparable, achievementProgress.primera_semana, achievementProgress.buen_comer, achievementProgress.constante, achievementProgress.evolucion, achievementProgress.plan_terminado, todayKey])

  useEffect(() => {
    if (progressStage > previousStage.current) {
      setMissionToast('¡NUEVA ETAPA!')
    }
    previousStage.current = progressStage
  }, [progressStage])

  useEffect(() => {
    if (bossDefeated && !bossRewardClaimed) {
      setBossRewardClaimed(true)
      setMissionToast('¡JEFE DERROTADO! +100 MONEDAS · TROFEO')
    }
  }, [bossDefeated, bossRewardClaimed])

  useEffect(() => {
    if (!missionToast) return
    const timeout = window.setTimeout(() => setMissionToast(null), 2200)
    return () => window.clearTimeout(timeout)
  }, [missionToast])

  useEffect(() => {
    if (!planStartDate) return
    if (!initialMeasurements) {
      setInitialMeasurements({ weight: parsedWeight, waist: parsedWaist })
    }
  }, [planStartDate, initialMeasurements, parsedWeight, parsedWaist])

  useEffect(() => {
    if (!planStartDate) return
    const parseDate = (key: string) => {
      const [year, month, day] = key.split('-').map(Number)
      return new Date(year, month - 1, day)
    }
    const addDays = (date: Date, days: number) => {
      const copy = new Date(date)
      copy.setDate(copy.getDate() + days)
      return copy
    }
    const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    const start = parseDate(planStartDate)
    const now = parseDate(todayKey)
    const elapsedDays = Math.floor((now.getTime() - start.getTime()) / 86400000)
    const endedWeeks = Math.max(0, Math.min(4, Math.floor(elapsedDays / 7)))

    if (processedWeeks >= endedWeeks) return

    let nextStage = progressStage
    let nextProcessed = processedWeeks
    while (nextProcessed < endedWeeks && nextProcessed < 4) {
      const weekStart = addDays(start, nextProcessed * 7)
      const weekKeys = Array.from({ length: 7 }, (_, index) => dateKey(addDays(weekStart, index)))
      const completedCount = weekKeys.filter(key => completedSessions.some(session => session.startsWith(`${key}|`))).length
      if (completedCount >= 5) nextStage = Math.min(3, nextStage + 1)
      else if (completedCount <= 1) nextStage = Math.max(0, nextStage - 1)
      nextProcessed += 1
    }

    setProgressStage(nextStage)
    setProcessedWeeks(nextProcessed)
  }, [planStartDate, todayKey, completedSessions, processedWeeks, progressStage])

  const currentWeekIndex = planStartDate
    ? Math.floor((parseDateLocal(todayKey).getTime() - parseDateLocal(planStartDate).getTime()) / 604800000)
    : 0

  const currentWeekStart = planStartDate ? addDaysLocal(parseDateLocal(planStartDate), Math.max(0, currentWeekIndex) * 7) : parseDateLocal(todayKey)
  const currentWeekKeys = Array.from({ length: 7 }, (_, index) => dateKeyLocal(addDaysLocal(currentWeekStart, index)))
  const currentWeekCompleted = currentWeekKeys.filter(key => completedSessions.some(session => session.startsWith(`${key}|`))).length
  const currentWeekCount = Math.min(5, currentWeekCompleted)
  const todayCalendarDate = parseDateLocal(todayKey)
  const daysSinceMonday = (todayCalendarDate.getDay() + 6) % 7
  const calendarWeekKeys = Array.from({ length: 7 }, (_, index) =>
    dateKeyLocal(addDaysLocal(todayCalendarDate, index - daysSinceMonday))
  )
  const calendarWeekCount = Math.min(5, calendarWeekKeys.filter(key => completedSessions.some(session => session.startsWith(`${key}|`))).length)
  const displayedStage = simulationCount === null
    ? progressStage
    : Math.max(0, Math.min(3, progressStage + (simulationCount >= 5 ? 1 : simulationCount <= 1 ? -1 : 0)))

  useEffect(() => {
    if (!planStartDate) return
    const weekKey = `week-${Math.max(0, currentWeekIndex)}`
    setWeeklyMeasurements(current => ({
      ...current,
      [weekKey]: { weight: parsedWeight, waist: parsedWaist },
    }))
  }, [planStartDate, currentWeekIndex, parsedWeight, parsedWaist])

  const initialWeight = initialMeasurements?.weight || parsedWeight
  const initialWaist = initialMeasurements?.waist || parsedWaist
  const weightDifference = parsedWeight - initialWeight
  const waistDifference = parsedWaist - initialWaist
  const currentBmi = parsedWeight / (heightInMeters * heightInMeters)
  const initialBmi = initialWeight / (heightInMeters * heightInMeters)
  const bmiDifference = currentBmi - initialBmi
  const measurementEntries = Object.entries(weeklyMeasurements).sort(([left], [right]) =>
    Number(left.replace('week-', '')) - Number(right.replace('week-', ''))
  )
  const chartValues = measurementEntries.flatMap(([, measurement]) => [measurement.weight, measurement.waist])
  const chartX = (index: number) => measurementEntries.length < 2 ? 180 : 28 + index * (304 / (measurementEntries.length - 1))
  const chartY = (value: number) => {
    const min = Math.min(...chartValues)
    const range = Math.max(...chartValues) - min || 1
    return 150 - ((value - min) / range) * 112
  }
  const weightChartPoints = measurementEntries.map(([, measurement], index) =>
    `${chartX(index)},${chartY(measurement.weight)}`
  ).join(' ')
  const waistChartPoints = measurementEntries.map(([, measurement], index) =>
    `${chartX(index)},${chartY(measurement.waist)}`
  ).join(' ')

  const activeExerciseData = useMemo(
    () => {
      const exercise = workout.exercises.find(item => item.id === activeExercise) || workout.exercises[0]
      return { ...exercise, rest: exerciseRestDurations[exercise.id] ?? exercise.rest }
    },
    [activeExercise, exerciseRestDurations, workout]
  )

  const setTrackingKey = (exerciseId: string, setIndex: number) => `${exerciseId}|${setIndex}`
  const ensureSetStarted = (exerciseId: string, setIndex: number) => {
    const key = setTrackingKey(exerciseId, setIndex)
    if (!setStartedAtRef.current[key]) setStartedAtRef.current[key] = Date.now()
  }

  const beginSetClock = (exerciseId: string, setIndex: number) => {
    const startedAt = Date.now()
    setStartedAtRef.current[setTrackingKey(exerciseId, setIndex)] = startedAt
    setActiveSetClock({ exerciseId, setIndex, startedAt })
  }

  const updateRecord = (
    exerciseId: string,
    setIndex: number,
    field: keyof SetRecord,
    value: string | boolean | number | undefined
  ) => {
    setRecords(current => {
      const previous = current[exerciseId]?.[setIndex]
      const next: SetRecord = {
        weight: previous?.weight || '',
        reps: previous?.reps || '',
        done: previous?.done || false,
        durationSeconds: previous?.durationSeconds,
        durationEstimated: previous?.durationEstimated,
      }
      if (field === 'weight') next.weight = typeof value === 'string' ? value : ''
      if (field === 'reps') next.reps = typeof value === 'string' ? value : ''
      if (field === 'done') {
        next.done = Boolean(value)
        if (next.done) tactileFeedback('medium')
      }
      if (field === 'durationSeconds') next.durationSeconds = typeof value === 'number' ? value : undefined
      if (field === 'durationEstimated') next.durationEstimated = typeof value === 'boolean' ? value : undefined
      return {
        ...current,
        [exerciseId]: { ...current[exerciseId], [setIndex]: next },
      }
    })
  }

  const updateExerciseRest = (exerciseId: string, value: string) => {
    const seconds = Number.parseInt(value, 10)
    if (!Number.isFinite(seconds) || seconds < 0 || seconds > 3600) return
    setExerciseRestDurations(current => ({ ...current, [exerciseId]: seconds }))
  }

  const toggleBonusActivity = (activityId: BonusActivityId) => {
    const activityKey = `${todayKey}|${activityId}`
    const activity = bonusActivities.find(item => item.id === activityId)
    const isCompleted = completedBonusActivities.includes(activityKey)
    setCompletedBonusActivities(current => current.includes(activityKey)
      ? current.filter(key => key !== activityKey)
      : [...current, activityKey])
    if (!isCompleted) {
      setRewardPulseExercise(`bonus-${activityId}`)
      window.setTimeout(() => setRewardPulseExercise(current => current === `bonus-${activityId}` ? null : current), 650)
    }
    setMissionToast(isCompleted
      ? `BONUS DESMARCADO · -${(activity?.exerciseCount || 0) * 5} MONEDAS · +${activity?.exerciseCount || 0} VIDA JEFE`
      : `+${activity?.xp || 0} XP · +${(activity?.exerciseCount || 0) * 5} MONEDAS · -${activity?.exerciseCount || 0} VIDA JEFE`)
  }
  useEffect(() => localStorage.setItem('completedBonusActivities', JSON.stringify(completedBonusActivities)), [completedBonusActivities])

  const resumeTimerAudio = () => {
    try {
      const context = audioContextRef.current || new AudioContext()
      audioContextRef.current = context
      if (context.state === 'suspended') void context.resume().catch(() => undefined)
    } catch {
      setTimerNotificationMessage('Toca Continuar para activar el sonido de los avisos.')
    }
  }

  const startExerciseRest = (exercise: Exercise) => {
    const restSeconds = exerciseRestDurations[exercise.id] ?? exercise.rest
    setActiveExercise(exercise.id)
    setSwipedExercise(null)
    setWorkoutSelectionHistory(current => ({ ...current, [todayKey]: selectedDay }))
    setTimerDurationSeconds(restSeconds)
    setTimerSeconds(restSeconds)
    timerCuesPlayedRef.current = new Set()
    setTimerVisible(true)
    setTimerRunning(true)
    resumeTimerAudio()
  }

  const handleSetToggle = (exercise: Exercise, setIndex: number, isDone: boolean) => {
    const setKey = setTrackingKey(exercise.id, setIndex)
    const completedSets = Array.from({ length: exercise.sets }, (_, index) => index + 1)
      .filter(index => records[exercise.id]?.[index]?.done).length
    const completesExercise = !isDone && completedSets === exercise.sets - 1
    const undoesExercise = isDone && completedSets === exercise.sets
    const completesWorkout = completesExercise && workout.exercises.every(item =>
      item.id === exercise.id || Array.from({ length: item.sets }, (_, index) => index + 1)
        .every(index => records[item.id]?.[index]?.done)
    )

    if (isDone) {
      updateRecord(exercise.id, setIndex, 'done', false)
      updateRecord(exercise.id, setIndex, 'durationSeconds', undefined)
      updateRecord(exercise.id, setIndex, 'durationEstimated', undefined)
      delete setStartedAtRef.current[setKey]
      if (activeSetClock?.exerciseId === exercise.id && activeSetClock.setIndex === setIndex) setActiveSetClock(null)
      if (pendingNextSetRef.current?.exerciseId === exercise.id) {
        pendingNextSetRef.current = null
        setTimerRunning(false)
        setTimerVisible(false)
      }
      if (setIndex > 1 && records[exercise.id]?.[1]?.durationEstimated) {
        const remainingDurations = Array.from({ length: Math.max(0, exercise.sets - 1) }, (_, index) => index + 2)
          .filter(index => index !== setIndex)
          .flatMap(index => {
            const laterRecord = records[exercise.id]?.[index]
            return laterRecord?.done && laterRecord.durationSeconds !== undefined ? [laterRecord.durationSeconds] : []
          })
        updateRecord(exercise.id, 1, 'durationSeconds', remainingDurations.length
          ? Math.round(remainingDurations.reduce((sum, duration) => sum + duration, 0) / remainingDurations.length)
          : undefined)
        updateRecord(exercise.id, 1, 'durationEstimated', remainingDurations.length > 0)
      }
    } else {
      setWorkoutSelectionHistory(current => ({ ...current, [todayKey]: selectedDay }))
      const startedAt = setStartedAtRef.current[setKey]
        || (activeSetClock?.exerciseId === exercise.id && activeSetClock.setIndex === setIndex ? activeSetClock.startedAt : Date.now())
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000))
      updateRecord(exercise.id, setIndex, 'durationSeconds', durationSeconds)
      updateRecord(exercise.id, setIndex, 'durationEstimated', false)
      updateRecord(exercise.id, setIndex, 'done', true)
      delete setStartedAtRef.current[setKey]
      if (activeSetClock?.exerciseId === exercise.id && activeSetClock.setIndex === setIndex) setActiveSetClock(null)

      const laterSetDurations = Array.from({ length: Math.max(0, exercise.sets - 1) }, (_, index) => index + 2)
        .flatMap(index => {
          if (index === setIndex) return [durationSeconds]
          const laterRecord = records[exercise.id]?.[index]
          return laterRecord?.done && laterRecord.durationSeconds !== undefined ? [laterRecord.durationSeconds] : []
        })
      if (laterSetDurations.length > 0) {
        updateRecord(exercise.id, 1, 'durationSeconds', Math.round(laterSetDurations.reduce((sum, duration) => sum + duration, 0) / laterSetDurations.length))
        updateRecord(exercise.id, 1, 'durationEstimated', true)
      }

      const nextSetIndex = Array.from({ length: exercise.sets }, (_, index) => index + 1)
        .find(index => index > setIndex && !records[exercise.id]?.[index]?.done)
      if (nextSetIndex !== undefined) {
        pendingNextSetRef.current = { exerciseId: exercise.id, setIndex: nextSetIndex }
        startExerciseRest(exercise)
      }
    }

    if (completesExercise) {
      const defeatsBossNow = bossDamage + 1 >= bossMaxHealth && !bossRewardClaimed
      setMissionToast(`+10 XP · +5 MONEDAS · -1 VIDA JEFE`)
      setRewardPulseExercise(exercise.id)
      window.setTimeout(() => setRewardPulseExercise(current => current === exercise.id ? null : current), 650)
      if (completesWorkout) {
        setCompletedWorkoutDays(current => ({ ...current, [todayKey]: selectedDay }))
        setVictorySummary({
          exercises: workout.exercises.length,
          xp: (doneSets + 1) * 10,
          coins: coins + 5 + (defeatsBossNow ? 100 : 0),
          streak,
        })
      }
    } else if (undoesExercise) {
      setMissionToast('EJERCICIO DESMARCADO · -5 MONEDAS · +1 VIDA JEFE')
    }
  }

  const chooseWorkoutDay = (day: string) => {
    if (!allowedWorkoutDays.includes(day)) return
    setSelectedDay(day)
    setActiveExercise(workouts[day].exercises[0].id)
    setWorkoutSelectionHistory(current => ({ ...current, [todayKey]: day }))
  }

  const beginWorkout = () => {
    if (isRestDay || allowedWorkoutDays.length === 0) return
    const day = allowedWorkoutDays.includes(selectedDay) ? selectedDay : allowedWorkoutDays[0]
    chooseWorkoutDay(day)
    setActiveTab('day')
  }

  const updateMealReminder = async (id: string, patch: Partial<MealReminder>) => {
    const updatedReminders = mealReminders.map(reminder => reminder.id === id ? { ...reminder, ...patch } : reminder)
    setMealReminders(updatedReminders)
    localStorage.setItem(mealReminderStorageKey, JSON.stringify(updatedReminders))

    if (patch.enabled) {
      if (typeof Notification === 'undefined') {
        setMealReminderMessage('Este navegador no admite notificaciones locales.')
        return
      }
      const permission = Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission
      setMealReminderMessage(permission === 'granted'
        ? 'Permiso concedido. Los avisos quedan configurados en este iPhone.'
        : 'Activa las notificaciones de Safari en Ajustes del iPhone para recibir avisos.')
      return
    }

    setMealReminderMessage(updatedReminders.some(reminder => reminder.enabled) ? 'Horario actualizado.' : 'Recordatorios desactivados.')
  }

  const openRestTimer = () => {
    tactileFeedback()
    if (!timerRunning && (timerSeconds === 0 || timerDurationSeconds !== activeExerciseData.rest)) {
      startExerciseRest(activeExerciseData)
      return
    }
    setTimerVisible(true)
    setTimerRunning(true)
    resumeTimerAudio()
  }

  const adjustTimer = (deltaSeconds: number) => {
    tactileFeedback()
    if (deltaSeconds > 0) {
      if (timerSeconds === 0) timerCuesPlayedRef.current = new Set()
      setTimerDurationSeconds(current => current + deltaSeconds)
    }
    setTimerSeconds(current => Math.max(0, current + deltaSeconds))
  }

  const handleSwipeEnd = (exerciseId: string, endX: number, endY: number) => {
    if (touchStartX === null || touchStartY === null) return
    const deltaX = endX - touchStartX
    const deltaY = endY - touchStartY
    if (Math.abs(deltaX) > 36 && Math.abs(deltaX) > Math.abs(deltaY)) {
      setSwipedExercise(current => current === exerciseId ? null : exerciseId)
    }
    setTouchStartX(null)
    setTouchStartY(null)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">PLAN 2026</p>
          <h1 className="game-title">{activeTab === 'inicio' ? 'INICIO' : activeTab === 'day' ? 'ENTRENO' : activeTab === 'nutrition' ? 'Hoy' : activeTab === 'settings' ? 'Ajustes' : 'Progreso'}</h1>
        </div>
        <div className="avatar">HM</div>
      </header>

      <main key={activeTab} className="tab-content">
        {activeTab === 'inicio' && (
          <section className="home-screen">
            <div className="home-gym-scene">
              <div className="gym-lights"><i /><i /><i /></div>
              <div className="gym-equipment left" /><div className="gym-equipment right" />
              <PixelSprite route={progressRoute} stage={displayedStage} celebrating={sessionComplete} scale={1} />
              <div className="gym-floor" />
            </div>
            <div className="home-player-bar" aria-label="Estado del jugador">
              <strong className="home-player-name">HARRY · LV {characterLevel}</strong>
              <div className="home-xp">
                <span>{xp % 500}/500 XP · {currentWeekCount}/5 esta semana</span>
                <div className="xp-track"><span style={{ width: `${levelProgress}%` }} /></div>
              </div>
              <div className="home-streak"><span aria-hidden="true">🔥</span><strong>{streak}</strong><small>Racha</small></div>
            </div>

            <button className="home-start-button" disabled={isRestDay} onClick={beginWorkout}>
              {isRestDay ? 'HOY DESCANSAS' : 'EMPEZAR ENTRENAMIENTO'}
            </button>

            <section className="home-today-panel" aria-label="Misiones de hoy">
              <p className="home-today-title">Hoy</p>
              <button className="home-today-row" onClick={() => trainingPercent === 100 ? undefined : beginWorkout()}>
                <span className={trainingPercent === 100 ? 'home-today-check done' : 'home-today-check'}>{trainingPercent === 100 ? '✓' : ''}</span>
                <strong>Rutina</strong>
                <em>{trainingPercent}%</em>
                {trainingPercent === 100 ? null : <span className="home-today-arrow" aria-hidden="true">›</span>}
              </button>
              <button className="home-today-row" onClick={() => setActiveTab('nutrition')}>
                <span className={nutritionPercent === 100 ? 'home-today-check done' : 'home-today-check'}>{nutritionPercent === 100 ? '✓' : ''}</span>
                <strong>Comidas</strong>
                <em>{nutritionPercent}%</em>
                {nutritionPercent === 100 ? null : <span className="home-today-arrow" aria-hidden="true">›</span>}
              </button>
              <button className="home-today-row" disabled={!sessionComplete && !isFullPlanDay} onClick={() => {
                if (sessionComplete) setCompletedSessions(current => current.filter(session => !session.startsWith(`${todayKey}|`)))
                else { setCompletedSessions(current => [...current, `${todayKey}|${selectedDay}`]); setMissionToast('¡MISIÓN CUMPLIDA!') }
              }}>
                <span className={sessionComplete ? 'home-today-check done' : 'home-today-check'}>{sessionComplete ? '✓' : ''}</span>
                <strong>Día completo</strong>
                <em>{sessionComplete ? 'Completado' : 'Pendiente'}</em>
                {sessionComplete ? null : <span className="home-today-arrow" aria-hidden="true">›</span>}
              </button>
            </section>

            <section className="boss-panel home-boss-panel" aria-label="Jefe de temporada">
              <div className="boss-heading">
                <div><p className="game-label">JEFE DE TEMPORADA</p><strong>GUARDIÁN DEL GIMNASIO</strong></div>
                <span className="coin-balance">◆ {coins} MONEDAS</span>
              </div>
              <div className="boss-health-label"><span>{bossDefeated ? 'JEFE DERROTADO' : 'VIDA DEL JEFE'}</span><strong>{bossHealth}/{bossMaxHealth}</strong></div>
              <div className="boss-health-track"><span style={{ width: `${bossHealth / bossMaxHealth * 100}%` }} /></div>
            </section>

            <section className="achievement-section home-achievement-section" hidden>
              <div className="achievement-heading"><p className="game-label">LOGROS</p><span>{Object.keys(achievements).length} de {achievementDefinitions.length}</span></div>
              <div className="achievement-grid">
                {(showAllAchievements ? achievementDefinitions : nextAchievement ? [nextAchievement] : []).map(definition => {
                  const progress = achievementProgress[definition.id]
                  const unlockedAt = achievements[definition.id]
                  return (
                    <article className={unlockedAt ? 'achievement unlocked' : 'achievement locked'} key={definition.id}>
                      <div className="achievement-lock">{unlockedAt ? '★' : '◆'}</div>
                      <div>
                        <strong className="achievement-name">{definition.name}</strong>
                        <small>{definition.description}</small>
                        {unlockedAt ? <><b>¡LOGRO DESBLOQUEADO!</b><em>{unlockedAt}</em></> : <><div className="achievement-progress"><span style={{ width: `${Math.min(100, progress / definition.target * 100)}%` }} /></div><em>{progress}/{definition.target}</em></>}
                      </div>
                    </article>
                  )
                })}
              </div>
              <button className="achievement-toggle" onClick={() => setShowAllAchievements(current => !current)}>{showAllAchievements ? 'Ver siguiente' : 'Ver todos'}</button>
            </section>

            <div className="backup-card" hidden>
              <p className="game-label">RESPALDO</p>
              <button className="backup-button" onClick={() => {
                exportarRespaldo({ ...nutritionHistory, [todayKey]: completedFood })
                setBackupInfo(leerHistorial())
              }}>Exportar respaldo</button>
              <label className="backup-button">
                Importar respaldo
                <input type="file" accept="application/json,.json" onChange={event => event.target.files?.[0] && handleImportFile(event.target.files[0])} />
              </label>
              {backupMessage && <p className="backup-message">{backupMessage}</p>}
              {importPreview && (
                <div className="import-confirm">
                  <p>Este respaldo reemplazará el historial actual.</p>
                  <button onClick={confirmImport}>Confirmar importación</button>
                  <button onClick={() => setImportPreview(null)}>Cancelar</button>
                </div>
              )}
              <small>Último respaldo: {backupInfo.ultimoRespaldo || 'Nunca'}</small>
              {(!backupInfo.ultimoRespaldo || (backupAgeDays !== null && backupAgeDays >= 7)) && (
                <p className="backup-warning">⚠ Han pasado 7 días o no tienes respaldo reciente.</p>
              )}
            </div>
          </section>
        )}

        {activeTab === 'day' && (
          <section>
            <div className="day-strip" aria-label="Seleccionar entrenamiento">
              {Object.keys(workouts).map(day => (
                <button
                  key={day}
                  className={`${selectedDay === day ? 'day-chip active' : 'day-chip'} ${!allowedWorkoutDays.includes(day) ? 'blocked' : ''}`}
                  disabled={!allowedWorkoutDays.includes(day)}
                  title={!allowedWorkoutDays.includes(day) ? `Ayer entrenaste ${day}; elige otro grupo hoy.` : day}
                  onClick={() => chooseWorkoutDay(day)}
                >
                  {day}
                </button>
              ))}
            </div>
            {previousWorkoutGroup && (
              <p className="workout-repeat-hint">Ayer entrenaste {previousWorkoutGroup}; hoy elige otro grupo. Si ayer descansaste, puedes escoger cualquiera.</p>
            )}

            <section className="retro-home retro-on-entreno-hidden">
              <div className="player-card">
                <p className="game-label">JUGADOR</p>
                <strong className="retro-player-name">HARRY</strong>
                <span className="game-number">LV {characterLevel}</span>
                <div className="xp-blocks">
                  <span>{xp % 500}/500 XP</span>
                  <div className="xp-track"><span style={{ width: `${levelProgress}%` }} /></div>
                </div>
                <div className="streak-counter"><span>🔥</span><strong className="game-number">{streak}</strong><small>Racha</small></div>
              </div>

              <div className="gym-scene">
                <div className="gym-lights"><i /><i /><i /></div>
                <div className="gym-equipment left" />
                <div className="gym-equipment right" />
                <PixelSprite route={progressRoute} stage={displayedStage} celebrating={sessionComplete} />
                <div className="gym-floor"><span /><span /><span /><span /><span /></div>
                <div className="stage-label">ETAPA {displayedStage + 1}/4 · {currentWeekCount}/5 ESTA SEMANA</div>
              </div>

              <div className="mission-panel">
                <p className="game-label">MISIONES DE HOY</p>
                <button className={trainingPercent === 100 ? 'mission done' : 'mission'} onClick={() => trainingPercent === 100 ? undefined : document.querySelector('.exercise-list')?.scrollIntoView({ behavior: 'smooth' })}>
                  <span className="mission-check">{trainingPercent === 100 ? '✓' : ''}</span>
                  <span><strong>Completa tu rutina</strong><small>{trainingPercent}% · +10 XP por ejercicio</small></span>
                </button>
                <button className={nutritionPercent === 100 ? 'mission done' : 'mission'} onClick={() => setActiveTab('nutrition')}>
                  <span className="mission-check">{nutritionPercent === 100 ? '✓' : ''}</span>
                  <span><strong>Cumple tu alimentación</strong><small>{nutritionPercent}% · +20 XP por marca</small></span>
                </button>
                <button
                  className={sessionComplete ? 'mission done day-mission' : 'mission day-mission'}
                  disabled={!sessionComplete && !isFullPlanDay}
                  onClick={() => {
                    if (sessionComplete) {
                      setCompletedSessions(current => current.filter(session => !session.startsWith(`${todayKey}|`)))
                      return
                    }
                    setCompletedSessions(current => [...current, `${todayKey}|${selectedDay}`])
                    setMissionToast('¡MISIÓN CUMPLIDA!')
                  }}
                >
                  <span className="mission-check">{sessionComplete ? '✓' : ''}</span>
                  <span><strong>Completar el día</strong><small>{sessionComplete ? 'Día registrado' : 'Recompensa: +50 XP'}</small></span>
                </button>
              </div>
            </section>

            <div className="session-head">
              <div>
                <p>{workout.subtitle}</p>
                <strong>{workout.exercises.length} ejercicios · {trainingPercent}%</strong>
              </div>
              <button className="timer-mini" onClick={openRestTimer}>
                <span>{formatTime(timerSeconds)}</span>
                <small>Descanso</small>
              </button>
            </div>

            <div className="boss-mini-status" aria-label="Progreso del jefe">
              <div><strong>JEFE {bossHealth}/{bossMaxHealth} PV</strong><span>◆ {coins} monedas</span></div>
              <div className="boss-health-track"><span style={{ width: `${bossHealth / bossMaxHealth * 100}%` }} /></div>
              <small>Daño acumulado: {bossDamage} · 1 por ejercicio</small>
            </div>

            <div className="exercise-list">
              {workout.exercises.map((exercise, exerciseIndex) => (
                <article
                  className={`${activeExercise === exercise.id ? 'exercise-card selected' : 'exercise-card'} ${swipedExercise === exercise.id ? 'swipe-open' : ''} ${rewardPulseExercise === exercise.id ? 'reward-pop' : ''}`}
                  key={exercise.id}
                  onTouchStart={event => {
                    setTouchStartX(event.touches[0].clientX)
                    setTouchStartY(event.touches[0].clientY)
                  }}
                  onTouchEnd={event => handleSwipeEnd(exercise.id, event.changedTouches[0].clientX, event.changedTouches[0].clientY)}
                >
                  <div className="exercise-summary" onClick={() => setActiveExercise(exercise.id)}>
                    <span className="exercise-number">{exerciseIndex + 1}</span>
                    <span className="exercise-name">
                      <strong>{exercise.name}</strong>
                      <small>{exercise.sets} series · {exercise.reps} reps · {exercise.weight}</small>
                    </span>
                    <button
                      className="visual-button"
                      aria-label={`Ver movimiento de ${exercise.name}`}
                      onClick={event => { event.stopPropagation(); setDemoExercise(exercise) }}
                    >Ver</button>
                  </div>

                  <button className="swipe-rest" onClick={() => startExerciseRest(exercise)}>
                    <small>Descanso</small>
                    <strong>{formatTime(exerciseRestDurations[exercise.id] ?? exercise.rest)}</strong>
                  </button>

                  {activeExercise === exercise.id && (
                    <div className="sets">
                      <label className="rest-duration-setting">
                        <span>Descanso de este ejercicio</span>
                        <span className="rest-duration-control">
                          <input
                            type="number"
                            min="0"
                            max="3600"
                            step="15"
                            inputMode="numeric"
                            aria-label={`Descanso en segundos para ${exercise.name}`}
                            value={exerciseRestDurations[exercise.id] ?? exercise.rest}
                            onChange={event => updateExerciseRest(exercise.id, event.target.value)}
                          />
                          <small>seg</small>
                        </span>
                      </label>
                      {Array.from({ length: exercise.sets }, (_, index) => index + 1).map(setIndex => {
                        const record = records[exercise.id]?.[setIndex]
                        const previousSet = records[exercise.id]?.[setIndex - 1]
                        const previousWeight = previousSet?.weight || record?.weight || ''
                        const previousReps = previousSet?.reps || record?.reps || ''
                        return (
                          <div className={record?.done ? 'set-row done' : 'set-row'} key={setIndex}>
                            <span className="set-label">
                              S{setIndex}
                              {record?.durationSeconds !== undefined && <small aria-label={`${record.durationEstimated ? 'Duración estimada' : 'Duración'} ${formatTime(record.durationSeconds)}`}>{record.durationEstimated ? '≈ ' : ''}{formatTime(record.durationSeconds)}</small>}
                            </span>
                            <label>
                              <span>KG</span>
                              <input
                                inputMode="decimal"
                                value={record?.weight || ''}
                                onFocus={() => ensureSetStarted(exercise.id, setIndex)}
                                onChange={event => updateRecord(exercise.id, setIndex, 'weight', event.target.value)}
                                placeholder={previousWeight || '—'}
                              />
                            </label>
                            <label>
                              <span>REPS</span>
                              <input
                                inputMode="numeric"
                                value={record?.reps || ''}
                                onFocus={() => ensureSetStarted(exercise.id, setIndex)}
                                onChange={event => updateRecord(exercise.id, setIndex, 'reps', event.target.value)}
                                placeholder={previousReps || '—'}
                              />
                            </label>
                            <button
                              className="done-button"
                              aria-label={`Completar serie ${setIndex}`}
                              onClick={() => handleSetToggle(exercise, setIndex, Boolean(record?.done))}
                            >✓</button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </article>
              ))}
            </div>

            <section className="bonus-section">
              <div className="bonus-heading">
                <div><p className="section-kicker">Extra opcional</p><h2>Bonus de entrenamiento</h2></div>
                <span>+20 XP c/u</span>
              </div>
              <div className="bonus-list">
                {bonusActivities.map(activity => {
                  const activityKey = `${todayKey}|${activity.id}`
                  const isCompleted = completedBonusActivities.includes(activityKey)
                  return (
                    <details className={`${isCompleted ? 'bonus-card done' : 'bonus-card'} ${rewardPulseExercise === `bonus-${activity.id}` ? 'reward-pop' : ''}`} key={activity.id}>
                      <summary>
                        <span className="bonus-check">{isCompleted ? '✓' : '+'}</span>
                        <span className="bonus-title"><strong>{activity.name}</strong><small>{isCompleted ? 'Completado hoy' : `Opcional · +${activity.xp} XP`}</small></span>
                        <span className="bonus-chevron">⌄</span>
                      </summary>
                      <p>{activity.description}</p>
                      <button className="bonus-action" onClick={() => toggleBonusActivity(activity.id)}>
                        {isCompleted ? 'Desmarcar bonus' : `Marcar completo · +${activity.xp} XP`}
                      </button>
                    </details>
                  )
                })}
              </div>
            </section>
          </section>
        )}

        {activeTab === 'nutrition' && (
          <section className="panel">
            <div className="nutrition-header">
              <div><p>Plan diario</p><strong>4 comidas</strong></div>
              <div className="water-ring">4 L</div>
            </div>
            <div className="meal-list">
              <article><span>01</span><div><strong>En ayunas</strong><small>Agua tibia con limón + cúrcuma</small></div></article>
              {[
                { number: '02', name: 'Desayuno', time: '9:30', detail: '4 huevos · avena 35 g · aceitunas 30 g' },
                { number: '03', name: 'Almuerzo', time: '13:30', detail: 'Proteína 220-250 g · arroz cocido 100 g · palta 100 g' },
                { number: '04', name: 'Merienda', time: '16:30', detail: 'Yogur griego 200 g · mezcla 30 g' },
                { number: '05', name: 'Cena', time: '20:00', detail: 'Proteína 220-250 g · camote 120 g · frutos secos 25 g' },
              ].map(meal => (
                <article className={completedFood.includes(meal.name) ? 'meal-row done' : 'meal-row'} key={meal.name}>
                  <span>{meal.number}</span>
                  <div><strong>{meal.name} · {meal.time}</strong><small>{meal.detail}</small></div>
                  <button
                    type="button"
                    className="meal-check"
                    aria-label={`${completedFood.includes(meal.name) ? 'Desmarcar' : 'Marcar'} ${meal.name}`}
                    aria-pressed={completedFood.includes(meal.name)}
                    onClick={() => {
                      tactileFeedback(completedFood.includes(meal.name) ? 'light' : 'medium')
                      setCompletedFood(current => current.includes(meal.name) ? current.filter(value => value !== meal.name) : [...current, meal.name])
                    }}
                  >{completedFood.includes(meal.name) ? '✓' : ''}</button>
                </article>
              ))}
            </div>
            <section className="supplements-panel">
              <p className="section-kicker">Suplementos</p>
              <div className="supplements-grid">
                {['Creatina', 'Omega 3', 'Vitamina D3', 'Magnesio y zinc'].map(item => (
                  <button
                    key={item}
                    type="button"
                    className={completedFood.includes(item) ? 'check-item done' : 'check-item'}
                    onClick={() => {
                      tactileFeedback(completedFood.includes(item) ? 'light' : 'medium')
                      setCompletedFood(current => current.includes(item) ? current.filter(value => value !== item) : [...current, item])
                    }}
                  ><span>{completedFood.includes(item) ? '✓' : ''}</span>{item}</button>
                ))}
              </div>
            </section>
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="settings-screen">
            <header className="settings-intro">
              <p className="section-kicker">Notificaciones</p>
              <h2>Recordatorios de comidas</h2>
              <p>Elige a qué hora quieres recibir cada aviso. Se repiten a diario y funcionan sin conexión.</p>
            </header>

            <div className="settings-reminder-list">
              {mealReminders.map(reminder => (
                <article className="settings-reminder-row" key={reminder.id}>
                  <div className="settings-reminder-heading">
                    <div>
                      <strong>{reminder.label}</strong>
                      <small>Todos los días</small>
                    </div>
                    <button
                      type="button"
                      className={`ios-switch ${reminder.enabled ? 'on' : ''}`}
                      role="switch"
                      aria-checked={reminder.enabled}
                      aria-label={`${reminder.enabled ? 'Desactivar' : 'Activar'} recordatorio de ${reminder.label.toLowerCase()}`}
                      onClick={() => void updateMealReminder(reminder.id, { enabled: !reminder.enabled })}
                    ><span /></button>
                  </div>
                  <label className="settings-time-row">
                    <span>Hora del aviso</span>
                    <input
                      type="time"
                      value={reminder.time}
                      onChange={event => void updateMealReminder(reminder.id, { time: event.target.value })}
                    />
                  </label>
                </article>
              ))}
            </div>

            <p className={`settings-notice ${mealReminderMessage.includes('No se pudieron') || mealReminderMessage.includes('Activa') ? 'warning' : ''}`} aria-live="polite">
              {mealReminderMessage || 'Al activar un aviso, Safari solicitará permiso para enviar notificaciones cuando la PWA sea compatible.'}
            </p>
            <p className="settings-footnote">Los avisos se programan en el iPhone. No necesitan Heroku, internet ni que la app esté abierta.</p>

            <section className="backup-card settings-backup-card">
              <p className="game-label">Respaldo</p>
              <button className="backup-button" onClick={() => {
                exportarRespaldo({ ...nutritionHistory, [todayKey]: completedFood })
                setBackupInfo(leerHistorial())
              }}>Exportar respaldo</button>
              <label className="backup-button">
                Importar respaldo
                <input type="file" accept="application/json,.json" onChange={event => event.target.files?.[0] && handleImportFile(event.target.files[0])} />
              </label>
              {backupMessage && <p className="backup-message">{backupMessage}</p>}
              {importPreview && (
                <div className="import-confirm">
                  <p>Este respaldo reemplazará el historial actual.</p>
                  <button onClick={confirmImport}>Confirmar importación</button>
                  <button onClick={() => setImportPreview(null)}>Cancelar</button>
                </div>
              )}
              <small>Último respaldo: {backupInfo.ultimoRespaldo || 'Nunca'}</small>
              {(!backupInfo.ultimoRespaldo || (backupAgeDays !== null && backupAgeDays >= 7)) && (
                <p className="backup-warning">Han pasado 7 días o no tienes respaldo reciente.</p>
              )}
            </section>
          </section>
        )}

        {activeTab === 'progress' && (
          <section className="progress-screen">
            <section className="progress-character">
              <PixelSprite route={progressRoute} stage={displayedStage} celebrating={sessionComplete} scale={2} />
              <div className="progress-character-info">
                <p className="section-kicker">Tu ruta</p>
                <strong>{progressRoute === 'sobrepeso' ? 'Sobrepeso' : 'Delgado'}</strong>
                <div className="stage-blocks" aria-label={`Etapa ${displayedStage + 1} de 4`}>
                  {Array.from({ length: 4 }, (_, index) => <span className={index <= displayedStage ? 'active' : ''} key={index} />)}
                </div>
                <small>Etapa {displayedStage + 1} de 4</small>
              </div>
            </section>

            <section className="progress-week">
              <p className="section-kicker">Semana actual</p>
              <div className="week-grid">
                {calendarWeekKeys.map((key, index) => {
                  const date = parseDateLocal(key)
                  const isToday = key === todayKey
                  const completedSession = completedSessions.find(session => session.startsWith(`${key}|`))
                  const completed = Boolean(completedSession)
                  const completedGroup = completedWorkoutDays[key]
                  return (
                    <div className={`week-day ${isToday ? 'today' : ''} ${completed ? 'done' : ''}`} key={key}>
                      <small>{['L', 'M', 'X', 'J', 'V', 'S', 'D'][index]}</small>
                      <strong>{date.getDate()}</strong>
                      <span>{completed ? '✓' : completedGroup ? '◆' : ''}</span>
                      {completedGroup && <em>{completedGroup === 'Pecho y hombros' ? 'Pecho' : completedGroup}</em>}
                    </div>
                  )
                })}
              </div>
              <strong className="week-completion">{calendarWeekCount} de 5 días completos</strong>
            </section>

            <section className="progress-measures">
              <p className="section-kicker">Medidas</p>
              <div className="measure-cards">
                <label className="measure-card">
                  <span>Peso</span><div><input aria-label="Peso actual" value={weight} onChange={event => setWeight(event.target.value)} /><small>kg</small></div>
                  <em>{weightDifference === 0 ? 'Sin cambios' : `${weightDifference > 0 ? '+' : ''}${weightDifference.toFixed(1)} kg desde el inicio`}</em>
                </label>
                <label className="measure-card">
                  <span>Cintura</span><div><input aria-label="Cintura actual" value={waist} onChange={event => setWaist(event.target.value)} /><small>cm</small></div>
                  <em>{waistDifference === 0 ? 'Sin cambios' : `${waistDifference > 0 ? '+' : ''}${waistDifference.toFixed(1)} cm desde el inicio`}</em>
                </label>
                <label className="measure-card">
                  <span>Altura</span><div><input aria-label="Altura actual" value={height} onChange={event => setHeight(event.target.value)} /><small>cm</small></div>
                  <em>Se usa para calcular el IMC</em>
                </label>
                <article className="measure-card">
                  <span>IMC</span><strong>{currentBmi.toFixed(2)}</strong>
                  <em>{bmiDifference === 0 ? 'Sin cambios' : `${bmiDifference > 0 ? '+' : ''}${bmiDifference.toFixed(2)} desde el inicio`}</em>
                </article>
              </div>
            </section>

            <section className="measurement-chart">
              <div className="chart-heading"><p className="section-kicker">Peso y cintura por semana</p><div><span><i className="weight-key" />Peso</span><span><i className="waist-key" />Cintura</span></div></div>
              {measurementEntries.length < 2 ? (
                <p className="chart-empty">Registra otra semana para ver tu avance</p>
              ) : (
                <svg className="chart-svg" viewBox="0 0 360 180" role="img" aria-label="Gráfica semanal de peso y cintura">
                  <line x1="20" y1="150" x2="340" y2="150" />
                  <line x1="20" y1="94" x2="340" y2="94" />
                  <line x1="20" y1="38" x2="340" y2="38" />
                  <polyline className="weight-line" points={weightChartPoints} />
                  <polyline className="waist-line" points={waistChartPoints} />
                  {measurementEntries.map(([weekKey, measurement], index) => (
                    <g key={weekKey}>
                      <circle className="weight-point" cx={chartX(index)} cy={chartY(measurement.weight)} r="4" />
                      <circle className="waist-point" cx={chartX(index)} cy={chartY(measurement.waist)} r="4" />
                      <text x={chartX(index)} y="172">S{Number(weekKey.replace('week-', '')) + 1}</text>
                    </g>
                  ))}
                </svg>
              )}
            </section>

            <button className="save-measurements" onClick={() => {
              const weekKey = `week-${Math.max(0, currentWeekIndex)}`
              setWeeklyMeasurements(current => ({ ...current, [weekKey]: { weight: parsedWeight, waist: parsedWaist } }))
              setMissionToast('MEDIDAS DE ESTA SEMANA GUARDADAS')
            }}>Guardar medidas de esta semana</button>

            <details className="progress-settings">
              <summary>Ajustes</summary>
              <p>Cambiar ruta del personaje</p>
              <div className="route-selector">
                <button className={progressRoute === 'sobrepeso' ? 'active' : ''} onClick={() => setPendingRoute('sobrepeso')}>Sobrepeso</button>
                <button className={progressRoute === 'delgado' ? 'active' : ''} onClick={() => setPendingRoute('delgado')}>Delgado</button>
              </div>
              {import.meta.env.DEV && (
                <div className="simulation-controls">
                  <p>Simular semana</p>
                  {[0, 3, 5].map(count => (
                    <button key={count} className={simulationCount === count ? 'active' : ''} onClick={() => setSimulationCount(count)}>{count} días</button>
                  ))}
                  <button onClick={() => setSimulationCount(null)}>Real</button>
                </div>
              )}
            </details>

            <div className="session-history">
              <strong>Historial reciente</strong>
              {completedSessions.length ? completedSessions.slice(-5).reverse().map(session => {
                const [date, group] = session.split('|')
                return <div key={session}><span>{date}</span><b>{group}</b><em>Completado</em></div>
              }) : <p>Aún no has completado un día.</p>}
            </div>
          </section>
        )}
      </main>

      {pendingRoute && (
        <div className="route-confirm-overlay" role="alertdialog" aria-modal="true" aria-label="Confirmar cambio de ruta">
          <section className="route-confirm-panel">
            <p className="section-kicker">Confirmar cambio</p>
            <h2>¿Cambiar a la ruta {pendingRoute === 'sobrepeso' ? 'Sobrepeso' : 'Delgado'}?</h2>
            <p>El cambio solo se aplicará cuando confirmes.</p>
            <div>
              <button onClick={() => setPendingRoute(null)}>Cancelar</button>
              <button onClick={() => {
                setProgressRoute(pendingRoute)
                setPendingRoute(null)
              }}>Confirmar ruta</button>
            </div>
          </section>
        </div>
      )}

      {missionToast && <div className={activeTab === 'inicio' ? 'mission-toast home-toast' : 'mission-toast game-number'}>{missionToast}</div>}

      {victorySummary && (
        <div className="victory-overlay" role="dialog" aria-modal="true" aria-label="Victoria de entrenamiento">
          <section className="victory-panel">
            <p className="game-label">RUTINA COMPLETADA</p>
            <h2>¡VICTORIA!</h2>
            <div className="victory-stats">
              <div><span>Ejercicios</span><strong>{victorySummary.exercises}</strong></div>
              <div><span>XP ganado</span><strong>+{victorySummary.xp}</strong></div>
              <div><span>Monedas</span><strong>◆ {victorySummary.coins}</strong></div>
              <div><span>Racha</span><strong>{victorySummary.streak} días</strong></div>
            </div>
            <button onClick={() => setVictorySummary(null)}>CONTINUAR</button>
          </section>
        </div>
      )}

      {demoExercise && (
        <div className="demo-sheet" role="dialog" aria-modal="true" aria-label={`Movimiento de ${demoExercise.name}`}>
          <div className="demo-backdrop" onClick={() => setDemoExercise(null)} />
          <section className="demo-panel">
            <header>
              <div>
                <p>Cómo realizar</p>
                <strong>{demoExercise.name}</strong>
              </div>
              <button aria-label="Cerrar demostración" onClick={() => setDemoExercise(null)}>×</button>
            </header>
            {demoExercise.demoFolder ? (
              <>
                <div className="demo-images">
                  <img src={`https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${demoExercise.demoFolder}/0.jpg`} alt="Posición inicial de ejercicio" />
                  <img src={`https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${demoExercise.demoFolder}/1.jpg`} alt="Posición final de ejercicio" />
                </div>
                <ol className="demo-tips">
                  {demoExercise.demoTips?.map(tip => <li key={tip}>{tip}</li>)}
                </ol>
              </>
            ) : (
              <p className="demo-empty">Demostración visual próxima.</p>
            )}
            <small className="demo-credit">Imágenes: free-exercise-db · las imágenes pueden requerir verificación con tu entrenador.</small>
          </section>
        </div>
      )}

      {timerVisible && (
        <div className="timer-overlay" role="dialog" aria-modal="true" aria-label="Temporizador de descanso">
          <button className="timer-close" onClick={() => { tactileFeedback(); setTimerRunning(false); setTimerVisible(false) }}>×</button>
          <p>{activeExerciseData.name}</p>
          <strong className={timerSeconds <= 10 ? 'urgent' : ''}>{formatTime(timerSeconds)}</strong>
          <div className="timer-adjustments" aria-label="Ajustar tiempo de descanso">
            <button type="button" onClick={() => adjustTimer(-15)} aria-label="Restar 15 segundos">−15 s</button>
            <button type="button" onClick={() => adjustTimer(15)} aria-label="Sumar 15 segundos">+15 s</button>
          </div>
          <div className="timer-progress" role="progressbar" aria-label="Avance del descanso" aria-valuemin={0} aria-valuemax={100} aria-valuenow={timerDurationSeconds > 0 ? Math.round((timerDurationSeconds - timerSeconds) / timerDurationSeconds * 100) : 100}>
            <span style={{ width: `${timerDurationSeconds > 0 ? Math.max(0, Math.min(100, (timerDurationSeconds - timerSeconds) / timerDurationSeconds * 100)) : 100}%` }} />
          </div>
          <div className="timer-cue-labels"><span>1/3</span><span>2/3</span><span>FIN</span></div>
          <div className="timer-actions">
            <button onClick={() => {
              tactileFeedback('medium')
              if (!timerRunning) resumeTimerAudio()
              setTimerRunning(current => !current)
            }}>{timerRunning ? 'Pausar' : 'Continuar'}</button>
            <button onClick={() => {
              tactileFeedback()
              setTimerDurationSeconds(activeExerciseData.rest)
              setTimerSeconds(activeExerciseData.rest)
              timerCuesPlayedRef.current = new Set()
              setTimerRunning(false)
            }}>Reiniciar</button>
          </div>
          <button className="timer-notification-button" onClick={enableTimerNotifications}>
            {notificationPermission === 'granted' ? 'Notificaciones permitidas' : 'Activar notificaciones'}
          </button>
          <p className="timer-notification-message">{timerNotificationMessage || 'En iPhone, bloquear la pantalla puede pausar la web y sus sonidos. Los avisos bloqueado requieren la app instalada, HTTPS y soporte del sistema.'}</p>
        </div>
      )}

      <nav className="bottom-nav" aria-label="Navegación principal">
        <button className={activeTab === 'inicio' ? 'active' : ''} onClick={() => { tactileFeedback(); setActiveTab('inicio') }}><span className="nav-icon"><NavIcon name="inicio" /></span><span className="nav-label">Inicio</span></button>
        <button className={activeTab === 'day' ? 'active' : ''} onClick={() => { tactileFeedback(); beginWorkout() }}><span className="nav-icon"><NavIcon name="entreno" /></span><span className="nav-label">Entreno</span></button>
        <button className={activeTab === 'nutrition' ? 'active' : ''} onClick={() => { tactileFeedback(); setActiveTab('nutrition') }}><span className="nav-icon"><NavIcon name="comidas" /></span><span className="nav-label">Comidas</span></button>
        <button className={activeTab === 'progress' ? 'active' : ''} onClick={() => { tactileFeedback(); setActiveTab('progress') }}><span className="nav-icon"><NavIcon name="medidas" /></span><span className="nav-label">Medidas</span></button>
        <button className={activeTab === 'settings' ? 'active' : ''} onClick={() => { tactileFeedback(); setActiveTab('settings') }}><span className="nav-icon"><NavIcon name="ajustes" /></span><span className="nav-label">Ajustes</span></button>
      </nav>
    </div>
  )
}

export default App
