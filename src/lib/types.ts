export type Oficio =
  | 'Electricista'
  | 'Plomero'
  | 'Albañil'
  | 'Carpintero'
  | 'Pintor'
  | 'Gasista'
  | 'Herrero'
  | 'Techista'
  | 'Jardinero'
  | 'Cerrajero'

export const OFICIOS: Oficio[] = [
  'Electricista',
  'Plomero',
  'Albañil',
  'Carpintero',
  'Pintor',
  'Gasista',
  'Herrero',
  'Techista',
  'Jardinero',
  'Cerrajero',
]

export const PROVINCIAS = [
  'Buenos Aires',
  'CABA',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
]

export interface Profile {
  id: string
  nombre_completo: string
  oficio: Oficio
  descripcion: string | null
  telefono: string | null
  ciudad: string | null
  provincia: string | null
  latitud: number | null
  longitud: number | null
  foto_url: string | null
  disponible: boolean
  created_at: string
}

export interface Review {
  id: string
  worker_id: string
  cliente_nombre: string
  comentario: string
  estrellas: number
  created_at: string
}

export interface ProfileWithRating extends Profile {
  avg_rating: number
  review_count: number
}
