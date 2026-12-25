# Dashboard-core Troubleshooting

Use these checks for the current Release 1 implementation. Do not paste secret values, reset links, passwords, OAuth tokens, or full database URIs into support requests or logs.

## 1. Missing environment variables

**Symptoms:** Startup reports that `MONGODB_URI` is missing, Better Auth cannot initialize, sign-in fails, or verification and password-recovery emails cannot be sent.

**Checks and fixes:**

- For application startup, define `MONGODB_URI` and `BETTER_AUTH_SECRET` in the local `.env` or deployment environment.
- `NEXT_PUBLIC_APP_URL` is not a strict startup requirement because the application has fallbacks, but set it to the canonical application origin for correct sign-in callback and URL behavior. If it is unset, the login callback built by the form may be incorrect.
- `BETTER_AUTH_URL` is a separate server-side Better Auth base-URL setting, recommended for a fixed canonical URL but not strictly required. Better Auth can infer its base URL from incoming requests.
- Keep `.env` in the project root for local development. Restart the development server after changing it.
- Set the same server variables in the environment where the app actually runs. `NEXT_PUBLIC_APP_URL` is public and must not contain secrets; MongoDB and Better Auth secrets must remain server-side.
- Email verification and password recovery require all eight `SMTP_*` variables from `.env.example`. Customer inquiry notifications additionally require `CONTACT_EMAIL`.
- Compare variable names with `.env.example`; do not share actual values when asking for help.

### Better Auth secret setup

The blank `BETTER_AUTH_SECRET` value in `.env.example` is only a placeholder. Generate a high-entropy secret with:

```bash
openssl rand -base64 32
```

Configure it as a private server-side environment variable. Keep the same secret on all instances of one deployment, and use a different secret for each separate deployment.

Never add a `NEXT_PUBLIC_` prefix, commit the value, or share it publicly. Changing it can invalidate sessions and disrupt sign-in; do not rotate it as a routine deployment action.

See [Installation: Generate the Better Auth secret](installation.md#generate-the-better-auth-secret) for the local `.env` example and deployment configuration steps.

## 2. MongoDB connection failures

**Symptoms:** Better Auth initialization fails, the app reports a database error, or `/api/health` returns HTTP 503.

**Checks and fixes:**

1. Confirm `MONGODB_URI` is present and points to the intended database. Keep it private.
2. Check that the MongoDB deployment is running and its network policy permits connections from the development or production host.
3. Check the database username, password, and authentication database. URL-encode reserved characters in URI credentials as required by MongoDB.
4. Confirm the database user has the needed database access.
5. Restart the app and request `/api/health` again. This endpoint pings MongoDB through the application's Mongoose connection; an `ok` response means the database connection check succeeded.

The application caches its Mongoose connection. A failed connection is retried after a short cooldown, so repeated immediate retries may continue to fail. Check the original connection issue and retry after the cooldown.

## 3. Incorrect Better Auth or application URL

**Symptoms:** Sign-in callback redirects fail, a callback/origin is rejected, reset or verification links point to the wrong host, or production redirects to localhost.

**Checks and fixes:**

- Set `NEXT_PUBLIC_APP_URL` to the canonical app origin because the login callback is built from it. Explicitly set `BETTER_AUTH_URL` to that same origin for predictable base-URL and redirect behavior. Better Auth can infer the base URL from an incoming request if it is unset.
- Use the local origin in development and the public HTTPS origin in production. Do not add a route path such as `/dashboard` to these origin values.
- The client login callback is built from `NEXT_PUBLIC_APP_URL`; that variable must be available when Next.js builds client code as well as in the runtime environment.
- The Better Auth server trusts the application origin from `NEXT_PUBLIC_APP_URL` or, as a fallback, `BETTER_AUTH_URL`. It also includes `VERCEL_URL` when Vercel supplies it.
- On Vercel, set `NEXT_PUBLIC_APP_URL` for each environment that needs it, and set `BETTER_AUTH_URL` to the matching canonical origin for predictable server URL generation. Redeploy after changing a `NEXT_PUBLIC_*` value so the client bundle uses the new value.
- If using `BASEPATH`, verify that application links and authentication callbacks work under the path prefix. The standard setup assumes root-path deployment.

## 4. Registration and sign-in problems

**Symptoms:** Registration fails, a new account cannot sign in, or a user receives an authentication error.

**Checks and fixes:**

- Confirm MongoDB is reachable and the application has the correct environment variables.
- Public registration is enabled. Users can create accounts through the registration page.
- Check that the submitted name, email, and password satisfy the registration form's validation requirements.
- Confirm the registration email address is valid and that the account has not already been created.
- Check the server logs for Better Auth or database errors. Do not share passwords, session tokens, or other sensitive authentication data.
- Newly registered users receive the default `client` role. Public registration does not create administrator accounts.
- Email verification is flexible and is not required to sign in. An unverified user can sign in and access the application.
- If registration or sign-in triggers a verification email and SMTP delivery fails, check the SMTP configuration and server-side mailer errors.

Google Sign-In is not enabled in this release.

## 5. Administrator provisioning problems

**Symptoms:** The CLI cannot load auth configuration, admin creation fails, or an account signs in without administrator access.

**Checks and fixes:**

- Run the command from the project root and ensure the `.env` values are available to the command process and MongoDB is reachable:

  ```bash
  npx --yes auth@1.7.20 create-admin --config ./src/lib/auth.cli.js
  ```

- Dashboard-core's lock file resolves Better Auth to `1.7.20`. Keep the CLI version aligned with that release; `auth@latest` can select a different version. The Better Auth 1.7 CLI requires Node.js 22.12 or later. See the [Better Auth 1.7 upgrade guide](https://better-auth.com/docs/guides/1-7-upgrade-guide) and [CLI documentation](https://better-auth.com/docs/concepts/cli).
- Confirm `src/lib/auth.cli.js` is present and the command points to it exactly. It initializes the configured Better Auth instance; it does not provide a separate password-management utility.
- Confirm `MONGODB_URI` points to the database used by the running application. A user created in a different database will not be available to sign in.
- The initial account must have the stored `admin` role. Users created without an explicit role receive the default `client` role.
- Public registration does not create administrators. Provision the initial administrator using the CLI procedure in the installation guide.
- Administrators are blocked from public password reset. No administrator password-management script is included; use a trusted process outside the public recovery route.

## 6. Email verification problems

**Symptoms:** A new user does not receive a verification email, the verification link fails, or the user needs another verification email.

**Checks and fixes:**

- Confirm all eight `SMTP_*` variables are set in the server environment.
- Verify the OAuth2 credentials authorize the mailbox in `SMTP_USER` to send mail and that `SMTP_FROM` is an accepted sender.
- Check server-side mail delivery errors and the email provider's delivery/activity records without exposing message contents or credentials.
- Check spam and junk folders.
- Use the verification page at `/auth/verify-email` to request another verification email.
- Verification links expire after one hour. If a link has expired, request a new one.
- A user can continue to the application without verifying their email address. Verification is not required for sign-in.
- If the user has already verified their email, another verification request may not be necessary.

A page response or success notification does not independently guarantee that the recipient's mailbox received the message. Check the server-side mailer and email provider when delivery is uncertain.

## 7. Password-reset email delivery failures

**Symptoms:** The Forgot Password page confirms a request, but the recipient does not receive a message or a reset link does not work.

**Checks and fixes:**

- Confirm the account is an ordinary non-admin account. All accounts with stored role `admin` are excluded from the public password-reset flow and receive no reset email.
- Confirm all eight SMTP variables are set in the server environment and the server was restarted or redeployed after changes.
- Verify the OAuth2 credentials authorize the mailbox in `SMTP_USER` to send mail and that `SMTP_FROM` is an accepted sender.
- Check server-side mail delivery errors and the email provider's delivery/activity records without exposing message contents or credentials.
- Check spam and junk folders. Reset links expire after 120 seconds; request a new link if one has expired.
- The confirmation shown by Forgot Password is intentionally generic and does not prove that an email was delivered. Better Auth may return its generic response even when the email callback fails.

## 8. SMTP OAuth2 configuration

**Symptoms:** The mailer reports that email delivery is not configured, SMTP port or security settings are invalid, or Gmail rejects SMTP authentication.

**Checks and fixes:**

- The required names are `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_FROM`, `SMTP_CLIENT_ID`, `SMTP_CLIENT_SECRET`, and `SMTP_REFRESH_TOKEN`.
- `SMTP_PORT` must parse as an integer from 1 through 65535. `SMTP_SECURE` must be the literal `true` or `false` string.
- Check that the OAuth2 client credentials and refresh token belong to the intended Gmail integration and that the account is authorized to send using `SMTP_USER`.
- Check the configured SMTP host, port, and TLS mode against the provider's current settings.
- Dashboard-core does not use `SMTP_PASS`; do not troubleshoot this integration as password-based SMTP authentication.
- The Gmail SMTP OAuth2 scope must include `https://mail.google.com/`.
- Keep the client secret and refresh token in the server's private environment. Never add them to `NEXT_PUBLIC_*` variables, browser code, command-line logs, or source control.
- `CONTACT_EMAIL` is additionally required if customer inquiry notifications should be delivered.

See [Nodemailer's OAuth2 setup guide](https://nodemailer.com/smtp/oauth2) for more information about Gmail SMTP authentication.

## 9. Production deployment problems

**Symptoms:** The app builds locally but fails after deployment, authentication redirects are wrong, or the health endpoint cannot reach MongoDB.

**Checks and fixes:**

- Confirm the host runs a Node.js version supported by Next.js 16 (20.9 or later) and that `npm run build` completed successfully.
- Confirm production has the required environment variables at build/runtime as applicable. Client-visible `NEXT_PUBLIC_APP_URL` changes require a new build/deployment.
- Confirm the MongoDB network policy permits connections from the deployed host; a successful local connection does not prove production network access.
- Set production URL values to the actual canonical HTTPS origin, not localhost or a development preview URL.
- Configure all required SMTP OAuth2 variables for email verification and password recovery.
- Set `CONTACT_EMAIL` if customer inquiry notifications are required.
- Request `/api/health` to check the app's MongoDB connection. It is a database health check only; it does not verify SMTP delivery or account credentials.
- For Vercel, check the selected project environment variables, deployment logs, and [Vercel environment variable documentation](https://vercel.com/docs/environment-variables). Redeploy after changing values used during the build.
- For self-hosted deployments, confirm the process running `npm run start` receives the environment variables and can reach both MongoDB and, when configured, the SMTP service.