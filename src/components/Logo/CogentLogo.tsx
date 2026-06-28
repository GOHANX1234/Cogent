interface CogentMarkProps {
  size?: number;
  className?: string;
}

/**
 * Cogent logo mark — geometric C with node dots.
 * viewBox 0 0 100 100 for crisp precision at any render size.
 *
 * Anatomy:
 *   • Orange-to-amber gradient square background (rx 22 = iOS-style corner)
 *   • Subtle white glass highlight on the top half
 *   • Three white bars forming a bold "C"
 *   • Two node-dot circles at the open tips (connectivity metaphor)
 */
export function CogentMark({ size = 32, className }: CogentMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Cogent"
    >
      <defs>
        {/* Warm orange → deep amber gradient */}
        <linearGradient
          id="cg-bg"
          x1="15" y1="0"
          x2="85" y2="100"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%"   stopColor="#ff7d2b" />
          <stop offset="100%" stopColor="#c43e07" />
        </linearGradient>

        {/* Glass highlight — white fade from top */}
        <linearGradient id="cg-hi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="white" stopOpacity="0.20" />
          <stop offset="100%" stopColor="white" stopOpacity="0"    />
        </linearGradient>
      </defs>

      {/* ── Background ── */}
      <rect width="100" height="100" rx="22" fill="url(#cg-bg)" />

      {/* ── Glass sheen on top half ── */}
      <rect width="100" height="52" rx="22" fill="url(#cg-hi)" />

      {/* ── C mark ──
          Bar thickness : 14 px
          Bar rx        : 7  px  (fully rounded ends)
          Left margin   : 17 px
          Bar width     : 51 px  (right edge → x 68)
          Top bar y     : 19   → center y 26
          Bottom bar y  : 67   → center y 74
          Gap (inner)   : y 33 → y 67  =  34 px
          Left bar      : x 17, y 19, h 62
          Dots          : cx 75, r 9.5  (3 px beyond bar end for node emphasis)
          Horizontal center of mark: (17 + 84.5) / 2 ≈ 50.75  ✓
          Vertical   center of mark: (19 + 81)   / 2 = 50     ✓
      ── */}

      {/* Top horizontal bar */}
      <rect x="17" y="19" width="51" height="14" rx="7" fill="white" />

      {/* Left vertical bar */}
      <rect x="17" y="19" width="14" height="62" rx="7" fill="white" />

      {/* Bottom horizontal bar */}
      <rect x="17" y="67" width="51" height="14" rx="7" fill="white" />

      {/* Node dots at the open C tips */}
      <circle cx="75" cy="26" r="9.5" fill="white" />
      <circle cx="75" cy="74" r="9.5" fill="white" />
    </svg>
  );
}

/** Wordmark only — inherits surrounding font size */
export function CogentWordmark({ className }: { className?: string }) {
  return (
    <span
      className={className}
      style={{ fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1 }}
    >
      Cogent
    </span>
  );
}

/** Full lockup: mark + wordmark */
export function CogentLogo({
  size = 32,
  showText = true,
  textSize = 16,
  className,
}: CogentMarkProps & { showText?: boolean; textSize?: number }) {
  return (
    <span
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3 }}
    >
      <CogentMark size={size} />
      {showText && (
        <span style={{ fontWeight: 700, fontSize: textSize, letterSpacing: "-0.03em", lineHeight: 1 }}>
          Cogent
        </span>
      )}
    </span>
  );
}
