import type { Metadata, Viewport } from 'next'
import { Quicksand } from 'next/font/google'
import { site } from '@/lib/site'
import './globals.css'

const display = Quicksand({ subsets: ['latin'], variable: '--display' })
const text = Quicksand({ subsets: ['latin'], variable: '--text' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  openGraph: { title: site.title, description: site.description, url: site.url, type: 'website' },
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
