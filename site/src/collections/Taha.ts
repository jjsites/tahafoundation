import type { CollectionConfig } from 'payload'
import {
  anyone,
  departmentScoped,
  departmentScopedCreate,
  loggedIn,
  publishedOrStaff,
} from '../access'
import { departmentField, slugField } from '../fields'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const scoped = {
  read: anyone,
  create: departmentScopedCreate,
  update: departmentScoped,
  delete: departmentScoped,
}

export const Semesters: CollectionConfig = {
  slug: 'semesters',
  admin: {
    useAsTitle: 'name',
    group: 'Taha Learning',
    defaultColumns: ['name', 'startDate', 'isCurrent'],
    description:
      'Dates and fees for each semester. Fees entered here show everywhere on the site automatically.',
  },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'e.g. Fall 2026' } },
    {
      name: 'isCurrent',
      type: 'checkbox',
      label: 'This is the current semester (shown on the website)',
    },
    {
      type: 'row',
      fields: [
        { name: 'startDate', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
        { name: 'endDate', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
        {
          name: 'registrationDeadline',
          type: 'date',
          admin: { date: { pickerAppearance: 'dayOnly' } },
        },
      ],
    },
    { name: 'weeks', type: 'number', admin: { description: 'Number of weeks in the semester' } },
    {
      name: 'fees',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'registrationFee', type: 'number', admin: { description: 'Family registration fee ($)' } },
            { name: 'ovaFundedClasses', type: 'number', defaultValue: 4, admin: { description: 'Classes funded by OVA' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'extraOvaClass', type: 'number', admin: { description: 'Each class beyond the funded ones ($)' } },
            { name: 'selfPayPerClass', type: 'number', admin: { description: 'Self-pay price per class ($)' } },
          ],
        },
      ],
    },
    { name: 'registrationLink', type: 'text', admin: { description: 'Registration form for this semester' } },
    { name: 'notes', type: 'textarea', admin: { description: 'Important dates, orientation, Count Day, etc.' } },
  ],
}

export const Instructors: CollectionConfig = {
  slug: 'instructors',
  admin: {
    useAsTitle: 'name',
    group: 'Taha Learning',
    description: 'Edit an instructor once and every course they teach updates.',
  },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'bio', type: 'textarea' },
  ],
}

export const Courses: CollectionConfig = {
  slug: 'courses',
  admin: {
    useAsTitle: 'title',
    group: 'Taha Learning',
    defaultColumns: ['title', 'semester', 'instructors', 'status', '_status'],
    listSearchableFields: ['title'],
    description:
      'Tip: to reuse a course next semester, open it, click the ••• menu, choose “Duplicate”, then change the semester.',
  },
  access: { ...scoped, read: publishedOrStaff },
  versions: { drafts: true },
  defaultPopulate: { title: true, slug: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    departmentField(),
    {
      type: 'row',
      fields: [
        { name: 'semester', type: 'relationship', relationTo: 'semesters', required: true },
        {
          name: 'status',
          label: 'Registration',
          type: 'select',
          // Own Postgres type name, so it doesn't clash with the draft/published status.
          enumName: 'enum_courses_registration',
          defaultValue: 'open',
          options: [
            { label: 'Registration open', value: 'open' },
            { label: 'Waitlist', value: 'waitlist' },
            { label: 'Full / closed', value: 'closed' },
            { label: 'Coming soon', value: 'soon' },
          ],
        },
      ],
    },
    { name: 'instructors', type: 'relationship', relationTo: 'instructors', hasMany: true },
    {
      type: 'row',
      fields: [
        { name: 'grades', type: 'text', admin: { description: 'e.g. KG–1st, 9–12, Ages 5–7' } },
        {
          name: 'category',
          type: 'select',
          options: ['Arts', 'Music', 'STEM', 'Language', 'Sports', 'Life Skills', 'Islamic Studies'],
        },
        {
          name: 'audience',
          type: 'select',
          defaultValue: 'all',
          options: [
            { label: 'Boys & girls', value: 'all' },
            { label: 'Boys only', value: 'boys' },
            { label: 'Girls only', value: 'girls' },
          ],
        },
      ],
    },
    {
      name: 'sessions',
      label: 'Class times',
      type: 'array',
      admin: { description: 'Add a row for each weekly meeting time.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'day', type: 'select', options: days, required: true },
            { name: 'startTime', type: 'text', required: true, admin: { placeholder: '5:00 PM' } },
            { name: 'endTime', type: 'text', required: true, admin: { placeholder: '6:00 PM' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'grades', type: 'text', admin: { placeholder: '2nd–3rd' } },
            {
              name: 'track',
              type: 'select',
              options: ['Homeschool', 'After School', 'Weekend'],
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ovaEligible',
          type: 'checkbox',
          label: 'OVA funded',
          defaultValue: true,
        },
        {
          name: 'price',
          type: 'text',
          admin: {
            description: 'Only if different from the semester’s standard fee, e.g. “$270 per student”',
          },
        },
        { name: 'capacity', type: 'number' },
      ],
    },
    { name: 'summary', type: 'textarea', admin: { description: 'One or two sentences for the course card.' } },
    { name: 'description', type: 'richText' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'flyer', type: 'upload', relationTo: 'media', admin: { description: 'Optional PDF or image flyer' } },
    {
      name: 'registrationLink',
      type: 'text',
      admin: { description: 'Leave blank to use the semester’s registration form.' },
    },
  ],
}

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'department', 'startDate', '_status'],
  },
  access: { ...scoped, read: publishedOrStaff },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    departmentField(),
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
        { name: 'endDate', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
      ],
    },
    {
      name: 'dateNote',
      type: 'text',
      admin: { description: 'Optional, replaces the date shown. e.g. “Tue, Wed & Thu · 10:30 AM–2 PM”' },
    },
    {
      name: 'location',
      type: 'text',
      defaultValue: 'Taha Foundation Community Center, 7506 N Inkster Rd, Dearborn Heights',
    },
    { name: 'summary', type: 'textarea' },
    { name: 'description', type: 'richText' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'flyer', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'registrationLink', type: 'text' },
        { name: 'registrationLabel', type: 'text', defaultValue: 'Register' },
      ],
    },
    {
      name: 'showOnFoundation',
      type: 'checkbox',
      defaultValue: true,
      label: 'Also show on the main Taha Foundation site',
      admin: { position: 'sidebar' },
    },
  ],
}

export const Announcements: CollectionConfig = {
  slug: 'announcements',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'department', 'expiresOn'],
    description: 'Short notices. They disappear from the site automatically after the expiry date.',
  },
  access: scoped,
  fields: [
    { name: 'title', type: 'text', required: true },
    departmentField(),
    { name: 'message', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'linkLabel', type: 'text' },
        { name: 'linkUrl', type: 'text' },
      ],
    },
    {
      name: 'showAsBanner',
      type: 'checkbox',
      label: 'Show as a banner at the top of every page of this department',
    },
    {
      name: 'expiresOn',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
  ],
}

export const Programs: CollectionConfig = {
  slug: 'programs',
  admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'department', 'order'] },
  access: scoped,
  fields: [
    { name: 'title', type: 'text', required: true },
    departmentField(),
    { name: 'badge', type: 'text', admin: { description: 'e.g. “Open to all” or “Members”' } },
    { name: 'summary', type: 'textarea' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'linkLabel', type: 'text' },
        { name: 'linkUrl', type: 'text' },
      ],
    },
    { name: 'order', type: 'number', admin: { position: 'sidebar', description: 'Lower shows first' } },
  ],
}

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: { useAsTitle: 'question', group: 'Content', defaultColumns: ['question', 'department', 'order'] },
  access: scoped,
  fields: [
    { name: 'question', type: 'text', required: true },
    departmentField(),
    { name: 'answer', type: 'richText', required: true },
    { name: 'order', type: 'number', admin: { position: 'sidebar' } },
  ],
}
