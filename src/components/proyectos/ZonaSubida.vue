<script setup lang="ts">
import { ref } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { FORMATOS, useSubida } from '@/composables/useSubida'
import type { Proyecto } from '@/types/proyecto'

const props = defineProps<{ proyecto: Proyecto }>()
const emit = defineEmits<{ subido: [proyecto: Proyecto] }>()

const { subiendo, progreso, error, nombre, agregar, cancelar } = useSubida(
  props.proyecto.id,
)

const encima = ref(false)
const campo = ref<HTMLInputElement | null>(null)

function tomar(archivo: File | undefined) {
  if (archivo) agregar(archivo, (proyecto) => emit('subido', proyecto))
}

function soltar(evento: DragEvent) {
  encima.value = false
  tomar(evento.dataTransfer?.files[0])
}

/** El input se limpia para que volver a elegir el mismo archivo dispare change. */
function elegir(evento: Event) {
  const input = evento.target as HTMLInputElement
  tomar(input.files?.[0])
  input.value = ''
}

/** `<user>/<proyecto>/nombre.mp4` → `nombre.mp4`. */
function soloArchivo(ruta: string): string {
  return ruta.split('/').at(-1) ?? ruta
}
</script>

<template>
  <div class="subida">
    <!-- Ya hay crudo: no se ofrece soltar otro encima. Cambiarlo es borrar el
         proyecto y crear uno nuevo, que es lo que hace la API al exigir
         'borrador' y no permitir reemplazo. -->
    <p v-if="proyecto.fuente_path && !subiendo" class="subida__listo">
      <BaseIcon nombre="file-video" />
      <span class="subida__nombre">{{ soloArchivo(proyecto.fuente_path) }}</span>
      <BaseIcon class="subida__ok" nombre="circle-check" />
    </p>

    <div v-else-if="subiendo" class="subida__curso">
      <p class="subida__linea">
        <BaseIcon nombre="cloud-arrow-up" />
        <span class="subida__nombre">{{ nombre }}</span>
        <span class="subida__pct">{{ Math.round(progreso) }}%</span>
      </p>
      <div
        class="subida__barra"
        role="progressbar"
        :aria-valuenow="Math.round(progreso)"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <span class="subida__relleno" :style="{ width: `${progreso}%` }" />
      </div>
      <BaseButton variante="texto" icono="xmark" @click="cancelar">Cancelar</BaseButton>
    </div>

    <div
      v-else
      class="subida__zona"
      :class="{ 'subida__zona--encima': encima }"
      @dragover.prevent="encima = true"
      @dragleave.prevent="encima = false"
      @drop.prevent="soltar"
    >
      <BaseIcon class="subida__icono" nombre="cloud-arrow-up" />
      <p class="subida__texto">Suelta el crudo aquí</p>
      <BaseButton variante="secundario" icono="upload" @click="campo?.click()">
        Elegir video
      </BaseButton>
      <input
        ref="campo"
        class="subida__input"
        type="file"
        :accept="FORMATOS.join(',')"
        @change="elegir"
      />
    </div>

    <p v-if="error" class="subida__error" role="alert">
      <BaseIcon nombre="circle-exclamation" />
      {{ error }}
    </p>
  </div>
</template>

<style lang="scss" scoped>
.subida {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  &__zona {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    padding: 1.1rem 0.75rem;
    background-color: var(--fondo);
    border: 1px dashed var(--borde-fuerte);
    border-radius: var(--radio-chico);
    text-align: center;
    transition:
      border-color 0.15s ease,
      background-color 0.15s ease;

    &--encima {
      border-color: var(--acento);
      background-color: var(--fondo-hundido);
    }
  }

  &__icono {
    font-size: 1.4rem;
    color: var(--texto-suave);
  }

  &__texto {
    color: var(--texto-suave);
    font-size: 0.85rem;
  }

  // Oculto pero no `display: none`: así el botón puede dispararlo con click()
  // y el campo sigue existiendo para los lectores de pantalla.
  &__input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }

  &__listo,
  &__linea {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--texto-suave);
    font-size: 0.85rem;
  }

  &__nombre {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__ok {
    color: var(--exito);
  }

  &__pct {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    color: var(--texto);
  }

  &__curso {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  &__barra {
    height: 6px;
    background-color: var(--fondo-hundido);
    border-radius: 999px;
    overflow: hidden;
  }

  &__relleno {
    display: block;
    height: 100%;
    background-color: var(--acento);
    transition: width 0.2s ease;
  }

  &__error {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--error);
    font-size: 0.8rem;
  }
}
</style>
