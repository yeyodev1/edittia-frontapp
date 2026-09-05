<script setup lang="ts">
import { ref } from 'vue'

import AuthCard from '@/components/auth/AuthCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import { useSesion } from '@/composables/useSesion'

const email = ref('')
const password = ref('')
const { cargando, error, aviso, entrar, recuperar } = useSesion()
</script>

<template>
  <AuthCard
    titulo="Entra a tu cuenta"
    subtitulo="Sube tus crudos y deja que el agente arme el video."
    icono="arrow-right-to-bracket"
    :error="error"
    :aviso="aviso"
  >
    <form class="acceso" @submit.prevent="entrar(email, password)">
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
        autocomplete="current-password"
        requerido
      />

      <BaseButton tipo="submit" :cargando="cargando" icono-final="arrow-right" ancho>
        Entrar
      </BaseButton>

      <BaseButton
        variante="texto"
        icono="circle-question"
        :deshabilitado="!email"
        @click="recuperar(email)"
      >
        Olvidé mi contraseña
      </BaseButton>
    </form>

    <template #pie>
      <span class="acceso__pie">
        <BaseIcon nombre="user-plus" />
        ¿No tienes cuenta?
        <RouterLink class="acceso__enlace" to="/registro">Crea una</RouterLink>
      </span>
    </template>
  </AuthCard>
</template>

<style lang="scss" scoped>
.acceso {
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
