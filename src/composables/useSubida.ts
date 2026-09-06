import Uppy from '@uppy/core'
import AwsS3 from '@uppy/aws-s3'
import { onBeforeUnmount, ref, shallowRef } from 'vue'

import { subidasService, type SubidaAbierta } from '@/services/subidas.service'
import type { Proyecto } from '@/types/proyecto'

/**
 * 64 MiB, el mismo `TAMANIO_PARTE_MINIMO` del backend.
 *
 * Tiene que coincidir exactamente: la API prefirma `ceil(tamaño / 64 MiB)`
 * URLs, así que si Uppy trocea con otro tamaño le faltan o le sobran URLs y
 * la subida muere a mitad. Por eso `abrir()` compara los dos valores y falla
 * ruidosamente si algún día divergen, en vez de dejar un bug intermitente.
 */
const TAMANIO_PARTE = 64 * 1024 * 1024

export const FORMATOS = [
  'video/mp4',
  'video/quicktime',
  'video/x-matroska',
  'video/webm',
  'video/x-msvideo',
  'video/mpeg',
]

export function useSubida(proyectoId: string) {
  const subiendo = ref(false)
  const progreso = ref(0)
  const error = ref<string | null>(null)
  const nombre = ref<string | null>(null)

  // shallowRef: Uppy es una instancia con estado interno propio; envolverla
  // en un proxy reactivo la rompe y no gana nada.
  const uppy = shallowRef<Uppy | null>(null)

  /** Lo que devolvió `abrir`, indexado para que `signPart` no vuelva a pedir. */
  let abierta: SubidaAbierta | null = null

  function crear(alTerminar: (proyecto: Proyecto) => void) {
    const instancia = new Uppy({
      autoProceed: true,
      restrictions: { maxNumberOfFiles: 1, allowedFileTypes: FORMATOS },
      // Se traducen los textos de Uppy en vez de reconocer sus mensajes en
      // inglés con expresiones regulares: cualquier cambio de redacción
      // suyo dejaría al usuario con el mensaje genérico y sin pista.
      locale: {
        // El español pluraliza igual que el inglés: singular en 1, plural en
        // todo lo demás. Uppy lo exige aunque ninguna de estas cadenas use
        // el plural hoy.
        pluralize: (n: number) => (n === 1 ? 0 : 1),
        strings: {
          youCanOnlyUploadFileTypes: 'Ese formato no se acepta. Sube un video.',
          noMoreFilesAllowed: 'Sube un solo video.',
          youCanOnlyUploadX: {
            0: 'Sube un solo video.',
            1: 'Sube un solo video.',
          },
          exceedsSize: 'El video pasa del tamaño máximo.',
          failedToUpload: 'No se pudo subir %{file}.',
          noInternetConnection: 'Sin conexión.',
        },
      },
    }).use(AwsS3, {
      shouldUseMultipart: true,
      getChunkSize: () => TAMANIO_PARTE,

      async createMultipartUpload(archivo) {
        abierta = await subidasService.abrir(proyectoId, {
          nombre: archivo.name ?? 'crudo',
          tipoMime: archivo.type,
          tamanio: archivo.size ?? 0,
        })

        if (abierta.tamanioParte !== TAMANIO_PARTE) {
          throw new Error(
            `El backend trocea en ${abierta.tamanioParte} y el front en ${TAMANIO_PARTE}`,
          )
        }

        return { uploadId: abierta.uploadId, key: abierta.ruta }
      },

      // Las URLs ya vienen todas de `createMultipartUpload`; aquí solo se
      // elige la que toca. Firmar de a una serían 80 llamadas para 5 GiB.
      signPart(_archivo, { partNumber }) {
        const parte = abierta?.partes.find((p) => p.numero === partNumber)
        if (!parte) throw new Error(`No hay URL firmada para la parte ${partNumber}`)
        return { url: parte.url, method: 'PUT' as const }
      },

      async completeMultipartUpload(_archivo, { uploadId, key, parts }) {
        const proyecto = await subidasService.completar(proyectoId, {
          uploadId,
          ruta: key,
          partes: parts.map((p) => ({
            numero: p.PartNumber!,
            etag: p.ETag!,
          })),
        })
        alTerminar(proyecto)
        return {}
      },

      async abortMultipartUpload(_archivo, { uploadId, key }) {
        // Uppy declara `uploadId` opcional porque el mismo tipo sirve para
        // subidas de una sola parte. Sin uploadId no hay multiparte abierta
        // que abortar, así que no hay nada que pedirle a la API.
        if (!uploadId) return
        await subidasService.abortar(proyectoId, { uploadId, ruta: key })
      },

      // No se reanudan subidas entre sesiones: el uploadId vive en memoria y
      // se pierde al recargar. Devolver [] hace que Uppy empiece de cero.
      listParts: () => [],
    })

    instancia.on('upload', () => {
      subiendo.value = true
      progreso.value = 0
      error.value = null
    })
    instancia.on('progress', (porcentaje) => {
      progreso.value = porcentaje
    })
    instancia.on('complete', () => {
      subiendo.value = false
      progreso.value = 100
    })
    instancia.on('error', (fallo) => {
      subiendo.value = false
      error.value = traducir(fallo)
    })
    instancia.on('restriction-failed', (_archivo, fallo) => {
      error.value = traducir(fallo)
    })

    uppy.value = instancia
    return instancia
  }

  function agregar(archivo: File, alTerminar: (proyecto: Proyecto) => void) {
    const instancia = uppy.value ?? crear(alTerminar)
    error.value = null
    nombre.value = archivo.name
    try {
      instancia.addFile({ name: archivo.name, type: archivo.type, data: archivo })
    } catch (fallo) {
      // addFile tira si el archivo no pasa las restricciones; el evento
      // `restriction-failed` ya puso el mensaje, así que aquí no se duplica.
      if (!error.value) error.value = traducir(fallo)
    }
  }

  function cancelar() {
    uppy.value?.cancelAll()
    subiendo.value = false
    progreso.value = 0
  }

  onBeforeUnmount(() => {
    // Sin esto, salir de la vista a mitad de subida deja las partes ya
    // escritas en R2 sin nadie que las aborte, y R2 las cobra.
    uppy.value?.cancelAll()
    uppy.value?.destroy()
  })

  return { subiendo, progreso, error, nombre, agregar, cancelar }
}

/**
 * Los mensajes de restricción ya vienen en español del `locale` de Uppy, así
 * que aquí solo hay que traducir lo que sube desde la API por axios, donde
 * `httpBase` rechaza con `{ status, message }`.
 */
function traducir(fallo: unknown): string {
  const { status, message } = (fallo ?? {}) as { status?: number; message?: string }

  if (status === 413) return 'El video pasa del tamaño máximo.'
  if (status === 409) return 'Este proyecto ya empezó a producirse; no admite otro crudo.'
  if (status === 422) return 'Ese formato de video no se acepta.'
  if (status === 403) return 'Esa subida no pertenece a este proyecto.'
  if (status === 401) return 'Tu sesión venció. Vuelve a entrar.'

  // Sin `status` es un error de Uppy, y su texto ya viene traducido arriba.
  if (!status && message) return message
  if (fallo instanceof Error && fallo.message) return fallo.message

  return 'No se pudo subir el video. Intenta de nuevo.'
}
