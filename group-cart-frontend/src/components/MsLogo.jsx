import React from 'react';

/**
 * M&S Food logo — inline SVG, sized via the `size` prop (height in px).
 * Faithful to the storefront tile: black rectangle, italic serif "M&S"
 * wordmark, thin dark-green "FOOD" strip beneath.
 *
 *  variant="full"   → M&S + FOOD strip (default, use on M&S Food surfaces)
 *  variant="mark"   → just the black M&S tile (compact contexts)
 */
export default function MsLogo({ size = 44, variant = 'full' }) {
  // Canvas: 120 wide x (56 or 44 tall) — proportions match the real Food tile.
  const H = variant === 'full' ? 56 : 44;
  const W = 120;
  const scale = size / H;

  return (
    <svg
      width={W * scale}
      height={size}
      viewBox={`0 0 ${W} ${H}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="M&S Food"
      style={{ display: 'block' }}
    >
      {/* Black tile */}
      <rect x="0" y="0" width={W} height={variant === 'full' ? 42 : H} fill="#000000" />

      {/* Italic serif M&S wordmark, centred in the tile */}
      <text
        x={W / 2}
        y={variant === 'full' ? 30 : 30}
        textAnchor="middle"
        fontFamily="'Playfair Display', Georgia, 'Times New Roman', serif"
        fontStyle="italic"
        fontWeight="700"
        fontSize="26"
        fill="#ffffff"
        letterSpacing="0.5"
      >
        M&amp;S
      </text>

      {variant === 'full' && (
        <>
          {/* M&S Food dark forest green bar */}
          <rect x="0" y="42" width={W} height="14" fill="#004225" />
          <text
            x={W / 2}
            y="53"
            textAnchor="middle"
            fontFamily="'Inter', 'Helvetica Neue', Arial, sans-serif"
            fontWeight="700"
            fontSize="9"
            fill="#ffffff"
            letterSpacing="4"
          >
            FOOD
          </text>
        </>
      )}
    </svg>
  );
}
