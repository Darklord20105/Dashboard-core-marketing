import { NextResponse } from 'next/server'

import { sendEmail } from '@/lib/mailer'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 16 * 1024
const WINDOW_MS = 15 * 60 * 1000
const MAX_REQUESTS = 5
const MAX_AGE_MS = 30 * 60 * 1000
const requests = new Map<string, { count: number; resetAt: number }>()
const packages = new Set(['Single Feature', 'Small Feature Pack', 'Extended Request'])
const PAYMENT_CURRENCIES = new Set(['USDT', 'USDC'])
const STARTER_KIT_PRODUCT = 'Dashboard-core Starter Kit'
const STARTER_KIT_PRICE = '$19 USD'

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

function clean(value: unknown, max: number) {
  if (typeof value !== 'string') return ''

  return value.normalize('NFKC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max)
}

function validEmail(value: string) {
  return value.length <= 254 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value)
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!)
}

function rateLimited(key: string) {
  const now = Date.now()

  for (const [candidate, item] of requests) if (item.resetAt <= now) requests.delete(candidate)

  if (requests.size > 1000) {
    for (const [candidate, item] of requests) if (now - item.resetAt > MAX_AGE_MS) requests.delete(candidate)
  }

  const current = requests.get(key)

  if (current && current.resetAt > now && current.count >= MAX_REQUESTS) return true
  requests.set(key, current && current.resetAt > now ? { ...current, count: current.count + 1 } : { count: 1, resetAt: now + WINDOW_MS })

  return false
}

export async function POST(request: Request) {
  const length = Number(request.headers.get('content-length') || 0)

  if (length > MAX_BODY_BYTES) return error('The request is too large.', 413)
  const reader = request.body?.getReader()

  if (!reader) return error('The request could not be read. Please try again.', 400)
  const chunks: Uint8Array[] = []
  let totalBytes = 0

  while (true) {
    const { done, value } = await reader.read()

    if (done) break
    totalBytes += value.byteLength

    if (totalBytes > MAX_BODY_BYTES) {
      await reader.cancel()

      return error('The request is too large.', 413)
    }

    chunks.push(value)
  }

  const raw = new TextDecoder().decode(Buffer.concat(chunks))

  let data: Record<string, unknown>

  try {
    const parsed: unknown = JSON.parse(raw)

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return error('Please check the submitted fields.', 400)
    data = parsed as Record<string, unknown>
  } catch {
    return error('The request could not be read. Please try again.', 400)
  }

  if (clean(data.website, 200)) return NextResponse.json({ success: true })
  const forwarded = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()
  const key = request.headers.get('x-real-ip') || forwarded || 'unknown'

  if (rateLimited(key)) return error('Too many submissions. Please try again later.', 429)

  const name = clean(data.name, 100)
  const email = clean(data.email, 254)

  if (name.length < 2 || !validEmail(email)) return error('Please provide a valid name and email address.', 400)

  if (data.inquiryType === 'starter-kit-purchase') {
    const currency = clean(data.currency, 4)

    if (typeof data.name !== 'string' || data.name.length > 100 || typeof data.email !== 'string' || data.email.length > 254 || typeof data.currency !== 'string' || data.currency.length > 4) {
      return error('One or more fields are too long.', 400)
    }

    if (!PAYMENT_CURRENCIES.has(currency)) return error('Please choose USDT or USDC as your preferred payment currency.', 400)

    const destination = process.env.CONTACT_EMAIL?.trim()

    if (!destination || !validEmail(destination)) return error('Purchase requests are temporarily unavailable. Please try again later.', 503)

    const submittedAt = new Intl.DateTimeFormat('en', { dateStyle: 'full', timeStyle: 'long', timeZone: 'UTC' }).format(new Date())
    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const notificationText = `Dashboard-core Starter Kit purchase request\n\nName: ${name}\nEmail: ${email}\nProduct: ${STARTER_KIT_PRODUCT}\nPrice: ${STARTER_KIT_PRICE}\nPreferred payment currency: ${currency}\nSubmitted: ${submittedAt} (UTC)`
    const notificationHtml = `<div style="font-family:Arial,sans-serif;color:#172033;max-width:640px;margin:auto"><h1 style="color:#4338ca">Dashboard-core</h1><h2>Starter Kit purchase request</h2><p><strong>Name:</strong> ${safeName}<br><strong>Email:</strong> ${safeEmail}<br><strong>Product:</strong> ${STARTER_KIT_PRODUCT}<br><strong>Price:</strong> ${STARTER_KIT_PRICE}<br><strong>Preferred payment currency:</strong> ${currency}</p><hr><p style="color:#667085">Submitted ${escapeHtml(submittedAt)} (UTC)</p></div>`

    try {
      await sendEmail({ to: destination, replyTo: email, subject: 'Dashboard-core Starter Kit purchase request', html: notificationHtml, text: notificationText })
    } catch(err) {
      console.error('Resend error:', err)  // add this line
      return error('We could not send your purchase request right now. Please try again later.', 503)
    }

    try {
      const confirmationText = `Hello ${name},\n\nWe received your request for the Dashboard-core Starter Kit at ${STARTER_KIT_PRICE}, with ${currency} as your preferred payment currency. After your request is reviewed, payment instructions will follow by email. This message does not confirm an order or payment received.\n\nDashboard-core`
      const confirmationHtml = `<p>Hello ${safeName},</p><p>We received your request for the Dashboard-core Starter Kit at ${STARTER_KIT_PRICE}, with ${currency} as your preferred payment currency.</p><p>After your request is reviewed, payment instructions will follow by email. This message does not confirm an order or payment received.</p><p>Dashboard-core</p>`

      await sendEmail({ to: email, subject: 'We received your Dashboard-core Starter Kit request', html: confirmationHtml, text: confirmationText })
    } catch {
      // The purchase request was accepted; avoid encouraging a duplicate if confirmation delivery fails.
    }

    return NextResponse.json({ success: true })
  }

  if (data.inquiryType === 'custom-development') {
    const projectTitle = clean(data.projectTitle, 160)
    const requirements = clean(data.requirements, 8000)
    const estimatedBudget = clean(data.estimatedBudget, 200)

    if (
      typeof data.name !== 'string' || data.name.length > 100 ||
      typeof data.email !== 'string' || data.email.length > 254 ||
      typeof data.projectTitle !== 'string' || data.projectTitle.length > 160 ||
      typeof data.requirements !== 'string' || data.requirements.length > 8000 ||
      (data.estimatedBudget !== undefined && typeof data.estimatedBudget !== 'string') ||
      (typeof data.estimatedBudget === 'string' && data.estimatedBudget.length > 200)
    ) {
      return error('One or more fields are too long or invalid.', 400)
    }

    if (projectTitle.length < 2 || requirements.length < 10 || data.acknowledgedDeposit !== true) {
      return error('Please provide a project title and detailed requirements, and acknowledge the deposit policy.', 400)
    }

    const destination = process.env.CONTACT_EMAIL?.trim()

    if (!destination || !validEmail(destination)) return error('Custom development requests are temporarily unavailable. Please try again later.', 503)

    const submittedAt = new Intl.DateTimeFormat('en', { dateStyle: 'full', timeStyle: 'long', timeZone: 'UTC' }).format(new Date())
    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safeProjectTitle = escapeHtml(projectTitle)
    const safeRequirements = escapeHtml(requirements)
    const safeBudget = estimatedBudget ? escapeHtml(estimatedBudget) : 'Not provided'
    const depositPolicy = 'Customer acknowledged that custom development requires an upfront deposit of at least 40% of the agreed project price before development begins, with remaining payment terms agreed before work starts.'
    const notificationText = `Dashboard-core custom development request\n\nName: ${name}\nEmail: ${email}\nProject title: ${projectTitle}\n\nProject requirements:\n${requirements}\n\nEstimated budget: ${estimatedBudget || 'Not provided'}\n\nDeposit policy acknowledgment: Yes. ${depositPolicy}\n\nSubmitted: ${submittedAt} (UTC)`
    const notificationHtml = `<div style="font-family:Arial,sans-serif;color:#172033;max-width:640px;margin:auto"><h1 style="color:#4338ca">Dashboard-core</h1><h2>Custom development request</h2><p><strong>Name:</strong> ${safeName}<br><strong>Email:</strong> ${safeEmail}<br><strong>Project title:</strong> ${safeProjectTitle}<br><strong>Estimated budget:</strong> ${safeBudget}</p><h3>Project requirements</h3><p style="white-space:pre-wrap">${safeRequirements}</p><h3>Deposit policy acknowledgment</h3><p>Yes. ${escapeHtml(depositPolicy)}</p><hr><p style="color:#667085">Submitted ${escapeHtml(submittedAt)} (UTC)</p></div>`

    try {
      await sendEmail({ to: destination, replyTo: email, subject: `Dashboard-core custom development: ${projectTitle}`, html: notificationHtml, text: notificationText })
    } catch {
      return error('We could not send your custom development request right now. Please try again later.', 503)
    }

    try {
      const confirmationText = `Hello ${name},\n\nWe received your custom development request for “${projectTitle}”. We will review your requirements and contact you to discuss scope and pricing. Custom development requires an upfront deposit of at least 40% of the agreed project price before development starts; remaining payment terms will be agreed before work starts. This message is not an approved quote and does not mean payment has been received or development has started.\n\nDashboard-core`
      const confirmationHtml = `<p>Hello ${safeName},</p><p>We received your custom development request for “${safeProjectTitle}”. We will review your requirements and contact you to discuss scope and pricing.</p><p>Custom development requires an upfront deposit of at least 40% of the agreed project price before development starts; remaining payment terms will be agreed before work starts.</p><p>This message is not an approved quote and does not mean payment has been received or development has started.</p><p>Dashboard-core</p>`

      await sendEmail({ to: email, subject: 'We received your Dashboard-core custom development request', html: confirmationHtml, text: confirmationText })
    } catch {
      // The request was accepted; avoid encouraging a duplicate if confirmation delivery fails.
    }

    return NextResponse.json({ success: true })
  }

  const requestType = clean(data.requestType, 40)
  const features = clean(data.features, 5000)
  const target = clean(data.target, 300)
  const behavior = clean(data.behavior, 3000)

  if ([['name', 100], ['email', 254], ['requestType', 40], ['features', 5000], ['target', 300], ['behavior', 3000]].some(([field, maximum]) => typeof data[field as string] === 'string' && (data[field as string] as string).length > (maximum as number))) {
    return error('One or more fields are too long.', 400)
  }

  if (!packages.has(requestType) || features.length < 10 || target.length < 2 || behavior.length < 10) {
    return error('Please provide a valid name, email, request option, and complete request details.', 400)
  }

  if ([data.name, data.email, data.requestType, data.features, data.target, data.behavior].some(value => typeof value !== 'string' || value.length > 6000)) {
    return error('One or more fields are too long.', 400)
  }

  const destination = process.env.CONTACT_EMAIL?.trim()

  if (!destination || !validEmail(destination)) return error('Inquiry submission is temporarily unavailable. Please try again later.', 503)

  const submittedAt = new Intl.DateTimeFormat('en', { dateStyle: 'full', timeStyle: 'long', timeZone: 'UTC' }).format(new Date())
  const safe = [name, email, requestType, features, target, behavior].map(escapeHtml)
  const text = `Dashboard-core customer inquiry\n\nName: ${name}\nEmail: ${email}\nRequest option: ${requestType}\n\nRequested feature(s):\n${features}\n\nTarget page/component:\n${target}\n\nExpected behavior:\n${behavior}\n\nSubmitted: ${submittedAt} (UTC)`
  const html = `<div style="font-family:Arial,sans-serif;color:#172033;max-width:640px;margin:auto"><h1 style="color:#4338ca">Dashboard-core</h1><h2>New customer inquiry</h2><p><strong>Name:</strong> ${safe[0]}<br><strong>Email:</strong> ${safe[1]}<br><strong>Request option:</strong> ${safe[2]}</p><h3>Requested feature(s)</h3><p style="white-space:pre-wrap">${safe[3]}</p><h3>Target page/component</h3><p style="white-space:pre-wrap">${safe[4]}</p><h3>Expected behavior</h3><p style="white-space:pre-wrap">${safe[5]}</p><hr><p style="color:#667085">Submitted ${escapeHtml(submittedAt)} (UTC)</p></div>`

  try {
    await sendEmail({ to: destination, replyTo: email, subject: `Dashboard-core inquiry: ${requestType}`, html, text })
  } catch {
    return error('We could not send your inquiry right now. Please try again later.', 503)
  }

  try {
    await sendEmail({ to: email, subject: 'We received your Dashboard-core inquiry', text: `Hello ${name},\n\nWe received your inquiry and will review the details. This confirmation does not indicate approval, pricing, or a delivery timeline.\n\nDashboard-core`, html: `<p>Hello ${escapeHtml(name)},</p><p>We received your inquiry and will review the details.</p><p>This confirmation does not indicate approval, pricing, or a delivery timeline.</p><p>Dashboard-core</p>` })
  } catch {
    // The inquiry was accepted; a confirmation delivery issue should not invite a duplicate submission.
  }

  return NextResponse.json({ success: true })
}
