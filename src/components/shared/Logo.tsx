// Config Imports
import themeConfig from '@/configs/themeConfig'

// Next Imports
import Image from 'next/image'

// Util Imports
import { cn } from '@/lib/utils'

const Logo = ({ className }: { className?: string }) => {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <Image
        src='/images/dashboard-core-icon.png'
        alt=''
        width={34}
        height={34}
        className='size-8.5 object-contain'
      />
      <span className='text-xl font-bold'>{themeConfig.templateName}</span>
    </div>
  )
}

export default Logo
