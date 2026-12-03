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
import { seed } from './seed'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Local development uses a SQLite file (DATABASE_URL=file:./taha.db).
 * The live site uses Postgres: DATABASE_URL or POSTGRES_URL (set by Vercel's Neon integration),
 * whichever holds a postgres:// address.
 */
const isPostgres = (u?: string) => Boolean(u && /^postgres(ql)?:\/\//.test(u))
const postgresUrl = [process.env.DATABASE_URL, process.env.POSTGRES_URL].find(isPostgres)
const useSqlite = !postgresUrl
const databaseUrl = postgresUrl || process.env.DATABASE_URL || 'file:./taha.db'
export const usingPostgres = !useSqlite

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
  // A brand-new empty database (e.g. the live site's first start) gets the website content automatically.
  // No logins are created on the live site: the first visit to /admin asks you to create the admin account.
  onInit: async (payload) => {
    // Admin login recovery: set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel, redeploy, sign in,
    // then delete both variables. Creates that admin account, or resets its password.
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const adminPassword = process.env.ADMIN_PASSWORD
    if (adminEmail && adminPassword) {
      try {
        const found = await payload.find({
          collection: 'users',
          where: { email: { equals: adminEmail } },
          limit: 1,
          overrideAccess: true,
        })
        if (found.docs[0]) {
          await payload.update({
            collection: 'users',
            id: found.docs[0].id,
            data: { password: adminPassword, role: 'admin', lockUntil: null, loginAttempts: 0 } as never,
            overrideAccess: true,
          })
          payload.logger.info(`Admin login reset for ${adminEmail}`)
        } else {
          await payload.create({
            collection: 'users',
            data: { name: 'Administrator', email: adminEmail, password: adminPassword, role: 'admin' },
            overrideAccess: true,
          })
          payload.logger.info(`Admin account created for ${adminEmail}`)
        }
      } catch (err) {
        payload.logger.error({ err, msg: 'Admin login could not be set' })
      }
    }

    if (process.env.AUTO_SEED === 'false') return
    try {
      const { totalDocs } = await payload.count({ collection: 'departments' })
      if (totalDocs === 0) {
        payload.logger.info('Empty database: loading the website content')
        await seed(payload, { starterLogins: useSqlite })
      }
    } catch (err) {
      payload.logger.error({ err, msg: 'Website content could not be loaded' })
    }
  },
})
