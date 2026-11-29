import { ctxOf } from '@/lib/reqTypes'
import { APIError, type CollectionConfig } from 'payload'
import { canDelete, canWriteContent, hasRole } from '../access'
import { withAudit } from '../hooks/audit'
import { adminOnlyDelete } from '../hooks/publishGuard'
import { sanitizeUpload } from '../lib/uploadSafety'
import { guardMediaDelete, guardMediaTrash } from '../hooks/mediaGuard'
import { passedTwoFactor } from '../lib/twoFactor'
import { publicMediaWhere } from '../lib/publicMedia'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content', description: 'Images and PDF documents' },
  access: {
    // Staff who have passed the authenticator may list the library and open any file, drafts included.
    // Visitors may only download a file that content the public site already shows uses (lib/publicMedia.ts):
    // the published version of a page or news story, or the site settings. A file used only by a draft, or only by
    // unpublished edits of a live page, is refused even by its exact address. Image sizes follow their file.
    read: async ({ req, isReadingStaticFile }) => {
      if (passedTwoFactor(req.payload, req.user)) return true
      if (isReadingStaticFile !== true) return false
      return publicMediaWhere(req.payload)
    },
    create: ({ req }) => hasRole(req.user, 'admin', 'publisher', 'editor', 'seo'),
    update: canWriteContent,
    delete: canDelete,
  },
  hooks: { ...withAudit, beforeOperation: [async ({ req, operation }: any) => {
    // Replacing the bytes of a file that is already on the site changes what visitors see, so it needs a Publisher.
    if (operation === 'update' && req.file?.data && !ctxOf(req)?.seeding && !hasRole(req.user, 'admin', 'publisher')) throw new APIError('Only a Publisher can replace a file that is already on the site. Upload it as a new file instead.', 403)
    if ((operation === 'create' || operation === 'update') && req.file?.data && !ctxOf(req)?.seeding) await sanitizeUpload(req.file) }], beforeDelete: [adminOnlyDelete, guardMediaDelete], beforeChange: [guardMediaTrash] },
  trash: true,
  custom: { totp: { disableAccessWrapper: { read: true } } }, // read above does its own authenticator check (staff) and limits visitors to published files
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
    imageSizes: [
      { name: 'card', width: 640 },
      { name: 'share', width: 1200, height: 630, fit: 'cover' },
    ],
    adminThumbnail: 'card',
  },
  fields: [{ name: 'alt', type: 'text', admin: { description: 'Describe the image for visually impaired readers. Required for images.' } }],
}
