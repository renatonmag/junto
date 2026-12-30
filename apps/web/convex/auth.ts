import type { AuthFunctions, GenericCtx } from '@convex-dev/better-auth'
import type { DataModel } from './_generated/dataModel'
import { expo } from '@better-auth/expo'
import { createClient } from '@convex-dev/better-auth'
import { convex } from '@convex-dev/better-auth/plugins'
import { APIError, createAuthMiddleware, isAPIError } from 'better-auth/api'
import { betterAuth } from 'better-auth/minimal'
import { components, internal } from './_generated/api'
import authConfig from './auth.config'
import { openMobileApp } from './openMobileApp'
import { createProfile } from './profiles'
import { createUserSettings } from './userSettings'

// Public URL of the Nuxt app, which proxies /api/auth/** to Convex.
// Set on the Convex deployment, not in Nuxt's .env.
const siteUrl = process.env.SITE_URL!

// The mobile app calls Convex directly, at the URL that Convex sets here
const convexSiteUrl = process.env.CONVEX_SITE_URL!

// Links that open the mobile app: its scheme, and the one of Expo Go in development
const mobileOrigins = siteUrl?.startsWith('http://') ? ['junto://', 'exp://'] : ['junto://']

// Also set on the Convex deployment. Google sign-in stays off until both exist.
const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

const authFunctions: AuthFunctions = internal.auth

export const authComponent = createClient<DataModel>(components.betterAuth, {
  authFunctions,
  triggers: {
    user: {
      // Part of the sign-up's transaction, so a new user always has settings and a profile
      onCreate: async (ctx, user) => {
        await createUserSettings(ctx, user._id)
        await createProfile(ctx, user, true)
      }
    }
  }
})

// Called by the component to run the triggers above
export const { onCreate } = authComponent.triggersApi()

// Better Auth gives the same error for an unknown email and a wrong password.
// Tell people without an account to create one. This reveals which emails are
// registered, as sign-up already does.
const explainUnknownEmail = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== '/sign-in/email') return
  const error = ctx.context.returned
  if (!isAPIError(error) || error.body?.code !== 'INVALID_EMAIL_OR_PASSWORD') return
  if (await ctx.context.internalAdapter.findUserByEmail(ctx.body.email)) return
  throw new APIError('UNAUTHORIZED', {
    code: 'EMAIL_NOT_REGISTERED',
    message: 'This email is not registered. Create an account with it first.'
  })
})

export function createAuth(ctx: GenericCtx<DataModel>) {
  return betterAuth({
    // Google returns to the URL that the sign-in started from: a phone can't
    // open the web app's one in development, and has its cookies on Convex's
    baseURL: { allowedHosts: [siteUrl, convexSiteUrl].filter(Boolean), fallback: siteUrl },
    trustedOrigins: [siteUrl, ...mobileOrigins],
    // Better Auth can't tell from a list of URLs. Changing it logs everyone out
    advanced: { useSecureCookies: siteUrl?.startsWith('https://') },
    database: authComponent.adapter(ctx),
    emailAndPassword: { enabled: true, requireEmailVerification: false },
    hooks: { after: explainUnknownEmail },
    socialProviders: googleClientId && googleClientSecret
      ? { google: { clientId: googleClientId, clientSecret: googleClientSecret } }
      : {},
    // After expo(), which adds the session to the link
    plugins: [expo(), openMobileApp(mobileOrigins), convex({ authConfig })]
  })
}
