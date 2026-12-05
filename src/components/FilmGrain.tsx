import React from 'react';

// Lightweight GPU-cached static horological film grain pattern
const NOISE_DATA_URI =
  "data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E";

export const FilmGrain: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      style={{
        backgroundImage: `url("${NOISE_DATA_URI}")`,
        backgroundRepeat: 'repeat',
        transform: 'translateZ(0)',
      }}
      className="pointer-events-none fixed inset-0 z-40 opacity-25 select-none"
    />
  );
};
