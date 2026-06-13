'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import { Wrench, Menu, X } from 'lucide-react'

export default function Navbar() {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setUser(data.session.user)
        fetchAvatar(data.session.user.id)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchAvatar(session.user.id)
      else setAvatarUrl(null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  async function fetchAvatar(userId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('foto_url')
      .eq('id', userId)
      .single()
    if (data?.foto_url) setAvatarUrl(data.foto_url)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setMenuOpen(false)
    window.location.href = '/'
  }

  return (
    <nav className="bg-[#1e3a5f] text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <Wrench className="text-[#f59e0b]" size={24} />
            <span>Oficios<span className="text-[#f59e0b]">Ya</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/buscar" className="hover:text-[#f59e0b] transition-colors text-sm font-medium">
              Buscar profesional
            </Link>
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard" className="hover:text-[#f59e0b] transition-colors text-sm font-medium">
                  Dashboard
                </Link>
                {avatarUrl ? (
                  <Link href="/dashboard">
                    <Image
                      src={avatarUrl}
                      alt="Avatar"
                      width={36}
                      height={36}
                      className="rounded-full object-cover border-2 border-[#f59e0b] cursor-pointer"
                    />
                  </Link>
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#f59e0b] flex items-center justify-center text-[#1e3a5f] font-bold text-sm">
                    {user.email?.[0]?.toUpperCase() ?? 'U'}
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-300 hover:text-white transition-colors"
                >
                  Salir
                </button>
              </div>
            ) : (
              <Link
                href="/registro"
                className="bg-[#f59e0b] text-[#1e3a5f] px-4 py-2 rounded-lg font-semibold text-sm hover:bg-amber-400 transition-colors"
              >
                Registrarse
              </Link>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-3 border-t border-[#2a4e7f] pt-3">
            <Link
              href="/buscar"
              className="block py-2 hover:text-[#f59e0b] transition-colors text-sm"
              onClick={() => setMenuOpen(false)}
            >
              Buscar profesional
            </Link>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="block py-2 hover:text-[#f59e0b] transition-colors text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="block py-2 text-gray-300 hover:text-white transition-colors text-sm"
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="block py-2 hover:text-[#f59e0b] transition-colors text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/registro"
                  className="block bg-[#f59e0b] text-[#1e3a5f] px-4 py-2 rounded-lg font-semibold text-sm text-center"
                  onClick={() => setMenuOpen(false)}
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
