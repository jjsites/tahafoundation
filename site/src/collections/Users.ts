import type { CollectionConfig } from 'payload'
import { adminsOnly, adminsOnlyField, isAdmin } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Staff Account', plural: 'Staff Accounts' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'departments'],
    group: 'Settings',
    description: 'People who can sign in and edit the website.',
  },
  auth: true,
  access: {
    read: ({ req: { user } }) => (isAdmin(user) ? true : user ? { id: { equals: user.id } } : false),
    create: adminsOnly,
    delete: adminsOnly,
    update: ({ req: { user } }) => (isAdmin(user) ? true : user ? { id: { equals: user.id } } : false),
    admin: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    beforeChange: [
      // The very first account (made at /admin/create-first-user) is always an Administrator.
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data
        const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
        if (totalDocs === 0) return { ...data, role: 'admin', departments: [] }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: { update: adminsOnlyField, create: adminsOnlyField },
      options: [
        { label: 'Administrator (full access)', value: 'admin' },
        { label: 'Department Editor', value: 'editor' },
      ],
      admin: {
        description:
          'Administrators can edit everything, including staff accounts. Department Editors can only edit content for the departments below.',
      },
    },
    {
      name: 'departments',
      type: 'relationship',
      relationTo: 'departments',
      hasMany: true,
      saveToJWT: true,
      access: { update: adminsOnlyField, create: adminsOnlyField },
      admin: { condition: (data) => data?.role === 'editor' },
    },
  ],
}
