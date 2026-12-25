'use client'

import { useState } from 'react'

import { Check } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { errorToast, successToast } from '@/components/ui/sonner'
import { Textarea } from '@/components/ui/textarea'
import MarketingContainer from '@/components/marketing/MarketingContainer'

const requestOptions = [
  {
    name: 'Single Feature',
    price: '$19',
    detail: 'Exactly one small feature.',
    description: 'One clearly defined modification using existing application functionality and architecture.'
  },
  {
    name: 'Small Feature Pack',
    price: '$39',
    detail: 'Up to two small features.',
    description: 'Both requests must independently qualify as small and can be on the same or different existing pages.'
  },
  {
    name: 'Extended Request',
    price: 'From $79',
    detail: 'Three or more features, or more involved modifications.',
    description:
      'Final price depends on complexity and development effort. Scope and price are confirmed before development.'
  }
]

const pricingPlans = [
  {
    name: 'Starter Kit',
    price: '$19',
    description: 'One-time payment',
    features: [
      'Complete Dashboard-core source code',
      'Email/password authentication and public registration',
      'Email verification and password recovery',
      'Administrator-only user management',
      'Responsive dashboard UI',
      'Reusable components',
      'Installation and setup documentation'
    ]
  },
  {
    name: 'Feature Request Kit',
    price: 'From $19',
    description: 'Request modifications or additional functionality.',
    features: [
      'Single Feature',
      'Small Feature Pack',
      'Extended Request',
      'Scope and final price approved before payment and development'
    ],
    interactive: true
  },
  {
    name: 'Custom Development Kit',
    price: 'From $249.99',
    description: 'For larger and more complex development requirements.',
    features: [
      'Custom functionality and modules',
      'Complex workflows',
      'External API integrations',
      'Major modifications',
      'Individually agreed scope and timeline'
    ]
  }
]

const smallFeatureExamples = [
  'Add a field to an existing form using the existing data structure.',
  'Add a simple filter to an existing table.',
  'Add a small UI control or action.',
  "Adjust an existing component's behavior.",
  'Add a simple validation rule.'
]

const outOfScopeExamples = [
  'Building a complete new module.',
  'new independent pages or complete modules.',
  'Complex integrations with external APIs.',
  'Major database schema or authentication changes.',
  'Multi-step workflows.',
  'Large UI redesigns.',
  'New backend services or substantial business logic.'
]

const inquirySchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(254),
  features: z.string().min(10).max(5000),
  target: z.string().min(2).max(300),
  behavior: z.string().min(10).max(3000),
  website: z.string().max(200)
})

const purchaseRequestSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(254),
  currency: z.enum(['USDT', 'USDC']),
  website: z.string().max(200)
})

const customDevelopmentSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(254),
  projectTitle: z.string().min(2).max(160),
  requirements: z.string().min(10).max(8000),
  estimatedBudget: z.string().max(200),
  acknowledgedDeposit: z.boolean().refine(value => value, 'Please acknowledge the deposit policy.'),
  website: z.string().max(200)
})

type InquiryFormValues = z.infer<typeof inquirySchema>
type InquiryPayload = InquiryFormValues & { requestType: string }
type PurchaseRequestValues = z.infer<typeof purchaseRequestSchema>
type CustomDevelopmentValues = z.infer<typeof customDevelopmentSchema>

async function submitInquiry(payload: InquiryPayload) {
  const response = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })

  const result = await response.json()

  if (!response.ok || result.success !== true) {
    throw new Error(
      typeof result.error === 'string' ? result.error : 'We could not send your inquiry. Please try again.'
    )
  }

  return result
}

async function submitPurchaseRequest(values: PurchaseRequestValues) {
  const response = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...values, inquiryType: 'starter-kit-purchase' })
  })

  const result = await response.json()

  if (!response.ok || result.success !== true) {
    throw new Error(
      typeof result.error === 'string' ? result.error : 'We could not send your purchase request. Please try again.'
    )
  }

  return result
}

async function submitCustomDevelopmentRequest(values: CustomDevelopmentValues) {
  const response = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...values, inquiryType: 'custom-development' })
  })

  const result = await response.json()

  if (!response.ok || result.success !== true) {
    throw new Error(
      typeof result.error === 'string'
        ? result.error
        : 'We could not send your custom development request. Please try again.'
    )
  }

  return result
}

const PricingSection = () => {
  const [showRequestOptions, setShowRequestOptions] = useState(false)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [purchaseRequestOpen, setPurchaseRequestOpen] = useState(false)
  const [customDevelopmentOpen, setCustomDevelopmentOpen] = useState(false)

  const { register, handleSubmit, reset } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { name: '', email: '', features: '', target: '', behavior: '', website: '' }
  })

  const inquiryMutation = useMutation({
    mutationFn: submitInquiry,
    onSuccess: () => {
      successToast('Your inquiry was sent. A confirmation email is on its way.')
      reset()
    },
    onError: error => {
      errorToast(error instanceof Error ? error.message : 'A network error prevented submission. Please try again.')
    }
  })

  const {
    register: registerPurchase,
    handleSubmit: handlePurchaseSubmit,
    reset: resetPurchase
  } = useForm<PurchaseRequestValues>({
    resolver: zodResolver(purchaseRequestSchema),
    defaultValues: { name: '', email: '', currency: 'USDT', website: '' }
  })

  const purchaseMutation = useMutation({
    mutationFn: submitPurchaseRequest,
    onSuccess: () => {
      successToast('Your Starter Kit request was received. Payment instructions will follow by email after review.')
      resetPurchase()
      setPurchaseRequestOpen(false)
    },
    onError: error => {
      errorToast(error instanceof Error ? error.message : 'A network error prevented submission. Please try again.')
    }
  })

  const {
    register: registerCustom,
    handleSubmit: handleCustomSubmit,
    reset: resetCustom
  } = useForm<CustomDevelopmentValues>({
    resolver: zodResolver(customDevelopmentSchema),
    defaultValues: {
      name: '',
      email: '',
      projectTitle: '',
      requirements: '',
      estimatedBudget: '',
      acknowledgedDeposit: false,
      website: ''
    }
  })

  const customDevelopmentMutation = useMutation({
    mutationFn: submitCustomDevelopmentRequest,
    onSuccess: () => {
      successToast(
        'Your custom development request was received. We will review it and contact you to discuss scope and pricing.'
      )
      resetCustom()
      setCustomDevelopmentOpen(false)
    },
    onError: error => {
      errorToast(error instanceof Error ? error.message : 'A network error prevented submission. Please try again.')
    }
  })

  return (
    <section id='pricing' className='bg-muted/30 scroll-mt-20 border-y'>
      <MarketingContainer className='py-16 lg:py-20'>
        <div className='mx-auto max-w-2xl text-center'>
          <p className='text-muted-foreground text-sm font-medium'>Simple pricing for your starting point</p>
          <h2 className='mt-2 text-3xl font-semibold tracking-tight sm:text-4xl'>
            Get your development head start for $19.
          </h2>
          <p className='text-muted-foreground mt-4 leading-7'>
            "Get the complete Dashboard-core starter kit for a one-time payment. Need something beyond the starter kit?
            We also offer feature customization and custom development.{' '}
          </p>
        </div>

        <div className='mt-10 grid items-stretch gap-4 lg:grid-cols-3'>
          {pricingPlans.map(plan => (
            <article key={plan.name} className='bg-background flex min-w-0 flex-col rounded-xl border p-6 sm:p-7'>
              <h3 className='text-lg font-semibold tracking-tight'>{plan.name}</h3>
              <p className='text-muted-foreground mt-2 min-h-12 text-sm leading-6'>{plan.description}</p>
              <p className='mt-5 text-3xl font-semibold tracking-tight'>{plan.price}</p>
              {plan.name === 'Starter Kit' && <p className='text-muted-foreground mt-1 text-xs'>One-time payment</p>}
              <ul className='mt-6 flex-1 space-y-3 border-t pt-5 text-sm'>
                {plan.features.map(feature => (
                  <li key={feature} className='flex items-start gap-2.5 leading-5'>
                    <Check className='text-muted-foreground mt-0.5 size-4 shrink-0' aria-hidden='true' />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              {plan.name === 'Starter Kit' && (
                <div className='mt-6'>
                  <Button
                    type='button'
                    className='w-full'
                    variant='outline'
                    aria-expanded={purchaseRequestOpen}
                    aria-controls='starter-kit-purchase-form'
                    onClick={() => setPurchaseRequestOpen(open => !open)}
                  >
                    {purchaseRequestOpen ? 'Close purchase request' : 'Purchase Starter Kit'}
                  </Button>
                  {purchaseRequestOpen && (
                    <form
                      id='starter-kit-purchase-form'
                      onSubmit={handlePurchaseSubmit(values => purchaseMutation.mutate(values))}
                      className='mt-5 grid gap-4 border-t pt-5'
                    >
                      <p className='text-muted-foreground text-sm leading-6'>
                        Starter Kit price: <strong className='text-foreground'>$19</strong>. Submitting this form sends
                        a purchase request—it does not collect payment. After we review your request, we will email you
                        payment instructions (amount, supported network, and wallet details). Your source package is
                        delivered after payment is verified.
                      </p>
                      <div className='sr-only' aria-hidden='true'>
                        <label>
                          Leave this field empty
                          <input {...registerPurchase('website')} tabIndex={-1} autoComplete='off' />
                        </label>
                      </div>
                      <label className='grid gap-2 text-sm font-medium'>
                        Your name
                        <input
                          {...registerPurchase('name')}
                          required
                          minLength={2}
                          maxLength={100}
                          autoComplete='name'
                          className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                          placeholder='Your name'
                        />
                      </label>
                      <label className='grid gap-2 text-sm font-medium'>
                        Email address
                        <input
                          {...registerPurchase('email')}
                          type='email'
                          required
                          maxLength={254}
                          autoComplete='email'
                          className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                          placeholder='you@example.com'
                        />
                      </label>
                      <label className='grid gap-2 text-sm font-medium'>
                        Preferred payment currency
                        <select
                          {...registerPurchase('currency')}
                          className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                        >
                          <option value='USDT'>USDT</option>
                          <option value='USDC'>USDC</option>
                        </select>
                      </label>
                      <Button type='submit' variant='outline' disabled={purchaseMutation.isPending}>
                        {purchaseMutation.isPending ? 'Sending…' : 'Send purchase request'}
                      </Button>
                    </form>
                  )}
                </div>
              )}
              {plan.name === 'Custom Development Kit' && (
                <div className='mt-6'>
                  <Button
                    type='button'
                    className='w-full'
                    variant='outline'
                    aria-expanded={customDevelopmentOpen}
                    aria-controls='custom-development-request-form'
                    onClick={() => setCustomDevelopmentOpen(open => !open)}
                  >
                    {customDevelopmentOpen ? 'Close request form' : 'Request Custom Development'}
                  </Button>
                  {customDevelopmentOpen && (
                    <form
                      id='custom-development-request-form'
                      onSubmit={handleCustomSubmit(values => customDevelopmentMutation.mutate(values))}
                      className='mt-5 grid gap-4 border-t pt-5'
                    >
                      <p className='text-muted-foreground text-sm leading-6'>
                        Share your project requirements and estimated budget so we can review the scope. No payment
                        details are needed here.
                      </p>
                      <div className='sr-only' aria-hidden='true'>
                        <label>
                          Leave this field empty
                          <input {...registerCustom('website')} tabIndex={-1} autoComplete='off' />
                        </label>
                      </div>
                      <label className='grid gap-2 text-sm font-medium'>
                        Full name
                        <input
                          {...registerCustom('name')}
                          required
                          minLength={2}
                          maxLength={100}
                          autoComplete='name'
                          className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                          placeholder='Your full name'
                        />
                      </label>
                      <label className='grid gap-2 text-sm font-medium'>
                        Email address
                        <input
                          {...registerCustom('email')}
                          type='email'
                          required
                          maxLength={254}
                          autoComplete='email'
                          className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                          placeholder='you@example.com'
                        />
                      </label>
                      <label className='grid gap-2 text-sm font-medium'>
                        Project title
                        <input
                          {...registerCustom('projectTitle')}
                          required
                          minLength={2}
                          maxLength={160}
                          className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                          placeholder='A short name for your project'
                        />
                      </label>
                      <label className='grid gap-2 text-sm font-medium'>
                        Detailed project requirements
                        <Textarea
                          {...registerCustom('requirements')}
                          required
                          minLength={10}
                          maxLength={8000}
                          rows={6}
                          placeholder='Describe the functionality, workflows, integrations, and outcomes you need.'
                        />
                      </label>
                      <label className='grid gap-2 text-sm font-medium'>
                        Estimated budget (optional)
                        <input
                          {...registerCustom('estimatedBudget')}
                          maxLength={200}
                          className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                          placeholder='For example, $2,000–$5,000'
                        />
                      </label>
                      <div className='bg-muted/60 rounded-lg px-4 py-3'>
                        <p className='text-muted-foreground text-sm leading-6'>
                          Custom development requires an upfront deposit of at least 40% of the agreed project price
                          before development begins. The remaining payment terms will be agreed upon before work starts.
                        </p>
                        <label className='mt-3 flex items-start gap-3 text-sm leading-6 font-medium'>
                          <input
                            {...registerCustom('acknowledgedDeposit')}
                            type='checkbox'
                            required
                            className='accent-primary mt-1 size-4 shrink-0'
                          />
                          <span>
                            I understand that custom development requires an upfront deposit of at least 40% of the
                            agreed project price before development begins. The remaining payment terms will be agreed
                            upon before work starts.
                          </span>
                        </label>
                      </div>
                      <Button type='submit' variant='outline' disabled={customDevelopmentMutation.isPending}>
                        {customDevelopmentMutation.isPending ? 'Sending…' : 'Send custom development request'}
                      </Button>
                    </form>
                  )}
                </div>
              )}
              {plan.interactive && (
                <Button
                  className='mt-6 w-full'
                  variant='outline'
                  aria-expanded={showRequestOptions}
                  aria-controls='feature-request-options'
                  onClick={() => setShowRequestOptions(value => !value)}
                >
                  {showRequestOptions ? 'Hide request options' : 'Explore request options'}
                </Button>
              )}
            </article>
          ))}
        </div>

        {showRequestOptions && (
          <div id='feature-request-options' className='mt-10 scroll-mt-24'>
            <div className='mx-auto max-w-2xl text-center'>
              <h3 className='text-2xl font-semibold tracking-tight sm:text-3xl'>Choose a feature request option</h3>
              <p className='text-muted-foreground mt-3 text-sm leading-6'>
                Feature requests are open to everyone. You do not need to own Dashboard-core to submit an inquiry.
              </p>
            </div>
            <div className='mt-6 grid gap-4 lg:grid-cols-3'>
              {requestOptions.map(option => {
                const isSelected = selectedOption === option.name

                return (
                  <button
                    key={option.name}
                    type='button'
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedOption(option.name)
                    }}
                    className={`focus-visible:ring-ring flex h-full flex-col rounded-xl border p-5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none ${isSelected ? 'border-primary bg-background ring-primary ring-1' : 'bg-background hover:border-foreground/30'}`}
                  >
                    <span className='font-semibold'>{option.name}</span>
                    <span className='mt-2 text-2xl font-semibold tracking-tight'>{option.price}</span>
                    <span className='mt-3 text-sm font-medium'>{option.detail}</span>
                    <span className='text-muted-foreground mt-2 text-sm leading-6'>{option.description}</span>
                    <span className='text-primary mt-auto pt-5 text-sm font-medium'>
                      {isSelected ? 'Selected' : 'Select this option'}
                    </span>
                  </button>
                )
              })}
            </div>

            {selectedOption && (
              <form
                onSubmit={handleSubmit(values => inquiryMutation.mutate({ ...values, requestType: selectedOption }))}
                className='bg-background mt-6 rounded-xl border p-5 sm:p-7'
              >
                <h4 className='text-lg font-semibold'>Describe your request</h4>
                <p className='text-muted-foreground mt-1 text-sm'>
                  Selected option: {selectedOption}. Provide enough detail for a scope and price review.
                </p>
                <div className='sr-only' aria-hidden='true'>
                  <label>
                    Leave this field empty
                    <input {...register('website')} tabIndex={-1} autoComplete='off' />
                  </label>
                </div>
                <div className='mt-5 grid gap-5 md:grid-cols-2'>
                  <label className='grid content-start gap-2 text-sm font-medium'>
                    Your name
                    <input
                      {...register('name')}
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete='name'
                      className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                      placeholder='Your name'
                    />
                  </label>
                  <label className='grid content-start gap-2 text-sm font-medium'>
                    Email address
                    <input
                      {...register('email')}
                      type='email'
                      required
                      maxLength={254}
                      autoComplete='email'
                      className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                      placeholder='you@example.com'
                    />
                  </label>
                  <label className='grid content-start gap-2 text-sm font-medium'>
                    Requested feature or features
                    <Textarea
                      {...register('features')}
                      required
                      minLength={10}
                      maxLength={5000}
                      rows={5}
                      placeholder='Describe what you would like changed or added.'
                    />
                  </label>
                  <div className='grid content-start gap-5'>
                    <label className='grid gap-2 text-sm font-medium'>
                      Target page or component
                      <input
                        {...register('target')}
                        required
                        minLength={2}
                        maxLength={300}
                        className='bg-background focus-visible:ring-ring h-10 min-w-0 rounded-md border px-3 text-sm font-normal outline-none focus-visible:ring-2'
                        placeholder='For example, user management table'
                      />
                    </label>
                    <label className='grid gap-2 text-sm font-medium'>
                      Expected behavior
                      <Textarea
                        {...register('behavior')}
                        required
                        minLength={10}
                        maxLength={3000}
                        rows={3}
                        placeholder='What should happen when someone uses the feature?'
                      />
                    </label>
                    <label className='grid gap-2 text-sm font-medium'>
                      Screenshots or reference examples
                      <p className='text-muted-foreground text-sm font-normal'>
                        File uploads are not supported yet. Please describe the reference in your request.
                      </p>
                    </label>
                  </div>
                </div>
                <p className='bg-muted/60 text-muted-foreground mt-5 rounded-lg px-4 py-3 text-sm leading-6'>
                  If your request requires Dashboard-core, you must obtain the Starter Kit before delivery, either
                  separately or as part of an agreed purchase.
                </p>
                <div className='mt-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center'>
                  <Button type='submit' variant='outline' disabled={inquiryMutation.isPending}>
                    {inquiryMutation.isPending ? 'Sending…' : 'Send inquiry'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}

        <div className='mt-14'>
          <div className='mx-auto max-w-2xl text-center'>
            <p className='text-muted-foreground text-sm font-medium'>Feature request guidelines</p>
            <h3 className='mt-2 text-2xl font-semibold tracking-tight sm:text-3xl'>
              What fits the small-feature scope?
            </h3>
          </div>
          <div className='mt-7 space-y-3'>
            <Collapsible>
              <CollapsibleTrigger className='hover:bg-muted/50 flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors'>
                <h4 className='font-semibold'>What counts as a small feature?</h4>
              </CollapsibleTrigger>
              <CollapsibleContent className='py-3'>
                <ul className='text-muted-foreground space-y-3 text-sm leading-6'>
                  {smallFeatureExamples.map(example => (
                    <li key={example} className='flex items-start gap-2.5'>
                      <Check className='mt-1 size-4 shrink-0' aria-hidden='true' />
                      <span>{example}</span>
                    </li>
                  ))}
                </ul>
              </CollapsibleContent>
            </Collapsible>
            <Collapsible>
              <CollapsibleTrigger className='hover:bg-muted/50 flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors'>
                <h4 className='font-semibold'>What does not qualify?</h4>
              </CollapsibleTrigger>
              <CollapsibleContent className='py-3'>
                <p className='text-muted-foreground text-sm'>These require an extended request or custom quote:</p>
                <ul className='text-muted-foreground mt-3 space-y-3 text-sm leading-6'>
                  {outOfScopeExamples.map(example => (
                    <li key={example} className='flex items-start gap-2.5'>
                      <span className='mt-2 size-1.5 shrink-0 rounded-full bg-current' aria-hidden='true' />
                      <span>{example}</span>
                    </li>
                  ))}
                </ul>
              </CollapsibleContent>
            </Collapsible>
            <Collapsible defaultOpen>
              <CollapsibleTrigger className='hover:bg-muted/50 flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors'>
                <h4 className='font-semibold'>How pricing and review work</h4>
              </CollapsibleTrigger>
              <CollapsibleContent className='py-3'>
                <p className='text-muted-foreground text-sm leading-6'>
                  Feature count is a starting guide, not the only factor in pricing. One complicated feature may require
                  more work than several simple changes. Every request is reviewed before payment, and the final scope
                  and price must be approved before development begins.
                </p>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      </MarketingContainer>
    </section>
  )
}

export default PricingSection
