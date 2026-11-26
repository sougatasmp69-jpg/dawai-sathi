import React from 'react';

/**
 * DawaiSathi inline SVG logo — the capsule + plus icon.
 * Renders at the given `size` (px). Supports optional className and an
 * `animate` prop: 'float' for gentle bob, 'spin' for scanner loading.
 */
export default function DawaiSathiLogo({ size = 40, className = '', animate = '' }) {
  let animClass = '';
  if (animate === 'float') animClass = 'animate-float';
  else if (animate === 'spin') animClass = 'animate-spin-slow';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`${animClass} ${className}`}
      aria-hidden="true"
    >
      <rect width="100" height="100" rx="22" fill="#1D9E75" />
      <g transform="translate(50 50) rotate(-45)">
        <rect x="-34" y="-15" width="68" height="30" rx="15" fill="#FFFFFF" />
        <path d="M0 -15 H-19 A15 15 0 0 0 -19 15 H0 Z" fill="#E86A6A" />
        <line x1="0" y1="-15" x2="0" y2="15" stroke="#1D9E75" strokeWidth="2" />
      </g>
      <rect x="70" y="14" width="6" height="18" rx="2" fill="#FFFFFF" />
      <rect x="64" y="20" width="18" height="6" rx="2" fill="#FFFFFF" />
    </svg>
  );
}
