import React from 'react'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/fraunces'
import './styles.css'

export const metadata = {
  title: { default: 'Taha Foundation', template: '%s · Taha Foundation' },
  description:
    'Taha Foundation serves families and youth in the Detroit metro area through scouting, Ashura programs, and Taha Learning electives.',
  icons: { icon: '/brand/icon.png' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
