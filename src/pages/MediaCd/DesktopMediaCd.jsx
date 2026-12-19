import { Link } from 'react-router';
import Footer from '../../components/Footer/Footer';
import { useTranslation } from '../../hooks/useTranslation';
import { toParagraphs } from '../../hooks/useSanityReviewEvents';
import { TEXT_COLOR, ACTIVE_TAB_COLOR } from './cd-config';

const DESKTOP_WIDTH = 1440;
const CONTENT_LEFT = 185;
const CONTENT_TOP = 276;
const MONO = "'IBM Plex Mono', monospace";

const label16 = { fontFamily: MONO, fontWeight: 500, fontSize: '16px', lineHeight: 1.48, color: TEXT_COLOR };
const caps16 = { ...label16, fontWeight: 600, textTransform: 'uppercase' };

function AlbumTiles({ albums }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 300px)', columnGap: '30px', rowGap: '40px' }}>
      {albums.map((album) => (
        <Link
          key={album.id}
          to={`/media/cd/${album.slug}`}
          className="cd-album-tile flex flex-col"
          style={{ gap: '16px', textDecoration: 'none' }}
        >
          <img src={album.cover} alt={album.title} style={{ width: '300px', height: 'auto', display: 'block' }} />
          <p
            style={{
              fontFamily: MONO,
              fontWeight: 600,
              fontSize: '24px',
              lineHeight: 1.45,
              color: TEXT_COLOR,
              textDecoration: 'underline',
              textTransform: 'uppercase',
              overflowWrap: 'anywhere',
            }}
          >
            {album.title}
          </p>
        </Link>
      ))}
    </div>
  );
}

function AlbumDetail({ album, t }) {
  const paragraphs = toParagraphs(album.description);

  return (
    <div className="flex flex-col">
      <Link to="/media/cd" style={{ ...caps16, color: ACTIVE_TAB_COLOR, textDecoration: 'none', alignSelf: 'flex-start' }}>
        ← <span style={{ textDecoration: 'underline' }}>{t('media.cd.back')}</span>
      </Link>
      <div className="flex" style={{ gap: '60px', marginTop: '32px' }}>
        <img
          src={album.cover}
          alt={album.title}
          style={{ width: '300px', height: 'auto', alignSelf: 'flex-start', display: 'block' }}
        />
        <div className="flex flex-col" style={{ width: '520px', gap: '24px' }}>
          <h1
            style={{
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: '32px',
              lineHeight: 1.2,
              color: TEXT_COLOR,
              overflowWrap: 'anywhere',
            }}
          >
            {album.title}
          </h1>
          {paragraphs.length > 0 && (
            <div className="cd-album-description flex flex-col" style={{ gap: '20px' }}>
              {paragraphs.map((paragraph, i) => (
                <p key={i} style={{ fontFamily: MONO, fontWeight: 500, fontSize: '14px', lineHeight: 1.48, color: TEXT_COLOR }}>
                  {paragraph}
                </p>
              ))}
            </div>
          )}
          {album.links.length > 0 && (
            <ul style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', listStyle: 'none', margin: 0, padding: 0 }}>
              {album.links.map(({ service, name, url, logo, action }) => (
                <li key={service}>
                  <a
                    className="album-link-tile"
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="album-link-tile__logo">
                      <img src={logo} alt={name} style={{ display: 'block', height: '36px', width: 'auto', maxWidth: '100%' }} />
                    </span>
                    <span className="album-link-tile__divider" />
                    <span style={label16}>{t(`media.cd.${action}`)}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DesktopMediaCd({ albums, album }) {
  const { t } = useTranslation();

  return (
    <section
      data-section="media-cd"
      className="relative flex flex-col"
      style={{
        width: `${DESKTOP_WIDTH}px`,
        paddingLeft: `${CONTENT_LEFT}px`,
        paddingTop: `${CONTENT_TOP}px`,
        backgroundColor: 'transparent',
        zIndex: 60,
      }}
    >
      {album ? <AlbumDetail album={album} t={t} /> : <AlbumTiles albums={albums} />}

      <Footer style={{ width: '520px', marginTop: '80px', marginBottom: '40px' }} />
    </section>
  );
}
