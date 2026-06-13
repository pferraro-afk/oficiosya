'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import Navbar from '@/components/Navbar'
import WorkerCard from '@/components/WorkerCard'
import { supabase } from '@/lib/supabase'
import { OFICIOS, PROVINCIAS, type ProfileWithRating } from '@/lib/types'
import { Search, SlidersHorizontal, MapPin, X, Users } from 'lucide-react'

const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] bg-gray-100 rounded-2xl animate-pulse flex items-center justify-center">
      <MapPin className="text-gray-300" size={36} />
    </div>
  ),
})

function BuscarContent() {
  const searchParams = useSearchParams()
  const [workers, setWorkers] = useState<ProfileWithRating[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mapCollapsed, setMapCollapsed] = useState(false)

  const [filterOficio, setFilterOficio] = useState(searchParams.get('oficio') ?? '')
  const [filterProvincia, setFilterProvincia] = useState('')
  const [filterDisponible, setFilterDisponible] = useState(false)
  const [filterTexto, setFilterTexto] = useState(searchParams.get('ciudad') ?? '')

  const fetchWorkers = useCallback(async () => {
    setLoading(true)
    let query = supabase.from('profiles').select('*').order('created_at', { ascending: false })

    if (filterOficio) query = query.eq('oficio', filterOficio)
    if (filterProvincia) query = query.eq('provincia', filterProvincia)
    if (filterDisponible) query = query.eq('disponible', true)
    if (filterTexto) {
      query = query.or(
        `nombre_completo.ilike.%${filterTexto}%,ciudad.ilike.%${filterTexto}%`
      )
    }

    const { data: profiles } = await query.limit(100)
    if (!profiles) { setLoading(false); return }

    const { data: reviews } = await supabase
      .from('reviews')
      .select('worker_id, estrellas')

    const ratingsMap: Record<string, { sum: number; count: number }> = {}
    reviews?.forEach((r) => {
      if (!ratingsMap[r.worker_id]) ratingsMap[r.worker_id] = { sum: 0, count: 0 }
      ratingsMap[r.worker_id].sum += r.estrellas
      ratingsMap[r.worker_id].count += 1
    })

    const withRatings: ProfileWithRating[] = profiles.map((p) => ({
      ...p,
      avg_rating: ratingsMap[p.id]
        ? ratingsMap[p.id].sum / ratingsMap[p.id].count
        : 0,
      review_count: ratingsMap[p.id]?.count ?? 0,
    }))

    setWorkers(withRatings)
    setLoading(false)
  }, [filterOficio, filterProvincia, filterDisponible, filterTexto])

  useEffect(() => {
    fetchWorkers()
  }, [fetchWorkers])

  function clearFilters() {
    setFilterOficio('')
    setFilterProvincia('')
    setFilterDisponible(false)
    setFilterTexto('')
  }

  const hasFilters = filterOficio || filterProvincia || filterDisponible || filterTexto

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      {/* Filters bar */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-wrap gap-3 items-center">

            {/* Search text */}
            <div className="relative flex-1 min-w-[160px] max-w-xs">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={filterTexto}
                onChange={(e) => setFilterTexto(e.target.value)}
                placeholder="Nombre o ciudad..."
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
              />
            </div>

            {/* Oficio */}
            <select
              value={filterOficio}
              onChange={(e) => setFilterOficio(e.target.value)}
              className="py-2.5 px-4 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
            >
              <option value="">Todos los oficios</option>
              {OFICIOS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>

            {/* Provincia */}
            <select
              value={filterProvincia}
              onChange={(e) => setFilterProvincia(e.target.value)}
              className="py-2.5 px-4 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
            >
              <option value="">Todas las provincias</option>
              {PROVINCIAS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>

            {/* Disponible toggle */}
            <label className="flex items-center gap-2 cursor-pointer">
              <button
                type="button"
                onClick={() => setFilterDisponible(!filterDisponible)}
                className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none ${filterDisponible ? 'bg-green-500' : 'bg-gray-200'}`}
                role="switch"
                aria-checked={filterDisponible}
              >
                <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${filterDisponible ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
              <span className="text-sm text-gray-600 font-medium">Solo disponibles</span>
            </label>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 transition-colors font-medium px-3 py-2 rounded-xl hover:bg-red-50"
              >
                <X size={14} /> Limpiar filtros
              </button>
            )}

            {/* Results count */}
            <div className="ml-auto flex items-center gap-2 bg-[#1e3a5f]/5 rounded-xl px-3 py-2">
              <Users size={14} className="text-[#1e3a5f]" />
              <span className="text-sm font-semibold text-[#1e3a5f]">
                {loading ? '...' : `${workers.length} profesional${workers.length !== 1 ? 'es' : ''} encontrado${workers.length !== 1 ? 's' : ''}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <div className="flex flex-col lg:grid lg:grid-cols-[1fr_1.2fr] gap-6">

          {/* Map — mobile toggleable */}
          <div className="lg:hidden">
            <button
              onClick={() => setMapCollapsed(!mapCollapsed)}
              className="w-full flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-sm text-sm font-medium text-gray-700 border border-gray-200 mb-3"
            >
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-[#1e3a5f]" />
                Ver mapa
              </div>
              <span className="text-xs text-gray-400">{mapCollapsed ? 'Expandir ↓' : 'Colapsar ↑'}</span>
            </button>
            {!mapCollapsed && (
              <div className="h-64 rounded-2xl shadow-sm overflow-hidden">
                <MapView
                  workers={workers.filter((w) => w.latitud != null)}
                  selectedId={selectedId}
                  onSelectWorker={setSelectedId}
                />
              </div>
            )}
          </div>

          {/* Workers list */}
          <div className="space-y-4 order-2 lg:order-1">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl h-36 animate-pulse" />
              ))
            ) : workers.length === 0 ? (
              <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-gray-100">
                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <Search size={36} className="text-gray-300" />
                </div>
                <h3 className="text-gray-700 font-bold text-lg mb-1">No se encontraron profesionales</h3>
                <p className="text-gray-400 text-sm mb-5">No hay resultados para los filtros seleccionados.</p>
                {hasFilters && (
                  <button
                    onClick={clearFilters}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-colors"
                  >
                    <X size={14} /> Limpiar filtros
                  </button>
                )}
              </div>
            ) : (
              workers.map((w) => (
                <div key={w.id} id={`card-${w.id}`}>
                  <WorkerCard
                    worker={w}
                    highlighted={w.id === selectedId}
                    onClick={() => setSelectedId(w.id === selectedId ? null : w.id)}
                  />
                </div>
              ))
            )}
          </div>

          {/* Map — desktop sticky */}
          <div className="hidden lg:block order-1 lg:order-2 lg:sticky lg:top-[140px] h-[calc(100vh-160px)]">
            <div className="h-full rounded-2xl shadow-sm overflow-hidden">
              <MapView
                workers={workers.filter((w) => w.latitud != null)}
                selectedId={selectedId}
                onSelectWorker={(id) => {
                  setSelectedId(id)
                  const card = document.getElementById(`card-${id}`)
                  card?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                }}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default function BuscarPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1e3a5f]" />
      </div>
    }>
      <BuscarContent />
    </Suspense>
  )
}
