interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 28 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label="Sunyard geometric solar emblem"
    >
      <rect x="2" y="2" width="28" height="28" rx="6" fill="#fdfff3" stroke="#170d09" strokeWidth="2" />
      <path d="M6 20L16 11L26 20" stroke="#8b5d4d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="9" y="20" width="14" height="6" rx="2" fill="#e1d9c9" stroke="#170d09" strokeWidth="1.5" />
      <circle cx="16" cy="9" r="3.5" fill="#a5d02f" stroke="#170d09" strokeWidth="1.5" />
    </svg>
  );
}

