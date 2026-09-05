import APIBase from '@/services/httpBase'
import type {
  ActualizarProyecto,
  CrearProyecto,
  FiltrosProyectos,
  Proyecto,
} from '@/types/proyecto'

/** Toda respuesta exitosa de la API viene envuelta en `{ data }`. */
interface Sobre<T> {
  data: T
}

class ProyectosService extends APIBase {
  async listar(filtros: FiltrosProyectos = {}): Promise<Proyecto[]> {
    const respuesta = await this.get<Sobre<Proyecto[]>>('proyectos', undefined, {
      params: filtros,
    })
    return respuesta.data.data
  }

  async obtener(id: string): Promise<Proyecto> {
    const respuesta = await this.get<Sobre<Proyecto>>(`proyectos/${id}`)
    return respuesta.data.data
  }

  async crear(datos: CrearProyecto = {}): Promise<Proyecto> {
    const respuesta = await this.post<Sobre<Proyecto>>('proyectos', datos)
    return respuesta.data.data
  }

  async actualizar(id: string, cambios: ActualizarProyecto): Promise<Proyecto> {
    const respuesta = await this.patch<Sobre<Proyecto>>(`proyectos/${id}`, cambios)
    return respuesta.data.data
  }

  async borrar(id: string): Promise<void> {
    await this.delete<void>(`proyectos/${id}`)
  }
}

export const proyectosService = new ProyectosService()
