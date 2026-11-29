import type { Block, Field } from 'payload'
import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { validateImageUrl, validateLink } from '../lib/safeUrl'

/** A table inside page text: one row per line, cells separated by "|". The first row is the header. */
export const TableBlock: Block = {
  slug: 'table',
  labels: { singular: 'Table', plural: 'Tables' },
  fields: [{ name: 'rows', type: 'textarea', required: true, admin: { description: 'One row per line. Separate cells with |. The first row is the header row.' } }],
}

export const bodyEditor = lexicalEditor({ features: ({ defaultFeatures }) => [...defaultFeatures, BlocksFeature({ blocks: [TableBlock] })] })

export const imageFields = (desc = 'Upload a photo, or keep the existing image address.'): Field[] => [
  { name: 'image', type: 'upload', relationTo: 'media', admin: { description: desc } },
  { name: 'imageUrl', label: 'Image address', type: 'text', validate: validateImageUrl, admin: { description: 'Used when no photo is uploaded (images carried over from the old website).', condition: (_, s) => !s?.image } },
]

export const documentsField: Field = {
  name: 'documents',
  type: 'array',
  labels: { singular: 'Document', plural: 'Documents' },
  admin: { description: 'Files listed on this page. Upload the file, or link to one hosted elsewhere.', initCollapsed: true, components: { RowLabel: '/components/admin/RowLabels#TitleRowLabel' } },
  fields: [
    { name: 'title', type: 'text', required: true },
    { type: 'row', fields: [
      { name: 'file', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
      { name: 'url', label: 'File address', type: 'text', validate: validateLink, admin: { width: '50%', description: 'Used when no file is uploaded.' } },
    ] },
    { type: 'row', fields: [
      { name: 'format', type: 'select', defaultValue: 'PDF', options: ['PDF', 'XLSX', 'XLS', 'DOCX', 'DOC', 'PPTX', 'ZIP', 'RAR', 'CSV', 'Link'], admin: { width: '25%' } },
      { name: 'date', type: 'date', admin: { width: '25%', date: { pickerAppearance: 'dayOnly' } } },
      { name: 'language', type: 'select', options: [{ label: 'English', value: 'en' }, { label: 'Amharic', value: 'am' }, { label: 'Amharic and English', value: 'am+en' }, { label: 'Afaan Oromo', value: 'om' }, { label: 'Tigrinya', value: 'ti' }, { label: 'Somali', value: 'so' }], admin: { width: '25%' } },
      { name: 'number', label: 'Reference no.', type: 'text', admin: { width: '25%' } },
    ] },
    { type: 'row', fields: [
      { name: 'size', type: 'text', admin: { width: '50%', description: 'For example 1.2 MB' } },
      { name: 'category', type: 'text', admin: { width: '50%' } },
    ] },
    { name: 'dateText', type: 'text', admin: { hidden: true } },
  ],
}

export const galleryField: Field = {
  name: 'images',
  label: 'Photos',
  type: 'array',
  labels: { singular: 'Photo', plural: 'Photos' },
  admin: { description: 'Photos shown on this page. The first one leads.', initCollapsed: true },
  fields: [...imageFields(), { name: 'alt', label: 'Description', type: 'text', admin: { description: 'Describe the photo for visually impaired readers.' } }],
}
