import { useState, useEffect } from 'react';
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

  const isMobile = viewportWidth <= BREAKPOINT;
  const scale = viewportWidth / DESKTOP_WIDTH;

  if (loading) return <Status>{t('common.loading.album')}</Status>;

  const album = albums[0];

  return (
    <>
      {!isMobile && (
        <MediaFixedLayer scale={scale} viewportHeight={window.innerHeight} activeTab="cd" />
      )}

      <ResponsiveWrapper
        desktopContent={<DesktopMediaCd album={album} />}
        mobileContent={<MobileMediaCd album={album} />}
        desktopHeight="auto"
        mobileHeight="auto"
        backgroundColor={BACKGROUND_COLOR}
        lineColor={LINE_COLOR}
        hideLines={!isMobile}
      />
    </>
  );
}
