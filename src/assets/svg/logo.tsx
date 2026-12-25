// React Imports
import type { SVGAttributes } from 'react'

const Logo = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg width='1em' height='1em' viewBox='0 0 328 329' xmlns='http://www.w3.org/2000/svg' {...props}>
      <image
        href='/images/dashboard-core-icon.png'
        width='328'
        height='329'
        preserveAspectRatio='xMidYMid meet'
      />
    </svg>
  )
}

export default Logo
