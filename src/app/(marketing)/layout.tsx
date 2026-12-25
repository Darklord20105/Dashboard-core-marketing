import type { ReactNode } from 'react'

import MarketingFooter from '@/components/marketing/MarketingFooter'
import MarketingHeader from '@/components/marketing/MarketingHeader'

const MarketingLayout = ({ children }: Readonly<{ children: ReactNode }>) => {
  return (
    <div className='flex min-h-svh w-full min-w-0 flex-1 flex-col bg-background text-foreground'>
      <MarketingHeader />
      <div className='w-full min-w-0 flex-1'>{children}</div>
      <MarketingFooter />
    </div>
  )
}

export default MarketingLayout
