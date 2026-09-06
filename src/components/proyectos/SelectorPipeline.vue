<script setup lang="ts">
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { ETIQUETA_PIPELINE, ICONO_PIPELINE } from '@/types/proyecto'
import type { PipelineTipo } from '@/types/proyecto'

/**
 * Elige qué se va a producir con el crudo.
 *
 * Solo se monta en 'borrador'. Con la producción empezada la API responde
 * 409, porque los artifacts ya escritos pertenecen al pipeline anterior; la
 * tarjeta enseña el valor como texto en su lugar.
 */
defineProps<{ valor: PipelineTipo | null }>()
defineEmits<{ elegir: [pipeline: PipelineTipo] }>()
</script>

<template>
  <label class="pipeline">
    <BaseIcon
      class="pipeline__icono"
      :nombre="valor ? ICONO_PIPELINE[valor] : 'layer-group'"
    />
    <select
      class="pipeline__control"
      :value="valor ?? ''"
      aria-label="Tipo de producción"
      @change="
        $emit('elegir', ($event.target as HTMLSelectElement).value as PipelineTipo)
      "
    >
      <option value="" disabled>Elige qué producir…</option>
      <option v-for="(texto, clave) in ETIQUETA_PIPELINE" :key="clave" :value="clave">
        {{ texto }}
      </option>
    </select>
  </label>
</template>

<style lang="scss" scoped>
.pipeline {
  position: relative;
  display: flex;
  align-items: center;

  &__icono {
    position: absolute;
    left: 0.65rem;
    color: var(--texto-suave);
    pointer-events: none;
  }

  &__control {
    width: 100%;
    min-height: 38px;
    padding: 0 0.5rem 0 2.1rem;
    background-color: var(--fondo);
    border: 1px solid var(--borde-fuerte);
    border-radius: var(--radio-chico);
    color: var(--texto);
    font-family: var(--fuente-principal);
    font-size: 0.9rem;
    cursor: pointer;
  }
}
</style>
