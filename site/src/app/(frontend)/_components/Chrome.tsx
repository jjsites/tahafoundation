import Link from 'next/link'
import type { Department } from '@/payload-types'
import { deptBase, getAnnouncements, getDepartments, getSettings, mediaUrl, resolveLink } from '@/lib/data'
import { SocialIcon } from './Icons'

export async function Chrome({ dept, children }: { dept: Department; children: React.ReactNode }) {
  const [depts, settings, banners] = await Promise.all([
    getDepartments(),
    getSettings(),
    getAnnouncements(dept, true),
  ])
  const nav = (await Promise.all((dept.navItems ?? []).map(resolveLink))).filter(Boolean) as {
    label: string
    href: string
    newTab: boolean
  }[]
  const cta = await resolveLink(dept.headerButton)
  const base = deptBase(dept) || '/'
  const logo = mediaUrl(dept.logo, 'thumb')
  const social = dept.social?.length ? dept.social : settings.social

  const style = {
    '--brand': dept.primaryColor || '#28b4a5',
    '--dark': dept.darkColor || '#2f3a46',
  } as React.CSSProperties

  return (
    <div className={`site heading-${dept.headingStyle || 'sans'}`} style={style}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <nav className="family" aria-label="Taha Foundation departments">
        <div className="wrap family-inner">
          <ul>
            {depts.map((d) => (
              <li key={d.id}>
                <Link href={deptBase(d) || '/'} aria-current={d.id === dept.id ? 'true' : undefined}>
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
          {settings.phone && (
            <a className="family-phone" href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>
              {settings.phone}
            </a>
          )}
        </div>
      </nav>

      <header className="header">
        <div className="wrap header-inner">
          <Link href={base} className="brand">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className={dept.isMain ? 'brand-logo wide' : 'brand-logo'} />
            ) : null}
            {!dept.isMain && <span className="brand-name">{dept.name}</span>}
            {dept.isMain && !logo && <span className="brand-name">{dept.name}</span>}
          </Link>
          <ul className="nav nav-desktop">
            {nav.map((n) => (
              <li key={n.href + n.label}>
                <Link href={n.href} target={n.newTab ? '_blank' : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
            {cta && (
              <li>
                <Link className="btn btn-primary btn-sm" href={cta.href} target={cta.newTab ? '_blank' : undefined}>
                  {cta.label}
                </Link>
              </li>
            )}
          </ul>
          <details className="menu">
            <summary aria-label="Menu">
              <span />
              <span />
              <span />
            </summary>
            <ul className="nav nav-mobile">
              {nav.map((n) => (
                <li key={n.href + n.label}>
                  <Link href={n.href} target={n.newTab ? '_blank' : undefined}>
                    {n.label}
                  </Link>
                </li>
              ))}
              {cta && (
                <li>
                  <Link className="btn btn-primary btn-sm" href={cta.href} target={cta.newTab ? '_blank' : undefined}>
                    {cta.label}
                  </Link>
                </li>
              )}
            </ul>
          </details>
        </div>
      </header>

      {banners.map((b) => (
        <div className="banner" key={b.id} role="status">
          <div className="wrap banner-inner">
            <strong>{b.title}</strong>
            {b.message && <span>{b.message}</span>}
            {b.linkUrl && (
              <Link href={b.linkUrl}>{b.linkLabel || 'Learn more'} →</Link>
            )}
          </div>
        </div>
      ))}

      <main id="main">{children}</main>

      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <p className="footer-title">{dept.name}</p>
            {dept.tagline && <p className="muted">{dept.tagline}</p>}
            {!dept.isMain && <p className="muted small">A department of {settings.organizationName}</p>}
            {social && social.length > 0 && (
              <ul className="social">
                {social.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noreferrer" aria-label={s.platform}>
                      <SocialIcon name={s.platform} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className="footer-title">Visit</p>
            {settings.venueName && <p>{settings.venueName}</p>}
            {settings.address && <p className="pre">{settings.address}</p>}
            {settings.mapLink && (
              <a href={settings.mapLink} target="_blank" rel="noreferrer">
                Get directions
              </a>
            )}
          </div>
          <div>
            <p className="footer-title">Contact</p>
            {settings.phone && <p><a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>{settings.phone}</a></p>}
            {(dept.email || settings.email) && (
              <p><a href={`mailto:${dept.email || settings.email}`}>{dept.email || settings.email}</a></p>
            )}
            {settings.donation?.donateUrl && (
              <a className="btn btn-light btn-sm" href={settings.donation.donateUrl} target="_blank" rel="noreferrer">
                Donate
              </a>
            )}
          </div>
          <div>
            <p className="footer-title">Departments</p>
            <ul className="plain">
              {depts.map((d) => (
                <li key={d.id}>
                  <Link href={deptBase(d) || '/'}>{d.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wrap footer-base">
          <span>
            © {new Date().getFullYear()} {settings.organizationName}. A 501(c)(3) nonprofit
            {settings.ein ? `, EIN ${settings.ein}` : ''}.
          </span>
          <Link href="/admin">Staff sign in</Link>
        </div>
      </footer>
    </div>
  )
}
