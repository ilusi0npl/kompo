import { useState, useEffect, useMemo } from 'react'
import { client } from '../lib/sanity/client'
import { cdAlbumsQuery } from '../lib/sanity/queries'
import { useLanguage } from '../context/LanguageContext'
import { CD_SERVICES, albums as configAlbums } from '../pages/MediaCd/cd-config'

const pick = (pl, en, language) => (language === 'pl' ? (pl || en || '') : (en || pl || ''))

/**
 * Sanity cover URLs are raw originals; ask the CDN for a 1200px-wide version.
 */
export const withResizedCover = (raw) =>
  (raw.coverUrl ? { ...raw, coverUrl: `${raw.coverUrl}?w=1200&auto=format` } : raw)

/**
 * Normalize one raw album (Sanity or local config) for the current language.
 * Links to services without a logo on the site are dropped.
 */
export function normalizeCdAlbum(raw, language) {
  return {
    id: raw._id || raw.slug,
    slug: raw.slug,
    title: pick(raw.titlePl, raw.titleEn, language),
    cover: raw.coverUrl || '',
    description: pick(raw.descriptionPl, raw.descriptionEn, language),
    links: (raw.links || [])
      .filter(link => CD_SERVICES[link.service])
      .map(({ service, url, action }) => ({ service, ...CD_SERVICES[service], url, action })),
  }
}

/**
 * Normalize a list of raw albums; records without a slug cannot have a page and are dropped.
 */
export function normalizeCdAlbums(raws, language) {
  if (!Array.isArray(raws)) return []
  return raws.filter(raw => raw && raw.slug).map(raw => normalizeCdAlbum(raw, language))
}

/**
 * Hook to fetch CD albums from Sanity CMS. When disabled it sends no request.
 * @returns {object} - { albums, loading, error }
 */
export function useSanityCdAlbums(enabled) {
  const [albums, setAlbums] = useState([])
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState(null)
  const { language } = useLanguage()

  useEffect(() => {
    if (!enabled) return undefined
    // Ignore responses from a request started for a previous language.
    let stale = false
    setError(null)
    client
      .fetch(cdAlbumsQuery)
      .then(data => {
        if (stale) return
        setAlbums(Array.isArray(data) ? normalizeCdAlbums(data.map(withResizedCover), language) : [])
        setLoading(false)
      })
      .catch(err => {
        if (stale) return
        console.error('Failed to fetch CD albums:', err)
        setError(err)
        setLoading(false)
      })
    return () => { stale = true }
  }, [enabled, language])

  return { albums, loading, error }
}

/**
 * Source rule: Sanity albums when the request succeeded with at least one album,
 * otherwise the local config albums.
 */
export function selectCdAlbums({ useSanity, albums, loading, error, configAlbums: fallback }) {
  if (!useSanity) return { albums: fallback, loading: false }
  if (loading) return { albums: [], loading: true }
  return { albums: !error && albums.length > 0 ? albums : fallback, loading: false }
}

const USE_SANITY = import.meta.env.VITE_USE_SANITY === 'true'

/**
 * Albums for the CD page and the floating widget, newest first.
 * @returns {object} - { albums, loading }
 */
export function useCdAlbums() {
  const { language } = useLanguage()
  const sanity = useSanityCdAlbums(USE_SANITY)
  const fallback = useMemo(() => normalizeCdAlbums(configAlbums, language), [language])
  return selectCdAlbums({ useSanity: USE_SANITY, ...sanity, configAlbums: fallback })
}
