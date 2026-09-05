<script setup lang="ts">
import { ref } from 'vue'

import AuthCard from '@/components/auth/AuthCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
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
    :error="error"
    :aviso="aviso"
  >
    <form class="acceso" @submit.prevent="entrar(email, password)">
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
        autocomplete="current-password"
        requerido
      />

      <BaseButton tipo="submit" :cargando="cargando" ancho>Entrar</BaseButton>

      <BaseButton variante="texto" :deshabilitado="!email" @click="recuperar(email)">
        Olvidé mi contraseña
      </BaseButton>
    </form>

    <template #pie>
      ¿No tienes cuenta?
      <RouterLink class="acceso__enlace" to="/registro">Crea una</RouterLink>
    </template>
  </AuthCard>
</template>

<style lang="scss" scoped>
.acceso {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  &__enlace {
    color: var(--acento);
    font-weight: 600;
  }
}
</style>
