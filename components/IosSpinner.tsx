import React from 'react';

interface IosSpinnerProps {
  size?: number;
  className?: string;
  label?: string;
}

export const IosSpinner: React.FC<IosSpinnerProps> = ({
  size = 20,
  className = 'text-stone-700',
  label = 'Loading',
}) => {
  return (
    <span
      role="img"
      aria-label={label}
      className={`ios-spinner ${className}`}
      style={{ width: size, height: size }}
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <span key={i} className="ios-spinner-blade" />
      ))}
    </span>
  );
};

export const IosWaveIndicator: React.FC<{ className?: string }> = ({
  className = 'text-blue-600',
}) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-end gap-[2.5px] h-4 px-0.5 ${className}`}
  >
    <span className="ios-wave-bar w-[2.5px] h-2.5 bg-current rounded-full" />
    <span className="ios-wave-bar w-[2.5px] h-4 bg-current rounded-full" />
    <span className="ios-wave-bar w-[2.5px] h-3 bg-current rounded-full" />
    <span className="ios-wave-bar w-[2.5px] h-3.5 bg-current rounded-full" />
  </span>
);

export const IosBroadcastIndicator: React.FC<{ active?: boolean }> = ({ active = true }) => (
  <span className="relative inline-flex items-center justify-center w-4 h-4 shrink-0" aria-hidden="true">
    {active && (
      <span className="ios-radar-ring absolute inset-0 rounded-full border border-red-500/70" />
    )}
    <span className="w-2 h-2 rounded-full bg-red-600 relative" />
  </span>
);

export const IosCheckIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4 text-emerald-600',
}) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M4.5 10.5L8.2 14.2L15.8 6.2"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="ios-check-stroke"
    />
  </svg>
);

export const IosAnimatedCopyIcon: React.FC<{ className?: string }> = ({
  className = 'w-3.5 h-3.5',
}) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <rect
      x="6.5"
      y="3.5"
      width="10"
      height="12"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.6"
      className="copy-sheet-front"
    />
    <path
      d="M4.5 7.5H4C2.89543 7.5 2 8.39543 2 9.5V16C2 17.1046 2.89543 18 4 18H11.5C12.6046 18 13.5 17.1046 13.5 16V15.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className="copy-sheet-back"
    />
  </svg>
);
