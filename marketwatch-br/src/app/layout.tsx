// src/app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  title:       'MarketWatch BR',
  description: 'Dashboard financeiro profissional — indicadores de mercado do Brasil e do mundo',
  keywords:    ['ibovespa', 'selic', 'bolsa', 'mercado financeiro', 'dashboard', 'investimentos'],
  icons: { icon: '/favicon.svg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
      </head>
      <body className={`${inter.className} bg-surface antialiased`}>
        {children}
      </body>
    </html>
  )
}
