import { readonly, ref } from 'vue'

/**
 * Los valores quedan en inglés a propósito, contra la regla general del
 * proyecto: `data-theme="light|dark"` y `color-scheme` son convención de la
 * plataforma web, no dominio nuestro. Lo que sí va en español es todo lo que
 * escribimos nosotros: `useTema`, `alternar`, `CLAVE`.
 */
export type Tema = 'light' | 'dark'

const CLAVE = 'tema'

/** Cuánto dura el fundido entre temas. Debe coincidir con global.scss. */
const DURACION_MS = 280

/**
 * Estado a nivel de módulo, no dentro de la función: el interruptor puede
 * estar montado en varias vistas a la vez y todas tienen que reflejar el
 * mismo tema. Se inicializa leyendo el atributo que ya dejó el script en
 * línea de `index.html`, así el estado de Vue nace de acuerdo con el DOM.
 */
const tema = ref<Tema>(leerDelDom())

function leerDelDom(): Tema {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

export function useTema() {
  function aplicar(nuevo: Tema) {
    if (nuevo === tema.value) return

    // La transición se enciende solo mientras dura el cambio. Dejarla puesta
    // siempre haría que cualquier :hover de la app arrastrara un fundido de
    // 280ms que nadie pidió.
    const raiz = document.documentElement
    raiz.classList.add('tema-cambiando')

    tema.value = nuevo
    raiz.setAttribute('data-theme', nuevo)

    try {
      localStorage.setItem(CLAVE, nuevo)
    } catch {
      // Incógnito o almacenamiento bloqueado: el tema vale para esta
      // pestaña, solo no sobrevive a un refresco.
    }

    window.setTimeout(() => raiz.classList.remove('tema-cambiando'), DURACION_MS)
  }

  function alternar() {
    aplicar(tema.value === 'dark' ? 'light' : 'dark')
  }

  return { tema: readonly(tema), aplicar, alternar }
}
