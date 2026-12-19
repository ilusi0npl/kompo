import Footer from '../../components/Footer/Footer';
import { useTranslation } from '../../hooks/useTranslation';
import { TEXT_COLOR } from './cd-config';

const DESKTOP_WIDTH = 1440;
const CONTENT_LEFT = 185;
const CONTENT_TOP = 276;
const MONO = "'IBM Plex Mono', monospace";

const label16 = { fontFamily: MONO, fontWeight: 500, fontSize: '16px', lineHeight: 1.48, color: TEXT_COLOR };

export default function DesktopMediaCd({ album }) {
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
      <div className="flex" style={{ gap: '60px' }}>
        <img
          src={album.cover}
          alt={album.title}
          style={{ width: '300px', height: '300px', objectFit: 'cover', display: 'block' }}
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
        </div>
      </div>

      <Footer style={{ width: '520px', marginTop: '80px', marginBottom: '40px' }} />
    </section>
  );
}
