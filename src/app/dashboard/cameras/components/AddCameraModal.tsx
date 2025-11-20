'use client'

import { useState } from 'react'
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
import { createCamera } from '@/lib/cameras'

interface AddCameraModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function AddCameraModal({ isOpen, onClose, onSuccess }: AddCameraModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    rtsp_url: '',
    location: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.rtsp_url) {
      alert('Preencha todos os campos obrigatórios')
      return
    }

    try {
      setLoading(true)
      await createCamera({
        name: formData.name,
        rtsp_url: formData.rtsp_url,
        location: formData.location,
        is_active: true
      })
      
      setFormData({ name: '', rtsp_url: '', location: '' })
      onSuccess()
    } catch (error) {
      console.error('Erro ao criar câmera:', error)
      alert('Erro ao criar câmera')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setFormData({ name: '', rtsp_url: '', location: '' })
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-slate-800 border-slate-700 text-white sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Adicionar Nova Câmera</DialogTitle>
          <DialogDescription className="text-slate-400">
            Preencha os dados da câmera CFTV
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome da Câmera *</Label>
              <Input
                id="name"
                placeholder="Ex: Câmera Entrada Principal"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-slate-900 border-slate-600 text-white"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rtsp_url">URL RTSP *</Label>
              <Input
                id="rtsp_url"
                placeholder="rtsp://usuario:senha@ip:porta/stream"
                value={formData.rtsp_url}
                onChange={(e) => setFormData({ ...formData, rtsp_url: e.target.value })}
                className="bg-slate-900 border-slate-600 text-white font-mono text-sm"
                disabled={loading}
              />
              <p className="text-xs text-slate-400">
                Exemplo: rtsp://admin:123456@192.168.1.100:554/stream1
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Localização</Label>
              <Input
                id="location"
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
              onClick={handleClose}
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
                  Adicionando...
                </>
              ) : (
                'Adicionar Câmera'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
