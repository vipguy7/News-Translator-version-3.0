import React from 'react';

interface MaterialIconProps {
  name: string;
  size?: number;
  className?: string;
  filled?: boolean;
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({
  name,
  size = 20,
  className = '',
  filled = false,
}) => {
  return (
    <span
      className={`material-symbols-outlined select-none shrink-0 ${className}`}
      style={{
        fontSize: `${size}px`,
        width: `${size}px`,
        height: `${size}px`,
        fontVariationSettings: filled ? "'FILL' 1, 'wght' 500" : "'FILL' 0, 'wght' 450",
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
};

export default MaterialIcon;
