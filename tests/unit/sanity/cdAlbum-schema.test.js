import cdAlbum from '../../../sanity-studio/schemaTypes/cdAlbum'
import { CD_SERVICES } from '../../../src/pages/MediaCd/cd-config'
import { pl, en } from '../../../src/translations/media'

const linkField = (name) => cdAlbum.fields.find(f => f.name === 'links').of[0].fields.find(f => f.name === name)

it('offers exactly the services the site has a logo and name for', () =>
  expect(linkField('service').options.list.map(o => o.value)).toEqual(Object.keys(CD_SERVICES)))
it('offers only actions that have a Polish and an English label', () => {
  for (const { value } of linkField('action').options.list) {
    expect(pl.cd[value]).toBeTruthy()
    expect(en.cd[value]).toBeTruthy()
  }
})
