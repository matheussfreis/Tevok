import React from 'react';

interface TevokBrandMarkProps {
  className?: string;
  tone?: 'gold' | 'navy' | 'light';
  withContainer?: boolean;
  title?: string;
}

/**
 * Definitive Tevok geometric monogram: architectural Keystone "T" with split
 * focal diamond aperture — strong silhouette from 16px favicon to 512px icon,
 * compatible with both dark and light surfaces.
 */
export const TevokBrandMark: React.FC<TevokBrandMarkProps> = ({
  className = 'w-8 h-8',
  tone = 'gold',
  withContainer = false,
  title = 'Tevok',
}) => {
  const fill =
    tone === 'navy' ? '#0B1628' : tone === 'light' ? '#F8FAFC' : '#E2B246';

  if (withContainer) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 512 512"
        className={className}
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id="tevokMarkBg" x1="12%" y1="8%" x2="88%" y2="92%">
            <stop offset="0%" stopColor="#132540" />
            <stop offset="55%" stopColor="#0B1628" />
            <stop offset="100%" stopColor="#070E1A" />
          </linearGradient>
          <linearGradient id="tevokMarkGold" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#F7E5AE" />
            <stop offset="50%" stopColor="#E2B246" />
            <stop offset="100%" stopColor="#B9841E" />
          </linearGradient>
        </defs>
        <rect width="512" height="512" rx="112" fill="url(#tevokMarkBg)" />
        <rect
          x="18"
          y="18"
          width="476"
          height="476"
          rx="94"
          fill="none"
          stroke="url(#tevokMarkGold)"
          strokeOpacity="0.24"
          strokeWidth="4"
        />
        <g fill="url(#tevokMarkGold)">
          <polygon points="104,128 408,128 380,194 132,194" />
          <polygon points="176,216 244,216 244,254 206,292 244,330 244,394 176,356" />
          <polygon points="336,216 268,216 268,254 306,292 268,330 268,394 336,356" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="88 104 336 312"
      className={className}
      role="img"
      aria-label={title}
    >
      <g fill={fill}>
        <polygon points="104,128 408,128 380,194 132,194" />
        <polygon points="176,216 244,216 244,254 206,292 244,330 244,394 176,356" />
        <polygon points="336,216 268,216 268,254 306,292 268,330 268,394 336,356" />
      </g>
    </svg>
  );
};
