import type { PayloadRequest, Plugin } from 'payload'
import { clientIp } from '../access'
type WithTotpConfig = { config?: { custom?: { totp?: { pluginOptions?: { disabled?: boolean } } } } } | null | undefined

/**
 * True only when this session has entered its authenticator code (or uses an API key).
 * Payload issues its normal session cookie at the password step, before the code is checked,
 * so any page that reads data with access overridden must check this, not just `user`.
 */
export const passedTwoFactor = (payload: WithTotpConfig, user: unknown): boolean => {
  if (!user) return false
  if (payload?.config?.custom?.totp?.pluginOptions?.disabled) return true
  const strategy = (user as { _strategy?: string })._strategy
  return strategy === 'totp' || strategy === 'api-key'
}

type PluginReq = { user?: { id: string | number; email: string; role?: string }; payload: { create: (args: Record<string, unknown>) => Promise<unknown> } }
type PluginEndpoint = { path: string; method: string; handler: (req: PluginReq) => Promise<Response> }
const WATCHED = ['/verify-totp', '/setup-totp', '/remove-totp']
const WHAT: Record<string, string> = { '/verify-totp': 'wrong or refused authenticator code', '/setup-totp': 'wrong or refused authenticator code while setting up', '/remove-totp': 'wrong or refused authenticator code while turning it off' }
/** What a correct code did, and where it is filed: a sign-in, or a change to the account's security. */
const DONE: Record<string, { action: 'login' | 'security'; to: string }> = {
  '/verify-totp': { action: 'login', to: 'authenticator code accepted' },
  '/setup-totp': { action: 'security', to: 'authenticator set up' },
  '/remove-totp': { action: 'security', to: 'authenticator turned off' },
}

/**
 * Records every authenticator code check in the audit log (sign-in, first set-up and turning it off), right or wrong.
 * The plugin writes nothing itself: without this a guessing attack on the second step would leave no trace,
 * and a completed sign-in could not be told apart from one that stopped at the password.
 */
export const logFailedCodes: Plugin = (config) => ({
  ...config,
  endpoints: (config.endpoints || []).map((raw) => {
    const e = raw as unknown as PluginEndpoint
    if (!WATCHED.includes(e.path) || String(e.method).toLowerCase() !== 'post') return raw
    const wrapped: PluginEndpoint = {
      ...e,
      handler: async (req) => {
        const res = await e.handler(req)
        try {
          const body = (await res.clone().json().catch(() => null)) as { ok?: boolean } | null
          if (req.user && body && typeof body.ok === 'boolean') {
            const { action, to } = body.ok ? DONE[e.path] : { action: 'security', to: WHAT[e.path] }
            await req.payload.create({ collection: 'audit-log', overrideAccess: true, data: { action, resource: 'users', documentId: String(req.user.id), documentTitle: req.user.email, actor: req.user.email, actorRole: req.user.role || '', ip: clientIp(req as unknown as PayloadRequest), changes: { event: { to } } } })
          }
        } catch { /* logging must never change the sign-in result */ }
        return res
      },
    }
    return wrapped as unknown as typeof raw
  }),
})
