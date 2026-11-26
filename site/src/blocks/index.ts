import type { Block, Field } from 'payload'
import { linkFields } from '../fields'

const buttons: Field = {
  name: 'buttons',
  type: 'array',
  maxRows: 3,
  fields: [
    ...linkFields,
    {
      name: 'style',
      type: 'select',
      defaultValue: 'primary',
      options: [
        { label: 'Solid', value: 'primary' },
        { label: 'Outline', value: 'secondary' },
      ],
    },
  ],
}

const heading: Field = { name: 'heading', type: 'text' }
const intro: Field = { name: 'intro', type: 'textarea' }

export const blocks: Block[] = [
  {
    slug: 'hero',
    labels: { singular: 'Hero banner', plural: 'Hero banners' },
    fields: [
      { name: 'eyebrow', type: 'text', admin: { description: 'Small text above the heading' } },
      { ...heading, required: true },
      { name: 'text', type: 'textarea' },
      { name: 'image', type: 'upload', relationTo: 'media' },
      {
        name: 'size',
        type: 'select',
        defaultValue: 'large',
        options: [
          { label: 'Large (home pages)', value: 'large' },
          { label: 'Compact (inner pages)', value: 'compact' },
        ],
      },
      buttons,
    ],
  },
  {
    slug: 'richText',
    labels: { singular: 'Text', plural: 'Text' },
    fields: [heading, { name: 'content', type: 'richText' }],
  },
  {
    slug: 'imageText',
    labels: { singular: 'Image + text', plural: 'Image + text' },
    fields: [
      heading,
      { name: 'content', type: 'richText' },
      { name: 'image', type: 'upload', relationTo: 'media', required: true },
      {
        name: 'imageSide',
        type: 'radio',
        defaultValue: 'right',
        options: ['left', 'right'],
        admin: { layout: 'horizontal' },
      },
      buttons,
    ],
  },
  {
    slug: 'cards',
    labels: { singular: 'Cards', plural: 'Cards' },
    fields: [
      heading,
      intro,
      {
        name: 'items',
        type: 'array',
        fields: [
          { name: 'title', type: 'text', required: true },
          { name: 'text', type: 'textarea' },
          { name: 'image', type: 'upload', relationTo: 'media' },
          { name: 'linkLabel', type: 'text' },
          { name: 'linkUrl', type: 'text' },
        ],
      },
    ],
  },
  {
    slug: 'stats',
    labels: { singular: 'Numbers', plural: 'Numbers' },
    fields: [
      {
        name: 'items',
        type: 'array',
        fields: [
          { name: 'value', type: 'text', required: true },
          { name: 'label', type: 'text', required: true },
        ],
      },
    ],
  },
  {
    slug: 'programs',
    labels: { singular: 'Programs list', plural: 'Programs lists' },
    admin: { group: 'Automatic (pulls from saved content)' },
    fields: [heading, intro],
  },
  {
    slug: 'courses',
    labels: { singular: 'Courses list', plural: 'Courses lists' },
    admin: { group: 'Automatic (pulls from saved content)' },
    fields: [
      heading,
      intro,
      {
        name: 'semester',
        type: 'relationship',
        relationTo: 'semesters',
        admin: { description: 'Leave blank to always show the current semester.' },
      },
      {
        name: 'view',
        type: 'select',
        defaultValue: 'cards',
        options: [
          { label: 'Course cards', value: 'cards' },
          { label: 'Weekly schedule', value: 'schedule' },
        ],
      },
    ],
  },
  {
    slug: 'fees',
    labels: { singular: 'Tuition & fees', plural: 'Tuition & fees' },
    admin: { group: 'Automatic (pulls from saved content)' },
    fields: [heading, intro],
  },
  {
    slug: 'events',
    labels: { singular: 'Upcoming events', plural: 'Upcoming events' },
    admin: { group: 'Automatic (pulls from saved content)' },
    fields: [
      heading,
      { name: 'limit', type: 'number', defaultValue: 3 },
      {
        name: 'scope',
        type: 'select',
        defaultValue: 'department',
        options: [
          { label: 'This department only', value: 'department' },
          { label: 'All departments', value: 'all' },
        ],
      },
    ],
  },
  {
    slug: 'announcements',
    labels: { singular: 'Announcements', plural: 'Announcements' },
    admin: { group: 'Automatic (pulls from saved content)' },
    fields: [heading],
  },
  {
    slug: 'faq',
    labels: { singular: 'FAQ list', plural: 'FAQ lists' },
    admin: { group: 'Automatic (pulls from saved content)' },
    fields: [heading],
  },
  {
    slug: 'departments',
    labels: { singular: 'Departments grid', plural: 'Departments grids' },
    admin: { group: 'Automatic (pulls from saved content)' },
    fields: [heading, intro],
  },
  {
    slug: 'contact',
    labels: { singular: 'Contact details', plural: 'Contact details' },
    admin: { group: 'Automatic (pulls from saved content)' },
    fields: [heading, intro],
  },
  {
    slug: 'giving',
    labels: { singular: 'Ways to give', plural: 'Ways to give' },
    admin: { group: 'Automatic (pulls from saved content)' },
    fields: [heading, intro],
  },
  {
    slug: 'cta',
    labels: { singular: 'Call to action', plural: 'Calls to action' },
    fields: [{ ...heading, required: true }, { name: 'text', type: 'textarea' }, buttons],
  },
  {
    slug: 'embed',
    labels: { singular: 'Embedded form / widget', plural: 'Embedded forms / widgets' },
    fields: [
      heading,
      intro,
      {
        name: 'url',
        type: 'text',
        required: true,
        admin: {
          description:
            'Paste the embed link from Donorbox, JotForm, Acuity, Google Forms, YouTube, etc.',
        },
      },
      { name: 'height', type: 'number', defaultValue: 800 },
      { name: 'narrow', type: 'checkbox', label: 'Narrow (for donation forms)' },
    ],
  },
]
