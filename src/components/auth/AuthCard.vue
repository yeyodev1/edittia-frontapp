<script setup lang="ts">
import PanelMarca from '@/components/auth/PanelMarca.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import InterruptorTema from '@/components/ui/InterruptorTema.vue'

defineProps<{
  titulo: string
  subtitulo?: string
  icono?: string
  error?: string | null
  aviso?: string | null
}>()
</script>

<template>
  <div class="auth">
    <PanelMarca />

    <main class="auth__lado">
      <InterruptorTema class="auth__tema" />

      <section class="auth__tarjeta">
        <header class="auth__cabecera">
          <p class="auth__marca">
            <BaseIcon nombre="clapperboard" />
            edittIA
          </p>
          <h1 class="auth__titulo">
            <BaseIcon v-if="icono" class="auth__titulo-icono" :nombre="icono" />
            {{ titulo }}
          </h1>
          <p v-if="subtitulo" class="auth__subtitulo">{{ subtitulo }}</p>
        </header>

        <!-- role="alert" para que un lector de pantalla anuncie el fallo
             sin que el usuario tenga que ir a buscarlo. -->
        <p v-if="error" class="auth__mensaje auth__mensaje--error" role="alert">
          <BaseIcon nombre="circle-exclamation" />
          <span>{{ error }}</span>
        </p>
        <p v-else-if="aviso" class="auth__mensaje auth__mensaje--aviso" role="status">
          <BaseIcon nombre="envelope-circle-check" />
          <span>{{ aviso }}</span>
        </p>

        <slot />

        <footer v-if="$slots.pie" class="auth__pie">
          <slot name="pie" />
        </footer>
      </section>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.auth {
  display: grid;
  min-height: 100vh;
  // El panel de marca solo existe a partir de 900px; abajo de eso la
  // columna izquierda no se declara y el formulario ocupa todo.
  grid-template-columns: 1fr;

  @media (min-width: 900px) {
    grid-template-columns: 1.1fr 1fr;
  }

  &__lado {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    background-color: var(--fondo);
  }

  &__tema {
    position: absolute;
    top: 1.25rem;
    right: 1.25rem;
  }

  &__tarjeta {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    width: 100%;
    max-width: 400px;
    padding: 2rem;
    background-color: var(--fondo-elevado);
    border: 1px solid var(--borde);
    border-radius: var(--radio);
    box-shadow: var(--sombra);
  }

  &__cabecera {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  &__marca {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--acento);
  }

  &__titulo {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--texto);
  }

  &__titulo-icono {
    color: var(--acento);
  }

  &__subtitulo {
    font-size: 0.9rem;
    color: var(--texto-suave);
  }

  &__mensaje {
    display: flex;
    align-items: flex-start;
    gap: 0.55rem;
    padding: 0.7rem 0.85rem;
    border-radius: var(--radio-chico);
    font-size: 0.88rem;

    &--error {
      background-color: color-mix(in srgb, var(--error) 12%, transparent);
      color: var(--error);
    }

    &--aviso {
      background-color: color-mix(in srgb, var(--info) 12%, transparent);
      color: var(--info);
    }
  }

  &__pie {
    padding-top: 0.85rem;
    border-top: 1px solid var(--borde);
    font-size: 0.88rem;
    color: var(--texto-suave);
    text-align: center;
  }
}
</style>
