import type { CollectionConfig, Field, FieldAccess } from 'payload'
import { canDelete, isStaff, hasRole, canWriteContent } from '../access'
import { seoField } from '../fields/seo'
import { reviewFields } from '../fields/review'
import { contentHooks } from '../hooks/publishGuard'
import { bodyEditor, documentsField, galleryField, imageFields } from '../fields/content'
import { checkAddressOnEverySave, validateAddress } from '../fields/address'
import { SITE_URL } from '../lib/site-url'

const CONTENT_ROLES: FieldAccess = ({ req }) => hasRole(req.user, 'admin', 'publisher', 'editor')
const OPEN_TO_SEO = new Set(['seo', 'reviewStatus', 'reviewNote', 'lastEditor'])
const lockForSeo = (f: Field): Field => ('name' in f && !OPEN_TO_SEO.has(f.name) && !('access' in f && f.access) ? ({ ...f, access: { update: CONTENT_ROLES } } as Field) : f)
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 90)

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'News article', plural: 'News' },
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'date', 'category', '_status'],
    listSearchableFields: ['title', 'path'],
    description: 'News, press releases and statements. Newest first on the website.',
    preview: (doc: any) => `${SITE_URL}/preview/news/${doc.id}`,
    pagination: { defaultLimit: 50 },
  },
  access: { read: isStaff, create: canWriteContent, update: ({ req }) => hasRole(req.user, 'admin', 'publisher', 'editor', 'seo'), delete: canDelete, readVersions: isStaff },
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 50 },
  trash: true,
  defaultSort: '-date',
  hooks: {
    ...contentHooks,
    // fill the address from the title, then hold it to the same rule as pages, on every save including drafts
    beforeValidate: [({ data }) => { if (data && !data.path && data.title) data.path = `/blog/${slugify(data.title)}/`; return data }, checkAddressOnEverySave('news')],
  },
  fields: ([
    { name: 'title', type: 'text', required: true },
    { name: 'path', label: 'Web address', type: 'text', unique: true, index: true, validate: (v: unknown) => (v == null || v === '' ? true : validateAddress(v)), admin: { position: 'sidebar', description: 'Filled in from the title. For example /blog/ethiopia-signs-agreement/.' } },
    { name: 'date', type: 'date', required: true, defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } } },
    { name: 'category', type: 'select', defaultValue: 'News', options: ['News', 'Press release', 'Statement', 'Feature', 'Programme news'], admin: { position: 'sidebar' } },
    ...imageFields('Lead photo, shown on news cards and at the top of the story.'),
    { name: 'body', label: 'Story', type: 'richText', editor: bodyEditor },
    { type: 'tabs', tabs: [{ label: 'More photos', fields: [galleryField] }, { label: 'Attachments', fields: [documentsField] }] },
    { name: 'section', type: 'text', defaultValue: 'News & Media', admin: { hidden: true } },
    { name: 'order', type: 'number', admin: { hidden: true } },
    { name: 'sourceUrl', label: 'Old website address', type: 'text', admin: { position: 'sidebar', readOnly: true, condition: (d) => !!d?.sourceUrl } },
    seoField,
    ...reviewFields,
  ] as Field[]).map(lockForSeo),
}
