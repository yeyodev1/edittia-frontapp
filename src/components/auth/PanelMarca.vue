<script setup lang="ts">
import BaseIcon from '@/components/ui/BaseIcon.vue'

/**
 * La mitad izquierda de las pantallas de acceso. Cuenta qué hace edittIA
 * mientras el usuario escribe, y en móvil desaparece: en una pantalla de
 * 375px lo único que importa es el formulario.
 */
const PASOS = [
  { icono: 'clapperboard', titulo: 'Sube tus crudos', texto: 'Van directo a la nube.' },
  {
    icono: 'comments',
    titulo: 'Habla con el agente',
    texto: 'Le dices qué quieres y propone el corte.',
  },
  {
    icono: 'wand-magic-sparkles',
    titulo: 'Recibe el video',
    texto: 'Montado, con subtítulos y listo.',
  },
] as const
</script>

<template>
  <aside class="marca">
    <div class="marca__contenido">
      <p class="marca__logo">
        <BaseIcon nombre="clapperboard" />
        edittIA
      </p>

      <h2 class="marca__lema">El editor de video que entiende lo que le pides.</h2>

      <ol class="marca__pasos">
        <li v-for="paso in PASOS" :key="paso.icono" class="marca__paso">
          <span class="marca__icono"><BaseIcon :nombre="paso.icono" /></span>
          <span>
            <strong class="marca__paso-titulo">{{ paso.titulo }}</strong>
            <span class="marca__paso-texto">{{ paso.texto }}</span>
          </span>
        </li>
      </ol>
    </div>
  </aside>
</template>

<style lang="scss" scoped>
.marca {
  display: none;
  position: relative;
  overflow: hidden;
  padding: 3rem;
  // Este panel es negro en los dos temas a propósito: es la tinta contra la
  // que se lee el formulario. En claro el contraste lo da la página blanca;
  // en oscuro lo da el borde y el degradado, que va de #000 a #191919 y por
  // arriba queda más oscuro que la página.
  background: linear-gradient(150deg, #000000 0%, #191919 100%);
  border-right: 1px solid var(--borde);
  color: $text-light;

  // Un halo suave para que el negro no se vea plano. Es blanco al 8%: con
  // un tinte de color volvería justo lo que se quitó de la paleta.
  &::after {
    content: '';
    position: absolute;
    top: -30%;
    right: -20%;
    width: 60%;
    aspect-ratio: 1;
    background: radial-gradient(circle, #{rgba($white, 0.08)} 0%, transparent 70%);
    pointer-events: none;
  }

  @media (min-width: 900px) {
    display: flex;
    align-items: center;
  }

  &__contenido {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 2rem;
    max-width: 26rem;
  }

  &__logo {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 1.15rem;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  &__lema {
    font-size: 2rem;
    font-weight: 700;
    line-height: 1.2;
  }

  &__pasos {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    list-style: none;
  }

  &__paso {
    display: flex;
    align-items: flex-start;
    gap: 0.85rem;
  }

  &__icono {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    background-color: #{rgba($white, 0.12)};
    border: 1px solid #{rgba($white, 0.18)};
    border-radius: var(--radio-chico);
  }

  &__paso-titulo {
    display: block;
    font-size: 0.95rem;
    font-weight: 600;
  }

  &__paso-texto {
    font-size: 0.88rem;
    color: #{rgba($text-light, 0.7)};
  }
}
</style>
