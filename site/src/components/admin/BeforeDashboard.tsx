import Link from 'next/link'

const tasks = [
  { label: 'Add an event', href: '/admin/collections/events/create', hint: 'Date, flyer and registration link' },
  { label: 'Post an announcement', href: '/admin/collections/announcements/create', hint: 'Shows until its expiry date' },
  { label: 'Add or reuse a course', href: '/admin/collections/courses', hint: 'Open a course → ••• → Duplicate' },
  { label: 'Start a new semester', href: '/admin/collections/semesters/create', hint: 'Dates and fees in one place' },
  { label: 'Edit a page', href: '/admin/collections/pages', hint: 'Stack sections, no coding' },
  { label: 'Upload photos or flyers', href: '/admin/collections/media/create', hint: 'Images and PDFs' },
]

export default function BeforeDashboard() {
  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{ margin: '0 0 4px' }}>What would you like to do?</h2>
      <p style={{ margin: '0 0 16px', opacity: 0.7 }}>
        Everything you change here updates the live website after you click <b>Publish</b>.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 12,
        }}
      >
        {tasks.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            style={{
              display: 'block',
              padding: '14px 16px',
              borderRadius: 10,
              border: '1px solid var(--theme-elevation-150)',
              background: 'var(--theme-elevation-50)',
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <div style={{ fontWeight: 600, color: '#1f9b8d' }}>{t.label} →</div>
            <div style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>{t.hint}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
