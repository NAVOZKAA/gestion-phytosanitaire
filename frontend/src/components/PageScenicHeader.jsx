import React from 'react';

const VARIANT_PALETTE = {
  green: {
    hill1: '#dcfce7',
    hill2: '#bbf7d0',
    leaf1: '#84cc16',
    leaf2: '#16a34a',
  },
  blue: {
    hill1: '#dbeafe',
    hill2: '#bfdbfe',
    leaf1: '#38bdf8',
    leaf2: '#2563eb',
  },
  orange: {
    hill1: '#ffedd5',
    hill2: '#fed7aa',
    leaf1: '#fb923c',
    leaf2: '#ea580c',
  },
};

function PageScenicHeader({ icon, title, subtitle, variant = 'green' }) {
  const colors = VARIANT_PALETTE[variant] || VARIANT_PALETTE.green;

  return (
    <div className={`scenic-header-banner variant-${variant}`}>
      <div className="scenic-hills-svg" aria-hidden="true">
        <svg viewBox="0 0 900 220" fill="none" preserveAspectRatio="none">
          <path
            d="M0,180 C240,110 460,200 900,100 L900,220 L0,220 Z"
            fill={colors.hill1}
            opacity="0.85"
          />
          <path
            d="M200,200 C480,120 720,160 900,130 L900,220 L200,220 Z"
            fill={colors.hill2}
            opacity="0.7"
          />
          <path
            d="M780,180 C780,180 810,120 860,110 C860,110 870,160 820,190 Z"
            fill={colors.leaf1}
            opacity="0.9"
          />
          <path
            d="M820,190 C820,190 850,140 895,135 C895,135 905,175 855,200 Z"
            fill={colors.leaf2}
            opacity="0.9"
          />
        </svg>
      </div>

      <div className="header-title-block">
        <div className={`header-badge-circle variant-${variant}`}>{icon}</div>
        <div className="header-text-group">
          <h1 className="main-title">{title}</h1>
          <p className="main-subtitle">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}

export default PageScenicHeader;
