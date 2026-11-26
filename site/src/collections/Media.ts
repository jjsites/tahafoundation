import type { CollectionConfig } from 'payload'
import { anyone, loggedIn } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'File', plural: 'Images & Files' },
  admin: {
    group: 'Content',
    description: 'Photos, flyers, logos and PDFs. Upload once, use anywhere on the site.',
  },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Description',
      admin: { description: 'Describe what is in the image (helps visitors using screen readers).' },
    },
  ],
  upload: {
    mimeTypes: ['image/*', 'application/pdf'],
    imageSizes: [
      { name: 'thumb', width: 400 },
      { name: 'card', width: 900 },
      { name: 'hero', width: 2000 },
    ],
    adminThumbnail: 'thumb',
  },
}
