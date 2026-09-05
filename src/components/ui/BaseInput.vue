<script setup lang="ts">
import { computed, ref, useId } from 'vue'

import BaseIcon from '@/components/ui/BaseIcon.vue'

const props = defineProps<{
  etiqueta: string
  tipo?: string
  autocomplete?: string
  requerido?: boolean
  ayuda?: string
  /** Nombre de icono de Font Awesome, sin el prefijo `fa-`. */
  icono?: string
  marcador?: string
}>()

const valor = defineModel<string>({ required: true })
const id = useId()

// El ojo solo aparece si el campo es de contraseña. Se guarda aparte del
// `tipo` para no perder cuál era el original al alternar.
const revelado = ref(false)
const esClave = computed(() => props.tipo === 'password')
const tipoEfectivo = computed(() =>
  esClave.value && revelado.value ? 'text' : (props.tipo ?? 'text'),
)
</script>

<template>
  <div class="campo">
    <label class="campo__etiqueta" :for="id">{{ etiqueta }}</label>

    <div class="campo__caja">
      <BaseIcon v-if="icono" class="campo__icono" :nombre="icono" />
      <input
        :id="id"
        v-model="valor"
        class="campo__control"
        :class="{
          'campo__control--con-icono': icono,
          'campo__control--con-ojo': esClave,
        }"
        :type="tipoEfectivo"
        :autocomplete="autocomplete"
        :placeholder="marcador"
        :required="requerido"
        :aria-describedby="ayuda ? `${id}-ayuda` : undefined"
      />
      <button
        v-if="esClave"
        class="campo__ojo"
        type="button"
        :aria-label="revelado ? 'Ocultar contraseña' : 'Mostrar contraseña'"
        :aria-pressed="revelado"
        @click="revelado = !revelado"
      >
        <BaseIcon :nombre="revelado ? 'eye-slash' : 'eye'" />
      </button>
    </div>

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

  &__caja {
    position: relative;
    display: flex;
    align-items: center;
  }

  &__icono {
    position: absolute;
    left: 0.8rem;
    color: var(--texto-suave);
    pointer-events: none;
  }

  &__control {
    width: 100%;
    min-height: 46px;
    padding: 0 0.85rem;
    background-color: var(--fondo);
    border: 1px solid var(--borde-fuerte);
    border-radius: var(--radio-chico);
    color: var(--texto);
    font-family: var(--fuente-principal);
    font-size: 0.95rem;
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;

    &::placeholder {
      color: var(--texto-suave);
    }

    &--con-icono {
      padding-left: 2.4rem;
    }

    &--con-ojo {
      padding-right: 2.6rem;
    }

    &:focus {
      outline: none;
      border-color: var(--acento);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--acento) 20%, transparent);
    }
  }

  &__ojo {
    position: absolute;
    right: 0.4rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: none;
    border: none;
    border-radius: var(--radio-chico);
    color: var(--texto-suave);
    cursor: pointer;

    &:hover {
      color: var(--texto);
    }
  }

  &__ayuda {
    font-size: 0.8rem;
    color: var(--texto-suave);
  }
}
</style>
