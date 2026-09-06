import APIBase from '@/services/httpBase'
import type { Proyecto } from '@/types/proyecto'

interface Sobre<T> {
  data: T
}

export interface ParteFirmada {
  numero: number
  url: string
}

export interface SubidaAbierta {
  uploadId: string
  /** Ruta en el bucket. Uppy la llama `key`. */
  ruta: string
  partes: ParteFirmada[]
  tamanioParte: number
}

export interface ParteCompletada {
  numero: number
  etag: string
}

class SubidasService extends APIBase {
  /** Devuelve el uploadId y TODAS las URLs de parte en una sola respuesta. */
  async abrir(
    proyectoId: string,
    datos: { nombre: string; tipoMime: string; tamanio: number },
  ): Promise<SubidaAbierta> {
    const respuesta = await this.post<Sobre<SubidaAbierta>>(
      `proyectos/${proyectoId}/subida`,
      datos,
    )
    return respuesta.data.data
  }

  async completar(
    proyectoId: string,
    datos: { uploadId: string; ruta: string; partes: ParteCompletada[] },
  ): Promise<Proyecto> {
    const respuesta = await this.post<Sobre<Proyecto>>(
      `proyectos/${proyectoId}/subida/completar`,
      datos,
    )
    return respuesta.data.data
  }

  async abortar(
    proyectoId: string,
    datos: { uploadId: string; ruta: string },
  ): Promise<void> {
    // `delete` de APIBase no manda cuerpo, y aquí hace falta: la ruta y el
    // uploadId son lo único que identifica la subida a abortar.
    await this.delete<void>(`proyectos/${proyectoId}/subida`, undefined, {
      data: datos,
    })
  }
}

export const subidasService = new SubidasService()
