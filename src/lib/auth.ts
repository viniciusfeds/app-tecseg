import { supabase } from './supabase'
import bcrypt from 'bcryptjs'

export async function signUp(email: string, password: string, fullName: string) {
  try {
    // Hash da senha
    const passwordHash = await bcrypt.hash(password, 10)
    
    // Inserir usuário com status 'pending'
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          email,
          password_hash: passwordHash,
          full_name: fullName,
          role: 'user',
          status: 'pending'
        }
      ])
      .select()
      .single()

    if (error) throw error
    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function signIn(email: string, password: string) {
  try {
    // Buscar usuário
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()

    if (error || !user) {
      return { success: false, error: 'Credenciais inválidas' }
    }

    // Verificar status
    if (user.status === 'pending') {
      return { success: false, error: 'Cadastro aguardando aprovação' }
    }

    if (user.status === 'rejected') {
      return { success: false, error: 'Cadastro rejeitado' }
    }

    // Verificar senha
    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    
    if (!passwordMatch) {
      return { success: false, error: 'Credenciais inválidas' }
    }

    return { success: true, user }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function getUserById(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) return null
  return data
}

export async function updateUserStatus(userId: string, status: 'approved' | 'rejected') {
  const { data, error } = await supabase
    .from('users')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}
