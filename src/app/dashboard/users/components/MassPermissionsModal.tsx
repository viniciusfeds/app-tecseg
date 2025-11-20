'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Camera } from 'lucide-react'
import { getAllCameras } from '@/lib/cameras'
import { createMassPermissions } from '@/lib/users'
import type { User } from '@/lib/users'
import type { Camera as CameraType } from '@/lib/supabase'

interface MassPermissionsModalProps {
  isOpen: boolean
  onClose: () => void
  user: User | null
  onSuccess: () => void
}

export function MassPermissionsModal({ isOpen, onClose, user, onSuccess }: MassPermissionsModalProps) {
  const [cameras, setCameras] = useState<CameraType[]>([])
  const [selectedCameras, setSelectedCameras] = useState<string[]>([])
  const [canView, setCanView] = useState(true)
  const [canRecord, setCanRecord] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      loadCameras()
    }
  }, [isOpen])

  const loadCameras = async () => {
    try {
      const data = await getAllCameras()
      setCameras(data)
    } catch (error) {
      console.error('Erro ao carregar câmeras:', error)
    }
  }

  const handleToggleCamera = (cameraId: string) => {
    setSelectedCameras(prev => 
      prev.includes(cameraId)
        ? prev.filter(id => id !== cameraId)
        : [...prev, cameraId]
    )
  }

  const handleSelectAll = () => {
    if (selectedCameras.length === cameras.length) {
      setSelectedCameras([])
    } else {
      setSelectedCameras(cameras.map(c => c.id))
    }
  }

  const handleSubmit = async () => {
    if (!user || selectedCameras.length === 0) return

    setLoading(true)
    try {
      await createMassPermissions(user.id, selectedCameras, { can_view: canView, can_record: canRecord })
      onSuccess()
      onClose()
      setSelectedCameras([])
    } catch (error) {
      console.error('Erro ao criar permissões:', error)
      alert('Erro ao criar permissões')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerenciar Permissões em Massa</DialogTitle>
          <DialogDescription className="text-slate-400">
            Configure permissões para {user?.full_name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Tipo de Permissões */}
          <div className="space-y-3">
            <Label className="text-white font-semibold">Tipo de Permissões</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="can_view" 
                  checked={canView}
                  onCheckedChange={(checked) => setCanView(checked as boolean)}
                />
                <Label htmlFor="can_view" className="text-slate-300 cursor-pointer">
                  Pode visualizar câmeras
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="can_record" 
                  checked={canRecord}
                  onCheckedChange={(checked) => setCanRecord(checked as boolean)}
                />
                <Label htmlFor="can_record" className="text-slate-300 cursor-pointer">
                  Pode gravar câmeras
                </Label>
              </div>
            </div>
          </div>

          {/* Seleção de Câmeras */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-white font-semibold">Selecionar Câmeras</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                className="border-slate-600 hover:bg-slate-700"
              >
                {selectedCameras.length === cameras.length ? 'Desmarcar Todas' : 'Selecionar Todas'}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto p-2 bg-slate-900/50 rounded-lg">
              {cameras.map((camera) => (
                <div
                  key={camera.id}
                  className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedCameras.includes(camera.id)
                      ? 'bg-blue-600/20 border-blue-600'
                      : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'
                  }`}
                  onClick={() => handleToggleCamera(camera.id)}
                >
                  <Checkbox
                    checked={selectedCameras.includes(camera.id)}
                    onCheckedChange={() => handleToggleCamera(camera.id)}
                  />
                  <div className="flex items-center gap-2 flex-1">
                    <Camera className="w-4 h-4 text-blue-400" />
                    <div>
                      <p className="text-sm font-medium text-white">{camera.name}</p>
                      <p className="text-xs text-slate-400">{camera.location}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-sm text-slate-400">
              {selectedCameras.length} de {cameras.length} câmeras selecionadas
            </p>
          </div>

          {/* Botões */}
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-slate-600 hover:bg-slate-700"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading || selectedCameras.length === 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? 'Salvando...' : 'Salvar Permissões'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
