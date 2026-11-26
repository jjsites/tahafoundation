import Link from 'next/link'
import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Instructor, Semester } from '@/payload-types'
import { deptBase, mediaUrl, resolvePath } from '@/lib/data'
import { Chrome } from '../_components/Chrome'
import { Blocks, fmt } from '../_components/Blocks'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ path?: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path = [] } = await params
  const r = await resolvePath(path)
  const deptName = r.dept.name
  if (r.kind === 'page') {
    const isHome = r.page.slug === 'home'
    return {
      title: isHome ? { absolute: deptName } : `${r.page.title} · ${deptName}`,
      description: r.page.metaDescription || r.dept.tagline || undefined,
    }
  }
  if (r.kind === 'course') return { title: `${r.course.title} · ${deptName}`, description: r.course.summary || undefined }
  if (r.kind === 'event') return { title: `${r.event.title} · ${deptName}`, description: r.event.summary || undefined }
  return { title: 'Page not found' }
}

export default async function Page({ params }: Props) {
  const { path = [] } = await params
  const r = await resolvePath(path)
  const base = deptBase(r.dept)

  if (r.kind === 'page') {
    return (
      <Chrome dept={r.dept}>
        <Blocks blocks={r.page.layout} dept={r.dept} />
      </Chrome>
    )
  }

  if (r.kind === 'course') {
    const c = r.course
    const sem = (typeof c.semester === 'object' ? c.semester : undefined) as Semester | undefined
    const link = c.registrationLink || sem?.registrationLink
    const instructors = (c.instructors ?? []).filter((i): i is Instructor => typeof i === 'object')
    const flyer = c.flyer && typeof c.flyer === 'object' ? c.flyer : null
    return (
      <Chrome dept={r.dept}>
        <section className="hero hero-compact">
          <div className="wrap hero-inner">
            <p className="eyebrow">
              <Link href={`${base}/classes`}>{sem?.name || 'Courses'}</Link>
            </p>
            <h1>{c.title}</h1>
            {c.summary && <p className="hero-text">{c.summary}</p>}
          </div>
        </section>
        <section className="section">
          <div className="wrap detail">
            <div className="prose">
              {c.description ? <RichText data={c.description} /> : <p>{c.summary}</p>}
              {instructors.length > 0 && (
                <>
                  <h2>Instructor{instructors.length > 1 ? 's' : ''}</h2>
                  {instructors.map((i) => (
                    <div key={i.id} className="person">
                      {mediaUrl(i.photo, 'thumb') && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={mediaUrl(i.photo, 'thumb')} alt="" />
                      )}
                      <div>
                        <strong>{i.name}</strong>
                        {i.bio && <p>{i.bio}</p>}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
            <aside className="facts">
              <dl>
                {c.grades && (
                  <>
                    <dt>Grades</dt>
                    <dd>{c.grades}</dd>
                  </>
                )}
                {c.audience && c.audience !== 'all' && (
                  <>
                    <dt>Open to</dt>
                    <dd>{c.audience === 'boys' ? 'Boys only' : 'Girls only'}</dd>
                  </>
                )}
                {c.sessions?.length ? (
                  <>
                    <dt>When</dt>
                    {c.sessions.map((s) => (
                      <dd key={s.id}>
                        {s.day}s, {s.startTime}–{s.endTime}
                        {s.grades ? ` (${s.grades})` : ''}
                      </dd>
                    ))}
                  </>
                ) : null}
                {sem?.startDate && (
                  <>
                    <dt>Dates</dt>
                    <dd>
                      {fmt(sem.startDate, { month: 'short', day: 'numeric' })} –{' '}
                      {fmt(sem.endDate, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </dd>
                  </>
                )}
                <dt>Cost</dt>
                <dd>
                  {c.price ||
                    (c.ovaEligible
                      ? `Funded for OVA students · $${sem?.fees?.selfPayPerClass ?? '—'} self-pay`
                      : `$${sem?.fees?.selfPayPerClass ?? '—'} per semester`)}
                </dd>
                {c.capacity ? (
                  <>
                    <dt>Spots</dt>
                    <dd>{c.capacity} students</dd>
                  </>
                ) : null}
              </dl>
              {link && c.status !== 'closed' && (
                <a className="btn btn-primary block" href={link} target="_blank" rel="noreferrer">
                  {c.status === 'waitlist' ? 'Join the waitlist' : 'Register'}
                </a>
              )}
              {c.status === 'closed' && <p className="muted">This class is full.</p>}
              {flyer?.url && (
                <a className="btn btn-outline block" href={flyer.url} target="_blank" rel="noreferrer">
                  View flyer
                </a>
              )}
            </aside>
          </div>
        </section>
      </Chrome>
    )
  }

  if (r.kind === 'event') {
    const e = r.event
    const img = mediaUrl(e.image, 'hero') || mediaUrl(e.flyer, 'hero')
    return (
      <Chrome dept={r.dept}>
        <section className="hero hero-compact">
          <div className="wrap hero-inner">
            <p className="eyebrow">Event</p>
            <h1>{e.title}</h1>
            {e.summary && <p className="hero-text">{e.summary}</p>}
          </div>
        </section>
        <section className="section">
          <div className="wrap detail">
            <div className="prose">
              {img && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt="" className="detail-img" />
              )}
              {e.description && <RichText data={e.description} />}
            </div>
            <aside className="facts">
              <dl>
                <dt>When</dt>
                <dd>
                  {e.dateNote ||
                    fmt(e.startDate, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                </dd>
                {e.location && (
                  <>
                    <dt>Where</dt>
                    <dd>{e.location}</dd>
                  </>
                )}
              </dl>
              {e.registrationLink && (
                <a className="btn btn-primary block" href={e.registrationLink} target="_blank" rel="noreferrer">
                  {e.registrationLabel || 'Register'}
                </a>
              )}
            </aside>
          </div>
        </section>
      </Chrome>
    )
  }

  return (
    <Chrome dept={r.dept}>
      <section className="section">
        <div className="wrap narrow center">
          <h1>We couldn’t find that page</h1>
          <p className="lead">It may have moved. Try the menu above, or head back home.</p>
          <div className="buttons center">
            <Link className="btn btn-primary" href={base || '/'}>
              Go to {r.dept.name}
            </Link>
          </div>
        </div>
      </section>
    </Chrome>
  )
}
