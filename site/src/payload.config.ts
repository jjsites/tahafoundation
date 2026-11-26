import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Departments } from './collections/Departments'
import { Pages } from './collections/Pages'
import { Announcements, Courses, Events, Faqs, Instructors, Programs, Semesters } from './collections/Taha'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Taha Foundation Admin', icons: [{ url: '/brand/icon.png' }] },
    components: {
      graphics: { Logo: '/components/admin/Logo', Icon: '/components/admin/Icon' },
      beforeDashboard: ['/components/admin/BeforeDashboard'],
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [
    Pages,
    Events,
    Announcements,
    Programs,
    Faqs,
    Media,
    Courses,
    Semesters,
    Instructors,
    Departments,
    Users,
  ],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: sqliteAdapter({ client: { url: process.env.DATABASE_URL || '' } }),
  sharp,
  plugins: [],
})
