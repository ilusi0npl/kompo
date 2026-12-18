export const BACKGROUND_COLOR = '#34B898';
export const LINE_COLOR = '#01936F';
export const TEXT_COLOR = '#131313';
export const ACTIVE_TAB_COLOR = '#761FE0';

const FUGA = 'https://lnk.fuga.com/ensemblekompopolex_ensemblekompopolexvol1tylkopolskamuzyka/';
const LOGOS = '/assets/media-cd/logos';

export const album = {
  title: 'ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka',
  cover: '/assets/media-cd/cover.jpg',
  links: [
    { service: 'Amazon Music', url: `${FUGA}ms-amzu-1`, logo: `${LOGOS}/logo-amazonmusic.svg`, action: 'listen' },
    { service: 'Apple Music', url: `${FUGA}ms-applepre-2`, logo: `${LOGOS}/logo-apple-preadd.svg`, action: 'preAdd' },
    { service: 'Deezer', url: `${FUGA}ms-deezer-3`, logo: `${LOGOS}/logo-deezer.svg`, action: 'listen' },
    { service: 'Spotify', url: `${FUGA}ms-spotify-4`, logo: `${LOGOS}/logo-spotify.svg`, action: 'listen' },
    { service: 'TIDAL', url: `${FUGA}ms-tid-5`, logo: `${LOGOS}/logo-tidal.svg`, action: 'listen' },
    { service: 'Amazon', url: `${FUGA}ms-amazon-6`, logo: `${LOGOS}/logo-amazon.svg`, action: 'shop' },
    { service: 'Anghami', url: `${FUGA}ms-anghami-7`, logo: `${LOGOS}/logo-anghami.svg`, action: 'listen' },
    { service: 'Pandora', url: `${FUGA}ms-pandora-9`, logo: `${LOGOS}/logo-pandora.svg`, action: 'listen' },
  ],
};
