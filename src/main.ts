import { bind } from 'cuelume'
import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import { supabase } from './config/supabase'
import router from './router'
import { useUserStore } from './stores/user'
import '@/styles/global.scss'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

const userStore = useUserStore(pinia)

// Supabase avisa de login, logout y de cada refresco de token. Sin esto el
// store se desincroniza en cuanto el token se renueva y `httpBase` acaba
// mandando uno vencido.
supabase.auth.onAuthStateChange((_evento, sesion) => {
  userStore.sincronizar(sesion)
})

// `httpBase.ts` emite este evento al recibir un 401 y hasta ahora nadie lo
// escuchaba, así que una sesión caducada dejaba la interfaz colgada.
window.addEventListener('auth:token-expired', () => {
  userStore.clear()
  router.push('/login')
})

// Sonidos de interfaz: conecta los atributos data-cuelume-* del marcado.
bind()

app.mount('#app')
