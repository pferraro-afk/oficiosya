'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Wrench, Eye, EyeOff, AlertCircle, LogIn, CheckCircle } from 'lucide-react'

const BENEFITS = [
  'Perfil profesional completamente gratis',
  'Aparecés en el mapa de toda Argentina',
  'Clientes te contactan directo por WhatsApp',
]

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)

    if (authError) {
      if (authError.message.includes('Invalid login credentials')) {
        setError('Email o contraseña incorrectos. Verificá tus datos.')
      } else if (authError.message.includes('Email not confirmed')) {
        setError('Confirmá tu email antes de iniciar sesión. Revisá tu casilla de correo.')
      } else {
        setError(authError.message)
      }
      return
    }

    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Left panel (desktop only) ── */}
      <div
        className="hidden md:flex md:w-1/2 flex-col justify-between p-12 text-white"
        style={{
          background: 'linear-gradient(135deg, #1e3a5f 0%, #162d4a 50%, #0f1e2e 100%)',
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <div>
          <Link href="/" className="inline-flex items-center gap-2 font-black text-2xl">
            <Wrench size={28} style={{ color: '#f59e0b' }} />
            <span>Oficios<span style={{ color: '#f59e0b' }}>Ya</span></span>
          </Link>
        </div>

        <div>
          <h2 className="text-4xl font-black leading-tight mb-4">
            La plataforma de oficios<br />
            <span style={{ color: '#f59e0b' }}>más grande</span> de Argentina
          </h2>
          <p className="text-blue-200 mb-8 text-lg">
            Conectamos profesionales con clientes de forma directa, sin intermediarios.
          </p>

          <ul className="space-y-4">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-center gap-3">
                <CheckCircle size={20} style={{ color: '#f59e0b' }} className="shrink-0" />
                <span className="text-blue-100 text-sm">{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-blue-300 text-xs">© {new Date().getFullYear()} OficiosYa — Hecho con ♥ en Argentina</p>
      </div>

      {/* ── Right panel: form ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-gray-50">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="md:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 font-black text-2xl text-[#1e3a5f]">
              <Wrench size={26} className="text-[#f59e0b]" />
              <span>Oficios<span className="text-[#f59e0b]">Ya</span></span>
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-black text-gray-900">Bienvenido de vuelta</h1>
            <p className="text-gray-500 mt-1">Ingresá a tu cuenta de OficiosYa</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-8 space-y-5 border border-gray-100">

            {error && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
                <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  required
                  autoComplete="email"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contraseña</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tu contraseña"
                    required
                    autoComplete="current-password"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-white hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2 text-base"
                style={{ backgroundColor: '#1e3a5f' }}
              >
                {loading ? (
                  <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                ) : (
                  <><LogIn size={18} /> Iniciar sesión</>
                )}
              </button>
            </form>

            <div className="border-t border-gray-100 pt-4 text-center space-y-2">
              <p className="text-sm text-gray-500">
                ¿No tenés cuenta?{' '}
                <Link href="/registro" className="text-[#1e3a5f] font-bold hover:underline">
                  Registrate gratis
                </Link>
              </p>
              <p className="text-sm">
                <Link href="/buscar" className="text-gray-400 hover:text-gray-600 text-xs">
                  Buscar profesionales sin registrarse →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
