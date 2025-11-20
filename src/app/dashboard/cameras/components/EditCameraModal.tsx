'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Loader2 } from 'lucide-react'
import { updateCamera } from '@/lib/cameras'
import type { Camera } from '@/lib/supabase'

interface EditCameraModalProps {
  camera: Camera
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function EditCameraModal({ camera, isOpen, onClose, onSuccess }: EditCameraModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: camera.name,
    rtsp_url: camera.rtsp_url,
    location: camera.location || ''
  })

  useEffect(() => {
    setFormData({
      name: camera.name,
      rtsp_url: camera.rtsp_url,
      location: camera.location || ''
    })
  }, [camera])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.rtsp_url) {
      alert('Preencha todos os campos obrigatórios')
      return
    }

    try {
      setLoading(true)
      await updateCamera(camera.id, {
        name: formData.name,
        rtsp_url: formData.rtsp_url,
        location: formData.location
      })
      
      onSuccess()
    } catch (error) {
      console.error('Erro ao atualizar câmera:', error)
      alert('Erro ao atualizar câmera')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800 border-slate-700 text-white sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Editar Câmera</DialogTitle>
          <DialogDescription className="text-slate-400">
            Atualize os dados da câmera
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nome da Câmera *</Label>
              <Input
                id="edit-name"
                placeholder="Ex: Câmera Entrada Principal"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-slate-900 border-slate-600 text-white"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-rtsp_url">URL RTSP *</Label>
              <Input
                id="edit-rtsp_url"
                placeholder="rtsp://usuario:senha@ip:porta/stream"
                value={formData.rtsp_url}
                onChange={(e) => setFormData({ ...formData, rtsp_url: e.target.value })}
                className="bg-slate-900 border-slate-600 text-white font-mono text-sm"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-location">Localização</Label>
              <Input
                id="edit-location"
                placeholder="Ex: Portaria, Estacionamento, Recepção"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="bg-slate-900 border-slate-600 text-white"
                disabled={loading}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="border-slate-600 hover:bg-slate-700"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar Alterações'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
