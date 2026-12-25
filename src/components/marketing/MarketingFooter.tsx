import Link from 'next/link'
import LogoSvg from '@/assets/svg/logo'

import MarketingContainer from '@/components/marketing/MarketingContainer'

const MarketingFooter = () => {
  return (
    <footer className='border-t'>
      <MarketingContainer className='flex flex-col gap-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between'>
        <Link href='/' className='flex items-center gap-2 font-medium'>
          <LogoSvg  className='size-4' aria-hidden='true' />
          Dashboard-core
        </Link>
        <nav aria-label='Footer navigation' className='text-muted-foreground flex flex-wrap gap-x-5 gap-y-2'>
          <a href='#features' className='hover:text-foreground'>
            Features
          </a>
          <a href='#technology' className='hover:text-foreground'>
            Technology
          </a>
          <a href='#pricing' className='hover:text-foreground'>
            Pricing
          </a>
          <a href='#faq' className='hover:text-foreground'>
            FAQ
          </a>
          <Link href={process.env.NEXT_PUBLIC_LOGIN_URL || '/auth/login'} className='hover:text-foreground'>
            Sign in
          </Link>
        </nav>
      </MarketingContainer>
    </footer>
  )
}

export default MarketingFooter
