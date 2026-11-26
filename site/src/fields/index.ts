import type { Field } from 'payload'
import { isAdmin, userDepartmentIds } from '../access'

const toSlug = (v: string) =>
  v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')

/** URL slug that fills itself in from the title. */
export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  index: true,
  admin: {
    position: 'sidebar',
    description: 'The web address for this item. Leave blank and it is created from the title.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return toSlug(value)
        const src = data?.[from]
        return typeof src === 'string' ? toSlug(src) : value
      },
    ],
  },
})

/** Which department owns this item. Editors only see their own departments. */
export const departmentField = (opts: { required?: boolean } = {}): Field => ({
  name: 'department',
  type: 'relationship',
  relationTo: 'departments',
  required: opts.required ?? true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Which department this belongs to. It will show on that department’s site.',
  },
  filterOptions: ({ user }) => {
    if (!user || isAdmin(user)) return true
    return { id: { in: userDepartmentIds(user) } }
  },
})

export const linkFields: Field[] = [
  { name: 'label', type: 'text', required: true },
  {
    name: 'type',
    type: 'radio',
    defaultValue: 'page',
    options: [
      { label: 'A page on this website', value: 'page' },
      { label: 'Any web address', value: 'url' },
    ],
    admin: { layout: 'horizontal' },
  },
  {
    name: 'page',
    type: 'relationship',
    relationTo: 'pages',
    admin: { condition: (_, s) => s?.type === 'page' },
  },
  {
    name: 'url',
    type: 'text',
    admin: {
      condition: (_, s) => s?.type === 'url',
      description: 'Example: https://donorbox.org/tfcc or /tahalearning/admissions',
    },
  },
  { name: 'newTab', type: 'checkbox', label: 'Open in a new tab' },
]
