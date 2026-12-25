import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/utils'

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

const MarketingContainer = ({ children, className, ...props }: Props) => {
  return (
    <div className={cn('mx-auto w-full min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8', className)} {...props}>
      {children}
    </div>
  )
}

export default MarketingContainer
