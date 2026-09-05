<script setup lang="ts">
defineProps<{
  titulo: string
  subtitulo?: string
  error?: string | null
  aviso?: string | null
}>()
</script>

<template>
  <main class="auth">
    <section class="auth__tarjeta">
      <header class="auth__cabecera">
        <p class="auth__marca">edittIA</p>
        <h1 class="auth__titulo">{{ titulo }}</h1>
        <p v-if="subtitulo" class="auth__subtitulo">{{ subtitulo }}</p>
      </header>

      <!-- role="alert" para que un lector de pantalla anuncie el fallo
           sin que el usuario tenga que ir a buscarlo. -->
      <p v-if="error" class="auth__mensaje auth__mensaje--error" role="alert">
        {{ error }}
      </p>
      <p v-else-if="aviso" class="auth__mensaje auth__mensaje--aviso" role="status">
        {{ aviso }}
      </p>

      <slot />

      <footer v-if="$slots.pie" class="auth__pie">
        <slot name="pie" />
      </footer>
    </section>
  </main>
</template>

<style lang="scss" scoped>
.auth {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 1.5rem;
  background-color: var(--fondo-hundido);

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
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--acento);
  }

  &__titulo {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--texto);
  }

  &__subtitulo {
    font-size: 0.9rem;
    color: var(--texto-suave);
  }

  &__mensaje {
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
    padding-top: 0.25rem;
    border-top: 1px solid var(--borde);
    font-size: 0.88rem;
    color: var(--texto-suave);
    text-align: center;
  }
}
</style>
