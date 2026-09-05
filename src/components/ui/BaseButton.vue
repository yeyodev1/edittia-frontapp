<script setup lang="ts">
import BaseIcon from '@/components/ui/BaseIcon.vue'

withDefaults(
  defineProps<{
    variante?: 'primario' | 'secundario' | 'texto' | 'fantasma'
    tipo?: 'button' | 'submit'
    cargando?: boolean
    deshabilitado?: boolean
    ancho?: boolean
    /** Icono de Font Awesome sin el prefijo `fa-`. Va antes del texto. */
    icono?: string
    /** Igual, pero después del texto. */
    iconoFinal?: string
    /** Sin texto: el botón se vuelve cuadrado y `etiqueta` lo nombra. */
    soloIcono?: boolean
    etiqueta?: string
  }>(),
  {
    variante: 'primario',
    tipo: 'button',
    cargando: false,
    deshabilitado: false,
    ancho: false,
    soloIcono: false,
    // `undefined` explícito: para estos tres la ausencia SÍ significa algo
    // —sin icono, sin etiqueta— y `vue/require-default-prop` pide decirlo.
    icono: undefined,
    iconoFinal: undefined,
    etiqueta: undefined,
  },
)
</script>

<template>
  <button
    :type="tipo"
    :class="[
      'boton',
      `boton--${variante}`,
      { 'boton--ancho': ancho, 'boton--solo-icono': soloIcono },
    ]"
    :disabled="deshabilitado || cargando"
    :aria-busy="cargando"
    :aria-label="etiqueta"
    :title="etiqueta"
    data-cuelume-press
    data-cuelume-release
  >
    <span v-if="cargando" class="boton__giro" aria-hidden="true" />
    <BaseIcon v-else-if="icono" :nombre="icono" />
    <slot />
    <BaseIcon v-if="iconoFinal && !cargando" :nombre="iconoFinal" />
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

    // Se mezcla contra `--acento-contraste` y no contra `black`: con el
    // acento invertido por tema, "oscurecer" solo se ve en claro. Mezclar
    // hacia el contraste aclara el negro y apaga el blanco, así que hay
    // hover visible en los dos.
    &:hover:not(:disabled) {
      background-color: color-mix(in srgb, var(--acento) 85%, var(--acento-contraste));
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

  // Como secundario pero sin borde: para los iconos de una barra, donde
  // varios recuadros seguidos ensucian más de lo que ayudan.
  &--fantasma {
    background-color: transparent;
    color: var(--texto-suave);

    &:hover:not(:disabled) {
      background-color: var(--fondo-hundido);
      color: var(--texto);
    }
  }

  &--ancho {
    width: 100%;
  }

  &--solo-icono {
    width: 44px;
    padding: 0;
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
