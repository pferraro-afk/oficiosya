'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { OFICIOS, PROVINCIAS, type Profile, type Review } from '@/lib/types'
import Navbar from '@/components/Navbar'
import AvailabilityToggle from '@/components/AvailabilityToggle'
import StarRating from '@/components/StarRating'
import {
  User,
  Edit3,
  Save,
  X,
  ExternalLink,
  Upload,
  MapPin,
  Star,
  AlertCircle,
  CheckCircle,
} from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [geoLoading, setGeoLoading] = useState(false)
  const [newPhoto, setNewPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  const [editForm, setEditForm] = useState({
    nombre_completo: '',
    oficio: '',
    telefono: '',
    ciudad: '',
    provincia: '',
    descripcion: '',
    latitud: '',
    longitud: '',
  })

  const fetchData = useCallback(async (uid: string) => {
    const [{ data: profileData }, { data: reviewData }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).single(),
      supabase.from('reviews').select('*').eq('worker_id', uid).order('created_at', { ascending: false }).limit(5),
    ])
    setProfile(profileData)
    setReviews(reviewData ?? [])
    if (profileData) {
      setEditForm({
        nombre_completo: profileData.nombre_completo ?? '',
        oficio: profileData.oficio ?? '',
        telefono: profileData.telefono ?? '',
        ciudad: profileData.ciudad ?? '',
        provincia: profileData.provincia ?? '',
        descripcion: profileData.descripcion ?? '',
        latitud: profileData.latitud?.toString() ?? '',
        longitud: profileData.longitud?.toString() ?? '',
      })
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.push('/login')
        return
      }
      const uid = data.session.user.id
      setUserId(uid)
      fetchData(uid)
    })
  }, [router, fetchData])

  function handleEditChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setNewPhoto(file)
    const reader = new FileReader()
    reader.onloadend = () => setPhotoPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  function detectarUbicacion() {
    if (!navigator.geolocation) return
    setGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setEditForm((prev) => ({
          ...prev,
          latitud: pos.coords.latitude.toString(),
          longitud: pos.coords.longitude.toString(),
        }))
        setGeoLoading(false)
      },
      () => setGeoLoading(false)
    )
  }

  async function handleSave() {
    if (!userId || !profile) return
    setSaving(true)
    setSaveError(null)
    setSaveSuccess(false)

    let fotoUrl = profile.foto_url

    if (newPhoto) {
      const ext = newPhoto.name.split('.').pop()
      const path = `${userId}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, newPhoto, { upsert: true })
      if (!uploadError) {
        const { data } = supabase.storage.from('avatars').getPublicUrl(path)
        fotoUrl = data.publicUrl
      }
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        nombre_completo: editForm.nombre_completo,
        oficio: editForm.oficio,
        telefono: editForm.telefono || null,
        ciudad: editForm.ciudad || null,
        provincia: editForm.provincia || null,
        descripcion: editForm.descripcion || null,
        latitud: editForm.latitud ? parseFloat(editForm.latitud) : null,
        longitud: editForm.longitud ? parseFloat(editForm.longitud) : null,
        foto_url: fotoUrl,
      })
      .eq('id', userId)

    setSaving(false)

    if (error) {
      setSaveError(error.message)
    } else {
      setSaveSuccess(true)
      setEditing(false)
      setNewPhoto(null)
      setPhotoPreview(null)
      fetchData(userId)
      setTimeout(() => setSaveSuccess(false), 3000)
    }
  }

  const avgRating = reviews.length
    ? reviews.reduce((acc, r) => acc + r.estrellas, 0) / reviews.length
    : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-32 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">

        {saveSuccess && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-green-700 text-sm">
            <CheckCircle size={16} /> Perfil actualizado correctamente
          </div>
        )}

        {saveError && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
            <AlertCircle size={16} /> {saveError}
          </div>
        )}

        {/* Profile card */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {/* Banner */}
          <div
            className="h-28 relative"
            style={{
              background: 'linear-gradient(135deg, #1e3a5f 0%, #2a4e7f 60%, #1a5276 100%)',
              backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          >
            {/* Edit/View buttons inside banner */}
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <Link
                href={`/trabajador/${profile.id}`}
                target="_blank"
                className="flex items-center gap-1.5 text-xs font-semibold text-white/80 bg-white/10 border border-white/20 backdrop-blur-sm px-3 py-1.5 rounded-lg hover:bg-white/20 transition-colors"
              >
                <ExternalLink size={11} /> Ver perfil
              </Link>
              <button
                onClick={() => { setEditing(!editing); setSaveError(null) }}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                  editing
                    ? 'bg-white/10 text-white/80 border border-white/20 hover:bg-white/20'
                    : 'bg-[#f59e0b] text-[#1e3a5f] hover:bg-amber-400'
                }`}
              >
                {editing ? <><X size={11} /> Cancelar</> : <><Edit3 size={11} /> Editar</>}
              </button>
            </div>
          </div>

          <div className="px-6 pb-6">
            {/* Avatar row */}
            <div className="flex items-end gap-4 -mt-12 mb-4">
              <div className="relative shrink-0">
                {(photoPreview || profile.foto_url) ? (
                  <Image
                    src={photoPreview ?? profile.foto_url!}
                    alt={profile.nombre_completo}
                    width={88}
                    height={88}
                    className="rounded-2xl object-cover w-22 h-22 border-4 border-white shadow-lg"
                    style={{ width: 88, height: 88 }}
                  />
                ) : (
                  <div
                    className="w-22 h-22 rounded-2xl flex items-center justify-center text-white text-3xl font-black border-4 border-white shadow-lg"
                    style={{ width: 88, height: 88, background: 'linear-gradient(135deg, #1e3a5f 0%, #2a4e7f 100%)' }}
                  >
                    {profile.nombre_completo[0]?.toUpperCase()}
                  </div>
                )}
                {editing && (
                  <label className="absolute -bottom-1 -right-1 bg-[#f59e0b] rounded-full p-1.5 cursor-pointer shadow-md hover:bg-amber-400 transition-colors">
                    <Upload size={13} className="text-[#1e3a5f]" />
                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                  </label>
                )}
              </div>
              <div className="pb-1">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
                    profile.disponible ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${profile.disponible ? 'bg-white' : 'bg-gray-400'}`} />
                  {profile.disponible ? 'Disponible' : 'No disponible'}
                </span>
              </div>
            </div>

            <h1 className="text-2xl font-black text-gray-900">{profile.nombre_completo}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <span className="text-sm font-semibold bg-blue-100 text-[#1e3a5f] px-3 py-0.5 rounded-full">
                {profile.oficio}
              </span>
              {profile.ciudad && (
                <span className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin size={12} />{profile.ciudad}{profile.provincia && `, ${profile.provincia}`}
                </span>
              )}
            </div>

            {reviews.length > 0 && (
              <div className="flex items-center gap-2 mt-2.5">
                <StarRating rating={avgRating} size={16} />
                <span className="text-sm font-semibold text-gray-700">{avgRating.toFixed(1)}</span>
                <span className="text-sm text-gray-400">({reviews.length} reseña{reviews.length !== 1 ? 's' : ''})</span>
              </div>
            )}

            {/* Availability toggle */}
            <div className="mt-5 pt-4 border-t border-gray-100">
              <AvailabilityToggle
                workerId={profile.id}
                initialValue={profile.disponible}
                onToggle={(val) => setProfile((p) => p ? { ...p, disponible: val } : p)}
              />
            </div>
          </div>
        </div>

        {/* Edit form */}
        {editing && (
          <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 text-base">Editar perfil</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo</label>
              <input
                name="nombre_completo"
                value={editForm.nombre_completo}
                onChange={handleEditChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Oficio</label>
                <select
                  name="oficio"
                  value={editForm.oficio}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white"
                >
                  {OFICIOS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                <input
                  name="telefono"
                  value={editForm.telefono}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ciudad</label>
                <input
                  name="ciudad"
                  value={editForm.ciudad}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Provincia</label>
                <select
                  name="provincia"
                  value={editForm.provincia}
                  onChange={handleEditChange}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white"
                >
                  <option value="">Seleccioná provincia</option>
                  {PROVINCIAS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <textarea
                name="descripcion"
                value={editForm.descripcion}
                onChange={handleEditChange}
                rows={3}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] resize-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Coordenadas</label>
                <button
                  type="button"
                  onClick={detectarUbicacion}
                  disabled={geoLoading}
                  className="flex items-center gap-1 text-xs text-[#1e3a5f] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 disabled:opacity-60"
                >
                  <MapPin size={12} /> {geoLoading ? 'Detectando...' : 'Detectar ubicación'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  name="latitud"
                  type="number"
                  step="any"
                  value={editForm.latitud}
                  onChange={handleEditChange}
                  placeholder="Latitud"
                  className="border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
                />
                <input
                  name="longitud"
                  type="number"
                  step="any"
                  value={editForm.longitud}
                  onChange={handleEditChange}
                  placeholder="Longitud"
                  className="border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]"
                />
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-[#1e3a5f] text-white py-3 rounded-xl font-bold hover:bg-[#162d4a] transition-colors disabled:opacity-60"
            >
              {saving ? (
                <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
              ) : (
                <><Save size={16} /> Guardar cambios</>
              )}
            </button>
          </div>
        )}

        {/* Recent reviews */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-yellow-100 flex items-center justify-center">
                <Star size={15} className="text-yellow-500" />
              </div>
              Últimas reseñas recibidas
            </h2>
            {reviews.length > 0 && (
              <span className="text-xs font-semibold bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
                {reviews.length} reseña{reviews.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <Star size={24} className="text-gray-300" />
              </div>
              <p className="text-gray-500 font-medium text-sm">Aún no recibiste reseñas</p>
              <p className="text-gray-400 text-xs mt-1">Compartí tu perfil para que tus clientes puedan valorarte</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="flex gap-3 border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                  <div className="w-9 h-9 rounded-full bg-[#1e3a5f] flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {review.cliente_nombre[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">{review.cliente_nombre}</span>
                      <StarRating rating={review.estrellas} size={13} />
                    </div>
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">{review.comentario}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(review.created_at).toLocaleDateString('es-AR', {
                        year: 'numeric', month: 'short', day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              ))}

              {reviews.length === 5 && (
                <Link
                  href={`/trabajador/${profile.id}`}
                  className="block text-center text-sm text-[#1e3a5f] hover:underline pt-2"
                >
                  Ver todas las reseñas en mi perfil →
                </Link>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
