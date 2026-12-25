// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { QueryProvider } from './QueryProvider'
import { ThemeProvider } from './ThemeProvider'

type Props = {
  children: ReactNode
}

const Providers = ({ children }: Props) => {
  return (
    <ThemeProvider attribute='class' defaultTheme='system' enableSystem={true}>
      <QueryProvider>{children}</QueryProvider>
    </ThemeProvider>
  )
}

export default Providers
