'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Loader2, Eye, Video, Trash2 } from 'lucide-react'
import { getCameraPermissions, createPermission, updatePermission, deletePermission } from '@/lib/cameras'
import { supabase } from '@/lib/supabase'
import type { Camera } from '@/lib/supabase'

interface PermissionsModalProps {
  camera: Camera
  isOpen: boolean
  onClose: () => void
}

interface User {
  id: string
  email: string
  full_name: string
  role: string
}

interface Permission {
  id: string
  user_id: string
  camera_id: string
  can_view: boolean
  can_record: boolean
  users?: User
}

export default function PermissionsModal({ camera, isOpen, onClose }: PermissionsModalProps) {
  const [loading, setLoading] = useState(true)
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [saving, setSaving] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      loadData()
    }
  }, [isOpen, camera.id])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Buscar todos os usuários aprovados (exceto admins)
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('id, email, full_name, role')
        .eq('status', 'approved')
        .eq('role', 'user')
        .order('full_name')

      if (usersError) throw usersError

      // Buscar permissões existentes
      const perms = await getCameraPermissions(camera.id)

      setAllUsers(users || [])
      setPermissions(perms || [])
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const getUserPermission = (userId: string) => {
    return permissions.find(p => p.user_id === userId)
  }

  const handleTogglePermission = async (userId: string, type: 'view' | 'record') => {
    try {
      setSaving(userId)
      const existingPerm = getUserPermission(userId)

      if (!existingPerm) {
        // Criar nova permissão
        await createPermission({
          user_id: userId,
          camera_id: camera.id,
          can_view: type === 'view',
          can_record: type === 'record'
        })
      } else {
        // Atualizar permissão existente
        const updates = {
          can_view: type === 'view' ? !existingPerm.can_view : existingPerm.can_view,
          can_record: type === 'record' ? !existingPerm.can_record : existingPerm.can_record
        }

        // Se ambas forem false, deletar a permissão
        if (!updates.can_view && !updates.can_record) {
          await deletePermission(existingPerm.id)
        } else {
          await updatePermission(existingPerm.id, updates)
        }
      }

      await loadData()
    } catch (error) {
      console.error('Erro ao atualizar permissão:', error)
      alert('Erro ao atualizar permissão')
    } finally {
      setSaving(null)
    }
  }

  const handleRemoveAllPermissions = async (userId: string) => {
    try {
      setSaving(userId)
      const perm = getUserPermission(userId)
      if (perm) {
        await deletePermission(perm.id)
        await loadData()
      }
    } catch (error) {
      console.error('Erro ao remover permissões:', error)
      alert('Erro ao remover permissões')
    } finally {
      setSaving(null)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800 border-slate-700 text-white sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerenciar Permissões</DialogTitle>
          <DialogDescription className="text-slate-400">
            Câmera: <span className="font-semibold text-white">{camera.name}</span>
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
          </div>
        ) : allUsers.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-slate-400">Nenhum usuário disponível para atribuir permissões</p>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="bg-slate-900/50 p-3 rounded-lg">
              <p className="text-sm text-slate-400">
                Configure quais usuários podem visualizar e gravar esta câmera
              </p>
            </div>

            <div className="space-y-3">
              {allUsers.map((user) => {
                const perm = getUserPermission(user.id)
                const isSaving = saving === user.id

                return (
                  <div
                    key={user.id}
                    className="bg-slate-900/50 p-4 rounded-lg border border-slate-700"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-medium text-white">{user.full_name}</p>
                        <p className="text-sm text-slate-400">{user.email}</p>
                      </div>
                      {perm && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveAllPermissions(user.id)}
                          disabled={isSaving}
                          className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    <div className="flex gap-6">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`view-${user.id}`}
                          checked={perm?.can_view || false}
                          onCheckedChange={() => handleTogglePermission(user.id, 'view')}
                          disabled={isSaving}
                          className="border-slate-600"
                        />
                        <Label
                          htmlFor={`view-${user.id}`}
                          className="text-sm font-normal text-slate-300 flex items-center gap-2 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                          Visualizar
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`record-${user.id}`}
                          checked={perm?.can_record || false}
                          onCheckedChange={() => handleTogglePermission(user.id, 'record')}
                          disabled={isSaving}
                          className="border-slate-600"
                        />
                        <Label
                          htmlFor={`record-${user.id}`}
                          className="text-sm font-normal text-slate-300 flex items-center gap-2 cursor-pointer"
                        >
                          <Video className="w-4 h-4" />
                          Gravar
                        </Label>
                      </div>
                    </div>

                    {isSaving && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Salvando...
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-slate-700">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-slate-600 hover:bg-slate-700"
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
