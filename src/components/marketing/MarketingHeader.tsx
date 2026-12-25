import Link from 'next/link'
// Third-party Imports
import { Menu } from 'lucide-react'

import Logo from '@/components/shared/Logo'
import MarketingContainer from '@/components/marketing/MarketingContainer'
import ThemeSwitcher from '@/components/marketing/ThemeSwitcher'
import { Button } from '@/components/ui/button'

const links = [
  { href: '#features', label: 'Features' },
  { href: '#technology', label: 'Technology' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' }
]

const MarketingHeader = () => {
  return (
    <header className='bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-40 border-b backdrop-blur'>
      <MarketingContainer className='flex h-16 items-center justify-between gap-4'>
        <Link
          href='/'
          className='flex shrink-0 items-center gap-2 font-semibold tracking-tight'
          aria-label='Dashboard-core home'
        >
          <Logo />
        </Link>

        <nav aria-label='Main navigation' className='hidden items-center gap-7 md:flex'>
          {links.map(link => (
            <a
              key={link.href}
              href={link.href}
              className='text-muted-foreground hover:text-foreground text-sm transition-colors'
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className='hidden items-center gap-3 sm:flex'>
          <ThemeSwitcher />
          <Link
            href={process.env.NEXT_PUBLIC_LOGIN_URL || '/auth/login'}
            className='text-muted-foreground hover:text-foreground px-2 py-2 text-sm font-medium'
          >
            Sign in
          </Link>
          <Button nativeButton={false} render={<Link href={process.env.NEXT_PUBLIC_LOGIN_URL || '/auth/login'} />} size='sm'>
            Explore the demo
          </Button>
        </div>

        <div className='flex items-center gap-2 sm:hidden'>
          <ThemeSwitcher />
          <details className='relative'>
            <summary
              className='flex size-9 cursor-pointer list-none items-center justify-center rounded-md border text-sm font-medium'
              aria-label='Open navigation'
            >
              <Menu className='size-4' aria-hidden='true' />
            </summary>
            <nav
              aria-label='Mobile navigation'
              className='bg-background absolute top-11 right-0 z-50 flex w-52 flex-col gap-1 rounded-md border p-2 shadow-md'
            >
              {links.map(link => (
                <a key={link.href} href={link.href} className='hover:bg-muted rounded px-3 py-2 text-sm'>
                  {link.label}
                </a>
              ))}
              <Link href={process.env.NEXT_PUBLIC_LOGIN_URL || '/auth/login'} className='hover:bg-muted rounded px-3 py-2 text-sm'>
                Sign in
              </Link>
              <Button nativeButton={false} render={<Link href={process.env.NEXT_PUBLIC_LOGIN_URL || '/auth/login'} />} className='mt-1'>
                Explore the demo
              </Button>
            </nav>
          </details>
        </div>
      </MarketingContainer>
    </header>
  )
}

export default MarketingHeader
