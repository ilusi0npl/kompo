import MobileHeader, { MobileHeaderSpacer } from '../../components/MobileHeader/MobileHeader';
import MobileFooter from '../../components/Footer/MobileFooter';
import { useTranslation } from '../../hooks/useTranslation';
import { BACKGROUND_COLOR, LINE_COLOR, TEXT_COLOR, ACTIVE_TAB_COLOR } from './cd-config';

const MOBILE_WIDTH = 390;
const mobileLinePositions = [97, 195, 292];
const MONO = "'IBM Plex Mono', monospace";

const label14 = { fontFamily: MONO, fontWeight: 500, fontSize: '14px', lineHeight: 1.48, color: TEXT_COLOR };

export default function MobileMediaCd({ album }) {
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

      <div className="relative flex flex-col" style={{ padding: '0 20px', width: `${MOBILE_WIDTH}px`, gap: '20px' }}>
        <img
          src={album.cover}
          alt={album.title}
          style={{ width: '350px', height: '350px', objectFit: 'cover', display: 'block' }}
        />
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
      </div>

      <MobileFooter
        className="mt-16"
        style={{ marginLeft: '20px', marginRight: '20px', marginBottom: '40px', width: '350px' }}
        textColor={TEXT_COLOR}
      />
    </section>
  );
}
