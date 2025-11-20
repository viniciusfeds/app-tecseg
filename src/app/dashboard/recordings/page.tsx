'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  FileVideo, 
  ArrowLeft, 
  Loader2, 
  Search, 
  Calendar,
  Download,
  Play,
  Trash2,
  Filter
} from 'lucide-react'
import { getActiveCameras, getUserPermissions } from '@/lib/cameras'
import type { Camera } from '@/lib/supabase'

interface User {
  id: string
  email: string
  full_name: string
  role: string
  status: string
}

interface Recording {
  id: string
  camera_id: string
  camera_name: string
  start_time: string
  end_time: string
  duration: number
  file_size: number
  file_path: string
}

export default function RecordingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [cameras, setCameras] = useState<Camera[]>([])
  const [recordings, setRecordings] = useState<Recording[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCamera, setSelectedCamera] = useState<string>('all')
  const [searchDate, setSearchDate] = useState('')
  const [selectedRecording, setSelectedRecording] = useState<Recording | null>(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)

    loadData(parsedUser)
  }, [router])

  const loadData = async (currentUser: User) => {
    try {
      setLoading(true)
      
      if (currentUser.role === 'admin') {
        const allCameras = await getActiveCameras()
        setCameras(allCameras)
      } else {
        const permissions = await getUserPermissions(currentUser.id)
        const userCameras = permissions
          .filter((p: any) => p.cameras?.is_active && p.can_view)
          .map((p: any) => p.cameras)
        setCameras(userCameras)
      }

      // Simulação de gravações - Em produção, buscar do banco de dados
      const mockRecordings: Recording[] = [
        {
          id: '1',
          camera_id: 'cam1',
          camera_name: 'Câmera Entrada',
          start_time: '2024-01-15T08:00:00',
          end_time: '2024-01-15T09:00:00',
          duration: 3600,
          file_size: 524288000,
          file_path: '/recordings/cam1_20240115_080000.mp4'
        },
        {
          id: '2',
          camera_id: 'cam1',
          camera_name: 'Câmera Entrada',
          start_time: '2024-01-15T09:00:00',
          end_time: '2024-01-15T10:00:00',
          duration: 3600,
          file_size: 512000000,
          file_path: '/recordings/cam1_20240115_090000.mp4'
        }
      ]
      setRecordings(mockRecordings)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
  }

  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024)
    return `${mb.toFixed(2)} MB`
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredRecordings = recordings.filter(recording => {
    const cameraMatch = selectedCamera === 'all' || recording.camera_id === selectedCamera
    const dateMatch = !searchDate || recording.start_time.includes(searchDate)
    return cameraMatch && dateMatch
  })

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
            <div className="bg-purple-600 p-2 rounded-lg">
              <FileVideo className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Gravações</h1>
              <p className="text-sm text-slate-400">Acesse e gerencie gravações</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filtros */}
            <div className="lg:col-span-1">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white text-sm flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Filtros
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Filtro por Câmera */}
                  <div>
                    <Label className="text-slate-300 text-sm mb-2 block">Câmera</Label>
                    <select
                      value={selectedCamera}
                      onChange={(e) => setSelectedCamera(e.target.value)}
                      className="w-full bg-slate-700 border-slate-600 text-white rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="all">Todas as câmeras</option>
                      {cameras.map((camera) => (
                        <option key={camera.id} value={camera.id}>
                          {camera.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Filtro por Data */}
                  <div>
                    <Label className="text-slate-300 text-sm mb-2 block">Data</Label>
                    <Input
                      type="date"
                      value={searchDate}
                      onChange={(e) => setSearchDate(e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>

                  {/* Estatísticas */}
                  <div className="pt-4 border-t border-slate-700">
                    <p className="text-xs text-slate-400 mb-2">Estatísticas</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Total:</span>
                        <span className="text-white font-medium">{filteredRecordings.length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Tamanho:</span>
                        <span className="text-white font-medium">
                          {formatFileSize(filteredRecordings.reduce((acc, r) => acc + r.file_size, 0))}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Lista de Gravações */}
            <div className="lg:col-span-3">
              {selectedRecording ? (
                <Card className="bg-slate-800/50 border-slate-700 mb-6">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white">
                        {selectedRecording.camera_name}
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedRecording(null)}
                        className="text-slate-400 hover:text-white"
                      >
                        Fechar
                      </Button>
                    </div>
                    <CardDescription className="text-slate-400">
                      {formatDateTime(selectedRecording.start_time)} - {formatDateTime(selectedRecording.end_time)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* Player de Vídeo */}
                    <div className="relative bg-black rounded-lg overflow-hidden aspect-video mb-4">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <FileVideo className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                          <p className="text-slate-400 mb-2">Player de Gravação</p>
                          <p className="text-xs text-slate-500 font-mono mb-4">
                            {selectedRecording.file_path}
                          </p>
                          <p className="text-xs text-slate-600">
                            Integração com player de vídeo em desenvolvimento
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Informações e Ações */}
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-slate-400">
                        <p>Duração: {formatDuration(selectedRecording.duration)}</p>
                        <p>Tamanho: {formatFileSize(selectedRecording.file_size)}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                          <Download className="w-4 h-4 mr-2" />
                          Baixar
                        </Button>
                        {user.role === 'admin' && (
                          <Button size="sm" variant="destructive">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Excluir
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : null}

              {/* Grid de Gravações */}
              {filteredRecordings.length === 0 ? (
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="py-12 text-center">
                    <FileVideo className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">
                      Nenhuma gravação encontrada
                    </h3>
                    <p className="text-slate-400">
                      Ajuste os filtros ou aguarde novas gravações
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredRecordings.map((recording) => (
                    <Card 
                      key={recording.id}
                      className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors cursor-pointer"
                      onClick={() => setSelectedRecording(recording)}
                    >
                      <CardHeader>
                        <CardTitle className="text-white text-base flex items-center gap-2">
                          <FileVideo className="w-5 h-5 text-purple-500" />
                          {recording.camera_name}
                        </CardTitle>
                        <CardDescription className="text-slate-400 text-sm">
                          {formatDateTime(recording.start_time)}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm">
                          <div className="text-slate-400">
                            <p>Duração: {formatDuration(recording.duration)}</p>
                            <p>Tamanho: {formatFileSize(recording.file_size)}</p>
                          </div>
                          <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                            <Play className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
