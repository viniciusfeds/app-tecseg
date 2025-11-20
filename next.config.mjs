/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuração de porta customizada
  // Para alterar a porta, use: npm run dev -- -p 3001
  // Ou defina a variável de ambiente PORT
  
  // Otimizações
  reactStrictMode: true,
  
  // Configurações de imagem
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

export default nextConfig
