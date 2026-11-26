# Taha Foundation website

One website for Taha Foundation and its departments, with an admin dashboard that staff can use without coding.

| Department | Address |
| --- | --- |
| Taha Foundation | `/` |
| The Ashura Project | `/theashuraproject` |
| Al-Mustapha Scouts | `/almustaphascouts` |
| Taha Learning | `/tahalearning` |

Built with [Payload CMS](https://payloadcms.com) (free, open source) inside a Next.js site. The website and the admin dashboard are one app, and the foundation owns all of the code and data.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
cd site
npm install
cp .env.example .env
npm run seed
npm run dev
```

Then open:

- Website: http://localhost:3000
- Admin dashboard: http://localhost:3000/admin

`npm run seed` wipes the local database and reloads the starter content taken from the current tahafoundation.org.

### Starter logins (change these before going live)

| Role | Email | Password |
| --- | --- | --- |
| Administrator (everything) | admin@tahafoundation.org | TahaAdmin2026! |
| Taha Learning editor (Taha Learning only) | learning@tahafoundation.org | TahaEditor2026! |

## How content is organized

Everything is entered once and shows up everywhere it is used.

- **Foundation Info**: address, phone, email, EIN, donation links. Feeds every footer, contact section and donate page.
- **Departments**: each department's colors, logo, menu, heading style and social links.
- **Pages**: built by stacking sections (hero, text, image + text, cards, embedded form, and more). Some sections fill themselves in automatically: courses, tuition & fees, events, announcements, programs, FAQs, contact details, ways to give.
- **Semesters**: dates, fees and the registration form. Change a fee here and every page that shows it updates.
- **Courses**: instructors, grades, weekly times, registration link. To reuse one next semester: open it, click the ••• menu, choose **Duplicate**, change the semester, publish.
- **Instructors**: edit a name or bio once and every course updates.
- **Events** and **Announcements**: events drop off after they happen, announcements after their expiry date.
- **Staff Accounts**: Administrators can edit everything. Department Editors only see and edit their own department's content.

Pages, courses and events have drafts and version history, so changes stay private until someone clicks **Publish**, and older versions can be restored.

## Going live

Recommended hosting, all with free or low-cost tiers:

1. **Database**: switch from the local SQLite file to hosted Postgres (for example Neon or Supabase) by swapping `@payloadcms/db-sqlite` for `@payloadcms/db-postgres` in `src/payload.config.ts`.
2. **Images and files**: add Payload's storage plugin (Vercel Blob or S3) so uploads aren't stored on the server's disk.
3. **Hosting**: deploy the `site` folder to Vercel and point tahafoundation.org at it.
4. Set `PAYLOAD_SECRET`, `DATABASE_URL` and `NEXT_PUBLIC_SERVER_URL` in the host's environment settings.

The existing Donorbox, JotForm, Acuity and ticketing links keep working as they are.

## For developers

- `src/collections/`: content types. `src/blocks/`: page sections. `src/globals/`: Foundation Info.
- `src/app/(frontend)/`: the public website. One catch-all route resolves department, page, course and event addresses.
- After changing collections, run `npm run generate:types` and `npm run generate:importmap`.
