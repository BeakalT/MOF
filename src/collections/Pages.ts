import type { CollectionConfig } from 'payload'
import { canDelete, canWriteContent, isStaff } from '../access'
import { seoField } from '../fields/seo'
import { reviewFields } from '../fields/review'
import { contentHooks } from '../hooks/publishGuard'
import { checkAddressOnEverySave, validateAddress } from '../fields/address'
import { bodyEditor, documentsField, galleryField, imageFields } from '../fields/content'
import { SITE_URL } from '../lib/site-url'
import { validateLink } from '../lib/safeUrl'

/** Every page of the Ministry's website. The address keeps the old mofed.gov.et form, so existing links keep working. */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'path', 'section', '_status', 'updatedAt'],
    listSearchableFields: ['title', 'path'],
    description: 'Every page on the website. Edits are saved as drafts; a different Publisher approves them before they go live.',
    preview: (doc: any) => `${SITE_URL}/preview/pages/${doc.id}`,
    pagination: { defaultLimit: 50 },
  },
  access: { read: isStaff, create: canWriteContent, update: canWriteContent, delete: canDelete, readVersions: isStaff },
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 50 },
  trash: true,
  hooks: { ...contentHooks, beforeValidate: [checkAddressOnEverySave('pages')] }, // the address rule holds for drafts too
  defaultSort: 'path',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'path', label: 'Web address', type: 'text', required: true, unique: true, index: true,
      admin: { position: 'sidebar', description: 'For example /resources/budget/. Starts and ends with /.' },
      validate: validateAddress,
    },
    { name: 'section', type: 'text', admin: { position: 'sidebar', description: 'Menu section this page belongs to.' } },
    { name: 'body', label: 'Text', type: 'richText', editor: bodyEditor },
    {
      type: 'tabs',
      tabs: [
        { label: 'Documents', fields: [documentsField] },
        { label: 'Photos', fields: [galleryField, { name: 'albums', type: 'array', labels: { singular: 'Album', plural: 'Albums' }, admin: { description: 'Photo albums (used on the photo gallery page).', initCollapsed: true }, fields: [{ name: 'title', type: 'text', required: true }, { name: 'images', label: 'Photos', type: 'array', fields: [...imageFields(), { name: 'alt', label: 'Description', type: 'text' }] }] }] },
        {
          label: 'Listings',
          description: 'Entries such as press releases, bids, vacancies or programme news shown as a list on this page.',
          fields: [{ name: 'items', type: 'array', labels: { singular: 'Entry', plural: 'Entries' }, admin: { initCollapsed: true }, fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'url', label: 'Link', type: 'text', validate: validateLink, admin: { description: 'Page or file it opens.' } },
            { type: 'row', fields: [{ name: 'date', type: 'text', admin: { width: '50%' } }, { name: 'deadline', type: 'text', admin: { width: '50%', description: 'Bids and vacancies' } }] },
            { name: 'summary', type: 'textarea' },
            { name: 'category', type: 'text' },
            ...imageFields(),
          ] }],
        },
        {
          label: 'Contact',
          fields: [{ name: 'contact', type: 'group', admin: { description: 'Shown on programme contact pages.' }, fields: [
            { name: 'address', type: 'text' },
            { name: 'pobox', label: 'P.O. Box', type: 'text' },
            { name: 'phones', type: 'array', fields: [{ name: 'number', type: 'text', required: true }] },
            { name: 'emails', type: 'array', fields: [{ name: 'email', type: 'email', required: true }] },
          ] }],
        },
      ],
    },
    { name: 'available', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar', description: 'Untick to show the "Nothing published here yet" notice instead of the content.' } },
    { name: 'sourceUrl', label: 'Old website address', type: 'text', admin: { position: 'sidebar', readOnly: true, condition: (d) => !!d?.sourceUrl } },
    { name: 'extra', type: 'json', admin: { hidden: true } },
    { name: 'order', type: 'number', index: true, admin: { hidden: true } },
    seoField,
    ...reviewFields,
  ],
}
