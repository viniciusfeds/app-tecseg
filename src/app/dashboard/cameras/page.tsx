'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Video, Plus, ArrowLeft, Loader2 } from 'lucide-react'
import { getAllCameras } from '@/lib/cameras'
import type { Camera } from '@/lib/supabase'
import CameraCard from './components/CameraCard'
import AddCameraModal from './components/AddCameraModal'

interface User {
  id: string
  email: string
  full_name: string
  role: string
  status: string
}

export default function CamerasPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [cameras, setCameras] = useState<Camera[]>([])
  const [loading, setLoading] = useState(true)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)

    // Verificar se é admin
    if (parsedUser.role !== 'admin') {
      router.push('/dashboard')
      return
    }

    loadCameras()
  }, [router])

  const loadCameras = async () => {
    try {
      setLoading(true)
      const data = await getAllCameras()
      setCameras(data)
    } catch (error) {
      console.error('Erro ao carregar câmeras:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCameraAdded = () => {
    loadCameras()
    setIsAddModalOpen(false)
  }

  const handleCameraUpdated = () => {
    loadCameras()
  }

  const handleCameraDeleted = () => {
    loadCameras()
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/dashboard')}
              className="text-slate-400 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <div className="bg-orange-600 p-2 rounded-lg">
              <Video className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Gerenciar Câmeras</h1>
              <p className="text-sm text-slate-400">Adicione e configure suas câmeras CFTV</p>
            </div>
          </div>
          
          <Button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-orange-600 hover:bg-orange-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Câmera
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Estatísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Total de Câmeras</CardDescription>
              <CardTitle className="text-3xl text-white">{cameras.length}</CardTitle>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Câmeras Ativas</CardDescription>
              <CardTitle className="text-3xl text-green-500">
                {cameras.filter(c => c.is_active).length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-slate-400">Câmeras Inativas</CardDescription>
              <CardTitle className="text-3xl text-red-500">
                {cameras.filter(c => !c.is_active).length}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Lista de Câmeras */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-orange-600 animate-spin" />
          </div>
        ) : cameras.length === 0 ? (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="py-12 text-center">
              <Video className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Nenhuma câmera cadastrada
              </h3>
              <p className="text-slate-400 mb-6">
                Adicione sua primeira câmera para começar o monitoramento
              </p>
              <Button 
                onClick={() => setIsAddModalOpen(true)}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Câmera
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cameras.map((camera) => (
              <CameraCard
                key={camera.id}
                camera={camera}
                onUpdate={handleCameraUpdated}
                onDelete={handleCameraDeleted}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modal de Adicionar Câmera */}
      <AddCameraModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleCameraAdded}
      />
    </div>
  )
}
