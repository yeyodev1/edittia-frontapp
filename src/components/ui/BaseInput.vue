<script setup lang="ts">
import { useId } from 'vue'

defineProps<{
  etiqueta: string
  tipo?: string
  autocomplete?: string
  requerido?: boolean
  ayuda?: string
}>()

const valor = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <div class="campo">
    <label class="campo__etiqueta" :for="id">{{ etiqueta }}</label>
    <input
      :id="id"
      v-model="valor"
      class="campo__control"
      :type="tipo ?? 'text'"
      :autocomplete="autocomplete"
      :required="requerido"
      :aria-describedby="ayuda ? `${id}-ayuda` : undefined"
    />
    <p v-if="ayuda" :id="`${id}-ayuda`" class="campo__ayuda">{{ ayuda }}</p>
  </div>
</template>

<style lang="scss" scoped>
.campo {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;

  &__etiqueta {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--texto);
  }

  &__control {
    min-height: 44px;
    padding: 0 0.75rem;
    background-color: var(--fondo);
    border: 1px solid var(--borde-fuerte);
    border-radius: var(--radio-chico);
    color: var(--texto);
    font-family: var(--fuente-principal);
    font-size: 0.95rem;

    &:focus {
      border-color: var(--acento);
    }
  }

  &__ayuda {
    font-size: 0.8rem;
    color: var(--texto-suave);
  }
}
</style>
