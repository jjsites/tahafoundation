import type { CollectionConfig } from 'payload'
import { adminsOnly, anyone, isAdmin, userDepartmentIds } from '../access'
import { linkFields } from '../fields'

export const Departments: CollectionConfig = {
  slug: 'departments',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'isMain'],
    group: 'Settings',
    description: 'Each department’s branding, menu and contact details.',
  },
  access: {
    read: anyone,
    create: adminsOnly,
    delete: adminsOnly,
    update: ({ req: { user } }) =>
      isAdmin(user) ? true : user ? { id: { in: userDepartmentIds(user) } } : false,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          access: { update: ({ req: { user } }) => isAdmin(user) },
          admin: { description: 'Web address, e.g. "theashuraproject" → tahafoundation.org/theashuraproject' },
        },
      ],
    },
    {
      name: 'isMain',
      type: 'checkbox',
      label: 'This is the main Taha Foundation site (lives at the root address)',
      access: { update: ({ req: { user } }) => isAdmin(user) },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Branding',
          fields: [
            { name: 'tagline', type: 'text' },
            { name: 'logo', type: 'upload', relationTo: 'media' },
            {
              type: 'row',
              fields: [
                {
                  name: 'primaryColor',
                  type: 'text',
                  defaultValue: '#28b4a5',
                  admin: { description: 'Main brand color (hex, e.g. #28b4a5)' },
                },
                {
                  name: 'darkColor',
                  type: 'text',
                  defaultValue: '#2f3a46',
                  admin: { description: 'Dark color for headers and footers' },
                },
              ],
            },
            {
              name: 'headingStyle',
              type: 'select',
              defaultValue: 'sans',
              options: [
                { label: 'Modern (sans-serif)', value: 'sans' },
                { label: 'Classic (serif)', value: 'serif' },
              ],
            },
          ],
        },
        {
          label: 'Menu',
          fields: [
            {
              name: 'navItems',
              label: 'Menu links',
              type: 'array',
              admin: { description: 'Drag to reorder. These appear in this department’s top menu.' },
              fields: linkFields,
            },
            {
              name: 'headerButton',
              label: 'Highlighted button (e.g. Donate or Register)',
              type: 'group',
              fields: linkFields.map((f) =>
                'name' in f && f.name === 'label' ? { ...f, required: false } : f,
              ),
            },
          ],
        },
        {
          label: 'Contact & Social',
          fields: [
            {
              name: 'email',
              type: 'email',
              admin: { description: 'Leave blank to use the Foundation’s main email.' },
            },
            { name: 'phone', type: 'text' },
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
        },
      ],
    },
  ],
}
