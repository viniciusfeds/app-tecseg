import { supabase, isSupabaseConfigured } from './supabase'

export interface User {
  id: string
  email: string
  password_hash: string
  full_name: string
  role: 'admin' | 'user'
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

// Buscar todos os usuários
export async function getAllUsers() {
  if (!isSupabaseConfigured() || !supabase) {
    return []
  }

  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as User[]
  } catch (error) {
    console.error('Erro ao buscar usuários:', error)
    return []
  }
}

// Buscar usuários pendentes
export async function getPendingUsers() {
  if (!isSupabaseConfigured() || !supabase) {
    return []
  }

  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as User[]
  } catch (error) {
    console.error('Erro ao buscar usuários pendentes:', error)
    return []
  }
}

// Buscar usuários aprovados
export async function getApprovedUsers() {
  if (!isSupabaseConfigured() || !supabase) {
    return []
  }

  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as User[]
  } catch (error) {
    console.error('Erro ao buscar usuários aprovados:', error)
    return []
  }
}

// Buscar usuário por ID
export async function getUserById(userId: string) {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase não configurado')
  }

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data as User
}

// Aprovar usuário
export async function approveUser(userId: string) {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase não configurado')
  }

  const { data, error } = await supabase
    .from('users')
    .update({ 
      status: 'approved',
      updated_at: new Date().toISOString()
    })
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data as User
}

// Rejeitar usuário
export async function rejectUser(userId: string) {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase não configurado')
  }

  const { data, error } = await supabase
    .from('users')
    .update({ 
      status: 'rejected',
      updated_at: new Date().toISOString()
    })
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data as User
}

// Atualizar role do usuário
export async function updateUserRole(userId: string, role: 'admin' | 'user') {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase não configurado')
  }

  const { data, error } = await supabase
    .from('users')
    .update({ 
      role,
      updated_at: new Date().toISOString()
    })
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data as User
}

// Deletar usuário
export async function deleteUser(userId: string) {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase não configurado')
  }

  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', userId)

  if (error) throw error
  return true
}

// Buscar estatísticas de usuários
export async function getUserStats() {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    }
  }

  try {
    const { data: allUsers, error: allError } = await supabase
      .from('users')
      .select('status')

    if (allError) throw allError

    const stats = {
      total: allUsers?.length || 0,
      pending: allUsers?.filter(u => u.status === 'pending').length || 0,
      approved: allUsers?.filter(u => u.status === 'approved').length || 0,
      rejected: allUsers?.filter(u => u.status === 'rejected').length || 0,
    }

    return stats
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error)
    return {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    }
  }
}

// Criar permissões em massa para um usuário
export async function createMassPermissions(
  userId: string,
  cameraIds: string[],
  permissions: { can_view: boolean; can_record: boolean }
) {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase não configurado')
  }

  const permissionsData = cameraIds.map(cameraId => ({
    user_id: userId,
    camera_id: cameraId,
    can_view: permissions.can_view,
    can_record: permissions.can_record
  }))

  const { data, error } = await supabase
    .from('user_camera_permissions')
    .upsert(permissionsData, { 
      onConflict: 'user_id,camera_id',
      ignoreDuplicates: false 
    })
    .select()

  if (error) throw error
  return data
}

// Remover todas as permissões de um usuário
export async function removeAllUserPermissions(userId: string) {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase não configurado')
  }

  const { error } = await supabase
    .from('user_camera_permissions')
    .delete()
    .eq('user_id', userId)

  if (error) throw error
  return true
}
