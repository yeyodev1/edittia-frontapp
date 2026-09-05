<script setup lang="ts">
withDefaults(
  defineProps<{
    variante?: 'primario' | 'secundario' | 'texto'
    tipo?: 'button' | 'submit'
    cargando?: boolean
    deshabilitado?: boolean
    ancho?: boolean
  }>(),
  {
    variante: 'primario',
    tipo: 'button',
    cargando: false,
    deshabilitado: false,
    ancho: false,
  },
)
</script>

<template>
  <button
    :type="tipo"
    :class="['boton', `boton--${variante}`, { 'boton--ancho': ancho }]"
    :disabled="deshabilitado || cargando"
    :aria-busy="cargando"
    data-cuelume-press
    data-cuelume-release
  >
    <span v-if="cargando" class="boton__giro" aria-hidden="true" />
    <slot />
  </button>
</template>

<style lang="scss" scoped>
.boton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 44px;
  padding: 0 1.1rem;
  border: 1px solid transparent;
  border-radius: var(--radio);
  font-family: var(--fuente-principal);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    opacity 0.15s ease;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &--primario {
    background-color: var(--acento);
    color: var(--acento-contraste);

    &:hover:not(:disabled) {
      background-color: color-mix(in srgb, var(--acento) 88%, black);
    }
  }

  &--secundario {
    background-color: transparent;
    border-color: var(--borde-fuerte);
    color: var(--texto);

    &:hover:not(:disabled) {
      background-color: var(--fondo-hundido);
    }
  }

  &--texto {
    min-height: auto;
    padding: 0.25rem;
    background: none;
    color: var(--acento);
    font-weight: 500;
  }

  &--ancho {
    width: 100%;
  }

  &__giro {
    width: 14px;
    height: 14px;
    border: 2px solid currentColor;
    border-top-color: transparent;
    border-radius: 50%;
    animation: giro 0.7s linear infinite;
  }
}

@keyframes giro {
  to {
    transform: rotate(360deg);
  }
}
</style>
