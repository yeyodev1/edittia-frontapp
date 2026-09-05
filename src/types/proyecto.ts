/**
 * Espejo de `public.proyectos` en Supabase. Los nombres no se traducen al
 * cruzar de capa: el esquema está en español y la API responde tal cual.
 *
 * Se escribe a mano en vez de generarse: el front no debería conocer el
 * esquema entero de la base, solo la forma que la API le entrega.
 */
export type PipelineTipo = 'clips-sociales' | 'explicativo'

export type ProyectoEstado = 'borrador' | 'trabajando' | 'esperando' | 'listo' | 'error'

export interface Proyecto {
  id: string
  user_id: string
  nombre: string
  pipeline: PipelineTipo | null
  etapa: string | null
  estado: ProyectoEstado
  claude_session_id: string | null
  fuente_path: string | null
  video_path: string | null
  costo_usd: number
  created_at: string
  updated_at: string
}

export interface CrearProyecto {
  nombre?: string
  pipeline?: PipelineTipo
}

/** Lo único que el usuario puede editar; el resto lo mueve el pipeline. */
export interface ActualizarProyecto {
  nombre?: string
  pipeline?: PipelineTipo
}

export interface FiltrosProyectos {
  estado?: ProyectoEstado
  limite?: number
  /** `created_at` del último proyecto de la página anterior. */
  cursor?: string
}

export const ETIQUETA_ESTADO: Record<ProyectoEstado, string> = {
  borrador: 'Borrador',
  trabajando: 'Produciendo',
  esperando: 'Te espera',
  listo: 'Listo',
  error: 'Con error',
}

export const ETIQUETA_PIPELINE: Record<PipelineTipo, string> = {
  'clips-sociales': 'Clips sociales',
  explicativo: 'Explicativo',
}

/**
 * Iconos de Font Awesome (sin el prefijo `fa-`) por estado y por pipeline.
 *
 * Viven junto a las etiquetas y no dentro del componente porque son parte de
 * cómo se lee el dominio: el mismo estado tiene que verse igual en la tarjeta,
 * en el filtro y en cualquier vista que venga después.
 */
export const ICONO_ESTADO: Record<ProyectoEstado, string> = {
  borrador: 'file-pen',
  trabajando: 'spinner',
  esperando: 'hourglass-half',
  listo: 'circle-check',
  error: 'triangle-exclamation',
}

export const ICONO_PIPELINE: Record<PipelineTipo, string> = {
  'clips-sociales': 'scissors',
  explicativo: 'chalkboard-user',
}

/** Orden de los filtros de la barra. `null` es "todos". */
export const ESTADOS: readonly ProyectoEstado[] = [
  'borrador',
  'trabajando',
  'esperando',
  'listo',
  'error',
]
