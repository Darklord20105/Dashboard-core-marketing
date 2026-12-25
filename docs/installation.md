# Dashboard-core Installation Guide

This guide covers installing and configuring a customer-owned Dashboard-core deployment, including MongoDB, authentication, email verification, administrator provisioning, password recovery, and production deployment.

## 1. Prerequisites

- **Node.js:** 20.9 or later and npm to install, build, and run the Next.js 16 application. Node.js 22.12 or later is required for the Better Auth 1.7 administrator CLI described below. Using Node.js 22.12 or later for the full setup satisfies both requirements.
- **MongoDB:** A database accessible from the machine or hosting environment running the app. Configure network access and database credentials before starting Dashboard-core.
- **Gmail OAuth2 credentials:** Required for email verification and password-recovery email delivery. The same mailer is also used for customer inquiry notifications if that feature is enabled.

## 2. Obtain the source and install dependencies

Extract the supplied Dashboard-core source or check out the supplied release. In a terminal, change to the project root—the directory containing `package.json` and `package-lock.json`—then run:

```bash
npm ci
```

`npm ci` installs the dependency versions recorded in the lock file. Do not replace the lock file as part of routine installation.

## 3. Configure environment variables

Copy `.env.example` to `.env` for local development. For hosted deployments, set the same values in the hosting provider's environment-variable settings.

Never commit `.env` or place server secrets in browser code. Only variables prefixed with `NEXT_PUBLIC_` are bundled for client-side use.

### Required for application startup and authentication

| Variable | Purpose and format |
| --- | --- |
| `MONGODB_URI` | Required MongoDB connection URI for Mongoose and Better Auth. Use the URI for the intended database and ensure its host/network policy permits connections from this app. Keep credentials private and URL-encode reserved characters as required by MongoDB. |
| `BETTER_AUTH_SECRET` | Private, high-entropy Better Auth secret. Use at least 32 characters. Keep it server-side and use distinct values for separate deployments. |

### Recommended canonical application URL

`NEXT_PUBLIC_APP_URL` is not a strict application startup requirement: metadata and the browser auth client have fallbacks. Set it to the public application origin (local origin in development; canonical HTTPS origin in production) for correct canonical URL and sign-in callback behavior.

The login form builds its `/dashboard/` callback directly from this variable. If it is unset, that callback may be incorrect. This value is public and must not contain credentials or other secrets. It is also used by the server's trusted-origin configuration when present.

`BETTER_AUTH_URL` is recommended, but not strictly required for startup. Better Auth 1.7.20 can infer its base URL from an incoming request if this variable is unset. Explicitly set it to the canonical application origin (local origin in development; HTTPS origin in production) for predictable URL generation and deployment behavior.

When set, it should match `NEXT_PUBLIC_APP_URL`. This is a separate server-side Better Auth base-URL setting; the server's trusted-origin configuration uses `NEXT_PUBLIC_APP_URL` first and falls back to `BETTER_AUTH_URL`. Better Auth also uses `VERCEL_URL`, when Vercel supplies it, as an additional trusted origin. This variable is platform-provided and normally does not need to be entered manually.

#### Generate the Better Auth secret

The blank `BETTER_AUTH_SECRET` placeholder in `.env.example` is not a usable production secret. Generate a private, high-entropy value for each deployment:

```bash
openssl rand -base64 32
```

For local development, put the generated value in the root `.env` file:

```ini
BETTER_AUTH_SECRET=your-generated-secret
```

For Vercel or another deployment platform, enter the generated value as a server-side environment variable in that deployment's settings. Do not give it a `NEXT_PUBLIC_` prefix. Never commit it or share it publicly.

All application instances that belong to the same deployment must use the same secret. Separate deployments must use separate secrets. Changing the secret can invalidate existing sessions and disrupt authentication, so secret rotation is not a routine deployment step.

`BASEPATH` is an optional Next.js deployment setting read by `next.config.ts`. Leave it unset for the standard root-path deployment. If serving the app under a path prefix, verify the login callback and all application links against that deployment path.

### Email delivery for verification, password recovery, and inquiries

The server-side mailer uses Gmail SMTP with Nodemailer OAuth2. Configure the SMTP settings before using registration and email verification or password recovery.

The application can start without SMTP configuration, but email-dependent operations cannot deliver messages until valid SMTP credentials are configured. Registration automatically triggers a verification email, and verification emails may also be sent when an unverified user signs in.

| Variable | Purpose and format |
| --- | --- |
| `SMTP_HOST` | Gmail SMTP host for the account. |
| `SMTP_PORT` | Integer SMTP port from `1` to `65535`, supplied for the SMTP connection you configure. |
| `SMTP_SECURE` | The literal string `true` or `false`, according to the selected SMTP connection mode. |
| `SMTP_USER` | Gmail mailbox used for SMTP authentication. |
| `SMTP_FROM` | Sender address shown on Dashboard-core verification and password-recovery emails. |
| `CONTACT_EMAIL` | Server-side recipient for customer inquiry notifications. Set this to an address you control; it is never exposed to browser code. |
| `SMTP_CLIENT_ID` | OAuth2 client ID for the Gmail sending integration. |
| `SMTP_CLIENT_SECRET` | Private OAuth2 client secret. |
| `SMTP_REFRESH_TOKEN` | Private OAuth2 refresh token for the configured Gmail account. |

Create a Google Cloud project, configure its OAuth consent and client, and obtain a refresh token for the Gmail mailbox. The token must include Nodemailer's Gmail SMTP scope, `https://mail.google.com/`, and allow offline access so Nodemailer can refresh access tokens while sending.

Follow [Nodemailer's OAuth2 setup guide](https://nodemailer.com/smtp/oauth2) for the credential flow and [Google's OAuth web-server guide](https://developers.google.com/identity/protocols/oauth2/web-server) for consent and refresh-token behavior.

Then set the resulting credentials in the server environment. Never expose the client secret or refresh token to browser code, logs, or source control. There is no `SMTP_PASS` requirement in the current mailer.

The configured password-reset link expires after **120 seconds**. Email verification links expire after **one hour**.

## 4. Set up MongoDB

1. Create or select a MongoDB database for this Dashboard-core installation.
2. Create a database user with only the permissions needed by the application and set network access so the development machine or deployment host can reach MongoDB.
3. Set `MONGODB_URI` in `.env` or the deployment's server environment. Keep the URI private.
4. Start the app or call its health endpoint to check connectivity. The `/api/health` endpoint connects through the same Mongoose connection and pings MongoDB. A successful response reports `database: "connected"`.

Dashboard-core uses Mongoose for application data and Better Auth's MongoDB adapter against the same database connection. Better Auth collections are created as writes occur; this adapter setup does not require manually creating SQL tables or running a SQL migration.

## 5. Better Auth behavior

The server configuration is in `src/lib/auth.js`; the route handler is `src/app/api/auth/[...all]/route.ts`; the browser client is `src/lib/auth-client.js`.

- **Email/password sign-in:** Enabled.
- **Public registration:** Enabled. Visitors can create accounts through the registration page.
- **Default user role:** Users created without an explicit role default to `client`.
- **Email verification:** Verification emails are sent automatically after registration and can also be sent when an unverified user signs in.
- **Flexible verification:** Email verification is not required to sign in. Users can access the application without verifying their email address, and can verify later using the verification link.
- **Resending verification:** Users can request another verification email from the `/auth/verify-email` page.
- **Verification link expiry:** Verification links expire after one hour.
- **Administrator password recovery:** Accounts whose stored role is `admin` are prevented from using the public password-reset flow. Do not rely on public password recovery to change an administrator password. No separate administrator password-management script is included; manage administrator password changes through a trusted process outside the public recovery flow.
- **Google Sign-In:** Not enabled.

Configure SMTP before relying on verification and password-recovery email delivery. An application response indicating that an email request was accepted does not independently guarantee that the recipient's mailbox received the message.

## 6. Provision the initial administrator

Dashboard-core provides `src/lib/auth.cli.js` as the Better Auth CLI configuration entry point. It initializes and exports the existing Better Auth instance; it is not an independent password-management script.

The project lock file resolves Better Auth to `1.7.20`. Use the matching CLI version instead of an unpinned `auth@latest` command. The 1.7 CLI requires Node.js 22.12 or later.

From the project root, with the required environment variables available and MongoDB reachable, run:

```bash
npx --yes auth@1.7.20 create-admin --config ./src/lib/auth.cli.js
```

Follow the prompts to enter the administrator's name, email, and password. Do not put passwords in command arguments.

The CLI uses the configured Better Auth instance and assigns the `admin` role. Run this as a controlled provisioning operation, not on every app startup. If you change the locked Better Auth version, use the matching CLI release and verify its compatibility before provisioning.

After provisioning, start Dashboard-core and sign in at `/auth/login`. Administrators can create additional users through the application's protected user-management interface. New users default to `client` unless assigned another role.

## 7. Email verification and password recovery

The email verification and password-reset callbacks in `src/lib/auth.js` use the reusable server-only mailer in `src/lib/mailer.js`.

Configure the Gmail OAuth2 credentials and all required `SMTP_*` values in the server environment. The mailer validates them when it first sends mail and reuses its SMTP transporter afterward. Gmail SMTP requires the `https://mail.google.com/` scope; a refresh token for a different scope will not authenticate SMTP.

### Email verification

When a visitor registers, Dashboard-core sends a verification email to the submitted address. The verification page provides an option to resend the message or continue to the application without verifying.

Verification is flexible: users are not blocked from signing in while their email address remains unverified. They can use the verification link later to mark their email address as verified.

Verification links expire after one hour. If a link has expired, the user can request another verification email from the verification page.

### Password recovery

Use the Forgot Password page to request a recovery email. A password-reset link expires after two minutes.

Administrator accounts are blocked from public reset requests; ordinary user accounts can use the flow. If the SMTP settings are absent or invalid, the mailer returns a delivery error rather than sending email.

### Customer inquiry email

Customer inquiry submissions also use the same mailer. Set `CONTACT_EMAIL` to the notification recipient. Inquiry submissions receive a confirmation email as well.

Screenshot uploads are not supported; customers should describe reference images in their request. The endpoint applies a basic in-memory limit of five submissions per IP per 15 minutes. Serverless instances do not share this state, so this is not globally distributed abuse protection.

## 8. Run locally

After environment configuration and administrator provisioning, run:

```bash
npm run dev
```

Open `http://localhost:3000`. Sign in at `/auth/login`.

The available scripts are:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the local development server. |
| `npm run build` | Build the production application. |
| `npm run start` | Serve the production build. |
| `npm run check-types` | Run TypeScript type checking without emitting files. |
| `npm run lint` | Run ESLint. |

## 9. Build and start in production

On the production host, install locked dependencies, provide the required server environment variables, and ensure MongoDB is reachable. Build and start with the scripts defined in `package.json`:

```bash
npm ci
npm run build
npm run start
```

Configure `MONGODB_URI` and `BETTER_AUTH_SECRET` for the application. Set `NEXT_PUBLIC_APP_URL` to the canonical HTTPS origin for correct sign-in callback and URL behavior; it is not a strict startup requirement. Set `BETTER_AUTH_URL` to the same canonical origin as the recommended explicit server-side Better Auth base URL.

Configure the SMTP settings for email verification and password recovery. Set `CONTACT_EMAIL` if customer inquiry notifications are required.

Set environment values for build and runtime where required by the deployment platform. Check `/api/health` after startup.

## 10. Deploy to Vercel

1. Import the project into Vercel and use its Next.js framework detection. There is no custom Vercel configuration file.
2. Set `MONGODB_URI` and `BETTER_AUTH_SECRET` in Vercel's environment-variable settings. Set `NEXT_PUBLIC_APP_URL` to the canonical HTTPS origin for correct sign-in callback and URL behavior; it is not a strict startup requirement. Set `BETTER_AUTH_URL` to the same origin as the recommended explicit server-side Better Auth base URL.
3. Add the SMTP OAuth2 variables for email verification and password recovery. Set `CONTACT_EMAIL` if inquiry notifications are required.
4. Allow the deployed Vercel application to connect through MongoDB's network policy. Use production database credentials and a production-specific Better Auth secret.
5. Deploy using the project build script (`npm run build`) and verify the deployment and `/api/health` endpoint.
6. Provision the initial admin against the production database using the matching Better Auth CLI and a trusted machine with Node.js 22.12 or later. Do not put credentials in build commands or expose the CLI entry point as a public route.

For provider-specific steps, see [Vercel Git deployments](https://vercel.com/docs/git) and [Vercel environment variables](https://vercel.com/docs/environment-variables).

## 11. Generic self-hosted deployment

Use a Node.js host that supports the Next.js 16 runtime requirement, persistent environment configuration, and outbound access to MongoDB and Gmail SMTP.

Install dependencies with `npm ci`, configure the environment, build with `npm run build`, and run `npm run start` under the host's process manager.

Put the application behind the host's HTTPS reverse proxy or equivalent TLS termination, set the public URL variables to the canonical HTTPS origin, and allow the host to connect to MongoDB. Configure SMTP for email verification and password recovery. Check the deployment's health endpoint after startup.

Provision the initial admin separately from the public app using the Better Auth 1.7.20 CLI procedure above. Keep production database access and secrets server-side.