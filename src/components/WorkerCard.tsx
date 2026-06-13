'use client'

import Image from 'next/image'
import Link from 'next/link'
import { MapPin, CheckCircle, XCircle } from 'lucide-react'
import StarRating from './StarRating'
import type { ProfileWithRating } from '@/lib/types'

interface WorkerCardProps {
  worker: ProfileWithRating
  highlighted?: boolean
  onClick?: () => void
}

export default function WorkerCard({ worker, highlighted, onClick }: WorkerCardProps) {
  return (
    <div
      id={`card-${worker.id}`}
      onClick={onClick}
      className={`bg-white rounded-2xl overflow-hidden shadow-sm border-2 transition-all cursor-pointer hover:-translate-y-1 hover:shadow-lg ${
        highlighted ? 'border-[#f59e0b] shadow-md ring-2 ring-[#f59e0b]' : 'border-transparent'
      }`}
    >
      {/* Photo / Avatar */}
      <div className="relative h-44 w-full">
        {worker.foto_url ? (
          <Image
            src={worker.foto_url}
            alt={worker.nombre_completo}
            fill
            className="object-cover"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-white text-4xl font-black"
            style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2a4e7f 100%)' }}
          >
            {worker.nombre_completo[0]?.toUpperCase()}
          </div>
        )}

        {/* Availability badge — top right */}
        <span
          className={`absolute top-3 right-3 flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm ${
            worker.disponible
              ? 'bg-green-500 text-white'
              : 'bg-gray-700/80 text-gray-200'
          }`}
        >
          {worker.disponible ? (
            <><CheckCircle size={11} /> Disponible</>
          ) : (
            <><XCircle size={11} /> No disponible</>
          )}
        </span>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-bold text-gray-900 text-base truncate">{worker.nombre_completo}</h3>

        <span className="inline-block text-xs font-semibold bg-blue-100 text-[#1e3a5f] px-2.5 py-0.5 rounded-full mt-1">
          {worker.oficio}
        </span>

        {worker.ciudad && (
          <div className="flex items-center gap-1 mt-2 text-gray-500 text-xs">
            <MapPin size={12} />
            <span>{worker.ciudad}{worker.provincia ? `, ${worker.provincia}` : ''}</span>
          </div>
        )}

        <div className="flex items-center gap-2 mt-2">
          <StarRating rating={worker.avg_rating} size={13} />
          <span className="text-xs text-gray-500">
            {worker.avg_rating > 0
              ? `${worker.avg_rating.toFixed(1)} (${worker.review_count} reseña${worker.review_count !== 1 ? 's' : ''})`
              : 'Sin reseñas'}
          </span>
        </div>

        <Link
          href={`/trabajador/${worker.id}`}
          className="mt-4 block w-full text-center py-2.5 rounded-xl text-sm font-bold text-white transition-colors"
          style={{ backgroundColor: '#1e3a5f' }}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#162d4a')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1e3a5f')}
        >
          Ver perfil →
        </Link>
      </div>
    </div>
  )
}
