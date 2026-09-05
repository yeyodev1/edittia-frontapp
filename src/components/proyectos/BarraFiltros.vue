<script setup lang="ts">
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { ESTADOS, ETIQUETA_ESTADO, ICONO_ESTADO } from '@/types/proyecto'
import type { ProyectoEstado } from '@/types/proyecto'

defineProps<{ activo: ProyectoEstado | null }>()
defineEmits<{ filtrar: [estado: ProyectoEstado | null] }>()
</script>

<template>
  <!-- `role="group"` y no una lista de radios: son botones que recargan la
       lista contra la API, no un campo de formulario que se envíe. -->
  <div class="filtros" role="group" aria-label="Filtrar por estado">
    <button
      class="filtros__chip"
      :class="{ 'filtros__chip--activo': activo === null }"
      :aria-pressed="activo === null"
      type="button"
      @click="$emit('filtrar', null)"
    >
      <BaseIcon nombre="layer-group" />
      Todos
    </button>

    <button
      v-for="estado in ESTADOS"
      :key="estado"
      class="filtros__chip"
      :class="{ 'filtros__chip--activo': activo === estado }"
      :aria-pressed="activo === estado"
      type="button"
      @click="$emit('filtrar', estado)"
    >
      <BaseIcon :nombre="ICONO_ESTADO[estado]" />
      {{ ETIQUETA_ESTADO[estado] }}
    </button>
  </div>
</template>

<style lang="scss" scoped>
.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;

  &__chip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 34px;
    padding: 0 0.7rem;
    background-color: var(--fondo-elevado);
    border: 1px solid var(--borde);
    border-radius: 999px;
    color: var(--texto-suave);
    font-family: var(--fuente-principal);
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    transition:
      background-color 0.15s ease,
      border-color 0.15s ease,
      color 0.15s ease;

    &:hover {
      border-color: var(--borde-fuerte);
      color: var(--texto);
    }

    &--activo {
      background-color: var(--acento);
      border-color: var(--acento);
      color: var(--acento-contraste);

      &:hover {
        color: var(--acento-contraste);
      }
    }
  }
}
</style>
