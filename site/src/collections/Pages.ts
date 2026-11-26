import type { CollectionConfig } from 'payload'
import { departmentScoped, departmentScopedCreate, publishedOrStaff } from '../access'
import { blocks } from '../blocks'
import { departmentField, slugField } from '../fields'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'department', 'slug', '_status', 'updatedAt'],
    description:
      'Build pages by stacking sections. A page with the address “home” is that department’s home page.',
    preview: async (doc, { req }) => {
      const id = typeof doc.department === 'object' ? (doc.department as { id: number }).id : doc.department
      if (!id) return null
      const dept = await req.payload.findByID({ collection: 'departments', id: id as number, depth: 0 })
      const base = dept.isMain ? '' : `/${dept.slug}`
      return doc.slug === 'home' ? base || '/' : `${base}/${doc.slug}`
    },
  },
  access: {
    read: publishedOrStaff,
    create: departmentScopedCreate,
    update: departmentScoped,
    delete: departmentScoped,
  },
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 30 },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    departmentField(),
    {
      name: 'layout',
      label: 'Page sections',
      type: 'blocks',
      blocks,
      admin: { initCollapsed: true },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Short summary shown in Google results and link previews.',
      },
    },
  ],
}
