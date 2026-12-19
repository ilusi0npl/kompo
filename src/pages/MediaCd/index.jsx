import { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router';
import ResponsiveWrapper from '../../components/ResponsiveWrapper/ResponsiveWrapper';
import MediaFixedLayer from '../Media/MediaFixedLayer';
import DesktopMediaCd from './DesktopMediaCd';
import MobileMediaCd from './MobileMediaCd';
import { BACKGROUND_COLOR, LINE_COLOR, TEXT_COLOR } from './cd-config';
import { useCdAlbums } from '../../hooks/useSanityCdAlbums';
import { useTranslation } from '../../hooks/useTranslation';

const DESKTOP_WIDTH = 1440;
const BREAKPOINT = 768;

function Status({ children, color = TEXT_COLOR }) {
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: '16px',
        color,
      }}
    >
      {children}
    </div>
  );
}

export default function MediaCd() {
  const { slug } = useParams();
  const { albums, loading } = useCdAlbums();
  const { t } = useTranslation();
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : DESKTOP_WIDTH
  );

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // List and album pages share this component, so the router keeps the old scroll position.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const isMobile = viewportWidth <= BREAKPOINT;
  const scale = viewportWidth / DESKTOP_WIDTH;

  if (loading) return <Status>{t(slug ? 'common.loading.album' : 'common.loading.albums')}</Status>;

  const album = slug ? albums.find(a => a.slug === slug) : null;
  if (slug && !album) return <Navigate to="/media/cd" replace />;

  return (
    <>
      {!isMobile && (
        <MediaFixedLayer scale={scale} viewportHeight={window.innerHeight} activeTab="cd" />
      )}

      <ResponsiveWrapper
        desktopContent={<DesktopMediaCd albums={albums} album={album} />}
        mobileContent={<MobileMediaCd albums={albums} album={album} />}
        desktopHeight="auto"
        mobileHeight="auto"
        backgroundColor={BACKGROUND_COLOR}
        lineColor={LINE_COLOR}
        hideLines={!isMobile}
      />
    </>
  );
}
