<script setup lang="ts">
import { ref } from 'vue'

import AuthCard from '@/components/auth/AuthCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { useSesion } from '@/composables/useSesion'

const nombre = ref('')
const email = ref('')
const password = ref('')
const { cargando, error, aviso, registrar } = useSesion()
</script>

<template>
  <AuthCard
    titulo="Crea tu cuenta"
    subtitulo="Empieza con tu primer video."
    :error="error"
    :aviso="aviso"
  >
    <form class="registro" @submit.prevent="registrar(email, password, nombre)">
      <BaseInput v-model="nombre" etiqueta="Nombre" autocomplete="name" requerido />
      <BaseInput
        v-model="email"
        etiqueta="Correo"
        tipo="email"
        autocomplete="email"
        requerido
      />
      <BaseInput
        v-model="password"
        etiqueta="Contraseña"
        tipo="password"
        autocomplete="new-password"
        ayuda="Mínimo 10 caracteres."
        requerido
      />

      <BaseButton tipo="submit" :cargando="cargando" ancho>Crear cuenta</BaseButton>
    </form>

    <template #pie>
      ¿Ya tienes cuenta?
      <RouterLink class="registro__enlace" to="/login">Entra</RouterLink>
    </template>
  </AuthCard>
</template>

<style lang="scss" scoped>
.registro {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  &__enlace {
    color: var(--acento);
    font-weight: 600;
  }
}
</style>
