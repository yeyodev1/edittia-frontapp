<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import { useSesion } from '@/composables/useSesion'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const { salir } = useSesion()
</script>

<template>
  <div class="inicio">
    <h1 class="inicio__titulo">Hola, {{ userStore.name ?? 'de nuevo' }}</h1>
    <p class="inicio__texto">Aquí van a vivir tus proyectos.</p>
    <BaseButton variante="secundario" @click="salir">Cerrar sesión</BaseButton>
  </div>
</template>

<style lang="scss" scoped>
/* Los colores salen de las custom properties, nunca de las variables de
   Sass: es lo que hace que el tema oscuro funcione de verdad. */
.inicio {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  min-height: 100vh;
  padding: 1.5rem;

  &__titulo {
    font-size: clamp(1.75rem, 5vw, 2.5rem);
    font-weight: 700;
    color: var(--acento);
    text-align: center;
  }

  &__texto {
    font-size: 1.05rem;
    color: var(--texto-suave);
  }
}
</style>
