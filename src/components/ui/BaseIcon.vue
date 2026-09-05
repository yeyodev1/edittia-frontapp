<script setup lang="ts">
/**
 * Envoltura de Font Awesome (CDN, ver `index.html`).
 *
 * Existe por dos razones: centraliza el `aria-hidden` —un icono decorativo
 * junto a texto no debe anunciarse dos veces al lector de pantalla— y evita
 * que el prefijo `fa-solid` esté repetido por todo el marcado.
 *
 * Cuando el icono es la única pista visible (un botón sin texto), pásale
 * `etiqueta` y se anuncia como imagen con nombre.
 */
const props = withDefaults(
  defineProps<{
    nombre: string
    estilo?: 'solid' | 'regular' | 'brands'
    girando?: boolean
    etiqueta?: string
  }>(),
  // `etiqueta: undefined` es lo que marca al icono como decorativo.
  { estilo: 'solid', girando: false, etiqueta: undefined },
)

const clases = () => [
  `fa-${props.estilo}`,
  `fa-${props.nombre}`,
  { 'fa-spin': props.girando },
]
</script>

<template>
  <i
    class="icono"
    :class="clases()"
    :aria-hidden="etiqueta ? undefined : true"
    :role="etiqueta ? 'img' : undefined"
    :aria-label="etiqueta"
  />
</template>

<style lang="scss" scoped>
.icono {
  // `1em` y no un tamaño fijo: el icono crece con el texto que acompaña.
  font-size: 1em;
  line-height: 1;
}
</style>
