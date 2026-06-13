'use client'

import { Star } from 'lucide-react'

interface StarRatingProps {
  rating: number
  max?: number
  interactive?: boolean
  onChange?: (value: number) => void
  size?: number
}

export default function StarRating({
  rating,
  max = 5,
  interactive = false,
  onChange,
  size = 16,
}: StarRatingProps) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.round(rating)
        return (
          <button
            key={i}
            type={interactive ? 'button' : undefined}
            onClick={interactive && onChange ? () => onChange(i + 1) : undefined}
            className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
            disabled={!interactive}
          >
            <Star
              size={size}
              className={filled ? 'text-[#f59e0b] fill-[#f59e0b]' : 'text-gray-300 fill-gray-100'}
            />
          </button>
        )
      })}
    </div>
  )
}
