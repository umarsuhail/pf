import type { Metadata, Viewport } from 'next'
import { Quicksand } from 'next/font/google'
import { site } from '@/lib/site'
import { BASE_PATH } from '@/lib/base'
import './globals.css'

const display = Quicksand({ subsets: ['latin'], variable: '--display' })
const text = Quicksand({ subsets: ['latin'], variable: '--text' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  // Nexus is served at umar.website/nexus (a zone of the portfolio), so its
  // own address is the domain plus the base path.
  alternates: { canonical: BASE_PATH || '/' },
  openGraph: { title: site.title, description: site.description, url: BASE_PATH || '/', type: 'website' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#030a24' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  )
}
