'use client'

import { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'
import type { ProfileWithRating } from '@/lib/types'

interface MapViewProps {
  workers: ProfileWithRating[]
  selectedId?: string | null
  onSelectWorker?: (id: string) => void
  center?: [number, number]
  zoom?: number
  singleWorker?: boolean
}

export default function MapView({
  workers,
  selectedId,
  onSelectWorker,
  center,
  zoom = 10,
  singleWorker = false,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<import('leaflet').Map | null>(null)
  const markersRef = useRef<Map<string, import('leaflet').Marker>>(new Map())

  useEffect(() => {
    if (!mapRef.current) return

    // Si el contenedor ya tiene un mapa de Leaflet, lo destruimos primero
    const container = mapRef.current as HTMLDivElement & { _leaflet_id?: number }
    if (container._leaflet_id) {
      mapInstanceRef.current?.remove()
      mapInstanceRef.current = null
      markersRef.current.clear()
    }

    let cancelled = false

    import('leaflet').then((L) => {
      if (cancelled || !mapRef.current) return

      delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })

      const defaultCenter: [number, number] = center ?? [-34.6037, -58.3816]
      const map = L.map(mapRef.current, { zoomControl: true }).setView(defaultCenter, zoom)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map)

      mapInstanceRef.current = map

      workers.forEach((w) => {
        if (w.latitud == null || w.longitud == null) return
        const marker = L.marker([w.latitud, w.longitud]).addTo(map)
        marker.bindPopup(
          `<div style="font-family:Inter,sans-serif;min-width:150px;padding:4px 0">
            <strong style="color:#1e3a5f;font-size:14px">${w.nombre_completo}</strong><br/>
            <span style="color:#f59e0b;font-size:12px;font-weight:600">${w.oficio}</span><br/>
            <span style="color:#6b7280;font-size:12px">${w.ciudad ?? ''}${w.provincia ? ', ' + w.provincia : ''}</span>
          </div>`
        )
        marker.on('click', () => onSelectWorker?.(w.id))
        markersRef.current.set(w.id, marker)
      })

      if (!singleWorker) {
        const valid = workers.filter((w) => w.latitud != null && w.longitud != null)
        if (valid.length > 1) {
          map.fitBounds(L.latLngBounds(valid.map((w) => [w.latitud!, w.longitud!])), { padding: [40, 40] })
        } else if (valid.length === 1) {
          map.setView([valid[0].latitud!, valid[0].longitud!], zoom)
        }
      }

      setTimeout(() => map.invalidateSize(), 100)
    })

    return () => {
      cancelled = true
      mapInstanceRef.current?.remove()
      mapInstanceRef.current = null
      markersRef.current.clear()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!selectedId || !mapInstanceRef.current) return
    const worker = workers.find((w) => w.id === selectedId)
    if (worker?.latitud != null && worker?.longitud != null) {
      mapInstanceRef.current.setView([worker.latitud, worker.longitud], 14, { animate: true })
      markersRef.current.get(selectedId)?.openPopup()
    }
  }, [selectedId, workers])

  return (
    <div
      ref={mapRef}
      className="w-full h-full rounded-xl"
      style={{ minHeight: '400px' }}
    />
  )
}
