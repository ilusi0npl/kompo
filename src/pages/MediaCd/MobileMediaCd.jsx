import { Link } from 'react-router';
import MobileHeader, { MobileHeaderSpacer } from '../../components/MobileHeader/MobileHeader';
import MobileFooter from '../../components/Footer/MobileFooter';
import { useTranslation } from '../../hooks/useTranslation';
import { toParagraphs } from '../../hooks/useSanityReviewEvents';
import { BACKGROUND_COLOR, LINE_COLOR, TEXT_COLOR, ACTIVE_TAB_COLOR } from './cd-config';

const MOBILE_WIDTH = 390;
const mobileLinePositions = [97, 195, 292];
const MONO = "'IBM Plex Mono', monospace";

const label14 = { fontFamily: MONO, fontWeight: 500, fontSize: '14px', lineHeight: 1.48, color: TEXT_COLOR };
const caps14 = { ...label14, fontWeight: 600, textTransform: 'uppercase' };

function AlbumTiles({ albums }) {
  return (
    <div className="flex flex-col" style={{ gap: '40px' }}>
      {albums.map((album) => (
        <Link
          key={album.id}
          to={`/media/cd/${album.slug}`}
          className="cd-album-tile flex flex-col"
          style={{ gap: '12px', textDecoration: 'none' }}
        >
          <img src={album.cover} alt={album.title} style={{ width: '350px', height: 'auto', display: 'block' }} />
          <p
            style={{
              fontFamily: MONO,
              fontWeight: 600,
              fontSize: '18px',
              lineHeight: 1.44,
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
    <div className="flex flex-col" style={{ gap: '20px' }}>
      <Link to="/media/cd" style={{ ...caps14, color: ACTIVE_TAB_COLOR, textDecoration: 'none', alignSelf: 'flex-start' }}>
        ← <span style={{ textDecoration: 'underline' }}>{t('media.cd.back')}</span>
      </Link>
      <img src={album.cover} alt={album.title} style={{ width: '350px', height: 'auto', display: 'block' }} />
      <h1
        style={{
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: '24px',
          lineHeight: 1.2,
          color: TEXT_COLOR,
          overflowWrap: 'anywhere',
        }}
      >
        {album.title}
      </h1>
      {paragraphs.length > 0 && (
        <div className="cd-album-description flex flex-col" style={{ gap: '16px' }}>
          {paragraphs.map((paragraph, i) => (
            <p key={i} style={{ fontFamily: MONO, fontWeight: 500, fontSize: '14px', lineHeight: 1.48, color: TEXT_COLOR }}>
              {paragraph}
            </p>
          ))}
        </div>
      )}
      {album.links.length > 0 && (
        <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', listStyle: 'none', margin: 0, padding: 0 }}>
          {album.links.map(({ service, name, url, logo, action }) => (
            <li key={service}>
              <a
                className="album-link-tile"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="album-link-tile__logo">
                  <img src={logo} alt={name} style={{ display: 'block', height: '32px', width: 'auto', maxWidth: '100%' }} />
                </span>
                <span className="album-link-tile__divider" />
                <span style={label14}>{t(`media.cd.${action}`)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function MobileMediaCd({ albums, album }) {
  const { t } = useTranslation();

  return (
    <section
      data-section="media-cd-mobile"
      className="relative overflow-hidden"
      style={{
        width: `${MOBILE_WIDTH}px`,
        minHeight: '100vh',
        backgroundColor: BACKGROUND_COLOR,
      }}
    >
      {mobileLinePositions.map((left, index) => (
        <div
          key={index}
          className="absolute top-0 decorative-line"
          style={{ left: `${left}px`, width: '1px', height: '100%', backgroundColor: LINE_COLOR }}
        />
      ))}

      <MobileHeader
        title={t('media.sideTitle')}
        textColor={TEXT_COLOR}
        backgroundColor={BACKGROUND_COLOR}
        lineColor={LINE_COLOR}
        isFixed={true}
        headerHeight={326}
        activeColor={ACTIVE_TAB_COLOR}
        navLinksTop={257}
        navLinksGap={24}
        navLinksFontSize={20}
        navLinks={[
          { label: t('common.tabs.cd'), to: '/media/cd', isActive: true },
          { label: t('common.tabs.photos'), to: '/media', isActive: false },
          { label: t('common.tabs.video'), to: '/media/wideo', isActive: false },
          { label: t('common.tabs.reviews'), to: '/media/recenzje', isActive: false },
        ]}
      />
      <MobileHeaderSpacer height={326} />

      <div className="relative" style={{ padding: '0 20px', width: `${MOBILE_WIDTH}px` }}>
        {album ? <AlbumDetail album={album} t={t} /> : <AlbumTiles albums={albums} />}
      </div>

      <MobileFooter
        className="mt-16"
        style={{ marginLeft: '20px', marginRight: '20px', marginBottom: '40px', width: '350px' }}
        textColor={TEXT_COLOR}
      />
    </section>
  );
}
