import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { useUserStore } from '@/stores/user'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'Proyectos',
    component: () => import('@/views/ProyectosView.vue'),
    meta: { title: 'Tus proyectos', requiresAuth: true },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: 'Entrar', soloInvitados: true },
  },
  {
    path: '/registro',
    name: 'Registro',
    component: () => import('@/views/RegistroView.vue'),
    meta: { title: 'Crear cuenta', soloInvitados: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { left: 0, top: 0, behavior: 'smooth' }
  },
})

/**
 * Guardia de sesión.
 *
 * Antes leía `localStorage.access_token` directamente, lo que traía dos
 * problemas: aceptaba un token vencido como válido, y redirigía a `/login`
 * cuando esa ruta ni siquiera existía.
 *
 * Ahora consulta el store, que refleja la sesión real de Supabase, y espera
 * a `hydrate()` en el primer arranque para no rebotar al usuario a login
 * mientras el token todavía se está restaurando.
 */
router.beforeEach(async (to) => {
  const userStore = useUserStore()

  if (!userStore.listo) {
    await userStore.hydrate()
  }

  if (to.meta.requiresAuth && !userStore.isAuthenticated) {
    return { path: '/login', replace: true }
  }

  if (to.meta.soloInvitados && userStore.isAuthenticated) {
    return { path: '/', replace: true }
  }

  return true
})

router.afterEach((to) => {
  const titulo = to.meta.title as string | undefined
  document.title = titulo ? `${titulo} · edittIA` : 'edittIA'
})

export default router
