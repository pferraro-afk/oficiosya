'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface AvailabilityToggleProps {
  workerId: string
  initialValue: boolean
  onToggle?: (value: boolean) => void
}

export default function AvailabilityToggle({ workerId, initialValue, onToggle }: AvailabilityToggleProps) {
  const [disponible, setDisponible] = useState(initialValue)
  const [loading, setLoading] = useState(false)

  async function toggle() {
    setLoading(true)
    const newVal = !disponible
    const { error } = await supabase
      .from('profiles')
      .update({ disponible: newVal })
      .eq('id', workerId)

    setLoading(false)
    if (!error) {
      setDisponible(newVal)
      onToggle?.(newVal)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-gray-700">Disponibilidad:</span>
      <button
        onClick={toggle}
        disabled={loading}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none disabled:opacity-60 ${
          disponible ? 'bg-green-500' : 'bg-gray-300'
        }`}
        role="switch"
        aria-checked={disponible}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
            disponible ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
      <span className={`text-sm font-semibold ${disponible ? 'text-green-600' : 'text-gray-400'}`}>
        {disponible ? 'Disponible' : 'No disponible'}
      </span>
    </div>
  )
}
