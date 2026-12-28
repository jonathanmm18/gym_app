export type PlanDia = {
  temporada: number
  plan: string
  alimentacion: boolean
  ejercicios: Array<{ nombre: string; hecho: boolean; peso_kg: number }>
}

export type RespaldoPlan = {
  version: 1
  perfil: Record<string, unknown> & {
    pesoKg?: number
    cinturaCm?: number
    alturaCm?: number
    bmi?: number
  }
  personaje: Record<string, unknown>
  logros: Array<{ id: string; fecha: string }>
  planes: string[]
  dias: Record<string, PlanDia>
  medidas: Array<{ fecha: string; peso_kg: number; cintura_cm: number }>
  nutricion?: Record<string, string[]>
  ultimoRespaldo?: string
}

const STORAGE_KEY = 'plan2026_historial'

export function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function respaldoInicial(): RespaldoPlan {
  return {
    version: 1,
    perfil: {},
    personaje: {},
    logros: [],
    planes: [],
    dias: {},
    medidas: [],
    nutricion: {},
  }
}

export function leerHistorial(): RespaldoPlan {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return respaldoInicial()
    const parsed = JSON.parse(stored)
    return validarRespaldo(parsed) ? parsed : respaldoInicial()
  } catch {
    return respaldoInicial()
  }
}

export function guardarHistorial(data: RespaldoPlan) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function actualizarHistorial(patch: Partial<RespaldoPlan>): RespaldoPlan {
  const current = leerHistorial()
  const updated: RespaldoPlan = { ...current, ...patch, version: 1 as const }
  guardarHistorial(updated)
  return updated
}

export function validarRespaldo(value: unknown): value is RespaldoPlan {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<RespaldoPlan>
  if (data.version !== 1) return false
  if (!data.perfil || typeof data.perfil !== 'object') return false
  if (!data.personaje || typeof data.personaje !== 'object') return false
  if (!Array.isArray(data.logros) || !Array.isArray(data.planes) || !data.dias || typeof data.dias !== 'object' || !Array.isArray(data.medidas)) return false

  const perfil = data.perfil as Record<string, unknown>
  const medidasPerfilValidas = ['pesoKg', 'cinturaCm', 'alturaCm', 'bmi'].every(key => {
    const item = perfil[key]
    return item === undefined || (typeof item === 'number' && Number.isFinite(item) && item > 0)
  })

  const nutricionValida = data.nutricion === undefined || (
    typeof data.nutricion === 'object'
    && data.nutricion !== null
    && !Array.isArray(data.nutricion)
    && Object.entries(data.nutricion).every(([fecha, alimentos]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(fecha)
      && Array.isArray(alimentos)
      && alimentos.every(alimento => typeof alimento === 'string')
    )
  )

  const diasValidos = Object.entries(data.dias).every(([fecha, dia]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !dia || typeof dia !== 'object') return false
    const item = dia as PlanDia
    return typeof item.temporada === 'number'
      && typeof item.plan === 'string'
      && typeof item.alimentacion === 'boolean'
      && Array.isArray(item.ejercicios)
      && item.ejercicios.every(ejercicio => typeof ejercicio.nombre === 'string' && typeof ejercicio.hecho === 'boolean' && typeof ejercicio.peso_kg === 'number')
  })

  const logrosValidos = data.logros.every(logro => typeof logro.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(logro.fecha))
  const medidasValidas = data.medidas.every(medida => /^\d{4}-\d{2}-\d{2}$/.test(medida.fecha) && typeof medida.peso_kg === 'number' && typeof medida.cintura_cm === 'number')

  return medidasPerfilValidas && nutricionValida && diasValidos && logrosValidos && medidasValidas
}

export function exportarRespaldo(nutricion: Record<string, string[]>) {
  const data = leerHistorial()
  data.nutricion = nutricion
  data.ultimoRespaldo = localDateKey()
  guardarHistorial(data)
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `plan-respaldo-${localDateKey()}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function leerArchivoRespaldo(file: File): Promise<RespaldoPlan> {
  const text = await file.text()
  const parsed = JSON.parse(text)
  if (!validarRespaldo(parsed)) throw new Error('Formato de respaldo inválido')
  return parsed
}
