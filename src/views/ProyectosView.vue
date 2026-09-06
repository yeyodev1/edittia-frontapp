<script setup lang="ts">
import { onMounted } from 'vue'

import BarraFiltros from '@/components/proyectos/BarraFiltros.vue'
import TarjetaProyecto from '@/components/proyectos/TarjetaProyecto.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import InterruptorTema from '@/components/ui/InterruptorTema.vue'
import { useProyectos } from '@/composables/useProyectos'
import { useSesion } from '@/composables/useSesion'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const { salir } = useSesion()
const {
  proyectos,
  cargando,
  cargandoMas,
  error,
  hayMas,
  vacio,
  filtroEstado,
  cargar,
  cargarMas,
  filtrarPor,
  crear,
  actualizar,
  reemplazar,
  borrar,
} = useProyectos()

onMounted(cargar)

/** Iniciales para el avatar. Con el correo basta si no hay nombre. */
function iniciales(): string {
  const base = userStore.name ?? userStore.email ?? '?'
  return base.trim().slice(0, 2).toUpperCase()
}
</script>

<template>
  <div class="pantalla">
    <header class="barra">
      <div class="barra__interior">
        <p class="barra__marca">
          <BaseIcon nombre="clapperboard" />
          edittIA
        </p>

        <div class="barra__derecha">
          <InterruptorTema />
          <span class="barra__usuario" :title="userStore.email ?? ''">
            <span class="barra__avatar" aria-hidden="true">{{ iniciales() }}</span>
            <span class="barra__nombre">{{ userStore.name ?? userStore.email }}</span>
          </span>
          <BaseButton
            variante="fantasma"
            icono="right-from-bracket"
            etiqueta="Cerrar sesión"
            solo-icono
            @click="salir"
          />
        </div>
      </div>
    </header>

    <main class="proyectos">
      <div class="proyectos__titulos">
        <h1 class="proyectos__titulo">Tus proyectos</h1>
        <BaseButton icono="plus" @click="crear()">Nuevo proyecto</BaseButton>
      </div>

      <BarraFiltros :activo="filtroEstado" @filtrar="filtrarPor" />

      <p v-if="error" class="proyectos__error" role="alert">
        <BaseIcon nombre="circle-exclamation" />
        <span>{{ error }}</span>
      </p>

      <p v-if="cargando" class="proyectos__nota">
        <BaseIcon nombre="spinner" girando />
        Cargando…
      </p>

      <div v-else-if="vacio" class="vacio">
        <BaseIcon class="vacio__icono" nombre="folder-open" />
        <p class="vacio__titulo">
          {{ filtroEstado ? 'Nada con ese estado' : 'Todavía no tienes proyectos' }}
        </p>
        <p class="vacio__texto">
          {{
            filtroEstado
              ? 'Prueba con otro filtro o crea uno nuevo.'
              : 'Crea uno, sube tus crudos y habla con el agente.'
          }}
        </p>
        <BaseButton icono="plus" @click="crear()">
          {{ filtroEstado ? 'Crear uno nuevo' : 'Crear el primero' }}
        </BaseButton>
      </div>

      <ul v-else class="proyectos__lista">
        <li v-for="proyecto in proyectos" :key="proyecto.id">
          <TarjetaProyecto
            :proyecto="proyecto"
            @renombrar="actualizar(proyecto.id, { nombre: $event })"
            @cambiar-pipeline="actualizar(proyecto.id, { pipeline: $event })"
            @actualizado="reemplazar"
            @borrar="borrar(proyecto.id)"
          />
        </li>
      </ul>

      <BaseButton
        v-if="hayMas && !cargando"
        variante="secundario"
        icono="arrow-down"
        :cargando="cargandoMas"
        @click="cargarMas"
      >
        Ver más
      </BaseButton>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.pantalla {
  display: flex;
  flex-direction: column;
  flex: 1;
  background-color: var(--fondo);
}

.barra {
  background-color: var(--fondo-elevado);
  border-bottom: 1px solid var(--borde);

  // La barra pinta de borde a borde, pero su contenido se alinea con el de
  // `.proyectos`: mismo ancho máximo y mismo padding lateral. Sin esto la
  // marca queda pegada al borde y el título 100px más adentro.
  &__interior {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    max-width: 66rem;
    margin: 0 auto;
    padding: 0.75rem 1.5rem;
  }

  &__marca {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--acento);
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  &__derecha {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  &__usuario {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.88rem;
    color: var(--texto-suave);
  }

  &__avatar {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    background-color: var(--acento);
    border-radius: 50%;
    color: var(--acento-contraste);
    font-size: 0.72rem;
    font-weight: 700;
  }

  // En móvil el nombre se va y queda solo el avatar: la barra tiene que
  // caber en 375px junto al interruptor de tema.
  &__nombre {
    display: none;

    @media (min-width: 640px) {
      display: inline;
    }
  }
}

.proyectos {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  // `width: 100%` no sobra: `.app-container` es un flex column, y el
  // `margin: 0 auto` de un flex item anula el stretch del eje cruzado. Sin
  // esto la vista se encoge al ancho de su contenido y nunca llega a 60rem.
  width: 100%;
  max-width: 66rem;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;

  &__titulos {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  &__titulo {
    font-size: clamp(1.5rem, 4vw, 2rem);
    font-weight: 700;
    color: var(--texto);
  }

  &__error {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.75rem 1rem;
    background-color: color-mix(in srgb, var(--error) 12%, transparent);
    border: 1px solid var(--error);
    border-radius: var(--radio-chico);
    color: var(--error);
    font-size: 0.9rem;
  }

  &__nota {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--texto-suave);
  }

  &__lista {
    display: grid;
    gap: 1rem;
    grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
    list-style: none;
  }
}

.vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  padding: 3.5rem 1.5rem;
  background-color: var(--fondo-elevado);
  border: 1px dashed var(--borde-fuerte);
  border-radius: var(--radio);
  text-align: center;

  &__icono {
    font-size: 2rem;
    color: var(--texto-suave);
    opacity: 0.6;
  }

  &__titulo {
    font-size: 1.05rem;
    font-weight: 600;
    color: var(--texto);
  }

  &__texto {
    margin-bottom: 0.5rem;
    color: var(--texto-suave);
    font-size: 0.9rem;
  }
}
</style>
