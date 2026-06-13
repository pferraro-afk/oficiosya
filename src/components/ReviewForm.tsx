'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import StarRating from './StarRating'
import { Send } from 'lucide-react'

interface ReviewFormProps {
  workerId: string
  onSuccess?: () => void
}

export default function ReviewForm({ workerId, onSuccess }: ReviewFormProps) {
  const [nombre, setNombre] = useState('')
  const [comentario, setComentario] = useState('')
  const [estrellas, setEstrellas] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (estrellas === 0) {
      setError('Por favor seleccioná una puntuación.')
      return
    }
    if (!nombre.trim() || !comentario.trim()) {
      setError('Completá todos los campos.')
      return
    }

    setLoading(true)
    setError(null)

    const { error: dbError } = await supabase.from('reviews').insert({
      worker_id: workerId,
      cliente_nombre: nombre.trim(),
      comentario: comentario.trim(),
      estrellas,
    })

    setLoading(false)

    if (dbError) {
      setError('No se pudo enviar la reseña. Intentá de nuevo.')
    } else {
      setSuccess(true)
      setNombre('')
      setComentario('')
      setEstrellas(0)
      onSuccess?.()
    }
  }

  if (success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
        <p className="text-green-700 font-semibold text-lg">¡Gracias por tu reseña!</p>
        <p className="text-green-600 text-sm mt-1">Tu opinión ayuda a otros usuarios.</p>
        <button
          onClick={() => setSuccess(false)}
          className="mt-4 text-sm text-[#1e3a5f] underline"
        >
          Dejar otra reseña
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 rounded-xl p-6 space-y-4">
      <h3 className="font-semibold text-gray-900 text-lg">Dejar una reseña</h3>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Tu nombre</label>
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej: Juan García"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Puntuación</label>
        <StarRating rating={estrellas} interactive onChange={setEstrellas} size={28} />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Comentario</label>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          placeholder="Contá tu experiencia con este profesional..."
          rows={3}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] bg-white resize-none"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-[#1e3a5f] text-white py-2.5 rounded-lg font-medium hover:bg-[#162d4a] transition-colors disabled:opacity-60"
      >
        <Send size={16} />
        {loading ? 'Enviando...' : 'Enviar reseña'}
      </button>
    </form>
  )
}
