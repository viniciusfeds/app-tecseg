'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Video, ArrowLeft, Loader2, Maximize2, Volume2, VolumeX, Play, Pause } from 'lucide-react'
import { getActiveCameras, getUserPermissions } from '@/lib/cameras'
import type { Camera } from '@/lib/supabase'

interface User {
  id: string
  email: string
  full_name: string
  role: string
  status: string
}

interface CameraWithPermissions extends Camera {
  can_view: boolean
  can_record: boolean
}

export default function LivePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [cameras, setCameras] = useState<CameraWithPermissions[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCamera, setSelectedCamera] = useState<CameraWithPermissions | null>(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)

    loadCameras(parsedUser)
  }, [router])

  const loadCameras = async (currentUser: User) => {
    try {
      setLoading(true)
      
      if (currentUser.role === 'admin') {
        // Admin vê todas as câmeras ativas
        const allCameras = await getActiveCameras()
        const camerasWithPermissions = allCameras.map(camera => ({
          ...camera,
          can_view: true,
          can_record: true
        }))
        setCameras(camerasWithPermissions)
        if (camerasWithPermissions.length > 0) {
          setSelectedCamera(camerasWithPermissions[0])
        }
      } else {
        // Usuário comum vê apenas câmeras com permissão
        const permissions = await getUserPermissions(currentUser.id)
        const camerasWithPermissions = permissions
          .filter((p: any) => p.cameras?.is_active && p.can_view)
          .map((p: any) => ({
            ...p.cameras,
            can_view: p.can_view,
            can_record: p.can_record
          }))
        setCameras(camerasWithPermissions)
        if (camerasWithPermissions.length > 0) {
          setSelectedCamera(camerasWithPermissions[0])
        }
      }
    } catch (error) {
      console.error('Erro ao carregar câmeras:', error)
    } finally {
      setLoading(false)
    }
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
            <div className="bg-blue-600 p-2 rounded-lg">
              <Video className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Câmeras ao Vivo</h1>
              <p className="text-sm text-slate-400">Visualização em tempo real</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : cameras.length === 0 ? (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="py-12 text-center">
              <Video className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Nenhuma câmera disponível
              </h3>
              <p className="text-slate-400 mb-6">
                {user.role === 'admin' 
                  ? 'Adicione câmeras no painel de gerenciamento'
                  : 'Você não tem permissão para visualizar câmeras'}
              </p>
              {user.role === 'admin' && (
                <Button 
                  onClick={() => router.push('/dashboard/cameras')}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Gerenciar Câmeras
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Player Principal */}
            <div className="lg:col-span-3">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center justify-between">
                    <span>{selectedCamera?.name}</span>
                    <span className="text-sm font-normal text-slate-400">
                      {selectedCamera?.location}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Player de Vídeo */}
                  <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                    <VideoPlayer camera={selectedCamera} />
                  </div>

                  {/* Controles */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-2 text-sm text-slate-400">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        AO VIVO
                      </span>
                    </div>
                    
                    {selectedCamera?.can_record && (
                      <Button 
                        size="sm"
                        className="bg-red-600 hover:bg-red-700"
                      >
                        <div className="w-3 h-3 bg-white rounded-full mr-2"></div>
                        Gravar
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Lista de Câmeras */}
            <div className="lg:col-span-1">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white text-sm">
                    Câmeras Disponíveis ({cameras.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {cameras.map((camera) => (
                    <button
                      key={camera.id}
                      onClick={() => setSelectedCamera(camera)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedCamera?.id === camera.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Video className="w-4 h-4" />
                        <span className="font-medium text-sm">{camera.name}</span>
                      </div>
                      <p className="text-xs opacity-80">{camera.location}</p>
                      {camera.can_record && (
                        <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded mt-1 inline-block">
                          Gravação
                        </span>
                      )}
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// Componente de Player de Vídeo com integração RTSP
function VideoPlayer({ camera }: { camera: CameraWithPermissions | null }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!camera || !videoRef.current) return

    setIsLoading(true)
    setError(null)

    // Configurar o stream de vídeo
    const video = videoRef.current
    
    // Para RTSP, você precisará de um servidor intermediário que converta para HLS ou WebRTC
    // Aqui está um exemplo usando HLS (HTTP Live Streaming)
    
    // Opção 1: Se você tiver um servidor que converte RTSP para HLS
    // const hlsUrl = camera.rtsp_url.replace('rtsp://', 'http://seu-servidor/hls/')
    
    // Opção 2: Usar WebRTC (mais complexo, mas melhor latência)
    // Opção 3: Usar um serviço como Wowza, Ant Media Server, etc.
    
    // Por enquanto, vamos simular com um vídeo de demonstração
    // Em produção, substitua pela URL HLS real do seu servidor
    const setupVideo = async () => {
      try {
        // Exemplo: Se você usar HLS.js para streams HLS
        // if (Hls.isSupported()) {
        //   const hls = new Hls()
        //   hls.loadSource(hlsUrl)
        //   hls.attachMedia(video)
        // }
        
        // Para demonstração, vamos usar um stream de teste público
        // SUBSTITUA isso pela sua implementação real de streaming
        video.src = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8'
        
        video.onloadedmetadata = () => {
          setIsLoading(false)
          video.play().catch(err => {
            console.error('Erro ao reproduzir:', err)
            setError('Erro ao iniciar reprodução')
          })
        }

        video.onerror = () => {
          setIsLoading(false)
          setError('Erro ao carregar stream da câmera')
        }

        video.onplay = () => setIsPlaying(true)
        video.onpause = () => setIsPlaying(false)

      } catch (err) {
        setIsLoading(false)
        setError('Erro ao configurar stream')
        console.error('Erro ao configurar vídeo:', err)
      }
    }

    setupVideo()

    return () => {
      if (videoRef.current) {
        videoRef.current.pause()
        videoRef.current.src = ''
      }
    }
  }, [camera])

  const togglePlay = () => {
    if (!videoRef.current) return
    
    if (isPlaying) {
      videoRef.current.pause()
    } else {
      videoRef.current.play()
    }
  }

  const toggleMute = () => {
    if (!videoRef.current) return
    videoRef.current.muted = !isMuted
    setIsMuted(!isMuted)
  }

  const toggleFullscreen = () => {
    if (!videoRef.current) return
    
    if (!isFullscreen) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen()
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      }
    }
    setIsFullscreen(!isFullscreen)
  }

  if (!camera) {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <p className="text-slate-400">Selecione uma câmera</p>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 bg-slate-900">
      {/* Vídeo Player */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        muted={isMuted}
        playsInline
        autoPlay
      />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Conectando à câmera...</p>
            <p className="text-xs text-slate-500 mt-2 font-mono">{camera.rtsp_url}</p>
          </div>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80">
          <div className="text-center">
            <Video className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <p className="text-red-400 mb-2">{error}</p>
            <p className="text-xs text-slate-500 font-mono mb-4">{camera.rtsp_url}</p>
            <Button
              size="sm"
              onClick={() => window.location.reload()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Tentar Novamente
            </Button>
          </div>
        </div>
      )}

      {/* Controles de Vídeo */}
      {!isLoading && !error && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 hover:opacity-100 transition-opacity">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={togglePlay}
                className="text-white hover:bg-white/20"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={toggleMute}
                className="text-white hover:bg-white/20"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
              <span className="text-xs text-white/80 ml-2">
                {camera.name}
              </span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={toggleFullscreen}
              className="text-white hover:bg-white/20"
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Indicador de Stream ao Vivo */}
      {!isLoading && !error && (
        <div className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
          AO VIVO
        </div>
      )}
    </div>
  )
}
