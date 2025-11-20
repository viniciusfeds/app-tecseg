'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { User, CheckCircle, XCircle, Shield, Trash2, Settings } from 'lucide-react'
import type { User as UserType } from '@/lib/users'

interface UserCardProps {
  user: UserType
  onApprove: (userId: string) => void
  onReject: (userId: string) => void
  onDelete: (userId: string) => void
  onManagePermissions: (user: UserType) => void
  onToggleRole: (userId: string, currentRole: string) => void
}

export function UserCard({ 
  user, 
  onApprove, 
  onReject, 
  onDelete, 
  onManagePermissions,
  onToggleRole 
}: UserCardProps) {
  const getStatusBadge = () => {
    switch (user.status) {
      case 'approved':
        return <Badge className="bg-green-600">Aprovado</Badge>
      case 'rejected':
        return <Badge className="bg-red-600">Rejeitado</Badge>
      case 'pending':
        return <Badge className="bg-yellow-600">Pendente</Badge>
      default:
        return null
    }
  }

  const getRoleBadge = () => {
    return user.role === 'admin' ? (
      <Badge className="bg-purple-600">
        <Shield className="w-3 h-3 mr-1" />
        Admin
      </Badge>
    ) : (
      <Badge variant="outline" className="border-slate-600 text-slate-300">
        <User className="w-3 h-3 mr-1" />
        Usuário
      </Badge>
    )
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-3 rounded-full">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-white text-lg">{user.full_name}</CardTitle>
              <p className="text-sm text-slate-400">{user.email}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 items-end">
            {getStatusBadge()}
            {getRoleBadge()}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3">
          <div className="text-xs text-slate-400">
            Cadastrado em: {new Date(user.created_at).toLocaleDateString('pt-BR')}
          </div>

          <div className="flex flex-wrap gap-2">
            {user.status === 'pending' && (
              <>
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => onApprove(user.id)}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Aprovar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-600 text-red-600 hover:bg-red-600 hover:text-white"
                  onClick={() => onReject(user.id)}
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Rejeitar
                </Button>
              </>
            )}

            {user.status === 'approved' && (
              <>
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={() => onManagePermissions(user)}
                >
                  <Settings className="w-4 h-4 mr-1" />
                  Permissões
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-purple-600 text-purple-600 hover:bg-purple-600 hover:text-white"
                  onClick={() => onToggleRole(user.id, user.role)}
                >
                  <Shield className="w-4 h-4 mr-1" />
                  {user.role === 'admin' ? 'Tornar Usuário' : 'Tornar Admin'}
                </Button>
              </>
            )}

            {user.role !== 'admin' && (
              <Button
                size="sm"
                variant="outline"
                className="border-slate-600 hover:bg-red-600 hover:border-red-600"
                onClick={() => onDelete(user.id)}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Excluir
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
