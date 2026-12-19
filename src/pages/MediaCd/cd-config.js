export const BACKGROUND_COLOR = '#34B898';
export const LINE_COLOR = '#01936F';
export const TEXT_COLOR = '#131313';
export const ACTIVE_TAB_COLOR = '#761FE0';

const FUGA = 'https://lnk.fuga.com/ensemblekompopolex_ensemblekompopolexvol1tylkopolskamuzyka/';
const LOGOS = '/assets/media-cd/logos';

const SERVICE_NAMES = {
  amazonmusic: 'Amazon Music',
  applemusic: 'Apple Music',
  deezer: 'Deezer',
  spotify: 'Spotify',
  tidal: 'TIDAL',
  amazon: 'Amazon',
  anghami: 'Anghami',
  pandora: 'Pandora',
};

export const CD_SERVICES = Object.fromEntries(
  Object.entries(SERVICE_NAMES).map(([service, name]) => [service, { name, logo: `${LOGOS}/logo-${service}.svg` }])
);

const TITLE = 'ENSEMBLE KOMPOPOLEX Vol. 1 - Tylko Polska Muzyka';

export const albums = [
  {
    slug: 'ensemble-kompopolex-vol-1',
    titlePl: TITLE,
    titleEn: TITLE,
    coverUrl: '/assets/media-cd/cover.jpg',
    descriptionPl: '',
    descriptionEn: '',
    links: [
      { service: 'amazonmusic', url: `${FUGA}ms-amzu-1`, action: 'listen' },
      { service: 'applemusic', url: `${FUGA}ms-applepre-2`, action: 'preAdd' },
      { service: 'deezer', url: `${FUGA}ms-deezer-3`, action: 'listen' },
      { service: 'spotify', url: `${FUGA}ms-spotify-4`, action: 'listen' },
      { service: 'tidal', url: `${FUGA}ms-tid-5`, action: 'listen' },
      { service: 'amazon', url: `${FUGA}ms-amazon-6`, action: 'shop' },
      { service: 'anghami', url: `${FUGA}ms-anghami-7`, action: 'listen' },
      { service: 'pandora', url: `${FUGA}ms-pandora-9`, action: 'listen' },
    ],
  },
];
