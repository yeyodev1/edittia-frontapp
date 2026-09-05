<script setup lang="ts">
import { ref } from 'vue'

import AuthCard from '@/components/auth/AuthCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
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
    icono="user-plus"
    :error="error"
    :aviso="aviso"
  >
    <form class="registro" @submit.prevent="registrar(email, password, nombre)">
      <BaseInput
        v-model="nombre"
        etiqueta="Nombre"
        icono="user"
        marcador="Cómo te llamamos"
        autocomplete="name"
        requerido
      />
      <BaseInput
        v-model="email"
        etiqueta="Correo"
        tipo="email"
        icono="envelope"
        marcador="tu@correo.com"
        autocomplete="email"
        requerido
      />
      <BaseInput
        v-model="password"
        etiqueta="Contraseña"
        tipo="password"
        icono="lock"
        marcador="••••••••"
        autocomplete="new-password"
        ayuda="Mínimo 10 caracteres."
        requerido
      />

      <BaseButton tipo="submit" :cargando="cargando" icono-final="arrow-right" ancho>
        Crear cuenta
      </BaseButton>
    </form>

    <template #pie>
      <span class="registro__pie">
        <BaseIcon nombre="arrow-right-to-bracket" />
        ¿Ya tienes cuenta?
        <RouterLink class="registro__enlace" to="/login">Entra</RouterLink>
      </span>
    </template>
  </AuthCard>
</template>

<style lang="scss" scoped>
.registro {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  &__pie {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  &__enlace {
    color: var(--acento);
    font-weight: 600;

    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
