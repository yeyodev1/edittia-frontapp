import { computed, ref } from 'vue'

import { proyectosService } from '@/services/proyectos.service'
import type {
  ActualizarProyecto,
  CrearProyecto,
  Proyecto,
  ProyectoEstado,
} from '@/types/proyecto'

/** Igual al `limite` por defecto de la API. Sirve para saber si hay más. */
const POR_PAGINA = 20

/**
 * Estado de la lista de proyectos.
 *
 * Vive en un composable y no en un store de Pinia porque no hay dos
 * pantallas que necesiten la misma lista: es estado de una vista. El store
 * de `user` sí es global porque el guard del router lo consulta.
 */
export function useProyectos() {
  const proyectos = ref<Proyecto[]>([])
  const cargando = ref(false)
  const cargandoMas = ref(false)
  const error = ref<string | null>(null)
  const hayMas = ref(false)
  /** `null` es "todos". Lo resuelve la API, no un filter en memoria: filtrar
   *  aquí solo escondería filas de la página ya traída. */
  const filtroEstado = ref<ProyectoEstado | null>(null)

  const vacio = computed(() => !cargando.value && proyectos.value.length === 0)

  async function cargar() {
    cargando.value = true
    error.value = null
    try {
      const pagina = await proyectosService.listar({
        limite: POR_PAGINA,
        ...(filtroEstado.value ? { estado: filtroEstado.value } : {}),
      })
      proyectos.value = pagina
      hayMas.value = pagina.length === POR_PAGINA
    } catch (fallo) {
      error.value = traducir(fallo)
    } finally {
      cargando.value = false
    }
  }

  async function filtrarPor(estado: ProyectoEstado | null) {
    if (estado === filtroEstado.value) return
    filtroEstado.value = estado
    await cargar()
  }

  /**
   * Paginación por cursor: se pide lo anterior al `created_at` del último
   * que ya tenemos. Con offset, crear un proyecto mientras paginas te
   * repetiría una fila en la página siguiente.
   */
  async function cargarMas() {
    const ultimo = proyectos.value.at(-1)
    if (!ultimo || cargandoMas.value) return

    cargandoMas.value = true
    error.value = null
    try {
      const pagina = await proyectosService.listar({
        limite: POR_PAGINA,
        cursor: ultimo.created_at,
        ...(filtroEstado.value ? { estado: filtroEstado.value } : {}),
      })
      proyectos.value = [...proyectos.value, ...pagina]
      hayMas.value = pagina.length === POR_PAGINA
    } catch (fallo) {
      error.value = traducir(fallo)
    } finally {
      cargandoMas.value = false
    }
  }

  async function crear(datos: CrearProyecto = {}) {
    error.value = null
    try {
      const proyecto = await proyectosService.crear(datos)
      // Se antepone porque la lista va por `created_at desc`.
      proyectos.value = [proyecto, ...proyectos.value]
      return proyecto
    } catch (fallo) {
      error.value = traducir(fallo)
    }
  }

  async function actualizar(id: string, cambios: ActualizarProyecto) {
    error.value = null
    try {
      const actualizado = await proyectosService.actualizar(id, cambios)
      proyectos.value = proyectos.value.map((p) => (p.id === id ? actualizado : p))
      return actualizado
    } catch (fallo) {
      error.value = traducir(fallo)
    }
  }

  /**
   * Mete en la lista una fila que la API ya devolvió, sin volver a pedirla.
   * La usa la subida: al completar, el backend responde con el proyecto
   * actualizado y recargar la lista entera sería una llamada de más.
   */
  function reemplazar(proyecto: Proyecto) {
    proyectos.value = proyectos.value.map((p) => (p.id === proyecto.id ? proyecto : p))
  }

  async function borrar(id: string) {
    error.value = null
    const respaldo = proyectos.value
    // Optimista: la tarjeta desaparece al instante y vuelve si la API falla.
    proyectos.value = proyectos.value.filter((p) => p.id !== id)
    try {
      await proyectosService.borrar(id)
    } catch (fallo) {
      proyectos.value = respaldo
      error.value = traducir(fallo)
    }
  }

  return {
    proyectos,
    cargando,
    cargandoMas,
    error,
    hayMas,
    vacio,
    filtroEstado,
    cargar,
    cargarMas,
    filtrarPor,
    crear,
    actualizar,
    reemplazar,
    borrar,
  }
}

/**
 * `httpBase` rechaza con `{ status, message }`, donde `message` es el que
 * mandó la API. Los 409 y 422 se muestran tal cual porque están escritos
 * para el usuario; el resto se generaliza para no filtrar detalle interno.
 */
function traducir(fallo: unknown): string {
  const { status, message } = (fallo ?? {}) as { status?: number; message?: string }

  if (status === 409 || status === 404) return message ?? 'No se pudo completar.'
  if (status === 422) return 'Revisa los datos: hay algo que no cuadra.'
  if (status === 401) return 'Tu sesión venció. Vuelve a entrar.'

  return 'No pudimos hablar con el servidor. Intenta de nuevo.'
}
