import { defineStore } from 'pinia'

import { supabase } from '@/config/supabase'

export interface UserState {
  id: string | null
  name: string | null
  email: string | null
  isAuthenticated: boolean
  /** false hasta que se resolvió la sesión inicial. Evita parpadeos. */
  listo: boolean
}

/**
 * Estado de sesión.
 *
 * La fuente de verdad es Supabase, no localStorage: `supabase-js` guarda y
 * refresca el token solo. Este store es la proyección de esa sesión para la
 * interfaz, sincronizada por `onAuthStateChange` desde `main.ts`.
 *
 * Se conserva `access_token` en localStorage porque `services/httpBase.ts`
 * lo lee de ahí en cada request; `sincronizar()` es lo que mantiene esa
 * copia al día.
 */
export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    id: null,
    name: null,
    email: null,
    isAuthenticated: false,
    listo: false,
  }),

  actions: {
    /** Lee la sesión actual de Supabase y la refleja aquí. */
    async hydrate() {
      const { data } = await supabase.auth.getSession()
      this.sincronizar(data.session)
      this.listo = true
    },

    sincronizar(sesion: { access_token: string; user: unknown } | null) {
      if (!sesion) return this.clear()

      const usuario = sesion.user as {
        id: string
        email?: string
        user_metadata?: { nombre?: string }
      }

      this.id = usuario.id
      this.email = usuario.email ?? null
      this.name = usuario.user_metadata?.nombre ?? null
      this.isAuthenticated = true

      try {
        localStorage.setItem('access_token', sesion.access_token)
        localStorage.setItem('user_id', usuario.id)
      } catch {
        // Modo incógnito o almacenamiento bloqueado: la sesión sigue viva
        // en memoria, solo no sobrevive a un refresco de página.
      }
    },

    async cerrarSesion() {
      await supabase.auth.signOut()
      this.clear()
    },

    clear() {
      this.id = null
      this.name = null
      this.email = null
      this.isAuthenticated = false

      try {
        localStorage.removeItem('access_token')
        localStorage.removeItem('user_id')
      } catch {
        // Ver nota en sincronizar().
      }
    },
  },
})
