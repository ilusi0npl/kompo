import type { Rule } from 'sanity'

export const validateSlug = (value?: { current?: string }) =>
  !value?.current || /^[a-z0-9-]+$/.test(value.current) || 'Tylko małe litery, cyfry i myślniki'

/**
 * CD Album Schema
 *
 * One document per album shown under /media/cd. The widget on every page
 * links to the newest one.
 */
export default {
  name: 'cdAlbum',
  title: 'Płyty',
  type: 'document',
  fields: [
    {
      name: 'titlePl',
      title: 'Tytuł (PL)',
      type: 'string',
      validation: (Rule: Rule) => Rule.required(),
    },
    {
      name: 'titleEn',
      title: 'Tytuł (EN)',
      type: 'string',
      description: 'Puste = na stronie EN pokaże się tytuł polski.',
    },
    {
      name: 'slug',
      title: 'Adres strony',
      type: 'slug',
      description:
        'Tworzy adres /media/cd/... Pierwsza płyta musi mieć adres ensemble-kompopolex-vol-1, wpisany ręcznie.',
      options: { source: 'titlePl', maxLength: 80 },
      validation: (Rule: Rule) => Rule.required().custom(validateSlug),
    },
    {
      name: 'cover',
      title: 'Okładka',
      type: 'image',
      validation: (Rule: Rule) => Rule.required(),
    },
    {
      name: 'descriptionPl',
      title: 'Opis (PL)',
      type: 'text',
      rows: 10,
      description: 'Pusta linia = nowy akapit.',
    },
    {
      name: 'descriptionEn',
      title: 'Opis (EN)',
      type: 'text',
      rows: 10,
      description: 'Puste = na stronie EN pokaże się tekst polski.',
    },
    {
      name: 'links',
      title: 'Linki do serwisów',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'link',
          title: 'Link',
          fields: [
            {
              name: 'service',
              title: 'Serwis',
              type: 'string',
              options: {
                list: [
                  { title: 'Amazon Music', value: 'amazonmusic' },
                  { title: 'Apple Music', value: 'applemusic' },
                  { title: 'Deezer', value: 'deezer' },
                  { title: 'Spotify', value: 'spotify' },
                  { title: 'TIDAL', value: 'tidal' },
                  { title: 'Amazon', value: 'amazon' },
                  { title: 'Anghami', value: 'anghami' },
                  { title: 'Pandora', value: 'pandora' },
                ],
              },
              validation: (Rule: Rule) => Rule.required(),
            },
            {
              name: 'url',
              title: 'Adres URL',
              type: 'url',
              validation: (Rule: Rule) => Rule.required(),
            },
            {
              name: 'action',
              title: 'Przycisk',
              type: 'string',
              options: {
                list: [
                  { title: 'Posłuchaj', value: 'listen' },
                  { title: 'Dodaj w przedsprzedaży', value: 'preAdd' },
                  { title: 'Kup', value: 'shop' },
                ],
              },
              initialValue: 'listen',
              validation: (Rule: Rule) => Rule.required(),
            },
          ],
          preview: {
            select: { title: 'service', subtitle: 'action' },
          },
        },
      ],
    },
    {
      name: 'publishedAt',
      title: 'Data publikacji',
      type: 'datetime',
      description: 'Gdy wypełnione - płyta jest widoczna na stronie',
    },
  ],
  preview: {
    select: { title: 'titlePl', media: 'cover' },
  },
  orderings: [
    {
      title: 'Data publikacji (najnowsze)',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
}
