'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import StarRating from '@/components/StarRating'
import ReviewForm from '@/components/ReviewForm'
import { supabase } from '@/lib/supabase'
import type { Profile, Review } from '@/lib/types'
import {
  MapPin,
  Phone,
  CheckCircle,
  XCircle,
  ArrowLeft,
  User,
  MessageSquare,
  Star,
  MessageCircle,
} from 'lucide-react'

const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,
  loading: () => <div className="w-full h-48 bg-gray-100 rounded-xl animate-pulse" />,
})

export default function WorkerProfilePage() {
  const { id } = useParams<{ id: string }>()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [avgRating, setAvgRating] = useState(0)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const [{ data: profileData }, { data: reviewData }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', id).single(),
      supabase.from('reviews').select('*').eq('worker_id', id).order('created_at', { ascending: false }),
    ])

    setProfile(profileData)
    setReviews(reviewData ?? [])

    if (reviewData && reviewData.length > 0) {
      const avg = reviewData.reduce((acc, r) => acc + r.estrellas, 0) / reviewData.length
      setAvgRating(avg)
    }
    setLoading(false)
  }, [id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
          <div className="bg-white rounded-2xl h-56 animate-pulse" />
          <div className="bg-white rounded-2xl h-32 animate-pulse" />
          <div className="bg-white rounded-2xl h-48 animate-pulse" />
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-24 text-center">
          <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
            <User size={40} className="text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Perfil no encontrado</h2>
          <p className="text-gray-400 text-sm mb-6">Este profesional no existe o fue eliminado.</p>
          <Link
            href="/buscar"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#1e3a5f] text-white rounded-xl font-semibold hover:bg-[#162d4a] transition-colors"
          >
            <ArrowLeft size={16} /> Volver a la búsqueda
          </Link>
        </div>
      </div>
    )
  }

  const whatsappUrl = `https://wa.me/549${profile.telefono?.replace(/\D/g, '')}`

  const workerForMap = [{
    ...profile,
    avg_rating: avgRating,
    review_count: reviews.length,
  }]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">

        {/* Back link */}
        <Link href="/buscar" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#1e3a5f] transition-colors font-medium">
          <ArrowLeft size={16} /> Volver a la búsqueda
        </Link>

        {/* ── Profile card ── */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {/* Banner */}
          <div
            className="h-32"
            style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2a4e7f 60%, #1a5276 100%)' }}
          />

          <div className="px-6 pb-6">
            <div className="flex items-end gap-5 -mt-14 mb-5">
              {profile.foto_url ? (
                <Image
                  src={profile.foto_url}
                  alt={profile.nombre_completo}
                  width={112}
                  height={112}
                  className="rounded-2xl object-cover w-28 h-28 border-4 border-white shadow-lg shrink-0"
                />
              ) : (
                <div
                  className="w-28 h-28 rounded-2xl flex items-center justify-center text-white text-4xl font-black border-4 border-white shadow-lg shrink-0"
                  style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2a4e7f 100%)' }}
                >
                  {profile.nombre_completo[0]?.toUpperCase()}
                </div>
              )}
              <div className="mb-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm ${
                    profile.disponible ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {profile.disponible ? <CheckCircle size={12} /> : <XCircle size={12} />}
                  {profile.disponible ? 'Disponible ahora' : 'No disponible'}
                </span>
              </div>
            </div>

            <h1 className="text-2xl font-black text-gray-900">{profile.nombre_completo}</h1>

            <div className="mt-2 flex flex-wrap gap-3 items-center">
              <span className="inline-block text-sm font-semibold bg-blue-100 text-[#1e3a5f] px-3 py-1 rounded-full">
                {profile.oficio}
              </span>
              {(profile.ciudad || profile.provincia) && (
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <MapPin size={14} />
                  {[profile.ciudad, profile.provincia].filter(Boolean).join(', ')}
                </div>
              )}
            </div>

            {reviews.length > 0 && (
              <div className="flex items-center gap-2 mt-3">
                <StarRating rating={avgRating} size={18} />
                <span className="text-sm text-gray-700 font-semibold">{avgRating.toFixed(1)}</span>
                <span className="text-sm text-gray-400">({reviews.length} reseña{reviews.length !== 1 ? 's' : ''})</span>
              </div>
            )}

            {profile.descripcion && (
              <p className="mt-4 text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-4">{profile.descripcion}</p>
            )}

            {/* Contact info section */}
            {profile.telefono && (
              <div className="mt-5 bg-gray-50 rounded-xl p-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Información de contacto</h3>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center">
                    <Phone size={14} className="text-[#1e3a5f]" />
                  </div>
                  <span className="font-medium">{profile.telefono}</span>
                </div>
              </div>
            )}

            {/* Action buttons */}
            {profile.telefono && (
              <div className="mt-5 flex flex-col sm:flex-row gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2.5 py-4 rounded-xl font-bold text-white text-base transition-colors shadow-sm"
                  style={{ backgroundColor: '#16a34a' }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#15803d')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#16a34a')}
                >
                  <MessageCircle size={22} />
                  Contactar por WhatsApp
                </a>
                <a
                  href={`tel:${profile.telefono}`}
                  className="flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 px-5 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors text-sm"
                >
                  <Phone size={16} />
                  Llamar
                </a>
              </div>
            )}
          </div>
        </div>

        {/* ── Location map ── */}
        {profile.latitud != null && profile.longitud != null && (
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-base">
              <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
                <MapPin size={15} className="text-[#1e3a5f]" />
              </div>
              Ubicación
            </h2>
            <div className="h-52 rounded-xl overflow-hidden">
              <MapView
                workers={workerForMap}
                center={[profile.latitud, profile.longitud]}
                zoom={14}
                singleWorker
              />
            </div>
          </div>
        )}

        {/* ── Reviews ── */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-5 flex items-center gap-2 text-base">
            <div className="w-7 h-7 rounded-lg bg-yellow-100 flex items-center justify-center">
              <Star size={15} className="text-yellow-500" />
            </div>
            Reseñas
            {reviews.length > 0 && (
              <span className="ml-1 bg-gray-100 text-gray-500 text-xs font-semibold px-2 py-0.5 rounded-full">
                {reviews.length}
              </span>
            )}
          </h2>

          {reviews.length === 0 ? (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <Star size={24} className="text-gray-300" />
              </div>
              <p className="text-gray-400 text-sm">Todavía no hay reseñas. ¡Sé el primero!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                        style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2a4e7f 100%)' }}
                      >
                        {review.cliente_nombre[0]?.toUpperCase()}
                      </div>
                      <div>
                        <span className="font-semibold text-sm text-gray-900">{review.cliente_nombre}</span>
                        <p className="text-xs text-gray-400">
                          {new Date(review.created_at).toLocaleDateString('es-AR', {
                            year: 'numeric', month: 'long', day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <StarRating rating={review.estrellas} size={14} />
                  </div>
                  <p className="mt-2 text-sm text-gray-600 leading-relaxed pl-11">{review.comentario}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Review form ── */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-5 flex items-center gap-2 text-base">
            <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
              <MessageSquare size={15} className="text-[#1e3a5f]" />
            </div>
            Dejá tu reseña
          </h2>
          <ReviewForm workerId={id} onSuccess={fetchData} />
        </div>

      </div>
    </div>
  )
}
