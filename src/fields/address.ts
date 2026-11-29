import { ValidationError, type CollectionBeforeValidateHook } from 'payload'
import { ctxOf } from '@/lib/reqTypes'

/** A web address on the public site: starts and ends with /, no spaces, and never one of the addresses the system uses. */
export const ADDRESS_RULE = 'Start and end with /, no spaces. Reserved: /admin/, /api/, /preview/, /internal/.'
const RESERVED = /^\/(admin|api|_next|preview|internal)\//
export const isValidAddress = (v: unknown): boolean => typeof v === 'string' && /^\/([^\s?#]+\/)?$/.test(v) && !RESERVED.test(v)

/** Field validation (runs when content is published). */
export const validateAddress = (v: unknown) => (isValidAddress(v) ? true : ADDRESS_RULE)

/**
 * Payload skips field validation when a draft is saved, so without this a draft could hold a malformed or reserved
 * address until someone tried to publish it. This runs on every save, drafts included. An address that is not set
 * yet is allowed on a draft (it is still required to publish); trusted import scripts (context.seeding) are exempt.
 */
export const checkAddressOnEverySave = (collection: 'pages' | 'news'): CollectionBeforeValidateHook => ({ data, req }) => {
  if (ctxOf(req)?.seeding) return data
  const v = data?.path
  if (v === undefined || v === null || v === '') return data
  if (!isValidAddress(v)) throw new ValidationError({ collection, errors: [{ message: ADDRESS_RULE, path: 'path' }], req })
  return data
}
