import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'
import type { Course, Department, Event, Media, Page, Semester } from '@/payload-types'

export const getClient = cache(async () => getPayload({ config: await config }))

const published: Where = { _status: { equals: 'published' } }

export const getDepartments = cache(async (): Promise<Department[]> => {
  const payload = await getClient()
  const res = await payload.find({ collection: 'departments', depth: 1, limit: 20, sort: 'createdAt' })
  return res.docs
})

export const getSettings = cache(async () => {
  const payload = await getClient()
  return payload.findGlobal({ slug: 'site-settings' })
})

export const deptBase = (d: Department | undefined | null) => (!d || d.isMain ? '' : `/${d.slug}`)
export const idOf = (v: unknown): number | string | undefined =>
  v && typeof v === 'object' ? (v as { id: number }).id : (v as number | undefined)

export async function pageHref(page: unknown): Promise<string> {
  if (!page || typeof page !== 'object') return '#'
  const p = page as Page
  const depts = await getDepartments()
  const d = depts.find((x) => String(x.id) === String(idOf(p.department)))
  const base = deptBase(d)
  return p.slug === 'home' ? base || '/' : `${base}/${p.slug}`
}

export type LinkLike = {
  label?: string | null
  type?: 'page' | 'url' | null
  page?: unknown
  url?: string | null
  newTab?: boolean | null
}

export async function resolveLink(l: LinkLike | undefined | null) {
  if (!l?.label) return null
  const href = l.type === 'page' ? await pageHref(l.page) : l.url || '#'
  return { label: l.label, href, newTab: Boolean(l.newTab) }
}

export const mediaUrl = (m: unknown, size: 'thumb' | 'card' | 'hero' = 'card') => {
  if (!m || typeof m !== 'object') return undefined
  const media = m as Media
  return media.sizes?.[size]?.url || media.url || undefined
}

export type Resolved =
  | { kind: 'page'; dept: Department; page: Page }
  | { kind: 'course'; dept: Department; course: Course }
  | { kind: 'event'; dept: Department; event: Event }
  | { kind: 'notFound'; dept: Department }

export const resolvePath = cache(async (segments: string[]): Promise<Resolved> => {
  const payload = await getClient()
  const depts = await getDepartments()
  const main = depts.find((d) => d.isMain) ?? depts[0]
  let dept = main
  let rest = segments
  const match = depts.find((d) => !d.isMain && d.slug === segments[0])
  if (match) {
    dept = match
    rest = segments.slice(1)
  }

  if (rest.length === 2 && (rest[0] === 'courses' || rest[0] === 'events')) {
    const collection = rest[0]
    const res = await payload.find({
      collection,
      where: { and: [{ slug: { equals: rest[1] } }, published] },
      depth: 2,
      limit: 1,
    })
    const doc = res.docs[0]
    if (doc) {
      return collection === 'courses'
        ? { kind: 'course', dept, course: doc as Course }
        : { kind: 'event', dept, event: doc as Event }
    }
    return { kind: 'notFound', dept }
  }

  const slug = rest.length ? rest.join('/') : 'home'
  const res = await payload.find({
    collection: 'pages',
    where: { and: [{ slug: { equals: slug } }, { department: { equals: dept.id } }, published] },
    depth: 2,
    limit: 1,
  })
  return res.docs[0] ? { kind: 'page', dept, page: res.docs[0] } : { kind: 'notFound', dept }
})

export async function getCurrentSemester(id?: unknown): Promise<Semester | undefined> {
  const payload = await getClient()
  if (id) return typeof id === 'object' ? (id as Semester) : payload.findByID({ collection: 'semesters', id: id as number })
  const res = await payload.find({
    collection: 'semesters',
    where: { isCurrent: { equals: true } },
    sort: '-startDate',
    limit: 1,
  })
  return res.docs[0]
}

export async function getCourses(semesterId: number | string) {
  const payload = await getClient()
  const res = await payload.find({
    collection: 'courses',
    where: { and: [{ semester: { equals: semesterId } }, published] },
    depth: 2,
    limit: 200,
    sort: 'title',
  })
  return res.docs
}

export async function getEvents(dept: Department, scope: 'department' | 'all', limit: number) {
  const payload = await getClient()
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const upcoming: Where = {
    or: [{ endDate: { greater_than_equal: now.toISOString() } }, { startDate: { greater_than_equal: now.toISOString() } }],
  }
  const scopeWhere: Where =
    scope === 'all'
      ? {}
      : dept.isMain
        ? { or: [{ department: { equals: dept.id } }, { showOnFoundation: { equals: true } }] }
        : { department: { equals: dept.id } }
  const res = await payload.find({
    collection: 'events',
    where: { and: [published, upcoming, scopeWhere] },
    sort: 'startDate',
    depth: 1,
    limit,
  })
  return res.docs
}

export async function getAnnouncements(dept: Department, bannerOnly = false) {
  const payload = await getClient()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const and: Where[] = [
    { department: { equals: dept.id } },
    { or: [{ expiresOn: { exists: false } }, { expiresOn: { greater_than_equal: today.toISOString() } }] },
  ]
  if (bannerOnly) and.push({ showAsBanner: { equals: true } })
  const res = await payload.find({ collection: 'announcements', where: { and }, sort: '-createdAt', limit: 6 })
  return res.docs
}

export async function getByDept<T extends 'programs' | 'faqs'>(collection: T, dept: Department) {
  const payload = await getClient()
  const res = await payload.find({
    collection,
    where: { department: { equals: dept.id } },
    sort: 'order',
    depth: 1,
    limit: 100,
  })
  return res.docs
}
