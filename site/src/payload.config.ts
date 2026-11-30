import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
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
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Local development uses a SQLite file (DATABASE_URL=file:./taha.db).
 * The live site uses Supabase Postgres (DATABASE_URL=postgresql://...).
 */
const databaseUrl = process.env.DATABASE_URL || ''
const useSqlite = databaseUrl.startsWith('file:')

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
  db: useSqlite
    ? sqliteAdapter({
        client: { url: databaseUrl },
        migrationDir: path.resolve(dirname, 'migrations-sqlite'),
      })
    : postgresAdapter({
        pool: { connectionString: databaseUrl },
        migrationDir: path.resolve(dirname, 'migrations'),
        // Never auto-change the live database schema; only migrations do that.
        push: false,
        // Creates the database tables on the first request after a deploy.
        prodMigrations: migrations,
      }),
  sharp,
  plugins: [
    // Photos and files go to Vercel Blob on the live site; locally they stay in ./media.
    vercelBlobStorage({
      enabled: !useSqlite && Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      clientUploads: true,
    }),
  ],
})
