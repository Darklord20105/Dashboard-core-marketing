import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Blocks,
  Check,
  Code2,
  Layers3,
  LockKeyhole,
  MoonStar,
  ShieldCheck,
  UsersRound
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import MarketingContainer from '@/components/marketing/MarketingContainer'
import PricingSection from '@/components/marketing/PricingSection'

const features = [
  { icon: LockKeyhole, title: 'Complete authentication foundation', description: 'Don\'t build auth from scratch. Sign-in, registration, email verification, and password recovery are ready to use.' },
  { icon: UsersRound, title: 'Administrator user management',  description: 'A complete admin user panel so you don\'t have to build one. List, search, paginate, update roles, ban, and delete accounts.' },
  { icon: ShieldCheck, title: 'Protected access', description: 'Route and role protection out of the box. Keep admin screens secure without writing access control logic.' },
  { icon: Layers3, title: 'Responsive dashboard UI', description: 'A complete dashboard shell with navigation, tables, forms, and profiles. Adapt it to your application instead of starting from blank pages.' },
  { icon: Blocks, title: 'Reusable components', description: 'Included shadcn-style UI components and shared patterns. Build your interface faster without designing from scratch.' },
  { icon: MoonStar, title: 'Light and dark themes', description: 'Light, dark, and system theme support built in. No extra configuration needed.' }
]

const screenshots = [
  { src: '/images/product/users-management.png', alt: 'Dashboard-core user management table with sample user records', title: 'User management' },
  { src: '/images/product/user-profile.png', alt: 'Dashboard-core user profile interface showing sample profile data', title: 'User profile' },
  { src: '/images/product/login.png', alt: 'Dashboard-core email and password login screen', title: 'Authentication' }
]

const faqs = [
  { question: 'Is this a finished SaaS application?', answer: 'No. Dashboard-core is a starter kit for developers to adapt into their own application.' },
  { question: 'Which database is required?', answer: 'MongoDB is required for application data and Better Auth storage.' },
  { question: 'Can I self-host it?', answer: 'Yes. The installation documentation covers Vercel and a self-hosted Node.js deployment.' },
  { question: 'Is public registration enabled?', answer: 'Yes. Users can create accounts using email and password. New accounts receive the client role by default. Email verification is sent, but users can sign in before verifying their email.' },
  { question: 'Does it include a working order-management backend?', answer: 'No. Order and transaction content shown in the dashboard is sample data.' }
]

const Page = () => {
  return (
    <main className='w-full min-w-0'>
      <section className='py-16 sm:py-20 lg:py-28'>
        <MarketingContainer className='grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]'>
        <div className='w-full min-w-0 max-w-xl'>
          <div className='mb-5 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground'>
            <Code2 className='size-3.5' /> Next.js admin dashboard starter kit
          </div>
          <h1 className='text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl'>Start building your application. Not its foundation.</h1>
          <p className='mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg'>Skip the repetitive setup. Dashboard-core gives you a ready-to-use Next.js foundation with authentication, user management, and a responsive dashboard shell—so you spend less time on infrastructure and more time building what makes your application different.</p>
          <div className='mt-8 flex flex-wrap gap-3'>
            <Button nativeButton={false} render={<Link href={process.env.NEXT_PUBLIC_LOGIN_URL || '/auth/login'} />} size='lg'>Explore the demo <ArrowRight /></Button>
            <Button nativeButton={false} render={<a href='#features' />} variant='outline' size='lg'>Explore features</Button>
          </div>
          <p className='mt-5 text-sm text-muted-foreground'>Your codebase, your deployment, your product.</p>
        </div>
        <div className='min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm'>
          <Image
            src='/images/product/dashboard-overview.png'
            alt='Dashboard-core overview showing dashboard cards and navigation with sample data'
            width={1440}
            height={900}
            priority
            className='block h-auto w-full max-w-full'
          />
        </div>
        </MarketingContainer>
      </section>

      <section id='features' className='scroll-mt-20 border-y bg-muted/30'>
        <MarketingContainer className='py-16 lg:py-20'>
          <div className='max-w-2xl'>
            <p className='text-sm font-medium text-muted-foreground'>Skip the setup. Start building.</p>
            <h2 className='mt-2 text-3xl font-semibold tracking-tight sm:text-4xl'>Ready-to-use infrastructure. Your application logic on top.</h2>
            <p className='mt-4 leading-7 text-muted-foreground'>Skip repetitive setup and get a head start on the foundations your application needs.</p>
          </div>
          <div className='mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className='rounded-lg border bg-background p-5'>
                <Icon className='size-5 text-muted-foreground' aria-hidden='true' />
                <h3 className='mt-4 font-semibold'>{title}</h3>
                <p className='mt-2 text-sm leading-6 text-muted-foreground'>{description}</p>
              </article>
            ))}
          </div>
        </MarketingContainer>
      </section>

      <section className='py-16 lg:py-20'>
        <MarketingContainer>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between'>
          <div className='max-w-2xl'>
            <p className='text-sm font-medium text-muted-foreground'>A working foundation, not just designs</p>
            <h2 className='mt-2 text-3xl font-semibold tracking-tight sm:text-4xl'>Real screens from the starter kit you\'ll receive</h2>
          </div>
          <p className='max-w-md text-sm leading-6 text-muted-foreground'>These are working interfaces you can adapt to your product—not static design mockups. Every screen connects to the included authentication, user management, and dashboard shell.</p>
        </div>
        <div className='mt-9 grid gap-5 md:grid-cols-3'>
          {screenshots.map(screenshot => (
            <figure key={screenshot.src} className='overflow-hidden rounded-lg border bg-card'>
              <Image src={screenshot.src} alt={screenshot.alt} width={1440} height={900} className='h-auto w-full' />
              <figcaption className='border-t px-4 py-3 text-sm font-medium'>{screenshot.title}</figcaption>
            </figure>
          ))}
        </div>
        </MarketingContainer>
      </section>

      <section id='technology' className='scroll-mt-20 border-y bg-muted/30'>
        <MarketingContainer className='grid gap-10 py-16 lg:grid-cols-2 lg:py-20'>
          <div>
            <p className='text-sm font-medium text-muted-foreground'>Technology</p>
            <h2 className='mt-2 text-3xl font-semibold tracking-tight sm:text-4xl'>Built with a familiar stack.</h2>
            <p className='mt-4 max-w-lg leading-7 text-muted-foreground'>A TypeScript-first Next.js application using React, Tailwind CSS, MongoDB, and Better Auth.</p>
          </div>
          <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
            {['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'MongoDB', 'Better Auth'].map(item => (
              <li key={item} className='flex items-center gap-2 rounded-lg border bg-background px-4 py-3 text-sm font-medium'>
                <Check className='size-4 text-muted-foreground' aria-hidden='true' /> {item}
              </li>
            ))}
          </ul>
        </MarketingContainer>
      </section>

      <section className='py-16 lg:py-20'>
        <MarketingContainer>
        <div className='rounded-xl border bg-card p-6 sm:p-9'>
          <div className='max-w-2xl'>
            <p className='text-sm font-medium text-muted-foreground'>Included</p>
            <h2 className='mt-2 text-3xl font-semibold tracking-tight'>Everything you need to get started.</h2>
          </div>
          <ul className='mt-7 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3'>
            {['Complete source code', 'Installation documentation', 'Troubleshooting documentation', 'Environment configuration template', 'Reusable UI components'].map(item => (
              <li key={item} className='flex items-center gap-2 text-muted-foreground'><Check className='size-4 shrink-0' />{item}</li>
            ))}
          </ul>
        </div>
        </MarketingContainer>
      </section>

      <PricingSection />

      <section id='faq' className='scroll-mt-20 border-y bg-muted/30'>
        <MarketingContainer className='py-16 lg:py-20'>
          <div className='max-w-3xl'>
          <p className='text-sm font-medium text-muted-foreground'>FAQ</p>
          <h2 className='mt-2 text-3xl font-semibold tracking-tight sm:text-4xl'>Good to know.</h2>
          <dl className='mt-8 divide-y border-y'>
            {faqs.map(item => (
              <div key={item.question} className='py-5'>
                <dt className='font-medium'>{item.question}</dt>
                <dd className='mt-2 text-sm leading-6 text-muted-foreground'>{item.answer}</dd>
              </div>
            ))}
          </dl>
          </div>
        </MarketingContainer>
      </section>

      <section className='py-16 lg:py-20'>
        <MarketingContainer>
        <div className='flex flex-col items-start justify-between gap-5 rounded-xl border p-6 sm:flex-row sm:items-center sm:p-9'>
          <div>
            <h2 className='text-2xl font-semibold tracking-tight'>Start exploring the interface.</h2>
            <p className='mt-2 text-sm text-muted-foreground'>Sign in to the configured demo environment or use the source to set up your own instance.</p>
          </div>
          <Button nativeButton={false} render={<Link href={process.env.NEXT_PUBLIC_LOGIN_URL || '/auth/login'} />} size='lg'>Explore the demo <ArrowRight /></Button>
        </div>
        </MarketingContainer>
      </section>
    </main>
  )
}

export default Page
