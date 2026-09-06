# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es esto

Frontend de edittIA: un editor de video conversacional. El usuario sube crudos,
habla con un agente y recibe el video montado. Vue 3 + Vite + TypeScript, SCSS,
Pinia, desplegado en Vercel.

El backend vive en el repo hermano `edittia-backapp` (workspace pnpm con `api/`,
`worker/` y `shared/`).

## Comandos

```sh
pnpm install
pnpm dev          # :5173
pnpm build        # vue-tsc -b && vite build
pnpm typecheck
pnpm lint         # incluye la regla de 300 líneas
pnpm format
pnpm test         # vitest
pnpm test -- src/composables/useSesion.test.ts   # un solo archivo
```

Necesita el backend en `:8101` (el 8100 lo ocupa otro proyecto en esta máquina) y
Supabase local (`pnpm db:start` en el otro repo, que arranca Colima si hace falta).
Copia `.env.example` a `.env`; los valores de Supabase local los imprime
`supabase start` y son iguales para todo el mundo (no son secretos).

Si vite sirve código viejo tras un cambio grande, la culpa es de su caché de
transformación: `rm -rf node_modules/.vite && pnpm dev --force`.

## La regla de las 300 líneas

Ningún `.vue` pasa de 300 líneas, contando el SFC entero. Lo aplica ESLint
(`max-lines`), no es convención de honor.

**La salida correcta no es partir el archivo en dos de 290.** Es sacar la lógica
a un composable y dejar un componente que solo compone. `LoginView.vue` son 55
líneas porque toda la mecánica de acceso está en `composables/useSesion.ts`.

```
components/ui/      BaseButton · BaseInput          — piezas sin dominio
components/auth/    AuthCard                        — agrupadas por feature
composables/        useSesion                       — la lógica, testeable sin montar
views/              LoginView · RegistroView        — solo componen
```

Los composables topan en 200 líneas para que no se vuelvan un cajón de sastre.

## Estilos: la trampa de `additionalData`

`vite.config.ts` antepone `@/styles/tokens` a **cada** bloque `<style lang="scss">`
del proyecto. Por eso `_tokens.scss` solo puede contener cosas que **no emiten
CSS**: variables, `@forward` y funciones. Un solo selector ahí dentro se duplica
en el CSS emitido de todos los componentes.

Todo lo que emite CSS —reset, `html`/`body`, custom properties, `@import` de
fuentes— va en `global.scss`, que se importa una única vez desde `main.ts`.

## Colores: usa `var(--*)`, nunca `$variable`

Los componentes consumen **custom properties**, no variables de Sass. Una variable
de Sass se resuelve al compilar y no puede cambiar con el tema; por eso el modo
oscuro del scaffold original estaba definido pero era inalcanzable.

```scss
color: var(--texto);        // sí
color: $primary-dark;       // no
```

`$primary` y compañía solo se usan dentro de `global.scss`, para definir los
tokens. Los disponibles: `--fondo`, `--fondo-elevado`, `--fondo-hundido`,
`--texto`, `--texto-suave`, `--texto-invertido`, `--borde`, `--borde-fuerte`,
`--acento`, `--acento-contraste`, `--secundario`, `--exito`, `--info`, `--aviso`,
`--error`, `--radio`, `--radio-chico`, `--sombra`, `--fuente-principal`,
`--fuente-secundaria`.

## Tema: claro por defecto, siempre

El tema por defecto de edittIA es **claro**, también para quien tiene el sistema
en oscuro. Por eso `global.scss` ya NO tiene bloque `prefers-color-scheme`: solo
`:root` (claro) y `:root[data-theme='dark']`.

Quien lo sostiene es el script en línea del `<head>` de `index.html`, que estampa
`data-theme` **antes del primer pintado**, siempre, incluso para `'light'`. Si
eso se moviera a `main.ts`, quien tenga el oscuro guardado vería un fogonazo
blanco en cada carga.

`composables/useTema.ts` guarda la elección en `localStorage` bajo la clave
`tema` y su estado vive a nivel de módulo, no dentro de la función: el
interruptor puede estar montado en varias vistas a la vez y todas tienen que
reflejar el mismo valor.

El fundido entre temas se enciende poniendo `.tema-cambiando` en `<html>` y se
apaga a los 280ms. **No se deja puesto**: una transición permanente sobre `*`
haría que cada `:hover` de la app arrastrara un fundido que nadie pidió. Ese
bloque vive dentro de `@media (prefers-reduced-motion: no-preference)` porque su
selector tiene más especificidad que el `*` del bloque de reduced-motion y, con
los dos en `!important`, ganaría el fundido.

La preferencia es por navegador, no por cuenta: si hiciera falta que siguiera al
usuario entre dispositivos, tendría que ir a una columna de `profiles`.

## Iconos: Font Awesome por CDN

Font Awesome Free 7.3.1 se carga desde cdnjs en `index.html`, con `integrity`.
Si subes la versión, **recalcula el hash** o la hoja se bloquea sin decir nada:

```sh
curl -s <url> | openssl dgst -sha512 -binary | openssl base64 -A
```

En el marcado nunca va `<i class="fa-solid fa-x">` suelto: va
`<BaseIcon nombre="x" />`. El componente centraliza el `aria-hidden` —un icono
decorativo junto a texto no debe anunciarse dos veces— y `etiqueta` lo convierte
en `role="img"` para cuando el icono es la única pista visible.

Los iconos del dominio (estado y pipeline) viven en `types/proyecto.ts` junto a
sus etiquetas, en `ICONO_ESTADO` e `ICONO_PIPELINE`: el mismo estado tiene que
verse igual en la tarjeta, en el filtro y en la vista que venga después.

## Sesión

La fuente de verdad es Supabase, no `localStorage`. `supabase-js` guarda y refresca
el token solo; el store `user` es la proyección de esa sesión para la interfaz,
sincronizada por `onAuthStateChange` en `main.ts`.

- El guard del router espera a `hydrate()` en el primer arranque, para no rebotar
  al usuario a `/login` mientras el token se está restaurando.
- `services/httpBase.ts` lee `localStorage.access_token` en cada request y emite
  `auth:token-expired` ante un 401. `main.ts` escucha ese evento y limpia la sesión.
- La `service_role` de Supabase y las llaves de R2 **nunca** llegan al front. Aquí
  solo vive la clave anónima.

## Archivos de video

Los crudos van **directo del navegador a Cloudflare R2** con URLs prefirmadas por
parte (multipart de S3, vía `@uppy/aws-s3`); nunca pasan por la API. El backend
solo prefirma, y siempre después de verificar que el proyecto es del usuario.

Las partes son de 64 MiB, no de 5 MB: escribir en R2 son operaciones Class A a
$4.50/millón, así que trocear 500 MB en partes chicas multiplica el costo por 12.

**`TAMANIO_PARTE` de `composables/useSubida.ts` tiene que valer exactamente lo
mismo que `TAMANIO_PARTE_MINIMO` del backend.** La API prefirma
`ceil(tamaño / 64 MiB)` URLs de una sola vez; si Uppy trocea con otro tamaño le
faltan o le sobran URLs y la subida muere a mitad. Por eso el composable compara
los dos valores y tira un error ruidoso si divergen, en vez de dejar un bug que
solo aparece con archivos grandes.

Uppy se usa **sin interfaz propia**: `ZonaSubida.vue` es marcado nuestro y Uppy
solo mueve bytes. Sus mensajes van traducidos por `locale.strings` y no
reconociendo sus textos en inglés con expresiones regulares, que se rompen en
cuanto Uppy cambia una redacción.

Salir de la vista a mitad de subida llama a `cancelAll()`: sin eso las partes ya
escritas quedan en R2 sin nadie que las aborte, y R2 las cobra como
almacenamiento.

Para probar esto en local no hace falta cuenta de Cloudflare: `pnpm s3:start` en
`edittia-backapp` levanta MinIO, que habla el mismo protocolo S3.

## Convenciones

- `<script setup lang="ts">` siempre. Orden de bloques: script → template → style.
- Comillas simples, **sin punto y coma**, 2 espacios. Prettier lo aplica.
- Vistas: `PascalCase` + sufijo `View` en `src/views/`.
- Clase raíz en kebab-case, con BEM anidado (`&__elemento`, `&--modificador`).
- Imports con el alias `@/`, nunca `../`.
- Stores Pinia en estilo Options (`state` / `actions`), export `useXStore`.
- Servicios: clases que extienden `APIBase` de `services/httpBase.ts`. Los endpoints
  se pasan **sin barra inicial** — `buildUrl` ya la pone.
- **Idioma:** interfaz y dominio en español (`proyectos`, `cortes`, `piezas`,
  `useSesion`); solo lo genérico de framework queda en inglés.
- Sonido de interfaz: atributos `data-cuelume-press` / `-release` / `-hover` en el
  marcado. `bind()` ya corre en `main.ts`; no lo llames otra vez.
