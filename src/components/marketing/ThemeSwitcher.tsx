'use client'

import { useSyncExternalStore } from 'react'

import { useTheme } from 'next-themes'
import { Monitor, Moon, Sun } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const subscribe = () => () => undefined
const getMountedSnapshot = () => true
const getServerSnapshot = () => false

const ThemeSwitcher = () => {
  const { setTheme, theme } = useTheme()
  const mounted = useSyncExternalStore(subscribe, getMountedSnapshot, getServerSnapshot)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant='outline' size='sm' aria-label='Choose color theme'>
            <Sun className='size-4 dark:hidden' />
            <Moon className='hidden size-4 dark:block' />
            <span>{mounted ? (theme === 'system' ? 'System' : theme === 'dark' ? 'Dark' : 'Light') : 'Theme'}</span>
          </Button>
        }
      />
      <DropdownMenuContent align='end' className='min-w-36'>
        <DropdownMenuRadioGroup value={mounted ? (theme ?? 'system') : 'system'} onValueChange={setTheme}>
          <DropdownMenuRadioItem value='light'>
            <Sun /> Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='dark'>
            <Moon /> Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='system'>
            <Monitor /> System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default ThemeSwitcher
