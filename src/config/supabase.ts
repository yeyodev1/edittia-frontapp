import { createClient } from '@supabase/supabase-js'

/**
 * Cliente de Supabase para el navegador.
 *
 * Solo lleva la clave anónima: el acceso real lo decide la RLS de Postgres
 * usando el `auth.uid()` del token. La `service_role` NUNCA llega al front.
 *
 * Se usa exclusivamente para autenticación. Los datos del producto se leen
 * por la API, que valida propiedad y prefirma las URLs de R2.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. Copia .env.example a .env.',
  )
}

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
