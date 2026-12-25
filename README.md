# Dashboard-core — Marketing Landing Page

A marketing landing page for the Dashboard-core admin dashboard starter kit. Includes feature sections, pricing, FAQ, and inquiry forms that submit to a protected API route.

## Features

- Marketing landing page with hero section, features, technology stack, screenshots, and FAQ
- Pricing section with inquiry, purchase, and custom development forms
- Inquiry API route (`/api/inquiries`) with validation, rate limiting, and email delivery via Resend
- Light/dark theme support
- Responsive design with Tailwind CSS

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- React Hook Form + Zod (form validation)
- TanStack React Query (mutation handling)
- Resend (email delivery)

## Install

```bash
npm ci
```

## Configure

Copy `.env.example` to `.env` and set the required variables:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Resend email delivery
RESEND_API_KEY=your-resend-api-key
CONTACT_EMAIL=your-email@gmail.com

# External auth login link (your other project)
NEXT_PUBLIC_LOGIN_URL=https://your-other-project.com/auth/login
```

## Run

```bash
npm run dev      # start dev server on localhost:3000
npm run build    # build for production
npm run start    # start production server
```

Other commands:

```bash
npm run check-types   # TypeScript type check
npm run lint          # ESLint
npm run format        # Prettier
```

## Project Structure

```
src/
  app/
    (marketing)/      # Marketing route group
      layout.tsx      # Header + footer wrapper
      page.tsx        # Home page with pricing & forms
    api/inquiries/    # POST /api/inquiries route
    layout.tsx        # Root layout
    globals.css       # Global styles
    not-found.tsx     # 404 page
    error.tsx         # Global error boundary
  components/
    marketing/        # Marketing-specific components
    ui/               # Base UI components (do not modify)
    Providers.tsx     # Theme + Query providers
  lib/
    mailer.js         # Resend email transport
    utils.ts          # cn() utility
  configs/
    themeConfig.ts    # Site name + home URL
```

## License

MIT License