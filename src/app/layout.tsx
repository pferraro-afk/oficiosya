import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'OficiosYa - Encontrá el profesional más cercano',
  description: 'Plataforma para conectar con trabajadores de oficios en Argentina: electricistas, plomeros, albañiles y más.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full flex flex-col bg-white text-gray-900 antialiased">
        {children}
      </body>
    </html>
  )
}
