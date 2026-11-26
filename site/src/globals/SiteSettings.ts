import type { GlobalConfig } from 'payload'
import { adminsOnly, anyone } from '../access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Foundation Info',
  admin: {
    group: 'Settings',
    description:
      'Address, phone, email and donation info. Change it here and it updates in every footer and contact section.',
  },
  access: { read: anyone, update: adminsOnly },
  fields: [
    { name: 'organizationName', type: 'text', defaultValue: 'Taha Foundation' },
    {
      type: 'row',
      fields: [
        { name: 'venueName', type: 'text' },
        { name: 'phone', type: 'text' },
        { name: 'email', type: 'email' },
      ],
    },
    { name: 'address', type: 'textarea' },
    { name: 'mapLink', type: 'text' },
    { name: 'ein', label: 'EIN', type: 'text' },
    {
      name: 'donation',
      type: 'group',
      fields: [
        { name: 'donateUrl', type: 'text', admin: { description: 'Main online donation page' } },
        { name: 'donateEmbedUrl', type: 'text' },
        { name: 'zelle', type: 'text' },
        { name: 'venmo', type: 'text' },
        { name: 'checkPayableTo', type: 'text' },
      ],
    },
    {
      name: 'social',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          options: ['Instagram', 'Facebook', 'YouTube', 'X', 'TikTok', 'WhatsApp'],
          required: true,
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
  ],
}
