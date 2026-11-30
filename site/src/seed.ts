/**
 * Loads starter content taken from the current tahafoundation.org.
 * Run with: npm run seed   (this wipes the local database first)
 */
import type { Payload } from 'payload'
import { getPayload } from 'payload'
import path from 'path'
import { fileURLToPath } from 'url'
import config from './payload.config'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const asset = (f: string) => path.resolve(dirname, '../seed-assets', f)

/* ---------- tiny rich-text builder ---------- */
type Chunk = string | { h: string } | { ul: string[] }
const text = (t: string) => ({ type: 'text', text: t, version: 1, format: 0, detail: 0, mode: 'normal', style: '' })
const para = (t: string) => ({ type: 'paragraph', version: 1, children: [text(t)], direction: 'ltr', format: '', indent: 0, textFormat: 0, textStyle: '' })
const rt = (...chunks: Chunk[]) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    children: chunks.map((c) => {
      if (typeof c === 'string') return para(c)
      if ('h' in c) return { type: 'heading', tag: 'h3', version: 1, children: [text(c.h)], direction: 'ltr', format: '', indent: 0 }
      return {
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        children: c.ul.map((li, i) => ({ type: 'listitem', value: i + 1, version: 1, children: [text(li)], direction: 'ltr', format: '', indent: 0 })),
      }
    }),
  },
})

const url = (label: string, u: string, newTab = false) => ({ label, type: 'url' as const, url: u, newTab })

async function seed(payload: Payload) {
  const log = (m: string) => payload.logger.info(`seed: ${m}`)

  /* ---------- media ---------- */
  const up = async (file: string, alt: string) =>
    (await payload.create({ collection: 'media', data: { alt }, filePath: asset(file) })).id
  log('uploading images')
  const img = {
    tfLogo: await up('tf-logo-horiz-fctransbg-h150px-v1-0.png', 'Taha Foundation logo'),
    apLogo: await up('ap-logo-logomark-fc-transbg-h250px-v3-0_2.png', 'The Ashura Project logo'),
    msLogo: await up('ms-logo-logomark-fc-transbg-h250px-v3_2.png', 'Al-Mustapha Scouts logo'),
    archeryGirl: await up('17966830-1630786296961470-770887034335420148-o.jpg', 'A scout drawing a bow at an archery target in the woods'),
    canoe: await up('22289885-1847025955337502-5368765890580815624-o.jpg', 'Scouts paddling canoes across a lake'),
    girlsParty: await up('83343232-3652599644780115-1586181999947677696-n.jpg', 'Girl scouts sharing a meal together'),
    girlsGroup: await up('84105459-3652461448127268-3717149892376788992-n.jpg', 'Girl scouts in uniform holding up their projects'),
    pool: await up('img-1019_orig.jpg', 'Kids swimming at an indoor pool outing'),
    climbing: await up('img-1358.jpg', 'A boy scaling a climbing wall'),
    science: await up('img-1531.jpg', 'Kids running a colorful science experiment'),
    gym: await up('img-1662_orig.jpg', 'Leaders and boys high-fiving in the gym'),
    archeryBoys: await up('img-1771_orig.jpg', 'Boys practicing archery outdoors'),
    cubs: await up('img-6407_orig.jpg', 'Cub scouts playing a stacking block game'),
    mirath: await up('artboard-1-100.jpg', 'Mirath Qur’an Club flyer'),
  }

  /* ---------- site settings ---------- */
  log('site settings')
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      organizationName: 'Taha Foundation',
      venueName: 'Taha Foundation Community Center',
      address: '7506 N Inkster Rd\nDearborn Heights, MI 48127',
      mapLink: 'https://maps.google.com/?q=7506+N+Inkster+Rd,+Dearborn+Heights,+MI+48127',
      phone: '(313) 744-7400',
      email: 'info@tahafoundation.org',
      ein: '84-2951313',
      donation: {
        donateUrl: 'https://donorbox.org/tfcc',
        donateEmbedUrl: 'https://donorbox.org/embed/tfcc?default_interval=m&hide_donation_meter=true',
        zelle: 'zelle@tahafoundation.org',
        venmo: '@tahafoundation',
        checkPayableTo: 'Taha Foundation',
      },
      social: [
        { platform: 'Instagram', url: 'https://www.instagram.com/taha.foundation' },
        { platform: 'Facebook', url: 'https://www.facebook.com/tahafoundationus' },
        { platform: 'YouTube', url: 'https://www.youtube.com/@taha.foundation' },
      ],
    },
  })

  /* ---------- departments ---------- */
  log('departments')
  const tf = await payload.create({
    collection: 'departments',
    data: {
      name: 'Taha Foundation',
      slug: 'foundation',
      isMain: true,
      tagline: 'Youth development, family strengthening, and social responsibility in the Detroit metro area.',
      logo: img.tfLogo,
      primaryColor: '#28b4a5',
      darkColor: '#2f3a46',
      headingStyle: 'sans',
    },
  })
  const ap = await payload.create({
    collection: 'departments',
    data: {
      name: 'The Ashura Project',
      slug: 'theashuraproject',
      tagline: 'Commemorating Ashura and carrying its values forward since 2013.',
      logo: img.apLogo,
      primaryColor: '#a3262a',
      darkColor: '#2a1416',
      headingStyle: 'serif',
    },
  })
  const ms = await payload.create({
    collection: 'departments',
    data: {
      name: 'Al-Mustapha Scouts',
      slug: 'almustaphascouts',
      tagline: 'Scouting and leadership guided by the teachings of Ahlulbayt (a), since 2017.',
      logo: img.msLogo,
      primaryColor: '#2b78c2',
      darkColor: '#13263d',
      headingStyle: 'sans',
    },
  })
  const tl = await payload.create({
    collection: 'departments',
    data: {
      name: 'Taha Learning',
      slug: 'tahalearning',
      tagline: 'Elective courses for K–12 students that build skills and a value-based identity.',
      primaryColor: '#159a8c',
      darkColor: '#0f3a3a',
      email: 'electives@tahafoundation.org',
      headingStyle: 'sans',
    },
  })

  /* ---------- people & semesters ---------- */
  log('semester, instructors, courses')
  const fall = await payload.create({
    collection: 'semesters',
    data: {
      name: 'Fall 2026',
      isCurrent: true,
      weeks: 14,
      fees: { registrationFee: 30, ovaFundedClasses: 4, extraOvaClass: 135, selfPayPerClass: 270 },
      registrationLink: 'https://form.jotform.com/261092441316147',
      notes:
        'Runs September through December 2026. New family orientation: August 27 at 6 PM. OVA Count Day: October 7, 2026.',
    },
  })
  const names = [
    'Summer Saad', 'Sara Salloum', 'Sarah Alaweye', 'Sukaina Jalloul', 'Saja', 'Hanan Tlais',
    'Nour Mahdi', 'Hassan Fakhreddine', 'Ahmad Chalhoub',
  ]
  const ins: Record<string, number> = {}
  for (const name of names) ins[name] = (await payload.create({ collection: 'instructors', data: { name } })).id

  type S = { day: string; startTime: string; endTime: string; grades?: string; track?: string }
  const H = 'Homeschool', A = 'After School', W = 'Weekend'
  const courses: {
    title: string; cat?: string; who?: string[]; grades?: string; audience?: 'all' | 'boys' | 'girls'
    sessions: S[]; summary?: string; ova?: boolean; price?: string; capacity?: number; link?: string
    image?: number; flyer?: number; description?: ReturnType<typeof rt>
  }[] = [
    { title: 'Nature Detective', cat: 'STEM', who: ['Summer Saad'], grades: 'KG–6th', summary: 'Kids explore plants, animals and weather through hands-on investigations, indoors and out.',
      sessions: [{ day: 'Tuesday', startTime: '11:30 AM', endTime: '12:30 PM', grades: 'KG–1st', track: H }, { day: 'Tuesday', startTime: '12:30 PM', endTime: '1:30 PM', grades: '4th–6th', track: H }] },
    { title: 'Engineer Build & Play', cat: 'STEM', who: ['Sara Salloum'], grades: '2nd–3rd', summary: 'Design challenges where students plan, build and test their own creations.',
      sessions: [{ day: 'Tuesday', startTime: '11:30 AM', endTime: '12:30 PM', grades: '2nd–3rd', track: H }] },
    { title: 'Creative Writing', cat: 'Language', who: ['Sarah Alaweye'], grades: '2nd–6th', summary: 'Story, poetry and personal writing that helps students find their voice.',
      sessions: [{ day: 'Tuesday', startTime: '11:30 AM', endTime: '12:30 PM', grades: '4th–6th', track: H }, { day: 'Tuesday', startTime: '12:30 PM', endTime: '1:30 PM', grades: '2nd–3rd', track: H }] },
    { title: 'Brain Games', cat: 'Life Skills', who: ['Sukaina Jalloul'], grades: 'KG–4th', summary: 'Puzzles, logic and memory games that make thinking fun.',
      sessions: [{ day: 'Tuesday', startTime: '12:30 PM', endTime: '1:30 PM', grades: 'KG–1st', track: H }, { day: 'Tuesday', startTime: '6:00 PM', endTime: '7:00 PM', grades: '2nd–4th', track: A }] },
    { title: 'Arabic', cat: 'Language', who: ['Sukaina Jalloul'], grades: 'KG–1st', summary: 'Letters, sounds and first words in Arabic through songs and play.',
      sessions: [{ day: 'Tuesday', startTime: '2:00 PM', endTime: '3:00 PM', grades: 'KG–1st', track: H }] },
    { title: 'Readers Theater', cat: 'Arts', who: ['Sarah Alaweye'], grades: '2nd–3rd', summary: 'Students build reading fluency and confidence by performing scripts together.',
      sessions: [{ day: 'Tuesday', startTime: '2:00 PM', endTime: '3:00 PM', grades: '2nd–3rd', track: H }] },
    { title: 'World Culture', cat: 'Language', who: ['Summer Saad'], grades: '2nd–6th', summary: 'A trip around the world through food, maps, traditions and stories.',
      sessions: [{ day: 'Tuesday', startTime: '2:00 PM', endTime: '3:00 PM', grades: '4th–6th', track: H }, { day: 'Tuesday', startTime: '3:00 PM', endTime: '4:00 PM', grades: '2nd–3rd', track: H }] },
    { title: 'Storybook Adventure', cat: 'Language', who: ['Sarah Alaweye'], grades: 'KG–1st', summary: 'Read-alouds paired with crafts and activities that bring each book to life.',
      sessions: [{ day: 'Tuesday', startTime: '3:00 PM', endTime: '4:00 PM', grades: 'KG–1st', track: H }] },
    { title: 'Design & Build', cat: 'STEM', who: ['Saja'], grades: '4th–6th', summary: 'Engineering projects with real materials, from sketch to finished model.',
      sessions: [{ day: 'Tuesday', startTime: '3:00 PM', endTime: '4:00 PM', grades: '4th–6th', track: H }] },
    { title: 'Culinary Expression', cat: 'Life Skills', who: ['Hanan Tlais'], grades: '2nd–6th+', summary: 'Kitchen basics, safety and simple recipes students can make at home.',
      sessions: [{ day: 'Tuesday', startTime: '5:00 PM', endTime: '6:00 PM', grades: '2nd–4th', track: A }, { day: 'Tuesday', startTime: '6:00 PM', endTime: '7:00 PM', grades: '5th–6th+', track: A }] },
    { title: 'Digital Drawing', cat: 'Arts', grades: '5th–6th+', sessions: [{ day: 'Tuesday', startTime: '5:00 PM', endTime: '6:00 PM', grades: '5th–6th+', track: A }] },
    { title: 'Art & Craft', cat: 'Arts', grades: 'KG–1st', sessions: [{ day: 'Tuesday', startTime: '6:00 PM', endTime: '7:00 PM', grades: 'KG–1st', track: A }] },
    { title: 'Art', cat: 'Arts', grades: '2nd–4th', sessions: [{ day: 'Wednesday', startTime: '5:00 PM', endTime: '6:00 PM', grades: '2nd–4th', track: A }] },
    { title: 'Robotics', cat: 'STEM', grades: '5th–6th+', sessions: [{ day: 'Wednesday', startTime: '5:00 PM', endTime: '6:00 PM', grades: '5th–6th+', track: A }] },
    { title: 'Robotics 2', cat: 'STEM', grades: '2nd–4th', sessions: [{ day: 'Wednesday', startTime: '6:00 PM', endTime: '7:00 PM', grades: '2nd–4th', track: A }] },
    { title: 'Volleyball', cat: 'Sports', grades: '5th–6th+', audience: 'girls', sessions: [{ day: 'Wednesday', startTime: '5:00 PM', endTime: '6:00 PM', grades: '5th–6th+', track: A }] },
    { title: 'Crochet', cat: 'Arts', grades: '5th–6th+', sessions: [{ day: 'Wednesday', startTime: '6:00 PM', endTime: '7:00 PM', grades: '5th–6th+', track: A }] },
    { title: 'Vocals', cat: 'Music', grades: '5th–6th+', audience: 'boys', sessions: [{ day: 'Wednesday', startTime: '6:00 PM', endTime: '7:00 PM', grades: '5th–6th+', track: A }] },
    { title: 'Public Speaking', cat: 'Life Skills', grades: '7th+', sessions: [{ day: 'Wednesday', startTime: '6:00 PM', endTime: '7:00 PM', grades: '7th+', track: A }] },
    { title: 'Taekwondo for Boys', cat: 'Sports', grades: 'All students', audience: 'boys', sessions: [{ day: 'Saturday', startTime: '10:30 AM', endTime: '11:30 AM', track: W }] },
    { title: 'Taekwondo for Girls', cat: 'Sports', who: ['Nour Mahdi'], grades: 'All students', audience: 'girls', sessions: [{ day: 'Saturday', startTime: '1:45 PM', endTime: '2:45 PM', track: W }] },
    { title: 'Chess', cat: 'Life Skills', grades: 'All students', sessions: [{ day: 'Saturday', startTime: '1:45 PM', endTime: '2:45 PM', track: W }] },
    {
      title: 'Mirath Qur’an Club, Level 1', cat: 'Islamic Studies', who: ['Hassan Fakhreddine'], grades: 'Ages 5–7', ova: false,
      price: '$175 × 2 payments ($350 total), due October & January', flyer: img.mirath, image: img.mirath,
      summary: 'A foundational program building a strong Qur’anic base through Qisar al-Suwar (short surahs) and selected verses. About 52 in-person sessions, October 2026 through April 2027.',
      sessions: [{ day: 'Saturday', startTime: '10:00 AM', endTime: '10:50 AM', track: W }, { day: 'Wednesday', startTime: '5:00 PM', endTime: '5:50 PM', track: A }],
      description: rt('Boys and girls ages 5–7. Placement is by age and Qur’an readiness, and strong readers may join Level 2.', 'Starts October 10, 2026 and runs through April 2027.'),
    },
    {
      title: 'AI, Robotics & Autonomous Vehicles College Prep', cat: 'STEM', who: ['Ahmad Chalhoub'], grades: '9–12', ova: false,
      price: '$270 per student (Phases 1 & 2, 10 sessions)', capacity: 15, image: img.science,
      link: 'https://events.tahafoundation.org/events/tahafoundation/2405514/select-date?show_event_filter=false',
      summary: 'A hands-on introduction to AI, robotics, computer vision and self-driving technology for high school students. Saturdays, September 26 to November 28, 2026.',
      sessions: [{ day: 'Saturday', startTime: '10:00 AM', endTime: '11:30 AM', track: W }],
      description: rt(
        'Students explore how robots and autonomous systems sense their surroundings, process information, make decisions and act. They study the modern autonomous-vehicle stack (perception, localization, planning and control) and connect it to real careers in transportation, engineering and computer science.',
        { h: 'Students can expect' },
        { ul: [
          'Building and programming beginner robots with block-based coding and Python',
          'Wiring sensors for obstacle avoidance and line following',
          'An introduction to computer vision and camera-based object recognition',
          'Engineering problem-solving, teamwork and troubleshooting',
          'A look at related college majors and career pathways',
        ] },
        { h: 'Good to know' },
        { ul: [
          'Open to boys and girls currently enrolled in high school.',
          'No prior coding or robotics experience needed.',
          'Students should plan to attend all Saturday sessions.',
          'Registration for Phases 3 and 4 will be announced separately.',
        ] },
      ),
    },
  ]
  for (const c of courses) {
    await payload.create({
      collection: 'courses',
      data: {
        title: c.title,
        department: tl.id,
        semester: fall.id,
        status: 'open',
        category: c.cat as never,
        instructors: (c.who ?? []).map((n) => ins[n]),
        grades: c.grades,
        audience: c.audience ?? 'all',
        sessions: c.sessions as never,
        ovaEligible: c.ova ?? true,
        price: c.price,
        capacity: c.capacity,
        summary: c.summary,
        description: c.description as never,
        image: c.image,
        flyer: c.flyer,
        registrationLink: c.link,
        _status: 'published',
      },
    })
  }

  /* ---------- programs ---------- */
  log('programs, events, announcements, faqs')
  const programs = [
    { d: ms, title: 'BSA Troop & Pack 1172', badge: 'Members', image: img.cubs, summary: 'Boys build outdoor skills, self-confidence and ethics through youth-planned activities focused on service and leadership, in an Islamic environment.' },
    { d: ms, title: 'Girl Scouts', badge: 'Members', image: img.girlsGroup, summary: 'Girls build meaningful friendships and grow into strong, courageous women through skill-building, community service and environmental stewardship.' },
    { d: ms, title: 'Camps & outdoor adventures', badge: 'Members', image: img.canoe, summary: 'Camping, canoeing, archery and recreational trips that get scouts outside and working as a team.' },
    { d: ms, title: 'Workshops & celebrations', badge: 'Members', image: img.science, summary: 'Hands-on workshops, skill-building activities and special celebration events throughout the year.' },
    { d: ap, title: 'Ashura nightly programs', badge: 'Open to all', summary: 'Programs for the first ten nights of Muharram in English and Arabic, with a youth program, procession, awareness campaign and contests.' },
    { d: ap, title: 'Arba’een program', badge: 'Open to all', summary: 'Gathering the community to mark Arba’een and reflect on the message of Imam Hussain (a).' },
    { d: ap, title: 'Fatimiyya program', badge: 'Open to all', summary: 'Lectures and majales honoring the life and legacy of Sayyeda Fatima al-Zahra (a).' },
    { d: tf, title: 'Kids Summer Camp', badge: 'Ages 4–13', image: img.pool, summary: 'Three 3-week sessions of Islamic studies, arts and crafts, sports and group activities, rooted in Islamic values.' },
    { d: tf, title: 'Eid celebrations & Takleef ceremony', badge: 'Open to all', image: img.girlsParty, summary: 'Prayer, festivities and joyful gatherings that bring the whole community together.' },
    { d: tf, title: 'Courses & workshops', badge: 'Open to all', image: img.science, summary: 'Islamic education and interactive workshops for youth and adults.', linkLabel: 'See Taha Learning', linkUrl: '/tahalearning' },
    { d: tf, title: 'Gym rentals', badge: 'Community', image: img.gym, summary: 'Rent our gym court for basketball, volleyball or indoor soccer in 2-hour blocks.', linkLabel: 'Book the gym', linkUrl: '/rentals' },
  ]
  let order = 0
  for (const p of programs) {
    const { d, ...rest } = p
    await payload.create({ collection: 'programs', data: { ...rest, department: d.id, order: order++ } })
  }

  /* ---------- events (placeholders: replace with real dates) ---------- */
  const events = [
    { d: ap, title: 'Fatimiyya Program', start: '2026-12-10T23:30:00.000Z', note: 'Dates to be announced', summary: 'Nightly lectures and majales honoring Sayyeda Fatima al-Zahra (a). Open to all.' },
    { d: tl, title: 'Spring 2027 registration opens', start: '2027-01-05T14:00:00.000Z', note: 'Early January 2027', summary: 'Sign up for Taha Learning electives for the spring semester.' },
    { d: ms, title: 'Winter camping trip', start: '2027-01-23T14:00:00.000Z', note: 'Date to be confirmed', summary: 'A weekend in the outdoors for Troop & Pack 1172 and Girl Scouts. Details sent to registered families.', image: img.archeryBoys },
    { d: ap, title: 'Ashura 1449 nightly programs', start: '2027-06-06T23:30:00.000Z', note: 'First ten nights of Muharram, dates follow the moon sighting', summary: 'Nightly programs in English and Arabic, youth program, procession and more.' },
  ]
  for (const e of events) {
    await payload.create({
      collection: 'events',
      data: { title: e.title, department: e.d.id, startDate: e.start, dateNote: e.note, summary: e.summary, image: e.image, showOnFoundation: true, _status: 'published' },
    })
  }

  await payload.create({
    collection: 'announcements',
    data: {
      title: 'Mirath Qur’an Club is enrolling',
      department: tl.id,
      message: 'Boys and girls ages 5–7, Saturdays and Wednesdays through April 2027.',
      linkLabel: 'Course details',
      linkUrl: '/tahalearning/courses/mirath-quran-club-level-1',
      showAsBanner: true,
      expiresOn: '2027-01-31T00:00:00.000Z',
    },
  })
  await payload.create({
    collection: 'announcements',
    data: {
      title: 'The gym is available to rent',
      department: tf.id,
      message: 'Basketball, volleyball and indoor soccer in 2-hour blocks.',
      linkLabel: 'Book a time',
      linkUrl: '/rentals',
    },
  })

  const faqs = [
    ['What is Taha Learning Electives?', rt('A program that offers engaging elective courses for students K–12 that educate, enlighten and cultivate the minds of our youth to be the leaders of tomorrow.')],
    ['When are classes held?', rt('Classes meet once per week, and each semester runs 14 weeks. See the Classes page for the current day-by-day schedule.')],
    ['Are the instructors qualified?', rt('Our instructors are experienced professionals with strong expertise in their subjects. Every instructor completes a background check before teaching.')],
    ['How can I enroll my child?', rt('Through our partnership with Oxford Virtual Academy (OVA), homeschool and eligible private school students can take classes funded by OVA. Parents register with OVA to receive this funding. Everyone else can choose the self-pay option. Current fees are listed on the Admissions page.')],
    ['Why aren’t public school students eligible for OVA funding?', rt('Oxford Virtual Academy is an online public school. It can fund students who are not already receiving public funding, and students enrolled in public school already are.')],
    ['What do OVA-funded students need to do?', rt('Each OVA-funded student completes a short online component for every class to keep their funding. This matters most on Count Day, a key attendance date that we cover at orientation.')],
  ] as const
  order = 0
  for (const [question, answer] of faqs) {
    await payload.create({ collection: 'faqs', data: { question, answer: answer as never, department: tl.id, order: order++ } })
  }

  /* ---------- pages ---------- */
  log('pages')
  const page = async (d: { id: number }, title: string, slug: string, layout: unknown[], metaDescription?: string) =>
    payload.create({
      collection: 'pages',
      data: { title, slug, department: d.id, layout: layout as never, metaDescription, _status: 'published' },
    })
  const compact = (heading: string, text?: string, eyebrow?: string) => ({ blockType: 'hero', size: 'compact', heading, text, eyebrow })

  // Taha Foundation
  await page(tf, 'Home', 'home', [
    {
      blockType: 'hero', size: 'large', image: img.archeryBoys, eyebrow: 'Dearborn Heights, Michigan',
      heading: 'Growing strong families and confident young people',
      text: 'Taha Foundation is a nonprofit serving the Detroit metro community through scouting, Islamic education, commemorations and celebrations.',
      buttons: [{ ...url('Explore our programs', '/what-we-do'), style: 'primary' }, { ...url('Donate', '/donate'), style: 'secondary' }],
    },
    { blockType: 'departments', heading: 'One foundation, three ways to get involved', intro: 'Each of our departments has its own programs, team and calendar.' },
    { blockType: 'announcements' },
    {
      blockType: 'imageText', image: img.gym, imageSide: 'right', heading: 'Taha Foundation Community Center',
      content: rt('Our home in Dearborn Heights sits on 10 acres with indoor and outdoor space for classes, scouting, sports and gatherings.', 'We acquired the property in May 2023 and have been renovating ever since. Work is still underway to make the most of every corner.'),
      buttons: [{ ...url('Rent the gym', '/rentals'), style: 'secondary' }],
    },
    { blockType: 'events', heading: 'Coming up', scope: 'all', limit: 3 },
    { blockType: 'programs', heading: 'Open to the whole community' },
    {
      blockType: 'cta', heading: 'Keep the doors open',
      text: 'A recurring gift of $10 a month helps cover the community center’s mortgage and utilities, so programs stay affordable.',
      buttons: [{ ...url('Give monthly', '/donate'), style: 'primary' }],
    },
  ], 'Taha Foundation serves families and youth in the Detroit metro area through Al-Mustapha Scouts, The Ashura Project and Taha Learning.')

  await page(tf, 'Who We Are', 'who-we-are', [
    compact('Who we are', 'We aim to enhance the lives of individuals and families through youth development, family strengthening and the promotion of social responsibility.'),
    {
      blockType: 'imageText', image: img.girlsGroup, imageSide: 'right', heading: 'Established in 2019',
      content: rt('Taha Foundation was founded in Dearborn, Michigan by people who believe in family values and the potential in every young person.', 'In September 2019, two well-established organizations, Al-Mustapha Scouts and The Ashura Project, merged to form the foundation.'),
    },
    { blockType: 'stats', items: [{ value: '2013', label: 'The Ashura Project begins' }, { value: '2017', label: 'Al-Mustapha Scouts founded' }, { value: '2019', label: 'Taha Foundation formed' }, { value: '10 acres', label: 'Community center campus' }] },
    {
      blockType: 'imageText', image: img.climbing, imageSide: 'left', heading: 'Our team',
      content: rt('Our programs are run by dedicated adult volunteers who give young people the tools, experiences and knowledge to make the world a better place.', 'Youth safety comes first. We plan every activity carefully so participants stay safe and get the most out of it.'),
    },
    {
      blockType: 'richText', heading: 'Nonprofit & financial transparency',
      content: rt('Taha Foundation is a nonprofit organization under Section 501(c)(3) of the Internal Revenue Code (EIN 84-2951313). We value the public’s trust and are committed to financial transparency.'),
    },
    { blockType: 'contact', heading: 'Get in touch' },
  ], 'How Taha Foundation started and who runs it.')

  await page(tf, 'What We Do', 'what-we-do', [
    compact('What we do', 'Programs and services that meet the needs of families and youth in the Detroit metro area.'),
    {
      blockType: 'cards', heading: 'Four areas of work',
      items: [
        { title: 'Scouting programs', text: 'Weekly meetings that build leadership, life skills and Islamic values, plus camps, trips and hands-on workshops.', image: img.cubs, linkLabel: 'Al-Mustapha Scouts', linkUrl: '/almustaphascouts' },
        { title: 'Commemorations', text: 'Annual Ashura and Fatimiyya programs honoring the legacy of Ahlulbayt (a) through lectures, majales and activities.', image: img.girlsParty, linkLabel: 'The Ashura Project', linkUrl: '/theashuraproject' },
        { title: 'Celebrations', text: 'Eid celebrations and the Takleef ceremony bring the community together through prayer and festivities.', image: img.pool },
        { title: 'Courses & workshops', text: 'Islamic education and interactive workshops for youth and adults, plus K–12 electives.', image: img.science, linkLabel: 'Taha Learning', linkUrl: '/tahalearning' },
      ],
    },
    { blockType: 'programs', heading: 'Programs at the community center' },
    { blockType: 'cta', heading: 'Always growing', text: 'We keep adding programs as our community grows. Have an idea? We would love to hear it.', buttons: [{ ...url('Contact us', '/contact'), style: 'primary' }] },
  ])

  await page(tf, 'Donate', 'donate', [
    compact('Make a difference', 'Your gift gives young people life-changing opportunities and a chance at a better future.'),
    { blockType: 'giving', heading: 'Give securely online', intro: 'Consider a recurring gift. Even $10 a month helps us plan for the mortgage and utility bills that keep the community center running.' },
  ], 'Support Taha Foundation with a one-time or monthly tax-deductible gift.')

  await page(tf, 'Rentals', 'rentals', [
    compact('Rent the gym', 'Our gym court is available for basketball, volleyball and indoor soccer.'),
    { blockType: 'richText', content: rt('Rentals are offered in 2-hour blocks. All reservations are subject to review, and we will confirm by email.') },
    { blockType: 'embed', heading: 'Pick a time', url: 'https://app.acuityscheduling.com/schedule.php?owner=31679090', height: 800 },
  ])

  await page(tf, 'Contact', 'contact', [compact('Contact us', 'We usually reply within a couple of days.'), { blockType: 'contact', heading: '' }])

  // The Ashura Project
  await page(ap, 'Home', 'home', [
    {
      blockType: 'hero', size: 'large', eyebrow: 'A Taha Foundation department',
      heading: 'Remembering Imam Hussain (a), living his values',
      text: 'Since 2013, The Ashura Project has organized programs that commemorate Ashura and promote family, self-reform, self-discipline, spirituality and social responsibility.',
      buttons: [{ ...url('Upcoming programs', '/theashuraproject#events'), style: 'primary' }, { ...url('Support the project', '/donate'), style: 'secondary' }],
    },
    { blockType: 'programs', heading: 'Our programs', intro: 'Open to everyone, for youth and adults alike.' },
    { blockType: 'events', heading: 'Upcoming', limit: 4 },
    {
      blockType: 'richText', heading: 'Ten nights of Muharram',
      content: rt('During the first ten days of Muharram we hold nightly programs in English and Arabic, a dedicated youth program, a procession, an awareness campaign, contests and more.'),
    },
    { blockType: 'cta', heading: 'Volunteer with us', text: 'Every program is built by volunteers. Join the team for the next season.', buttons: [{ ...url('Get in touch', '/contact'), style: 'primary' }] },
  ])

  // Al-Mustapha Scouts
  await page(ms, 'Home', 'home', [
    {
      blockType: 'hero', size: 'large', image: img.archeryGirl, eyebrow: 'Troop & Pack 1172 · Girl Scouts',
      heading: 'Conscious, determined, confident',
      text: 'Since 2017, Al-Mustapha Scouts has offered scouting and leadership programs for young people of all ages, guided by the teachings of Ahlulbayt (a).',
      buttons: [{ ...url('Our programs', '/almustaphascouts#programs'), style: 'primary' }, { ...url('Contact us', '/contact'), style: 'secondary' }],
    },
    { blockType: 'programs', heading: 'Programs', intro: 'Membership-based programs that meet weekly through the school year.' },
    {
      blockType: 'imageText', image: img.canoe, imageSide: 'left', heading: 'Our youth come first',
      content: rt('The health and safety of every scout is our top priority. Our volunteer leaders plan each activity carefully so it is safe and memorable.'),
    },
    { blockType: 'events', heading: 'Coming up', limit: 3 },
    {
      blockType: 'cards', heading: 'Memories that last a lifetime',
      items: [
        { title: 'Archery', image: img.archeryBoys },
        { title: 'Climbing', image: img.climbing },
        { title: 'Science days', image: img.science },
      ],
    },
  ])

  // Taha Learning
  const tlHome = await page(tl, 'Home', 'home', [
    {
      blockType: 'hero', size: 'large', image: img.science, eyebrow: 'In partnership with Oxford Virtual Academy',
      heading: 'Electives that grow curious, confident kids',
      text: 'Art, music, sports, STEM, language and more for K–12 students, taught by experienced instructors once a week at the Taha Foundation Community Center.',
      buttons: [{ ...url('See the schedule', '/tahalearning/classes'), style: 'primary' }, { ...url('How to enroll', '/tahalearning/admissions'), style: 'secondary' }],
    },
    { blockType: 'announcements' },
    {
      blockType: 'cards', heading: 'Why Taha Learning',
      items: [
        { title: 'Why', text: 'We support families with access to quality electives while instilling a value-based identity in our students.' },
        { title: 'What', text: 'Weekly non-core electives in art, piano and music, sports, STEM, language and much more.' },
        { title: 'How', text: 'Classes are fully funded for eligible OVA students. Families who aren’t eligible can choose self-pay.' },
      ],
    },
    { blockType: 'courses', heading: 'This semester’s classes', view: 'cards' },
    { blockType: 'fees' },
    { blockType: 'cta', heading: 'Questions about enrolling?', text: 'Read the FAQ or email our electives team.', buttons: [{ ...url('Read the FAQ', '/tahalearning/faq'), style: 'primary' }, { ...url('Email us', 'mailto:electives@tahafoundation.org'), style: 'secondary' }] },
  ])
  const tlClasses = await page(tl, 'Classes', 'classes', [
    compact('Class schedule', 'Homeschool classes on Tuesdays, after-school classes on Tuesdays and Wednesdays, and Saturday classes for all students.'),
    { blockType: 'courses', view: 'schedule' },
  ])
  const tlAdmissions = await page(tl, 'Admissions', 'admissions', [
    compact('Admissions', 'Four steps to enroll your student.'),
    {
      blockType: 'cards', heading: 'How to enroll',
      items: [
        { title: '1. Choose your option', text: 'OVA funding (homeschool and eligible private school students) or self-pay (everyone else). Fees are listed below.' },
        { title: '2. Complete the registration form', text: 'Register your family and pick classes. Registration is complete once you confirm your schedule and pay the registration fee.' },
        { title: '3. Enroll with OVA', text: 'OVA families start enrollment on the OVA admissions page. You’ll need a birth certificate, parent ID, 2 proofs of residency, immunization records and a health appraisal form.', linkLabel: 'OVA admissions', linkUrl: 'https://www.oxfordvirtualacademy.org/admissions' },
        { title: '4. Attend orientation', text: 'New families attend an orientation before classes start, where we cover OVA requirements and Count Day.' },
      ],
    },
    { blockType: 'fees' },
  ])
  const tlFaq = await page(tl, 'FAQ', 'faq', [compact('Frequently asked questions'), { blockType: 'faq', heading: ' ' }])

  /* ---------- menus ---------- */
  log('menus')
  const tfPages = await payload.find({ collection: 'pages', where: { department: { equals: tf.id } }, limit: 50 })
  const p = (slug: string) => tfPages.docs.find((d) => d.slug === slug)!.id
  const pageLink = (label: string, id: number) => ({ label, type: 'page' as const, page: id })
  await payload.update({
    collection: 'departments', id: tf.id,
    data: {
      navItems: [pageLink('Who We Are', p('who-we-are')), pageLink('What We Do', p('what-we-do')), url('Taha Learning', '/tahalearning'), pageLink('Rentals', p('rentals')), pageLink('Contact', p('contact'))],
      headerButton: pageLink('Donate', p('donate')),
    },
  })
  await payload.update({
    collection: 'departments', id: ap.id,
    data: { navItems: [url('Programs', '/theashuraproject'), url('About the Foundation', '/who-we-are'), url('Contact', '/contact')], headerButton: url('Support', '/donate') },
  })
  await payload.update({
    collection: 'departments', id: ms.id,
    data: { navItems: [url('Programs', '/almustaphascouts'), url('About the Foundation', '/who-we-are'), url('Contact', '/contact')], headerButton: url('Donate', '/donate') },
  })
  await payload.update({
    collection: 'departments', id: tl.id,
    data: {
      navItems: [pageLink('Home', tlHome.id), pageLink('Classes', tlClasses.id), pageLink('Admissions', tlAdmissions.id), pageLink('FAQ', tlFaq.id)],
      headerButton: url('Register', 'https://form.jotform.com/261092441316147', true),
    },
  })

  /* ---------- staff accounts (local only: on the live site, create the first admin at /admin) ---------- */
  if (!(process.env.DATABASE_URL || '').startsWith('file:')) {
    log('skipping starter logins (live database)')
    log('done')
    return
  }
  log('staff accounts')
  await payload.create({
    collection: 'users',
    data: { name: 'Site Administrator', email: 'admin@tahafoundation.org', password: 'TahaAdmin2026!', role: 'admin' },
  })
  await payload.create({
    collection: 'users',
    data: { name: 'Taha Learning Editor', email: 'learning@tahafoundation.org', password: 'TahaEditor2026!', role: 'editor', departments: [tl.id] },
  })
  log('done')
}

const payload = await getPayload({ config })
await seed(payload)
process.exit(0)
