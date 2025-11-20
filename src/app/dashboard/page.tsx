'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Video, Users, Camera, FileVideo, LogOut, Settings, ScanLine, Brain, Zap } from 'lucide-react'
import { getUserStats } from '@/lib/users'

interface User {
  id: string
  email: string
  full_name: string
  role: string
  status: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [pendingUsersCount, setPendingUsersCount] = useState(0)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)
    
    // Carregar contagem de usuários pendentes se for admin
    if (parsedUser.role === 'admin') {
      loadPendingUsers()
    }
  }, [router])

  const loadPendingUsers = async () => {
    try {
      const stats = await getUserStats()
      setPendingUsersCount(stats.pending)
    } catch (error) {
      console.error('Erro ao carregar usuários pendentes:', error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    router.push('/login')
  }

  if (!user) {
    return null
  }

  const isAdmin = user.role === 'admin'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Video className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Sistema CFTV</h1>
              <p className="text-sm text-slate-400">Monitoramento em Tempo Real</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white">{user.full_name}</p>
              <p className="text-xs text-slate-400">
                {isAdmin ? 'Administrador' : 'Usuário'}
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleLogout}
              className="border-slate-600 hover:bg-slate-700"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">
            Bem-vindo, {user.full_name.split(' ')[0]}!
          </h2>
          <p className="text-slate-400">
            Gerencie suas câmeras e visualize gravações
          </p>
        </div>

        {/* Cards de Navegação */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Câmeras ao Vivo */}
          <Card 
            className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors cursor-pointer"
            onClick={() => router.push('/dashboard/live')}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="bg-blue-600 p-3 rounded-lg">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>
              <CardTitle className="text-white mt-4">Câmeras ao Vivo</CardTitle>
              <CardDescription className="text-slate-400">
                Visualize transmissões em tempo real
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={() => router.push('/dashboard/live')}
              >
                Acessar
              </Button>
            </CardContent>
          </Card>

          {/* Gravações */}
          <Card 
            className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors cursor-pointer"
            onClick={() => router.push('/dashboard/recordings')}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="bg-purple-600 p-3 rounded-lg">
                  <FileVideo className="w-6 h-6 text-white" />
                </div>
              </div>
              <CardTitle className="text-white mt-4">Gravações</CardTitle>
              <CardDescription className="text-slate-400">
                Acesse e gerencie gravações
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-purple-600 hover:bg-purple-700"
                onClick={() => router.push('/dashboard/recordings')}
              >
                Acessar
              </Button>
            </CardContent>
          </Card>

          {/* Gerenciar Usuários (Admin) */}
          {isAdmin && (
            <Card 
              className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors cursor-pointer"
              onClick={() => router.push('/dashboard/users')}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="bg-green-600 p-3 rounded-lg">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  {pendingUsersCount > 0 && (
                    <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                      {pendingUsersCount}
                    </span>
                  )}
                </div>
                <CardTitle className="text-white mt-4">Gerenciar Usuários</CardTitle>
                <CardDescription className="text-slate-400">
                  Aprovar e gerenciar acessos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={() => router.push('/dashboard/users')}
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Gerenciar Câmeras (Admin) */}
          {isAdmin && (
            <Card 
              className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors cursor-pointer"
              onClick={() => router.push('/dashboard/cameras')}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="bg-orange-600 p-3 rounded-lg">
                    <Settings className="w-6 h-6 text-white" />
                  </div>
                </div>
                <CardTitle className="text-white mt-4">Gerenciar Câmeras</CardTitle>
                <CardDescription className="text-slate-400">
                  Adicionar e configurar câmeras
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  className="w-full bg-orange-600 hover:bg-orange-700"
                  onClick={() => router.push('/dashboard/cameras')}
                >
                  Acessar
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Módulo LPR - Em Desenvolvimento */}
          <Card 
            className="bg-slate-800/50 border-slate-700 opacity-60 cursor-not-allowed relative"
          >
            <div className="absolute top-4 right-4 bg-yellow-600 text-white text-xs font-bold px-2 py-1 rounded-full">
              EM BREVE
            </div>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="bg-cyan-600 p-3 rounded-lg">
                  <ScanLine className="w-6 h-6 text-white" />
                </div>
              </div>
              <CardTitle className="text-white mt-4">Módulo LPR</CardTitle>
              <CardDescription className="text-slate-400">
                Reconhecimento de Placas Veiculares
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-cyan-600 hover:bg-cyan-700"
                disabled
              >
                Em Desenvolvimento
              </Button>
            </CardContent>
          </Card>

          {/* Módulo IA - Em Desenvolvimento */}
          <Card 
            className="bg-slate-800/50 border-slate-700 opacity-60 cursor-not-allowed relative"
          >
            <div className="absolute top-4 right-4 bg-yellow-600 text-white text-xs font-bold px-2 py-1 rounded-full">
              EM BREVE
            </div>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="bg-pink-600 p-3 rounded-lg">
                  <Brain className="w-6 h-6 text-white" />
                </div>
              </div>
              <CardTitle className="text-white mt-4">Módulo IA</CardTitle>
              <CardDescription className="text-slate-400">
                Inteligência Artificial e Análise
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-pink-600 hover:bg-pink-700"
                disabled
              >
                Em Desenvolvimento
              </Button>
            </CardContent>
          </Card>

          {/* Módulo - Em Desenvolvimento */}
          <Card 
            className="bg-slate-800/50 border-slate-700 opacity-60 cursor-not-allowed relative"
          >
            <div className="absolute top-4 right-4 bg-yellow-600 text-white text-xs font-bold px-2 py-1 rounded-full">
              EM BREVE
            </div>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="bg-indigo-600 p-3 rounded-lg">
                  <Zap className="w-6 h-6 text-white" />
                </div>
              </div>
              <CardTitle className="text-white mt-4">Dashboard</CardTitle>
              <CardDescription className="text-slate-400">
                Funcionalidade em Desenvolvimento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full bg-indigo-600 hover:bg-indigo-700"
                disabled
              >
                Em Desenvolvimento
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Informações Importantes */}
        <Card className="mt-8 bg-blue-900/20 border-blue-700">
          <CardHeader>
            <CardTitle className="text-white">📋 Status do Sistema</CardTitle>
          </CardHeader>
          <CardContent className="text-slate-300">
            <p className="mb-2">✅ <strong>MÓDULO 1 COMPLETO:</strong> Autenticação e Estrutura Base</p>
            <p className="mb-2">✅ <strong>MÓDULO 2 COMPLETO:</strong> Gerenciamento de Câmeras</p>
            <p className="mb-2">✅ <strong>MÓDULO 3 COMPLETO:</strong> Visualização ao Vivo e Gravações</p>
            <p className="mb-2">✅ <strong>MÓDULO 4 COMPLETO:</strong> Painel Administrativo e Aprovações</p>
            <p className="mb-2">🔄 <strong>MÓDULO LPR:</strong> Em Desenvolvimento</p>
            <p className="mb-2">🔄 <strong>MÓDULO IA:</strong> Em Desenvolvimento</p>
            <p>🔄 <strong>DASHBOARD:</strong> Em Desenvolvimento</p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
