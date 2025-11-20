import { supabase } from './supabase'
import type { Camera, UserCameraPermission } from './supabase'

// Buscar todas as câmeras
export async function getAllCameras() {
  const { data, error } = await supabase
    .from('cameras')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Camera[]
}

// Buscar câmeras ativas
export async function getActiveCameras() {
  const { data, error } = await supabase
    .from('cameras')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Camera[]
}

// Buscar câmera por ID
export async function getCameraById(cameraId: string) {
  const { data, error } = await supabase
    .from('cameras')
    .select('*')
    .eq('id', cameraId)
    .single()

  if (error) throw error
  return data as Camera
}

// Criar nova câmera
export async function createCamera(camera: {
  name: string
  rtsp_url: string
  location?: string
  is_active?: boolean
}) {
  const { data, error } = await supabase
    .from('cameras')
    .insert([
      {
        name: camera.name,
        rtsp_url: camera.rtsp_url,
        location: camera.location || '',
        is_active: camera.is_active !== undefined ? camera.is_active : true
      }
    ])
    .select()
    .single()

  if (error) throw error
  return data as Camera
}

// Atualizar câmera
export async function updateCamera(cameraId: string, updates: Partial<Camera>) {
  const { data, error } = await supabase
    .from('cameras')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', cameraId)
    .select()
    .single()

  if (error) throw error
  return data as Camera
}

// Deletar câmera
export async function deleteCamera(cameraId: string) {
  const { error } = await supabase
    .from('cameras')
    .delete()
    .eq('id', cameraId)

  if (error) throw error
  return true
}

// Alternar status ativo/inativo
export async function toggleCameraStatus(cameraId: string, isActive: boolean) {
  return updateCamera(cameraId, { is_active: isActive })
}

// Buscar permissões de uma câmera
export async function getCameraPermissions(cameraId: string) {
  const { data, error } = await supabase
    .from('user_camera_permissions')
    .select(`
      *,
      users:user_id (
        id,
        email,
        full_name,
        role
      )
    `)
    .eq('camera_id', cameraId)

  if (error) throw error
  return data
}

// Buscar permissões de um usuário
export async function getUserPermissions(userId: string) {
  const { data, error } = await supabase
    .from('user_camera_permissions')
    .select(`
      *,
      cameras:camera_id (
        id,
        name,
        location,
        is_active
      )
    `)
    .eq('user_id', userId)

  if (error) throw error
  return data
}

// Criar permissão
export async function createPermission(permission: {
  user_id: string
  camera_id: string
  can_view: boolean
  can_record: boolean
}) {
  const { data, error } = await supabase
    .from('user_camera_permissions')
    .insert([permission])
    .select()
    .single()

  if (error) throw error
  return data as UserCameraPermission
}

// Atualizar permissão
export async function updatePermission(
  permissionId: string,
  updates: { can_view?: boolean; can_record?: boolean }
) {
  const { data, error } = await supabase
    .from('user_camera_permissions')
    .update(updates)
    .eq('id', permissionId)
    .select()
    .single()

  if (error) throw error
  return data as UserCameraPermission
}

// Deletar permissão
export async function deletePermission(permissionId: string) {
  const { error } = await supabase
    .from('user_camera_permissions')
    .delete()
    .eq('id', permissionId)

  if (error) throw error
  return true
}

// Verificar se usuário tem permissão para visualizar câmera
export async function canUserViewCamera(userId: string, cameraId: string) {
  const { data, error } = await supabase
    .from('user_camera_permissions')
    .select('can_view')
    .eq('user_id', userId)
    .eq('camera_id', cameraId)
    .single()

  if (error) return false
  return data?.can_view || false
}

// Verificar se usuário tem permissão para gravar câmera
export async function canUserRecordCamera(userId: string, cameraId: string) {
  const { data, error } = await supabase
    .from('user_camera_permissions')
    .select('can_record')
    .eq('user_id', userId)
    .eq('camera_id', cameraId)
    .single()

  if (error) return false
  return data?.can_record || false
}
