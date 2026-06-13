import Link from 'next/link'
import { Wrench, Search, Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 text-white text-center"
      style={{
        background: 'linear-gradient(135deg, #1e3a5f 0%, #162d4a 100%)',
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
        backgroundSize: '26px 26px',
      }}
    >
      <Link href="/" className="flex items-center gap-2 font-black text-2xl mb-12">
        <Wrench size={26} style={{ color: '#f59e0b' }} />
        <span>Oficios<span style={{ color: '#f59e0b' }}>Ya</span></span>
      </Link>

      <div
        className="text-8xl font-black mb-4"
        style={{ color: '#f59e0b', lineHeight: 1 }}
      >
        404
      </div>

      <h1 className="text-2xl font-bold mb-2">Página no encontrada</h1>
      <p className="text-blue-200 text-sm mb-10 max-w-sm">
        El contenido que buscás no existe o fue eliminado.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-colors"
          style={{ backgroundColor: '#f59e0b', color: '#1e3a5f' }}
        >
          <Home size={18} /> Volver al inicio
        </Link>
        <Link
          href="/buscar"
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold border border-white/20 hover:bg-white/10 transition-colors"
        >
          <Search size={18} /> Buscar profesionales
        </Link>
      </div>
    </div>
  )
}
