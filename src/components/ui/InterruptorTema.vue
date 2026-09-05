<script setup lang="ts">
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { useTema } from '@/composables/useTema'

const { tema, alternar } = useTema()
</script>

<template>
  <button
    class="tema"
    type="button"
    role="switch"
    :aria-checked="tema === 'dark'"
    :aria-label="tema === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
    :title="tema === 'dark' ? 'Tema claro' : 'Tema oscuro'"
    data-cuelume-press
    data-cuelume-release
    @click="alternar"
  >
    <span class="tema__pista">
      <span class="tema__perilla" />
    </span>
    <BaseIcon class="tema__sol" nombre="sun" />
    <BaseIcon class="tema__luna" nombre="moon" />
  </button>
</template>

<style lang="scss" scoped>
// El interruptor mide 56×30 y la perilla 22: los números están duros aquí
// porque son la geometría del control, no tokens reutilizables.
.tema {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 56px;
  height: 30px;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;

  &__pista {
    position: absolute;
    inset: 0;
    background-color: var(--fondo-hundido);
    border: 1px solid var(--borde-fuerte);
    border-radius: 999px;
    transition: background-color 0.2s ease;
  }

  &__perilla {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 22px;
    height: 22px;
    background-color: var(--acento);
    border-radius: 50%;
    transition: transform 0.24s cubic-bezier(0.4, 0, 0.2, 1);
  }

  &__sol,
  &__luna {
    position: relative;
    z-index: 1;
    width: 28px;
    // 0.8rem y no menos: a 0.7rem el sol de Font Awesome pierde los rayos
    // y se lee como un engranaje.
    font-size: 0.8rem;
    text-align: center;
    transition: color 0.2s ease;
  }

  &__sol {
    color: var(--acento-contraste);
  }

  &__luna {
    color: var(--texto-suave);
  }

  &[aria-checked='true'] &__perilla {
    transform: translateX(26px);
  }

  &[aria-checked='true'] &__sol {
    color: var(--texto-suave);
  }

  &[aria-checked='true'] &__luna {
    color: var(--acento-contraste);
  }

  &:focus-visible {
    outline: 2px solid var(--acento);
    outline-offset: 3px;
    border-radius: 999px;
  }
}
</style>
