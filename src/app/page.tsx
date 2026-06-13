'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import WorkerCard from '@/components/WorkerCard'
import { supabase } from '@/lib/supabase'
import type { ProfileWithRating } from '@/lib/types'
import {
  Search,
  MapPin,
  Users,
  Briefcase,
  Star,
  Zap,
  Droplets,
  HardHat,
  Hammer,
  Paintbrush,
  Flame,
  Wrench,
  Home,
  TreePine,
  KeyRound,
  CheckCircle,
  ChevronRight,
  Phone,
} from 'lucide-react'

const OFICIOS_DATA = [
  { nombre: 'Electricista', icon: Zap, bg: 'bg-yellow-100', color: 'text-yellow-600', border: 'hover:border-yellow-400' },
  { nombre: 'Plomero', icon: Droplets, bg: 'bg-blue-100', color: 'text-blue-600', border: 'hover:border-blue-400' },
  { nombre: 'Albañil', icon: HardHat, bg: 'bg-orange-100', color: 'text-orange-600', border: 'hover:border-orange-400' },
  { nombre: 'Carpintero', icon: Hammer, bg: 'bg-amber-100', color: 'text-amber-700', border: 'hover:border-amber-400' },
  { nombre: 'Pintor', icon: Paintbrush, bg: 'bg-pink-100', color: 'text-pink-600', border: 'hover:border-pink-400' },
  { nombre: 'Gasista', icon: Flame, bg: 'bg-red-100', color: 'text-red-600', border: 'hover:border-red-400' },
  { nombre: 'Herrero', icon: Wrench, bg: 'bg-gray-100', color: 'text-gray-700', border: 'hover:border-gray-400' },
  { nombre: 'Techista', icon: Home, bg: 'bg-indigo-100', color: 'text-indigo-600', border: 'hover:border-indigo-400' },
  { nombre: 'Jardinero', icon: TreePine, bg: 'bg-green-100', color: 'text-green-600', border: 'hover:border-green-400' },
  { nombre: 'Cerrajero', icon: KeyRound, bg: 'bg-purple-100', color: 'text-purple-600', border: 'hover:border-purple-400' },
]

const STATS = [
  { icon: Users, value: '500+', label: 'Profesionales registrados' },
  { icon: Briefcase, value: '10', label: 'Tipos de oficios' },
  { icon: MapPin, value: '24', label: 'Provincias cubiertas' },
  { icon: Star, value: '4.8★', label: 'Calificación promedio' },
]

const PASOS = [
  {
    numero: '01',
    titulo: 'Elegí el oficio',
    descripcion: 'Seleccioná entre 10 categorías disponibles de profesionales de tu zona.',
    icon: Search,
  },
  {
    numero: '02',
    titulo: 'Mirá el mapa',
    descripcion: 'Encontrá profesionales cerca tuyo con mapa interactivo y filtrá por zona.',
    icon: MapPin,
  },
  {
    numero: '03',
    titulo: 'Contactá directo',
    descripcion: 'WhatsApp instantáneo, sin comisiones ni intermediarios.',
    icon: Phone,
  },
]

const BENEFICIOS = [
  'Perfil profesional gratuito',
  'Aparecés en el mapa de tu zona',
  'Clientes te contactan por WhatsApp',
  'Gestioná tu disponibilidad en tiempo real',
]

export default function HomePage() {
  const router = useRouter()
  const [oficio, setOficio] = useState('')
  const [ciudad, setCiudad] = useState('')
  const [totalWorkers, setTotalWorkers] = useState(0)
  const [oficiosCounts, setOficiosCounts] = useState<Record<string, number>>({})
  const [featuredWorkers, setFeaturedWorkers] = useState<ProfileWithRating[]>([])

  useEffect(() => {
    async function fetchData() {
      // Total count
      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
      if (count) setTotalWorkers(count)

      // Counts by oficio
      const { data: allProfiles } = await supabase
        .from('profiles')
        .select('oficio')
      if (allProfiles) {
        const counts: Record<string, number> = {}
        allProfiles.forEach((p) => {
          counts[p.oficio] = (counts[p.oficio] ?? 0) + 1
        })
        setOficiosCounts(counts)
      }

      // Featured: up to 3 available workers
      const { data: featured } = await supabase
        .from('profiles')
        .select('*')
        .eq('disponible', true)
        .limit(3)

      if (featured && featured.length > 0) {
        const { data: reviews } = await supabase
          .from('reviews')
          .select('worker_id, estrellas')

        const ratingsMap: Record<string, { sum: number; count: number }> = {}
        reviews?.forEach((r) => {
          if (!ratingsMap[r.worker_id]) ratingsMap[r.worker_id] = { sum: 0, count: 0 }
          ratingsMap[r.worker_id].sum += r.estrellas
          ratingsMap[r.worker_id].count += 1
        })

        const withRatings: ProfileWithRating[] = featured.map((p) => ({
          ...p,
          avg_rating: ratingsMap[p.id]
            ? ratingsMap[p.id].sum / ratingsMap[p.id].count
            : 0,
          review_count: ratingsMap[p.id]?.count ?? 0,
        }))

        // Sort by avg_rating desc
        withRatings.sort((a, b) => b.avg_rating - a.avg_rating)
        setFeaturedWorkers(withRatings)
      }
    }
    fetchData()
  }, [])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (oficio) params.set('oficio', oficio)
    if (ciudad) params.set('ciudad', ciudad)
    router.push(`/buscar?${params.toString()}`)
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* ── HERO ── */}
      <section
        className="relative overflow-hidden text-white py-20 px-4 lg:py-28"
        style={{
          backgroundColor: '#1e3a5f',
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      >
        {/* Blobs */}
        <div
          className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: '#f59e0b', opacity: 0.18, filter: 'blur(80px)', transform: 'translate(30%, -30%)' }}
        />
        <div
          className="absolute bottom-0 left-0 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: '#60a5fa', opacity: 0.1, filter: 'blur(80px)', transform: 'translate(-30%, 30%)' }}
        />

        <div className="relative max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Left: text + search */}
            <div>
              {/* Badge */}
              <div className="anim-up inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 text-sm mb-6 backdrop-blur-sm border border-white/20">
                <span
                  className="pulse-dot w-2 h-2 rounded-full bg-green-400 inline-block"
                />
                <span>Más de {totalWorkers > 0 ? totalWorkers : 500}+ profesionales activos en Argentina</span>
              </div>

              <h1 className="anim-up-1 text-5xl lg:text-6xl font-black leading-tight mb-4">
                El profesional que<br />
                necesitás,{' '}
                <span style={{ color: '#f59e0b' }}>a un click</span>
              </h1>

              <p className="anim-up-2 text-lg text-blue-100 mb-8 max-w-lg">
                Electricistas, plomeros, carpinteros y más — conectate directo por WhatsApp, sin intermediarios.
              </p>

              {/* Search bar */}
              <form
                onSubmit={handleSearch}
                className="anim-up-3 bg-white rounded-2xl p-3 shadow-2xl max-w-xl flex flex-col sm:flex-row gap-3"
              >
                <select
                  value={oficio}
                  onChange={(e) => setOficio(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-gray-700 text-sm focus:outline-none focus:ring-2 bg-white"
                  style={{ focusRingColor: '#1e3a5f' } as React.CSSProperties}
                >
                  <option value="">Todos los oficios</option>
                  {OFICIOS_DATA.map((o) => (
                    <option key={o.nombre} value={o.nombre}>{o.nombre}</option>
                  ))}
                </select>

                <input
                  type="text"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ciudad (ej: Rosario)"
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-gray-700 text-sm focus:outline-none focus:ring-2"
                />

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 justify-center transition-colors"
                  style={{ backgroundColor: '#f59e0b', color: '#1e3a5f' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#d97706')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#f59e0b')}
                >
                  <Search size={16} />
                  Buscar
                </button>
              </form>

              {/* Trust badges */}
              <div className="anim-up-4 flex flex-wrap gap-4 mt-5 text-sm text-blue-100">
                {['Gratis', 'Sin intermediarios', 'Contacto directo'].map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <CheckCircle size={14} className="text-green-400" />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: floating decorative cards */}
            <div className="hidden lg:flex flex-col items-center gap-5 relative py-8">
              {/* Card 1 */}
              <div
                className="anim-float w-64 bg-white rounded-2xl shadow-2xl p-4 flex items-center gap-3 self-start ml-8"
              >
                <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center shrink-0">
                  <Zap size={20} className="text-yellow-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Carlos R.</p>
                  <p className="text-xs text-gray-500">Electricista</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star size={11} className="text-yellow-500 fill-yellow-500" />
                    <span className="text-xs font-medium text-gray-700">5.0</span>
                    <span className="ml-1 w-2 h-2 rounded-full bg-green-500 inline-block" />
                    <span className="text-xs text-green-600">Disponible</span>
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div
                className="anim-float-2 w-64 bg-white rounded-2xl shadow-2xl p-4 flex items-center gap-3 self-end mr-4"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                  <Droplets size={20} className="text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Miguel F.</p>
                  <p className="text-xs text-gray-500">Plomero</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star size={11} className="text-yellow-500 fill-yellow-500" />
                    <span className="text-xs font-medium text-gray-700">4.8</span>
                    <span className="ml-1 w-2 h-2 rounded-full bg-green-500 inline-block" />
                    <span className="text-xs text-green-600">Disponible</span>
                  </div>
                </div>
              </div>

              {/* Card 3 — stats badge */}
              <div
                className="anim-float-3 w-56 rounded-2xl p-4 self-start ml-12"
                style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.25)' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Star size={16} className="text-yellow-400 fill-yellow-400" />
                  <span className="text-white font-bold">4.8★</span>
                  <span className="text-blue-200 text-xs">Calificación promedio</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-blue-300" />
                  <span className="text-white text-sm font-semibold">500+</span>
                  <span className="text-blue-200 text-xs">Profesionales</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="bg-white border-b border-gray-100 py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x divide-gray-100">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex flex-col items-center text-center px-4">
                <Icon size={22} className="mb-2" style={{ color: '#1e3a5f' }} />
                <span className="text-3xl font-black" style={{ color: '#1e3a5f' }}>{value}</span>
                <span className="text-gray-500 text-xs mt-1">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BUSCÁ POR OFICIO ── */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-[#1e3a5f] mb-2">¿Qué servicio necesitás?</h2>
            <span className="inline-block bg-[#1e3a5f] text-white text-xs font-semibold px-3 py-1 rounded-full">
              Hacé click para buscar
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {OFICIOS_DATA.map(({ nombre, icon: Icon, bg, color }) => (
              <Link
                key={nombre}
                href={`/buscar?oficio=${encodeURIComponent(nombre)}`}
                className="flex flex-col items-center gap-3 bg-white rounded-2xl p-5 shadow-sm border-2 border-transparent hover:border-[#1e3a5f] hover:-translate-y-1 hover:shadow-md transition-all group"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${bg} ${color} group-hover:scale-110 transition-transform`}>
                  <Icon size={26} />
                </div>
                <span className="text-sm font-semibold text-gray-800 text-center">{nombre}</span>
                <span className="text-xs text-gray-400">
                  {oficiosCounts[nombre] ?? 0} profesionales
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CÓMO FUNCIONA ── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-black text-[#1e3a5f] mb-2">¿Cómo funciona?</h2>
            <p className="text-gray-500">Simple, rápido y sin complicaciones</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector line — desktop only */}
            <div
              className="hidden md:block absolute top-10 left-[calc(16.7%)] right-[calc(16.7%)] h-px"
              style={{ background: 'repeating-linear-gradient(90deg, #1e3a5f 0, #1e3a5f 8px, transparent 8px, transparent 18px)', opacity: 0.25 }}
            />

            {PASOS.map(({ numero, titulo, descripcion, icon: Icon }) => (
              <div key={numero} className="text-center relative">
                {/* Number circle */}
                <div className="relative inline-flex items-center justify-center mb-6">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
                    style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2a4e7f 100%)' }}
                  >
                    <Icon size={30} className="text-white" />
                  </div>
                  <span
                    className="absolute -top-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-xs font-black"
                    style={{ background: '#f59e0b', color: '#1e3a5f' }}
                  >
                    {numero}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{titulo}</h3>
                <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">{descripcion}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROFESIONALES DESTACADOS ── */}
      {featuredWorkers.length > 0 && (
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
              <div>
                <h2 className="text-3xl font-black text-[#1e3a5f]">Profesionales destacados</h2>
                <span className="inline-flex items-center gap-1.5 text-sm text-green-600 mt-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                  Disponibles ahora
                </span>
              </div>
              <Link
                href="/buscar"
                className="text-sm font-semibold text-[#1e3a5f] hover:underline flex items-center gap-1"
              >
                Ver todos <ChevronRight size={16} />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredWorkers.map((w) => (
                <WorkerCard key={w.id} worker={w} />
              ))}
            </div>

            <div className="text-center mt-10">
              <Link
                href="/buscar"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-white transition-colors"
                style={{ backgroundColor: '#1e3a5f' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#162d4a')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1e3a5f')}
              >
                Ver todos los profesionales
                <ChevronRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── PARA PROFESIONALES ── */}
      <section className="py-20 px-4" style={{ backgroundColor: '#1e3a5f' }}>
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">

            {/* Left */}
            <div>
              <h2 className="text-3xl font-black text-white mb-3">
                ¿Sos un profesional de oficios?
              </h2>
              <p className="text-blue-200 mb-8">
                Registrate gratis y empezá a recibir clientes de tu zona hoy mismo. Sin comisiones, sin intermediarios.
              </p>

              <ul className="space-y-3 mb-8">
                {BENEFICIOS.map((b) => (
                  <li key={b} className="flex items-center gap-3">
                    <CheckCircle size={20} style={{ color: '#f59e0b' }} className="shrink-0" />
                    <span className="text-white text-sm">{b}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/registro"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-lg transition-colors"
                style={{ backgroundColor: '#f59e0b', color: '#1e3a5f' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#d97706')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#f59e0b')}
              >
                Crear mi perfil gratis
                <ChevronRight size={20} />
              </Link>
            </div>

            {/* Right — glassmorphism card */}
            <div className="hidden md:block">
              <div
                className="rounded-2xl p-8"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255,255,255,0.18)',
                }}
              >
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ background: '#f59e0b' }}
                    >
                      <span className="text-2xl font-black" style={{ color: '#1e3a5f' }}>0</span>
                    </div>
                    <div>
                      <p className="text-white font-bold text-xl">0% comisiones</p>
                      <p className="text-blue-200 text-sm">Todo el ingreso es tuyo</p>
                    </div>
                  </div>

                  <div className="h-px bg-white/10" />

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                      <Phone size={22} className="text-white" />
                    </div>
                    <div>
                      <p className="text-white font-bold">100% contacto directo</p>
                      <p className="text-blue-200 text-sm">Clientes por WhatsApp al instante</p>
                    </div>
                  </div>

                  <div className="h-px bg-white/10" />

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                      <CheckCircle size={22} className="text-green-400" />
                    </div>
                    <div>
                      <p className="text-white font-bold">Perfil verificado</p>
                      <p className="text-blue-200 text-sm">Mayor confianza de los clientes</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-gray-900 text-gray-400 pt-12 pb-6 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid sm:grid-cols-3 gap-8 pb-10 border-b border-gray-800">

            {/* Col 1 */}
            <div>
              <div className="flex items-center gap-2 text-white font-black text-xl mb-3">
                <Wrench className="text-[#f59e0b]" size={22} />
                <span>Oficios<span className="text-[#f59e0b]">Ya</span></span>
              </div>
              <p className="text-sm leading-relaxed mb-3">
                La plataforma de oficios más grande de Argentina. Conectamos profesionales con clientes de forma directa.
              </p>
              <span className="text-xs text-gray-600">Hecho con ♥ en Argentina</span>
            </div>

            {/* Col 2 */}
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Plataforma</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/buscar" className="hover:text-white transition-colors">Buscar profesionales</Link></li>
                <li><Link href="/registro" className="hover:text-white transition-colors">Registrarse</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">Iniciar sesión</Link></li>
              </ul>
            </div>

            {/* Col 3 */}
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Oficios populares</h4>
              <ul className="space-y-2 text-sm">
                {['Electricista', 'Plomero', 'Carpintero', 'Gasista', 'Pintor'].map((o) => (
                  <li key={o}>
                    <Link href={`/buscar?oficio=${o}`} className="hover:text-white transition-colors">{o}</Link>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          <div className="pt-6 text-center text-xs text-gray-600">
            © {new Date().getFullYear()} OficiosYa — Todos los derechos reservados
          </div>
        </div>
      </footer>
    </div>
  )
}
