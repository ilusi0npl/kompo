/**
 * GROQ Queries for Kompopolex CMS
 *
 * GROQ Syntax Guide:
 * - *[filter] - Query documents with filter
 * - defined(field) - Field exists and is not null
 * - order(field asc/desc) - Sort results
 * - "alias": field.nested->ref - Dereference and alias
 * - [0] - Get first element
 * - $param - Query parameter
 */

// Upcoming events (published only, by date ascending, undated last)
export const upcomingEventsQuery = `
  *[_type == "event" && status == "upcoming" && defined(publishedAt)] | order(defined(date) desc, date asc) {
    _id,
    titlePl,
    titleEn,
    date,
    dateTextPl,
    dateTextEn,
    performersPl,
    performersEn,
    program,
    descriptionPl,
    descriptionEn,
    locationPl,
    locationEn,
    "imageUrl": image.asset->url,
    ticketUrl,
    showTicketButton,
    partners[] {
      name,
      "logoUrl": logo.asset->url
    }
  }
`

// Archived events (published only, sorted by date descending)
export const archivedEventsQuery = `
  *[_type == "event" && status == "archived" && defined(publishedAt)] | order(date desc) {
    _id,
    titlePl,
    titleEn,
    date,
    dateTextPl,
    dateTextEn,
    performersPl,
    performersEn,
    program,
    descriptionPl,
    descriptionEn,
    locationPl,
    locationEn,
    "imageUrl": image.asset->url,
    ticketUrl,
    showTicketButton,
    partners[] {
      name,
      "logoUrl": logo.asset->url
    }
  }
`

// All events (for testing, includes drafts)
export const allEventsQuery = `
  *[_type == "event"] | order(date desc) {
    _id,
    titlePl,
    titleEn,
    date,
    status,
    publishedAt,
    "imageUrl": image.asset->url
  }
`

// Bio profiles (published only, sorted by creation date ascending)
export const bioProfilesQuery = `
  *[_type == "bioProfile" && defined(publishedAt)] | order(_createdAt asc) {
    _id,
    slug,
    namePl,
    nameEn,
    "imageUrl": image.asset->url,
    paragraphs[] { textPl, textEn, display },
    paragraphsPl,
    paragraphsEn
  }
`

// Single event by ID
export const eventByIdQuery = `
  *[_type == "event" && _id == $id][0] {
    _id,
    titlePl,
    titleEn,
    date,
    dateTextPl,
    dateTextEn,
    performersPl,
    performersEn,
    program,
    descriptionPl,
    descriptionEn,
    locationPl,
    locationEn,
    "imageUrl": image.asset->url,
    ticketUrl,
    showTicketButton,
    partners[] {
      name,
      "logoUrl": logo.asset->url
    },
    status,
    publishedAt
  }
`

// Media items (published only)
export const mediaItemsQuery = `
  *[_type == "mediaItem" && defined(publishedAt)] | order(publishedAt desc) {
    _id,
    titlePl,
    titleEn,
    type,
    descriptionPl,
    descriptionEn,
    "imageUrl": file.asset->url,
    videoUrl,
    publishedAt
  }
`

// Video items (published only, type="video")
export const videoItemsQuery = `
  *[_type == "mediaItem" && type == "video" && defined(publishedAt)] | order(publishedAt desc) {
    _id,
    titlePl,
    titleEn,
    descriptionPl,
    descriptionEn,
    videoUrl,
    "thumbnailUrl": thumbnail.asset->url
  }
`

// Homepage slides (published only, sorted by creation date ascending)
export const homepageSlidesQuery = `
  *[_type == "homepageSlide" && defined(publishedAt)] | order(_createdAt asc) {
    _id,
    wordPl,
    wordEn,
    taglinePl,
    taglineEn,
    "imageUrl": image.asset->url
  }
`

// Kontakt page (singleton, published only)
export const kontaktPageQuery = `
  *[_type == "kontaktPage" && defined(publishedAt)][0] {
    email,
    "teamImageUrl": teamImage.asset->url
  }
`

// Fundacja page (singleton, published only)
export const fundacjaPageQuery = `
  *[_type == "fundacjaPage" && defined(publishedAt)][0] {
    krs,
    regon,
    nip,
    bankAccount,
    email,
    descriptionPl,
    descriptionEn,
    accessibilityDeclarationPl,
    accessibilityDeclarationEn
  }
`

// Photo albums (published only, sorted by creation date ascending)
// Fetches both flat images and optional sections for backward compatibility
export const photoAlbumsQuery = `
  *[_type == "photoAlbum" && defined(publishedAt)] | order(_createdAt asc) {
    _id,
    titlePl,
    titleEn,
    photographer,
    "thumbnailUrl": thumbnail.asset->url,
    "imageUrls": images[].asset->url,
    sections[] {
      _key,
      namePl,
      nameEn,
      "imageUrls": images[].asset->url
    }
  }
`

// Repertuar composers (published only, sorted by creation date ascending)
export const repertuarComposersQuery = `
  *[_type == "composer" && category == "repertuar"] | order(_createdAt asc) {
    _id,
    name,
    year,
    works
  }
`

// Specialne composers (published only, sorted by creation date ascending)
export const specialneComposersQuery = `
  *[_type == "composer" && category == "specialne"] | order(_createdAt asc) {
    _id,
    name,
    year,
    works
  }
`

// Review events with their press reviews (published only, newest first)
export const reviewEventsQuery = `
  *[_type == "reviewEvent" && defined(publishedAt)] | order(date desc) {
    _id,
    "slug": slug.current,
    titlePl,
    titleEn,
    festivalPl,
    festivalEn,
    date,
    placePl,
    placeEn,
    "imageUrl": image.asset->url,
    reviews[] {
      _key,
      outlet,
      author,
      publishedOn,
      url,
      sourceTitle,
      textPl,
      textEn,
      "photoUrl": photo.asset->url,
      photoCaptionPl,
      photoCaptionEn
    }
  }
`

// CD albums, newest first; the first one feeds the floating widget
export const cdAlbumsQuery = `
  *[_type == "cdAlbum" && defined(publishedAt)] | order(publishedAt desc) {
    _id,
    "slug": slug.current,
    titlePl,
    titleEn,
    "coverUrl": cover.asset->url,
    descriptionPl,
    descriptionEn,
    links[] { service, url, action }
  }
`
