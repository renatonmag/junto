import type { AuthFunctions, GenericCtx } from '@convex-dev/better-auth'
import type { DataModel } from './_generated/dataModel'
import { createClient } from '@convex-dev/better-auth'
import { convex } from '@convex-dev/better-auth/plugins'
import { APIError, createAuthMiddleware, isAPIError } from 'better-auth/api'
import { betterAuth } from 'better-auth/minimal'
import { components, internal } from './_generated/api'
import authConfig from './auth.config'
import { createProfile } from './profiles'
import { createUserSettings } from './userSettings'

// Public URL of the Nuxt app, which proxies /api/auth/** to Convex.
// Set on the Convex deployment, not in Nuxt's .env.
const siteUrl = process.env.SITE_URL!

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
    baseURL: siteUrl,
    trustedOrigins: [siteUrl],
    database: authComponent.adapter(ctx),
    emailAndPassword: { enabled: true, requireEmailVerification: false },
    hooks: { after: explainUnknownEmail },
    socialProviders: googleClientId && googleClientSecret
      ? { google: { clientId: googleClientId, clientSecret: googleClientSecret } }
      : {},
    plugins: [convex({ authConfig })]
  })
}
