'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Video, 
  MapPin, 
  Edit, 
  Trash2, 
  Power, 
  Users,
  MoreVertical,
  Eye,
  EyeOff
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { deleteCamera, toggleCameraStatus } from '@/lib/cameras'
import type { Camera } from '@/lib/supabase'
import EditCameraModal from './EditCameraModal'
import PermissionsModal from './PermissionsModal'

interface CameraCardProps {
  camera: Camera
  onUpdate: () => void
  onDelete: () => void
}

export default function CameraCard({ camera, onUpdate, onDelete }: CameraCardProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isTogglingStatus, setIsTogglingStatus] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Tem certeza que deseja excluir esta câmera?')) return

    try {
      setIsDeleting(true)
      await deleteCamera(camera.id)
      onDelete()
    } catch (error) {
      console.error('Erro ao deletar câmera:', error)
      alert('Erro ao deletar câmera')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleToggleStatus = async () => {
    try {
      setIsTogglingStatus(true)
      await toggleCameraStatus(camera.id, !camera.is_active)
      onUpdate()
    } catch (error) {
      console.error('Erro ao alterar status:', error)
      alert('Erro ao alterar status da câmera')
    } finally {
      setIsTogglingStatus(false)
    }
  }

  return (
    <>
      <Card className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${camera.is_active ? 'bg-green-600' : 'bg-slate-600'}`}>
                <Video className="w-5 h-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-white text-lg">{camera.name}</CardTitle>
                <CardDescription className="flex items-center gap-1 text-slate-400 mt-1">
                  <MapPin className="w-3 h-3" />
                  {camera.location || 'Sem localização'}
                </CardDescription>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreVertical className="w-4 h-4 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-slate-800 border-slate-700">
                <DropdownMenuItem 
                  onClick={() => setIsEditModalOpen(true)}
                  className="text-slate-300 hover:text-white hover:bg-slate-700"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setIsPermissionsModalOpen(true)}
                  className="text-slate-300 hover:text-white hover:bg-slate-700"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Permissões
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleToggleStatus}
                  disabled={isTogglingStatus}
                  className="text-slate-300 hover:text-white hover:bg-slate-700"
                >
                  {camera.is_active ? (
                    <>
                      <EyeOff className="w-4 h-4 mr-2" />
                      Desativar
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 mr-2" />
                      Ativar
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-700" />
                <DropdownMenuItem 
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Excluir
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-3">
            {/* Status Badge */}
            <div className="flex items-center gap-2">
              <Badge 
                variant={camera.is_active ? 'default' : 'secondary'}
                className={camera.is_active ? 'bg-green-600' : 'bg-slate-600'}
              >
                <Power className="w-3 h-3 mr-1" />
                {camera.is_active ? 'Ativa' : 'Inativa'}
              </Badge>
            </div>

            {/* URL RTSP */}
            <div className="bg-slate-900/50 p-3 rounded-lg">
              <p className="text-xs text-slate-400 mb-1">URL RTSP</p>
              <p className="text-sm text-slate-300 font-mono truncate">
                {camera.rtsp_url}
              </p>
            </div>

            {/* Ações Rápidas */}
            <div className="flex gap-2 pt-2">
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setIsEditModalOpen(true)}
                className="flex-1 border-slate-600 hover:bg-slate-700"
              >
                <Edit className="w-3 h-3 mr-1" />
                Editar
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setIsPermissionsModalOpen(true)}
                className="flex-1 border-slate-600 hover:bg-slate-700"
              >
                <Users className="w-3 h-3 mr-1" />
                Permissões
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modais */}
      <EditCameraModal
        camera={camera}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => {
          setIsEditModalOpen(false)
          onUpdate()
        }}
      />

      <PermissionsModal
        camera={camera}
        isOpen={isPermissionsModalOpen}
        onClose={() => setIsPermissionsModalOpen(false)}
      />
    </>
  )
}
