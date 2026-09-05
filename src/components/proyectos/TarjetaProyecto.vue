<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'

import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import {
  ETIQUETA_ESTADO,
  ETIQUETA_PIPELINE,
  ICONO_ESTADO,
  ICONO_PIPELINE,
  type PipelineTipo,
  type Proyecto,
} from '@/types/proyecto'

const props = defineProps<{ proyecto: Proyecto }>()

const emit = defineEmits<{
  renombrar: [nombre: string]
  cambiarPipeline: [pipeline: PipelineTipo]
  borrar: []
}>()

const editando = ref(false)
const borrador = ref('')
const campo = useTemplateRef<HTMLInputElement>('campo')

async function empezarAEditar() {
  borrador.value = props.proyecto.nombre
  editando.value = true
  await nextTick()
  campo.value?.select()
}

function confirmar() {
  const nombre = borrador.value.trim()
  editando.value = false
  if (nombre && nombre !== props.proyecto.nombre) emit('renombrar', nombre)
}

const FECHA = new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short' })
</script>

<template>
  <article class="tarjeta">
    <header class="tarjeta__cabecera">
      <input
        v-if="editando"
        ref="campo"
        v-model="borrador"
        class="tarjeta__campo"
        :aria-label="`Nombre de ${proyecto.nombre}`"
        maxlength="120"
        @keyup.enter="confirmar"
        @keyup.esc="editando = false"
        @blur="confirmar"
      />
      <button
        v-else
        class="tarjeta__nombre"
        :title="`Renombrar ${proyecto.nombre}`"
        @click="empezarAEditar"
      >
        <span class="tarjeta__texto">{{ proyecto.nombre }}</span>
        <BaseIcon class="tarjeta__lapiz" nombre="pen" />
      </button>

      <span :class="['tarjeta__estado', `tarjeta__estado--${proyecto.estado}`]">
        <BaseIcon
          :nombre="ICONO_ESTADO[proyecto.estado]"
          :girando="proyecto.estado === 'trabajando'"
        />
        {{ ETIQUETA_ESTADO[proyecto.estado] }}
      </span>
    </header>

    <!-- El pipeline solo se elige en borrador: después la API responde 409,
         porque los artifacts ya escritos pertenecen al pipeline anterior. -->
    <label v-if="proyecto.estado === 'borrador'" class="tarjeta__selector">
      <BaseIcon
        class="tarjeta__selector-icono"
        :nombre="proyecto.pipeline ? ICONO_PIPELINE[proyecto.pipeline] : 'layer-group'"
      />
      <select
        class="tarjeta__pipeline"
        :value="proyecto.pipeline ?? ''"
        aria-label="Tipo de producción"
        @change="
          emit(
            'cambiarPipeline',
            ($event.target as HTMLSelectElement).value as PipelineTipo,
          )
        "
      >
        <option value="" disabled>Elige qué producir…</option>
        <option v-for="(texto, valor) in ETIQUETA_PIPELINE" :key="valor" :value="valor">
          {{ texto }}
        </option>
      </select>
    </label>
    <p v-else class="tarjeta__dato">
      <BaseIcon
        :nombre="proyecto.pipeline ? ICONO_PIPELINE[proyecto.pipeline] : 'layer-group'"
      />
      {{ proyecto.pipeline ? ETIQUETA_PIPELINE[proyecto.pipeline] : 'Sin pipeline' }}
      <span v-if="proyecto.etapa" class="tarjeta__etapa">{{ proyecto.etapa }}</span>
    </p>

    <footer class="tarjeta__pie">
      <time class="tarjeta__fecha" :datetime="proyecto.created_at">
        <BaseIcon nombre="calendar" />
        {{ FECHA.format(new Date(proyecto.created_at)) }}
      </time>
      <BaseButton
        variante="texto"
        icono="trash"
        :deshabilitado="proyecto.estado === 'trabajando'"
        :etiqueta="
          proyecto.estado === 'trabajando'
            ? 'Hay un render en curso'
            : `Borrar ${proyecto.nombre}`
        "
        @click="emit('borrar')"
      >
        Borrar
      </BaseButton>
    </footer>
  </article>
</template>

<style lang="scss" scoped>
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  // Las tarjetas comparten fila en un grid: sin `height: 100%` cada una se
  // encoge a su contenido y un nombre que ocupa dos renglones desalinea el
  // pie de toda la fila.
  height: 100%;
  padding: 1.1rem;
  background-color: var(--fondo-elevado);
  border: 1px solid var(--borde);
  border-radius: var(--radio);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.15s ease;

  &:hover {
    border-color: var(--borde-fuerte);
    box-shadow: var(--sombra);
    transform: translateY(-2px);
  }

  &__cabecera {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
  }

  &__nombre {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0;
    background: none;
    border: none;
    color: var(--texto);
    font-family: var(--fuente-principal);
    font-size: 1rem;
    font-weight: 600;
    text-align: left;
    cursor: text;
  }

  // El lápiz solo aparece al pasar por encima: en reposo son 12 tarjetas con
  // un icono que no aporta, y en hover es la pista de que el nombre se edita.
  &__lapiz {
    flex-shrink: 0;
    color: var(--texto-suave);
    opacity: 0;
    font-size: 0.75rem;
    transition: opacity 0.15s ease;
  }

  &:hover &__lapiz,
  &__nombre:focus-visible &__lapiz {
    opacity: 1;
  }

  &__campo {
    flex: 1;
    min-width: 0;
    padding: 0.15rem 0.35rem;
    background-color: var(--fondo);
    border: 1px solid var(--acento);
    border-radius: var(--radio-chico);
    color: var(--texto);
    font-family: var(--fuente-principal);
    font-size: 1rem;
    font-weight: 600;
  }

  &__estado {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    flex-shrink: 0;
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    background-color: var(--fondo-hundido);
    color: var(--texto-suave);
    font-size: 0.72rem;
    font-weight: 600;

    &--trabajando {
      color: var(--info);
      background-color: color-mix(in srgb, var(--info) 14%, transparent);
    }
    &--esperando {
      color: var(--aviso);
      background-color: color-mix(in srgb, var(--aviso) 14%, transparent);
    }
    &--listo {
      color: var(--exito);
      background-color: color-mix(in srgb, var(--exito) 14%, transparent);
    }
    &--error {
      color: var(--error);
      background-color: color-mix(in srgb, var(--error) 14%, transparent);
    }
  }

  &__selector {
    position: relative;
    display: flex;
    align-items: center;
  }

  &__selector-icono {
    position: absolute;
    left: 0.65rem;
    color: var(--texto-suave);
    pointer-events: none;
  }

  &__pipeline {
    width: 100%;
    min-height: 38px;
    padding: 0 0.5rem 0 2.1rem;
    background-color: var(--fondo);
    border: 1px solid var(--borde-fuerte);
    border-radius: var(--radio-chico);
    color: var(--texto);
    font-family: var(--fuente-principal);
    font-size: 0.9rem;
    cursor: pointer;
  }

  &__dato {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--texto-suave);
    font-size: 0.9rem;
  }

  &__etapa {
    padding: 0.1rem 0.4rem;
    background-color: var(--fondo-hundido);
    border-radius: var(--radio-chico);
    font-size: 0.75rem;
  }

  &__pie {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: auto;
    padding-top: 0.6rem;
    border-top: 1px solid var(--borde);
    color: var(--texto-suave);
    font-size: 0.8rem;
  }

  &__fecha {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }
}
</style>
