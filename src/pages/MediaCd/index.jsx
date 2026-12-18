import { useState, useEffect } from 'react';
import ResponsiveWrapper from '../../components/ResponsiveWrapper/ResponsiveWrapper';
import MediaFixedLayer from '../Media/MediaFixedLayer';
import DesktopMediaCd from './DesktopMediaCd';
import MobileMediaCd from './MobileMediaCd';
import { BACKGROUND_COLOR, LINE_COLOR } from './cd-config';

const DESKTOP_WIDTH = 1440;
const BREAKPOINT = 768;

export default function MediaCd() {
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

  return (
    <>
      {!isMobile && (
        <MediaFixedLayer scale={scale} viewportHeight={window.innerHeight} activeTab="cd" />
      )}

      <ResponsiveWrapper
        desktopContent={<DesktopMediaCd />}
        mobileContent={<MobileMediaCd />}
        desktopHeight="auto"
        mobileHeight="auto"
        backgroundColor={BACKGROUND_COLOR}
        lineColor={LINE_COLOR}
        hideLines={!isMobile}
      />
    </>
  );
}
