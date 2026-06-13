'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { OFICIOS, PROVINCIAS } from '@/lib/types'
import { Wrench, MapPin, Upload, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'

const STEPS = [
  { number: 1, label: 'Datos personales' },
  { number: 2, label: 'Datos profesionales' },
  { number: 3, label: 'Ubicación' },
]

export default function RegistroPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [geoLoading, setGeoLoading] = useState(false)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const [form, setForm] = useState({
    nombre_completo: '',
    email: '',
    password: '',
    oficio: '',
    telefono: '',
    ciudad: '',
    provincia: '',
    descripcion: '',
    latitud: '',
    longitud: '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    const reader = new FileReader()
    reader.onloadend = () => setPhotoPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  function detectarUbicacion() {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización.')
      return
    }
    setGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitud: pos.coords.latitude.toString(),
          longitud: pos.coords.longitude.toString(),
        }))
        setGeoLoading(false)
      },
      () => {
        setError('No se pudo obtener la ubicación. Ingresala manualmente.')
        setGeoLoading(false)
      }
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.oficio) { setError('Seleccioná un oficio.'); return }
    if (form.password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); return }

    setLoading(true)
    setError(null)

    // 1. Register user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    })

    if (authError) {
      setLoading(false)
      if (authError.message.includes('already registered')) {
        setError('Este email ya está registrado. ¿Querés iniciar sesión?')
      } else {
        setError(authError.message)
      }
      return
    }

    const userId = authData.user?.id
    if (!userId) {
      setLoading(false)
      setError('Error al crear la cuenta. Intentá de nuevo.')
      return
    }

    // 2. Upload photo if provided
    let fotoUrl: string | null = null
    if (photoFile) {
      const ext = photoFile.name.split('.').pop()
      const path = `${userId}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, photoFile, { upsert: true })

      if (!uploadError) {
        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path)
        fotoUrl = urlData.publicUrl
      }
    }

    // 3. Insert profile
    const { error: profileError } = await supabase.from('profiles').insert({
      id: userId,
      nombre_completo: form.nombre_completo,
      oficio: form.oficio,
      telefono: form.telefono || null,
      ciudad: form.ciudad || null,
      provincia: form.provincia || null,
      descripcion: form.descripcion || null,
      latitud: form.latitud ? parseFloat(form.latitud) : null,
      longitud: form.longitud ? parseFloat(form.longitud) : null,
      foto_url: fotoUrl,
      disponible: true,
    })

    setLoading(false)

    if (profileError) {
      setError('Cuenta creada, pero hubo un error al guardar el perfil: ' + profileError.message)
      return
    }

    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div
        className="text-white py-8 px-4 text-center"
        style={{ backgroundColor: '#1e3a5f' }}
      >
        <Link href="/" className="inline-flex items-center gap-2 font-black text-xl mb-3">
          <Wrench style={{ color: '#f59e0b' }} size={22} />
          <span>Oficios<span style={{ color: '#f59e0b' }}>Ya</span></span>
        </Link>
        <h1 className="text-2xl font-black">Crear mi perfil profesional</h1>
        <p className="text-blue-200 text-sm mt-1">Unite a la red de oficios más grande de Argentina</p>
      </div>

      {/* Progress indicator */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between relative">
            {/* Connector */}
            <div className="absolute left-0 right-0 top-4 h-0.5 bg-gray-100 mx-10" />

            {STEPS.map((step, idx) => (
              <div key={step.number} className="flex flex-col items-center z-10 flex-1">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shadow-sm"
                  style={{
                    background: idx === 0 ? '#f59e0b' : '#e5e7eb',
                    color: idx === 0 ? '#1e3a5f' : '#9ca3af',
                  }}
                >
                  {step.number}
                </div>
                <span
                  className="text-xs font-medium mt-1 text-center hidden sm:block"
                  style={{ color: idx === 0 ? '#1e3a5f' : '#9ca3af' }}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">

          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Step 1: Personal data */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
                style={{ background: '#f59e0b', color: '#1e3a5f' }}
              >
                1
              </div>
              <h2 className="font-bold text-gray-900">Datos personales</h2>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre completo *</label>
              <input
                name="nombre_completo"
                type="text"
                value={form.nombre_completo}
                onChange={handleChange}
                placeholder="Ej: Carlos Rodríguez"
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email *</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="tu@email.com"
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Contraseña *</label>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Mínimo 6 caracteres"
                    required
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Professional data */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
                style={{ background: '#e5e7eb', color: '#6b7280' }}
              >
                2
              </div>
              <h2 className="font-bold text-gray-900">Datos profesionales</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Oficio *</label>
                <select
                  name="oficio"
                  value={form.oficio}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
                >
                  <option value="">Seleccioná tu oficio</option>
                  {OFICIOS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Teléfono / WhatsApp</label>
                <input
                  name="telefono"
                  type="tel"
                  value={form.telefono}
                  onChange={handleChange}
                  placeholder="Ej: 1123456789"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Descripción / Presentación</label>
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                placeholder="Contá tu experiencia, especialidades, años en el rubro..."
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50 resize-none"
              />
            </div>

            {/* Photo */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Foto de perfil</label>
              <div className="flex items-center gap-4">
                {photoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoPreview} alt="Preview" className="w-16 h-16 rounded-xl object-cover border-2 border-gray-200" />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center border-2 border-dashed border-gray-200">
                    <Upload size={20} className="text-gray-400" />
                  </div>
                )}
                <label className="cursor-pointer flex items-center gap-2 text-sm font-semibold text-[#1e3a5f] border-2 border-[#1e3a5f] px-4 py-2 rounded-xl hover:bg-blue-50 transition-colors">
                  <Upload size={16} />
                  {photoPreview ? 'Cambiar foto' : 'Subir foto'}
                  <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          {/* Step 3: Location */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
                style={{ background: '#e5e7eb', color: '#6b7280' }}
              >
                3
              </div>
              <h2 className="font-bold text-gray-900">Ubicación</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ciudad</label>
                <input
                  name="ciudad"
                  type="text"
                  value={form.ciudad}
                  onChange={handleChange}
                  placeholder="Ej: Córdoba"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Provincia</label>
                <select
                  name="provincia"
                  value={form.provincia}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
                >
                  <option value="">Seleccioná provincia</option>
                  {PROVINCIAS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            {/* Coordinates */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-gray-700">Coordenadas (para el mapa)</label>
                <button
                  type="button"
                  onClick={detectarUbicacion}
                  disabled={geoLoading}
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#1e3a5f] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-60"
                >
                  <MapPin size={12} />
                  {geoLoading ? 'Detectando...' : 'Detectar mi ubicación'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  name="latitud"
                  type="number"
                  step="any"
                  value={form.latitud}
                  onChange={handleChange}
                  placeholder="Latitud (ej: -34.6037)"
                  className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
                />
                <input
                  name="longitud"
                  type="number"
                  step="any"
                  value={form.longitud}
                  onChange={handleChange}
                  placeholder="Longitud (ej: -58.3816)"
                  className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-gray-50"
                />
              </div>
              {form.latitud && form.longitud && (
                <p className="text-xs text-green-600 mt-2 flex items-center gap-1 font-medium">
                  <CheckCircle size={12} /> Ubicación detectada correctamente
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl font-black text-white text-base transition-opacity disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg"
            style={{ backgroundColor: '#1e3a5f' }}
            onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = '#162d4a')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1e3a5f')}
          >
            {loading ? (
              <><span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" /> Creando cuenta...</>
            ) : (
              'Crear mi perfil gratuito →'
            )}
          </button>

          <p className="text-center text-sm text-gray-500 pb-4">
            ¿Ya tenés cuenta?{' '}
            <Link href="/login" className="text-[#1e3a5f] font-bold hover:underline">
              Iniciar sesión
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
