import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Course, Department, Event, Instructor, Page, Semester } from '@/payload-types'
import {
  deptBase,
  getAnnouncements,
  getByDept,
  getCourses,
  getCurrentSemester,
  getDepartments,
  getEvents,
  getSettings,
  mediaUrl,
  resolveLink,
  type LinkLike,
} from '@/lib/data'

type Block = NonNullable<Page['layout']>[number]
type Of<T extends Block['blockType']> = Extract<Block, { blockType: T }>

const TZ = 'America/Detroit'
export const fmt = (d: string | null | undefined, o: Intl.DateTimeFormatOptions) =>
  d ? new Intl.DateTimeFormat('en-US', { timeZone: TZ, ...o }).format(new Date(d)) : ''
const money = (n?: number | null) => (n || n === 0 ? `$${n.toLocaleString('en-US')}` : '')

function Img({ src, alt = '', className }: { src?: string; alt?: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} className={className} loading="lazy" /> : null
}
const altOf = (m: unknown) => (m && typeof m === 'object' ? ((m as { alt?: string }).alt ?? '') : '')

async function Buttons({ items }: { items?: (LinkLike & { style?: string | null })[] | null }) {
  if (!items?.length) return null
  const links = await Promise.all(items.map(async (b) => ({ ...(await resolveLink(b)), style: b.style })))
  return (
    <div className="buttons">
      {links.map((l) =>
        l.href ? (
          <Link
            key={l.href + l.label}
            href={l.href}
            className={`btn ${l.style === 'secondary' ? 'btn-outline' : 'btn-primary'}`}
            target={l.newTab ? '_blank' : undefined}
          >
            {l.label}
          </Link>
        ) : null,
      )}
    </div>
  )
}

function SectionHead({ heading, intro }: { heading?: string | null; intro?: string | null }) {
  if (!heading && !intro) return null
  return (
    <div className="section-head">
      {heading && <h2>{heading}</h2>}
      {intro && <p className="lead">{intro}</p>}
    </div>
  )
}

const Hero = async ({ b }: { b: Of<'hero'> }) => {
  const img = mediaUrl(b.image, 'hero')
  return (
    <section className={`hero hero-${b.size || 'large'} ${img ? 'has-img' : ''}`}>
      {img && <Img src={img} alt={altOf(b.image)} className="hero-img" />}
      <div className="wrap hero-inner">
        {b.eyebrow && <p className="eyebrow">{b.eyebrow}</p>}
        <h1>{b.heading}</h1>
        {b.text && <p className="hero-text">{b.text}</p>}
        <Buttons items={b.buttons} />
      </div>
    </section>
  )
}

const ImageText = async ({ b }: { b: Of<'imageText'> }) => (
  <section className="section">
    <div className={`wrap split ${b.imageSide === 'left' ? 'split-left' : ''}`}>
      <div className="prose">
        {b.heading && <h2>{b.heading}</h2>}
        {b.content && <RichText data={b.content} />}
        <Buttons items={b.buttons} />
      </div>
      <Img src={mediaUrl(b.image)} alt={altOf(b.image)} className="split-img" />
    </div>
  </section>
)

const Cards = ({ b }: { b: Of<'cards'> }) => (
  <section className="section">
    <div className="wrap">
      <SectionHead heading={b.heading} intro={b.intro} />
      <div className="grid">
        {b.items?.map((c) => (
          <article className="card" key={c.id}>
            <Img src={mediaUrl(c.image)} alt={altOf(c.image)} className="card-img" />
            <div className="card-body">
              <h3>{c.title}</h3>
              {c.text && <p>{c.text}</p>}
              {c.linkUrl && (
                <Link className="more" href={c.linkUrl}>
                  {c.linkLabel || 'Learn more'} →
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
)

const Stats = ({ b }: { b: Of<'stats'> }) => (
  <section className="stats">
    <div className="wrap stats-grid">
      {b.items?.map((s) => (
        <div key={s.id}>
          <strong>{s.value}</strong>
          <span>{s.label}</span>
        </div>
      ))}
    </div>
  </section>
)

const Programs = async ({ b, dept }: { b: Of<'programs'>; dept: Department }) => {
  const items = await getByDept('programs', dept)
  return (
    <section className="section" id="programs">
      <div className="wrap">
        <SectionHead heading={b.heading} intro={b.intro} />
        <div className="grid">
          {items.map((p) => (
            <article className="card" key={p.id}>
              <Img src={mediaUrl(p.image)} alt={altOf(p.image)} className="card-img" />
              <div className="card-body">
                {p.badge && <span className="pill">{p.badge}</span>}
                <h3>{p.title}</h3>
                {p.summary && <p>{p.summary}</p>}
                {p.linkUrl && (
                  <Link className="more" href={p.linkUrl}>
                    {p.linkLabel || 'Learn more'} →
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const names = (c: Course) =>
  (c.instructors ?? [])
    .map((i) => (typeof i === 'object' ? (i as Instructor).name : ''))
    .filter(Boolean)
    .join(', ')

const statusLabel: Record<string, string> = {
  open: 'Open',
  waitlist: 'Waitlist',
  closed: 'Full',
  soon: 'Coming soon',
}

export function CourseCard({ c, base }: { c: Course; base: string }) {
  return (
    <article className="card course">
      <div className="card-body">
        <div className="course-top">
          {c.category && <span className="pill">{c.category}</span>}
          <span className={`status status-${c.status}`}>{statusLabel[c.status || 'open']}</span>
        </div>
        <h3>
          <Link href={`${base}/courses/${c.slug}`}>{c.title}</Link>
        </h3>
        <p className="meta">
          {[c.grades && `Grades ${c.grades}`, c.audience === 'boys' ? 'Boys' : c.audience === 'girls' ? 'Girls' : null]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {names(c) && <p className="meta">With {names(c)}</p>}
        {c.summary && <p>{c.summary}</p>}
        <ul className="sessions">
          {c.sessions?.map((s) => (
            <li key={s.id}>
              <b>{s.day?.slice(0, 3)}</b> {s.startTime}–{s.endTime}
              {s.grades ? <span className="muted"> · {s.grades}</span> : null}
            </li>
          ))}
        </ul>
        {c.price && <p className="price">{c.price}</p>}
      </div>
    </article>
  )
}

const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const minutes = (t: string) => {
  const m = t.match(/(\d+):?(\d+)?\s*(AM|PM)?/i)
  if (!m) return 0
  let h = Number(m[1]) % 12
  if (m[3]?.toUpperCase() === 'PM') h += 12
  return h * 60 + Number(m[2] || 0)
}

function Schedule({ courses, base }: { courses: Course[]; base: string }) {
  const rows = courses.flatMap((c) => (c.sessions ?? []).map((s) => ({ c, s })))
  const days = dayOrder.filter((d) => rows.some((r) => r.s.day === d))
  return (
    <div className="schedule">
      {days.map((d) => (
        <div key={d} className="schedule-day">
          <h3>{d}</h3>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Class</th>
                  <th>Grades</th>
                  <th>Instructor</th>
                  <th>Track</th>
                </tr>
              </thead>
              <tbody>
                {rows
                  .filter((r) => r.s.day === d)
                  .sort((a, b) => minutes(a.s.startTime) - minutes(b.s.startTime))
                  .map(({ c, s }) => (
                    <tr key={s.id}>
                      <td className="nowrap">
                        {s.startTime}–{s.endTime}
                      </td>
                      <td>
                        <Link href={`${base}/courses/${c.slug}`}>{c.title}</Link>
                        {c.audience !== 'all' && (
                          <span className="muted"> ({c.audience === 'boys' ? 'boys' : 'girls'})</span>
                        )}
                      </td>
                      <td>{s.grades || c.grades}</td>
                      <td>{names(c) || <span className="muted">TBA</span>}</td>
                      <td>{s.track}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}

const Courses = async ({ b, dept }: { b: Of<'courses'>; dept: Department }) => {
  const sem = await getCurrentSemester(b.semester)
  if (!sem) return null
  const courses = await getCourses(sem.id)
  const base = deptBase(dept)
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead heading={b.heading || `${sem.name} classes`} intro={b.intro} />
        {b.view === 'schedule' ? (
          <Schedule courses={courses} base={base} />
        ) : (
          <div className="grid">
            {courses.map((c) => (
              <CourseCard key={c.id} c={c} base={base} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export const Fees = async ({ b, semester }: { b?: Of<'fees'>; semester?: Semester }) => {
  const sem = semester ?? (await getCurrentSemester())
  if (!sem) return null
  const f = sem.fees ?? {}
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead heading={b?.heading || `${sem.name} tuition & fees`} intro={b?.intro} />
        <div className="grid grid-2">
          <article className="card fee">
            <div className="card-body">
              <span className="pill">Homeschool & eligible private school</span>
              <h3>Oxford Virtual Academy (OVA) option</h3>
              <p className="big">
                {f.ovaFundedClasses ?? 4} classes <span>fully funded</span>
              </p>
              <ul className="checks">
                {f.registrationFee != null && <li>{money(f.registrationFee)} registration fee</li>}
                {f.extraOvaClass != null && <li>Each extra class: {money(f.extraOvaClass)} per semester</li>}
                <li>Requires part-time enrollment with OVA</li>
              </ul>
            </div>
          </article>
          <article className="card fee">
            <div className="card-body">
              <span className="pill">Public school & everyone else</span>
              <h3>Self-pay option</h3>
              <p className="big">
                {money(f.selfPayPerClass)} <span>per class, per semester</span>
              </p>
              <ul className="checks">
                {f.registrationFee != null && <li>{money(f.registrationFee)} registration fee</li>}
                <li>Take as many classes as you like</li>
                <li>No OVA enrollment needed</li>
              </ul>
            </div>
          </article>
        </div>
        {sem.registrationLink && (
          <div className="buttons center">
            <a className="btn btn-primary" href={sem.registrationLink} target="_blank" rel="noreferrer">
              Register for {sem.name}
            </a>
          </div>
        )}
      </div>
    </section>
  )
}

export function EventCard({ e, depts }: { e: Event; depts: Department[] }) {
  const d = depts.find((x) => String(x.id) === String(typeof e.department === 'object' ? e.department.id : e.department))
  const img = mediaUrl(e.image) || mediaUrl(e.flyer)
  return (
    <article className="card event">
      {img && <Img src={img} alt={altOf(e.image || e.flyer)} className="card-img" />}
      <div className="card-body">
        <div className="event-date">
          <span>{fmt(e.startDate, { month: 'short' })}</span>
          <b>{fmt(e.startDate, { day: 'numeric' })}</b>
        </div>
        {d && !d.isMain && <span className="pill">{d.name}</span>}
        <h3>
          <Link href={`${deptBase(d)}/events/${e.slug}`}>{e.title}</Link>
        </h3>
        <p className="meta">
          {e.dateNote ||
            fmt(e.startDate, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
        </p>
        {e.summary && <p>{e.summary}</p>}
      </div>
    </article>
  )
}

const Events = async ({ b, dept }: { b: Of<'events'>; dept: Department }) => {
  const [events, depts] = await Promise.all([
    getEvents(dept, (b.scope as 'all' | 'department') || 'department', b.limit || 3),
    getDepartments(),
  ])
  return (
    <section className="section tint" id="events">
      <div className="wrap">
        <SectionHead heading={b.heading || 'Upcoming events'} />
        {events.length ? (
          <div className="grid">
            {events.map((e) => (
              <EventCard key={e.id} e={e} depts={depts} />
            ))}
          </div>
        ) : (
          <p className="empty">No upcoming events right now. Check back soon.</p>
        )}
      </div>
    </section>
  )
}

const Announcements = async ({ b, dept }: { b: Of<'announcements'>; dept: Department }) => {
  const items = await getAnnouncements(dept)
  if (!items.length) return null
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead heading={b.heading || 'Announcements'} />
        <div className="notes">
          {items.map((a) => (
            <article key={a.id} className="note">
              <h3>{a.title}</h3>
              {a.message && <p>{a.message}</p>}
              {a.linkUrl && (
                <Link className="more" href={a.linkUrl}>
                  {a.linkLabel || 'Learn more'} →
                </Link>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const Faq = async ({ b, dept }: { b: Of<'faq'>; dept: Department }) => {
  const items = await getByDept('faqs', dept)
  return (
    <section className="section">
      <div className="wrap narrow">
        <SectionHead heading={b.heading || 'Frequently asked questions'} />
        <div className="faq">
          {items.map((f) => (
            <details key={f.id}>
              <summary>{f.question}</summary>
              <div className="prose">
                <RichText data={f.answer} />
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

const Departments = async ({ b }: { b: Of<'departments'> }) => {
  const depts = (await getDepartments()).filter((d) => !d.isMain)
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead heading={b.heading} intro={b.intro} />
        <div className="grid">
          {depts.map((d) => (
            <Link
              key={d.id}
              href={deptBase(d)}
              className="dept-card"
              style={{ '--brand': d.primaryColor, '--dark': d.darkColor } as React.CSSProperties}
            >
              <Img src={mediaUrl(d.logo, 'thumb')} alt="" className="dept-logo" />
              <h3>{d.name}</h3>
              {d.tagline && <p>{d.tagline}</p>}
              <span className="more">Visit {d.name} →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

const Contact = async ({ b }: { b: Of<'contact'> }) => {
  const s = await getSettings()
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead heading={b.heading || 'Get in touch'} intro={b.intro} />
        <div className="grid">
          <div className="card">
            <div className="card-body">
              <h3>Visit</h3>
              <p>{s.venueName}</p>
              <p className="pre">{s.address}</p>
              {s.mapLink && (
                <a className="more" href={s.mapLink} target="_blank" rel="noreferrer">
                  Get directions →
                </a>
              )}
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <h3>Call</h3>
              <p>
                <a href={`tel:${(s.phone || '').replace(/[^\d+]/g, '')}`}>{s.phone}</a>
              </p>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <h3>Email</h3>
              <p>
                <a href={`mailto:${s.email}`}>{s.email}</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const Giving = async ({ b }: { b: Of<'giving'> }) => {
  const s = await getSettings()
  const d = s.donation ?? {}
  const others = [
    d.zelle && { title: 'Zelle', text: d.zelle },
    d.venmo && { title: 'Venmo', text: d.venmo },
    d.checkPayableTo && { title: 'Check', text: `Payable to ${d.checkPayableTo}. Mail to ${s.address?.replace(/\n/g, ', ')}, or contact us for pickup.` },
  ].filter(Boolean) as { title: string; text: string }[]
  return (
    <section className="section">
      <div className="wrap giving">
        <div>
          <SectionHead heading={b.heading || 'Give online'} intro={b.intro} />
          {others.length > 0 && (
            <>
              <h3>Other ways to give</h3>
              <div className="notes">
                {others.map((o) => (
                  <div className="note" key={o.title}>
                    <strong>{o.title}</strong>
                    <p>{o.text}</p>
                  </div>
                ))}
              </div>
            </>
          )}
          <p className="muted small" style={{ marginTop: 20 }}>
            {s.organizationName} is a 501(c)(3) nonprofit{s.ein ? ` (EIN ${s.ein})` : ''}. Donations are
            tax-deductible, and we send a receipt for every gift.
          </p>
        </div>
        {d.donateEmbedUrl ? (
          <iframe className="embed" src={d.donateEmbedUrl} title="Donation form" style={{ height: 900 }} allow="payment" />
        ) : d.donateUrl ? (
          <a className="btn btn-primary" href={d.donateUrl} target="_blank" rel="noreferrer">
            Donate online
          </a>
        ) : null}
      </div>
    </section>
  )
}

const Cta = async ({ b }: { b: Of<'cta'> }) => (
  <section className="cta">
    <div className="wrap cta-inner">
      <div>
        <h2>{b.heading}</h2>
        {b.text && <p>{b.text}</p>}
      </div>
      <Buttons items={b.buttons} />
    </div>
  </section>
)

const Embed = ({ b }: { b: Of<'embed'> }) => (
  <section className="section">
    <div className={`wrap ${b.narrow ? 'narrow-embed' : ''}`}>
      <SectionHead heading={b.heading} intro={b.intro} />
      <iframe
        className="embed"
        src={b.url}
        title={b.heading || 'Embedded form'}
        style={{ height: b.height || 800 }}
        loading="lazy"
        allow="payment"
      />
    </div>
  </section>
)

export async function Blocks({ blocks, dept }: { blocks: Page['layout']; dept: Department }) {
  return (
    <>
      {blocks?.map((b) => {
        switch (b.blockType) {
          case 'hero':
            return <Hero key={b.id} b={b} />
          case 'richText':
            return (
              <section key={b.id} className="section">
                <div className="wrap narrow prose">
                  {b.heading && <h2>{b.heading}</h2>}
                  {b.content && <RichText data={b.content} />}
                </div>
              </section>
            )
          case 'imageText':
            return <ImageText key={b.id} b={b} />
          case 'cards':
            return <Cards key={b.id} b={b} />
          case 'stats':
            return <Stats key={b.id} b={b} />
          case 'programs':
            return <Programs key={b.id} b={b} dept={dept} />
          case 'courses':
            return <Courses key={b.id} b={b} dept={dept} />
          case 'fees':
            return <Fees key={b.id} b={b} />
          case 'events':
            return <Events key={b.id} b={b} dept={dept} />
          case 'announcements':
            return <Announcements key={b.id} b={b} dept={dept} />
          case 'faq':
            return <Faq key={b.id} b={b} dept={dept} />
          case 'departments':
            return <Departments key={b.id} b={b} />
          case 'contact':
            return <Contact key={b.id} b={b} />
          case 'giving':
            return <Giving key={b.id} b={b} />
          case 'cta':
            return <Cta key={b.id} b={b} />
          case 'embed':
            return <Embed key={b.id} b={b} />
          default:
            return null
        }
      })}
    </>
  )
}
