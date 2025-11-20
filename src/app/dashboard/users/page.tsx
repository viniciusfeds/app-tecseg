'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Users, UserCheck, UserX, Clock, ArrowLeft, Search } from 'lucide-react'
import { UserCard } from './components/UserCard'
import { MassPermissionsModal } from './components/MassPermissionsModal'
import { 
  getAllUsers, 
  getPendingUsers, 
  getApprovedUsers,
  approveUser, 
  rejectUser, 
  deleteUser,
  updateUserRole,
  getUserStats,
  type User 
} from '@/lib/users'

export default function UsersManagementPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 })
  const [loading, setLoading] = useState(true)
  const [selectedTab, setSelectedTab] = useState('all')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    const user = JSON.parse(userData)
    if (user.role !== 'admin') {
      router.push('/dashboard')
      return
    }
    setCurrentUser(user)
    loadData()
  }, [router])

  const loadData = async () => {
    setLoading(true)
    try {
      const [usersData, statsData] = await Promise.all([
        getAllUsers(),
        getUserStats()
      ])
      setUsers(usersData)
      setFilteredUsers(usersData)
      setStats(statsData)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    filterUsers()
  }, [searchTerm, selectedTab, users])

  const filterUsers = () => {
    let filtered = users

    // Filtrar por tab
    if (selectedTab === 'pending') {
      filtered = filtered.filter(u => u.status === 'pending')
    } else if (selectedTab === 'approved') {
      filtered = filtered.filter(u => u.status === 'approved')
    } else if (selectedTab === 'rejected') {
      filtered = filtered.filter(u => u.status === 'rejected')
    }

    // Filtrar por busca
    if (searchTerm) {
      filtered = filtered.filter(u => 
        u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredUsers(filtered)
  }

  const handleApprove = async (userId: string) => {
    try {
      await approveUser(userId)
      await loadData()
    } catch (error) {
      console.error('Erro ao aprovar usuário:', error)
      alert('Erro ao aprovar usuário')
    }
  }

  const handleReject = async (userId: string) => {
    try {
      await rejectUser(userId)
      await loadData()
    } catch (error) {
      console.error('Erro ao rejeitar usuário:', error)
      alert('Erro ao rejeitar usuário')
    }
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('Tem certeza que deseja excluir este usuário?')) return
    
    try {
      await deleteUser(userId)
      await loadData()
    } catch (error) {
      console.error('Erro ao excluir usuário:', error)
      alert('Erro ao excluir usuário')
    }
  }

  const handleToggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    if (!confirm(`Tem certeza que deseja tornar este usuário ${newRole === 'admin' ? 'administrador' : 'usuário comum'}?`)) return
    
    try {
      await updateUserRole(userId, newRole)
      await loadData()
    } catch (error) {
      console.error('Erro ao atualizar role:', error)
      alert('Erro ao atualizar role do usuário')
    }
  }

  const handleManagePermissions = (user: User) => {
    setSelectedUser(user)
    setIsPermissionsModalOpen(true)
  }

  if (!currentUser || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/dashboard')}
              className="border-slate-600 hover:bg-slate-700"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-white">Gerenciar Usuários</h1>
              <p className="text-sm text-slate-400">Aprovar, rejeitar e configurar permissões</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Estatísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-400">Total de Usuários</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-blue-400" />
                <span className="text-3xl font-bold text-white">{stats.total}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-400">Pendentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Clock className="w-8 h-8 text-yellow-400" />
                <span className="text-3xl font-bold text-white">{stats.pending}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-400">Aprovados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <UserCheck className="w-8 h-8 text-green-400" />
                <span className="text-3xl font-bold text-white">{stats.approved}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-400">Rejeitados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <UserX className="w-8 h-8 text-red-400" />
                <span className="text-3xl font-bold text-white">{stats.rejected}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Busca */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Buscar por nome ou e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="bg-slate-800/50 border border-slate-700 mb-6">
            <TabsTrigger value="all" className="data-[state=active]:bg-blue-600">
              Todos ({stats.total})
            </TabsTrigger>
            <TabsTrigger value="pending" className="data-[state=active]:bg-yellow-600">
              Pendentes ({stats.pending})
            </TabsTrigger>
            <TabsTrigger value="approved" className="data-[state=active]:bg-green-600">
              Aprovados ({stats.approved})
            </TabsTrigger>
            <TabsTrigger value="rejected" className="data-[state=active]:bg-red-600">
              Rejeitados ({stats.rejected})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={selectedTab}>
            {filteredUsers.length === 0 ? (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="py-12 text-center">
                  <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">Nenhum usuário encontrado</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredUsers.map((user) => (
                  <UserCard
                    key={user.id}
                    user={user}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onDelete={handleDelete}
                    onManagePermissions={handleManagePermissions}
                    onToggleRole={handleToggleRole}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Modal de Permissões */}
      <MassPermissionsModal
        isOpen={isPermissionsModalOpen}
        onClose={() => setIsPermissionsModalOpen(false)}
        user={selectedUser}
        onSuccess={loadData}
      />
    </div>
  )
}
