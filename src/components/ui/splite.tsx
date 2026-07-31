import { useState, useEffect, useRef } from 'react';
import Spline from '@splinetool/react-spline';

type SplineSceneProps = {
  scene: string;
  className?: string;
};

export function SplineScene({ scene, className = '' }: SplineSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShouldRender(true);
        }
      },
      { rootMargin: '120px', threshold: 0.05 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        minHeight: '300px',
        width: '100%',
        position: 'relative',
        touchAction: 'pan-y',
      }}
    >
      {shouldRender ? (
        <Spline scene={scene} />
      ) : (
        <div style={{ width: '100%', height: '100%', borderRadius: '16px', background: 'rgba(255,255,255,0.02)' }} />
      )}
    </div>
  );
}