// React Imports
import type { ReactNode } from 'react'

// Next Imports
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

// Component Imports
import Providers from '@/components/Providers'
import { TooltipProvider } from '@/components/ui/tooltip'
import ScrollToTop from '@/components/layout/ScrollToTop'

// Util Imports
import { cn } from '@/lib/utils'

// Style Imports
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin']
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin']
})

export const metadata: Metadata = {
  title: 'Dashboard-core | Admin Dashboard Starter Kit',
  description: 'Dashboard-core is an Admin Dashboard Starter Kit.',
  metadataBase: new URL(`${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}`),
  openGraph: {
    title: 'Dashboard-core | Admin Dashboard Starter Kit',
    description: 'Dashboard-core is an Admin Dashboard Starter Kit.',
    type: 'website',
    siteName: 'Dashboard-core',
    url: process.env.NEXT_PUBLIC_APP_URL,
    images: [
      {
        url: '/images/og-image.png',
        type: 'image/png',
        width: 1200,
        height: 630,
        alt: 'Dashboard-core - Admin Dashboard Starter Kit'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dashboard-core | Admin Dashboard Starter Kit',
    description: 'Dashboard-core is an Admin Dashboard Starter Kit.'
  }
}

const RootLayout = ({ children }: Readonly<{ children: ReactNode }>) => {
  return (
    <html
      lang='en'
      className={cn(geistSans.variable, geistMono.variable, 'flex min-h-full w-full antialiased')}
      data-scroll-behavior='smooth'
      suppressHydrationWarning
    >
      <body className='flex min-h-full w-full min-w-0 flex-auto flex-col'>
        <Providers>{children}</Providers>
        <ScrollToTop />
      </body>
    </html>
  )
}

export default RootLayout
