'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // Verificar se usuário está logado
    const userData = localStorage.getItem('user')
    
    if (userData) {
      // Se está logado, redireciona para dashboard
      router.push('/dashboard')
    } else {
      // Se não está logado, redireciona para login
      router.push('/login')
    }
  }, [router])

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      <p className="text-xl text-slate-300">
        Carregando...
      </p>
    </div>
  )
}
