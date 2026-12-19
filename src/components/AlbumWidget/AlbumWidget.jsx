import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import FixedPortal from '../FixedPortal/FixedPortal';
import { useTranslation } from '../../hooks/useTranslation';
import { useCdAlbums } from '../../hooks/useSanityCdAlbums';

const STORAGE_KEY = 'albumWidgetOpen';
const BREAKPOINT = 768;

const getScale = () =>
  window.innerWidth > BREAKPOINT ? window.innerWidth / 1440 : window.innerWidth / 390;

export default function AlbumWidget() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { albums, loading } = useCdAlbums();
  const album = albums[0];
  const [open, setOpen] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false; // storage blocked by the browser
    }
  });
  const [scale, setScale] = useState(getScale);
  const toggleRef = useRef(null);

  useEffect(() => {
    const onResize = () => setScale(getScale());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, String(open));
    } catch {
      // storage blocked: the open state just will not persist
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      // Stop here so the photo gallery's window listener does not navigate away.
      event.stopPropagation();
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (pathname === '/media/cd' || pathname.startsWith('/media/cd/') || loading || !album) return null;

  const isDesktop = window.innerWidth > BREAKPOINT;
  const tabWidth = (isDesktop ? 40 : 32) * scale;
  const tabHeight = (isDesktop ? 120 : 96) * scale;
  const panelWidth = (isDesktop ? 320 : 300) * scale;
  const pad = 16 * scale;

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <FixedPortal>
      <div
        className="album-widget"
        style={{
          position: 'fixed',
          right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 200,
          pointerEvents: 'auto',
          width: `${tabWidth}px`,
          height: `${tabHeight}px`,
        }}
      >
        <button
          ref={toggleRef}
          type="button"
          className="album-widget__toggle"
          aria-expanded={open}
          aria-controls="album-widget-panel"
          onClick={() => setOpen((v) => !v)}
          style={{
            width: '100%',
            height: '100%',
            padding: 0,
            cursor: 'pointer',
            writingMode: 'vertical-rl',
            fontSize: `${16 * scale}px`,
            letterSpacing: '0.1em',
          }}
        >
          {t('common.albumWidget.tab')}
        </button>
        {/* aside, not section: existing specs assume page.locator('section') is unique */}
        <aside
          id="album-widget-panel"
          className="album-widget__panel"
          aria-label={t('common.albumWidget.heading')}
          style={{
            position: 'absolute',
            right: `${tabWidth}px`,
            top: '50%',
            width: `${panelWidth}px`,
            maxHeight: '90vh',
            overflowY: 'auto',
            boxSizing: 'border-box',
            padding: `${pad}px`,
            transform: `translate(${open ? 0 : tabWidth}px, -50%)`,
            visibility: open ? 'visible' : 'hidden',
            opacity: open ? 1 : 0,
            transition: 'transform 0.25s ease, opacity 0.25s ease, visibility 0.25s',
          }}
        >
          {/* Close button and cover mount only while open: a hidden "Zamknij" button would
              shadow the mobile menu's close button in existing specs, and the cover is
              not fetched or counted as a hidden image while collapsed. */}
          {open && (
            <button
              type="button"
              className="album-widget__close"
              aria-label={t('common.albumWidget.close')}
              onClick={close}
              style={{
                position: 'absolute',
                top: `${8 * scale}px`,
                right: `${8 * scale}px`,
                width: `${28 * scale}px`,
                height: `${28 * scale}px`,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: `${20 * scale}px`,
                lineHeight: 1,
                color: 'inherit',
              }}
            >
              <span aria-hidden="true">&times;</span>
            </button>
          )}
          <p style={{ margin: 0, fontSize: `${12 * scale}px`, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {t('common.albumWidget.heading')}
          </p>
          {open && (
            <img
              src={album.cover}
              alt={album.title}
              style={{ display: 'block', width: '100%', height: 'auto', margin: `${8 * scale}px 0` }}
            />
          )}
          <p style={{ margin: `0 0 ${12 * scale}px`, fontSize: `${14 * scale}px`, fontWeight: 700 }}>
            <Link className="album-widget__title" to={`/media/cd/${album.slug}`} style={{ color: 'inherit' }}>
              {album.title}
            </Link>
          </p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {album.links.map(({ service, name, url, logo, action }) => (
              <li key={service + url} style={{ borderTop: '1px solid #E5E5E5' }}>
                <a
                  className="album-widget__link"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'center', gap: `${12 * scale}px`, padding: `${6 * scale}px 0` }}
                >
                  {/* Mount only while open, like the cover: hidden images fail the all-images contrast spec. */}
                  {open && (
                    <>
                      <span style={{ flex: `0 0 ${96 * scale}px` }}>
                        <img
                          src={logo}
                          alt={name}
                          style={{ display: 'block', height: `${32 * scale}px`, width: 'auto', maxWidth: '100%' }}
                        />
                      </span>
                      <span style={{ alignSelf: 'stretch', width: '1px', backgroundColor: '#C8C8C8' }} />
                      <span style={{ fontSize: `${14 * scale}px` }}>{t(`media.cd.${action}`)}</span>
                    </>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </FixedPortal>
  );
}
