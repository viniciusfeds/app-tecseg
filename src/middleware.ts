import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rotas públicas que não precisam de autenticação
  const publicRoutes = ['/login', '/cadastro']
  
  // Se está tentando acessar rota pública, permite
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }

  // Para rotas protegidas, verifica se tem usuário no localStorage
  // Nota: No middleware não temos acesso ao localStorage, então vamos
  // deixar a verificação para o lado do cliente
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
