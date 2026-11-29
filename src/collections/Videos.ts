import type { CollectionConfig } from 'payload'
import { canDelete, canWriteContent, isStaff } from '../access'
import { revalidateChange, revalidateDelete } from '../hooks/revalidate'

export const Videos: CollectionConfig = {
  slug: 'videos',
  labels: { singular: 'Video', plural: 'Videos' },
  admin: { group: 'Website', useAsTitle: 'title', defaultColumns: ['title', 'youtubeId', 'showOnHome'], description: 'YouTube videos shown on the Videos page and the home page.' },
  access: { read: isStaff, create: canWriteContent, update: canWriteContent, delete: canDelete },
  defaultSort: 'order',
  hooks: { afterChange: [revalidateChange], afterDelete: [revalidateDelete] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'youtubeId', label: 'YouTube video ID', type: 'text', required: true, unique: true, admin: { description: 'The part after v= in the YouTube address, for example nod9J80EUhc.' } },
    { name: 'tag', type: 'text', admin: { description: 'Short label on the home page, for example "Economic reform".' } },
    { name: 'showOnHome', label: 'Show on home page', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
    { name: 'author', type: 'text', admin: { hidden: true } },
  ],
}
