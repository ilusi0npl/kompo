/**
 * Unit tests for CD album normalisation, source selection and the Sanity hook
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import React from 'react'
import { normalizeCdAlbum, normalizeCdAlbums, withResizedCover, selectCdAlbums, useSanityCdAlbums } from '../../../src/hooks/useSanityCdAlbums'
import { albums as configAlbums } from '../../../src/pages/MediaCd/cd-config'
import { LanguageProvider } from '../../../src/context/LanguageContext'

vi.mock('../../../src/lib/sanity/client', () => ({
  client: { fetch: vi.fn() },
}))

import { client } from '../../../src/lib/sanity/client'

const wrapper = ({ children }) => <LanguageProvider>{children}</LanguageProvider>

const raw = (o = {}) => ({ _id: 'a1', slug: 'vol-1', titlePl: 'Płyta', titleEn: 'Album', coverUrl: 'https://cdn.sanity.io/images/p/d/x.png',
  descriptionPl: 'Opis.', descriptionEn: '', links: [{ service: 'spotify', url: 'https://s', action: 'listen' }], ...o })

describe('normalizeCdAlbum', () => {
  it('resizes the Sanity cover instead of passing the raw asset URL', () =>
    expect(normalizeCdAlbum(withResizedCover(raw()), 'pl').cover).toBe('https://cdn.sanity.io/images/p/d/x.png?w=1200&auto=format'))
  it('leaves the static config cover without a query string', () =>
    expect(normalizeCdAlbums(configAlbums, 'pl')[0].cover).toBe('/assets/media-cd/cover.jpg'))
  it('shows Polish title and description in English when no translation exists', () => {
    const a = normalizeCdAlbum(raw({ titleEn: '' }), 'en')
    expect([a.title, a.description]).toEqual(['Płyta', 'Opis.'])
  })
  it('adds the service name and logo to each link', () =>
    expect(normalizeCdAlbum(raw(), 'pl').links[0]).toEqual({ service: 'spotify', name: 'Spotify', logo: '/assets/media-cd/logos/logo-spotify.svg', url: 'https://s', action: 'listen' }))
  it('drops links to services the site has no logo for', () =>
    expect(normalizeCdAlbum(raw({ links: [{ service: 'napster', url: 'https://n', action: 'listen' }] }), 'pl').links).toEqual([]))
  it('renders a record without links, cover or description without crashing', () => {
    const a = normalizeCdAlbum(raw({ links: null, coverUrl: null, descriptionPl: null }), 'pl')
    expect([a.links, a.cover, a.description]).toEqual([[], '', ''])
  })
})

describe('normalizeCdAlbums', () => {
  it('drops records without a slug (they cannot have a page)', () =>
    expect(normalizeCdAlbums([raw(), { _id: 'ev', titlePl: 'Koncert' }], 'pl').map(a => a.id)).toEqual(['a1']))
  it('returns an empty list for non-array data', () => expect(normalizeCdAlbums(null, 'pl')).toEqual([]))
})

describe('selectCdAlbums', () => {
  const sanity = [{ id: 's' }], config = [{ id: 'c' }]
  it('uses config albums when Sanity is off', () =>
    expect(selectCdAlbums({ useSanity: false, albums: sanity, loading: true, error: null, configAlbums: config })).toEqual({ albums: config, loading: false }))
  it('reports loading while the Sanity request runs', () =>
    expect(selectCdAlbums({ useSanity: true, albums: [], loading: true, error: null, configAlbums: config })).toEqual({ albums: [], loading: true }))
  it('falls back to config when Sanity has no published album', () =>
    expect(selectCdAlbums({ useSanity: true, albums: [], loading: false, error: null, configAlbums: config }).albums).toBe(config))
  it('falls back to config when the Sanity request fails', () =>
    expect(selectCdAlbums({ useSanity: true, albums: [], loading: false, error: new Error('500'), configAlbums: config }).albums).toBe(config))
  it('uses Sanity albums once one is published', () =>
    expect(selectCdAlbums({ useSanity: true, albums: sanity, loading: false, error: null, configAlbums: config }).albums).toBe(sanity))
})

describe('useSanityCdAlbums', () => {
  beforeEach(() => client.fetch.mockReset())

  it('sends no Sanity request and is not loading when disabled (local mode, widget on every page)', () => {
    const { result } = renderHook(() => useSanityCdAlbums(false), { wrapper })
    expect(client.fetch).not.toHaveBeenCalled()
    expect(result.current.loading).toBe(false)
  })
})
