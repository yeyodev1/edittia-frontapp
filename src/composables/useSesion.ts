import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { supabase } from '@/config/supabase'
import { useUserStore } from '@/stores/user'

/**
 * Toda la lógica de los formularios de acceso.
 *
 * Vive aquí y no en los .vue por la regla de las 300 líneas: los
 * componentes de auth se quedan con el marcado y el estado visual, y la
 * mecánica (llamadas, errores, redirecciones) se prueba sin montar nada.
 */
export function useSesion() {
  const router = useRouter()
  const userStore = useUserStore()

  const cargando = ref(false)
  const error = ref<string | null>(null)
  const aviso = ref<string | null>(null)

  async function entrar(email: string, password: string) {
    return ejecutar(async () => {
      const { error: fallo } = await supabase.auth.signInWithPassword({ email, password })
      if (fallo) throw fallo
      await router.push('/')
    })
  }

  async function registrar(email: string, password: string, nombre: string) {
    return ejecutar(async () => {
      const { data, error: fallo } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nombre } },
      })
      if (fallo) throw fallo

      // Con confirmación por correo activada no hay sesión todavía: el
      // usuario tiene que abrir el enlace que le llega. En local ese
      // correo cae en el buzón de captura de `supabase start` (:54324).
      if (!data.session) {
        aviso.value = 'Te enviamos un correo para confirmar tu cuenta.'
        return
      }
      await router.push('/')
    })
  }

  async function recuperar(email: string) {
    return ejecutar(async () => {
      const { error: fallo } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/nueva-clave`,
      })
      if (fallo) throw fallo
      aviso.value = 'Si esa cuenta existe, te llegará un correo para cambiar la clave.'
    })
  }

  async function salir() {
    await userStore.cerrarSesion()
    await router.push('/login')
  }

  async function ejecutar(accion: () => Promise<void>) {
    cargando.value = true
    error.value = null
    aviso.value = null
    try {
      await accion()
    } catch (fallo) {
      error.value = traducir(fallo)
    } finally {
      cargando.value = false
    }
  }

  return { cargando, error, aviso, entrar, registrar, recuperar, salir }
}

/**
 * Los mensajes de Supabase llegan en inglés y algunos filtran detalle que
 * no conviene mostrar (por ejemplo, si un correo existe o no).
 */
function traducir(fallo: unknown): string {
  const mensaje = fallo instanceof Error ? fallo.message : String(fallo)

  if (/Invalid login credentials/i.test(mensaje))
    return 'Correo o contraseña incorrectos.'
  if (/Email not confirmed/i.test(mensaje)) return 'Confirma tu correo antes de entrar.'
  if (/User already registered/i.test(mensaje))
    return 'Ya existe una cuenta con ese correo.'
  if (/Password should be/i.test(mensaje)) return 'La contraseña es demasiado corta.'
  if (/rate limit|too many/i.test(mensaje))
    return 'Demasiados intentos. Espera un momento.'

  return 'No pudimos completar la acción. Intenta de nuevo.'
}
