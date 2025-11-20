import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Validação rigorosa das variáveis de ambiente
export const isSupabaseConfigured = () => {
  return (
    supabaseUrl && 
    supabaseAnonKey && 
    supabaseUrl !== 'your_supabase_url_here' &&
    supabaseAnonKey !== 'your_supabase_anon_key_here' &&
    supabaseUrl.includes('supabase.co')
  )
}

// Só cria o cliente se estiver configurado
export const supabase = isSupabaseConfigured() 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      }
    })
  : null

// Aviso se não configurado
if (!isSupabaseConfigured()) {
  console.warn('⚠️ Supabase não configurado. Configure suas credenciais para usar o sistema.')
}

// Types para o banco de dados
export type UserStatus = 'pending' | 'approved' | 'rejected'
export type UserRole = 'admin' | 'user'

export interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  status: UserStatus
  created_at: string
  updated_at: string
}

export interface Camera {
  id: string
  name: string
  rtsp_url: string
  location: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface UserCameraPermission {
  id: string
  user_id: string
  camera_id: string
  can_view: boolean
  can_record: boolean
  created_at: string
}

export interface Recording {
  id: string
  camera_id: string
  file_url: string
  duration: number
  size_mb: number
  recorded_at: string
  created_at: string
}
