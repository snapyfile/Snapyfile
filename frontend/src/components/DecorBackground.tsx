/**
 * Purely decorative, non-interactive background graphics.
 *
 * Composed of two layers:
 *  1. A seamless, tiling SVG pattern of minimal outline glyphs (documents,
 *     folders, arrows, checks) plus small geometric accents. Defined once as a
 *     <pattern> and painted across a single <rect>, so DOM cost stays flat no
 *     matter the viewport size and the tile repeats without seams at any width.
 *  2. Soft brand-colour blooms sized with viewport units + clamp() so the
 *     composition scales naturally from mobile to ultra-wide.
 */

const TILE = 240;

/** The repeating outline motif. Rendered once into <defs>, reused everywhere. */
function PatternDefs({ id, opacity }: { id: string; opacity: number }) {
  return (
    <defs>
      <pattern
        id={id}
        width={TILE}
        height={TILE}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-8)"
      >
        <g
          fill="none"
          stroke="var(--color-navy)"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={opacity}
        >
          {/* Document with folded corner + text rules */}
          <g transform="translate(18 20)">
            <path d="M0 3a3 3 0 0 1 3-3h13l9 9v19a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3Z" />
            <path d="M16 0v6a3 3 0 0 0 3 3h6" />
            <path d="M6 18h12M6 24h8" />
          </g>

          {/* Tiny dots cluster */}
          <g transform="translate(74 30)">
            <circle cx="0" cy="0" r="1.4" />
            <circle cx="8" cy="5" r="1.4" />
            <circle cx="16" cy="0" r="1.4" />
          </g>

          {/* Folder outline */}
          <g transform="translate(148 16)">
            <path d="M0 5a3 3 0 0 1 3-3h8l4 5h13a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3Z" />
          </g>

          {/* Thin connecting line + node */}
          <g transform="translate(196 44)">
            <path d="M0 0h26" />
            <circle cx="30" cy="0" r="2.2" />
          </g>

          {/* Upload arrow in rounded square */}
          <g transform="translate(30 92)">
            <rect x="0" y="0" width="30" height="30" rx="8" />
            <path d="M15 21V10M15 10l-5 5M15 10l5 5" />
          </g>

          {/* Diamond accent */}
          <g transform="translate(84 100)">
            <path d="M7 0 14 7 7 14 0 7Z" />
          </g>

          {/* Paperclip */}
          <g transform="translate(126 88)">
            <path d="M18 8 8.5 17.5a5 5 0 0 1-7-7L13 -1a3.4 3.4 0 0 1 4.8 4.8L6.6 15" />
          </g>

          {/* Multiple stacked pages */}
          <g transform="translate(180 96)">
            <path d="M5 5h16a2.5 2.5 0 0 1 2.5 2.5V26a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 26V7.5A2.5 2.5 0 0 1 5 5Z" />
            <path d="M8 1.5h15A4.5 4.5 0 0 1 27.5 6v17" />
          </g>

          {/* Corner brackets */}
          <g transform="translate(22 166)">
            <path d="M0 8V2a2 2 0 0 1 2-2h6" />
            <path d="M22 0h6a2 2 0 0 1 2 2v6" />
          </g>

          {/* Check mark in circle */}
          <g transform="translate(74 160)">
            <circle cx="14" cy="14" r="13" />
            <path d="m8 14.5 4 4 8-8.5" />
          </g>

          {/* Bookmark tab */}
          <g transform="translate(126 158)">
            <path d="M0 2a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v26l-9-6-9 6Z" />
          </g>

          {/* Clipboard */}
          <g transform="translate(174 156)">
            <path d="M8 3H4a3 3 0 0 0-3 3v22a3 3 0 0 0 3 3h16a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3h-4" />
            <rect x="7" y="0" width="10" height="6" rx="2" />
          </g>

          {/* Download arrow */}
          <g transform="translate(216 208)">
            <path d="M8 0v13M8 13l-4.5-4.5M8 13l4.5-4.5M0 18h16" />
          </g>

          {/* Small geometric accents filling the lower band */}
          <circle cx="52" cy="216" r="3" />
          <rect x="104" y="210" width="11" height="11" rx="3" />
          <path d="M150 222h20" />
          <circle cx="6" cy="122" r="1.6" />
          <circle cx="232" cy="128" r="1.6" />
          <path d="M2 60h10" />
        </g>
      </pattern>
    </defs>
  );
}

export function DecorBackground({ variant = "page" }: { variant?: "page" | "hero" }) {
  if (variant === "hero") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 -z-10 overflow-hidden"
      >
        {/* Seamless outline pattern */}
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
          <PatternDefs id="snapy-pattern-hero" opacity={0.05} />
          <rect width="100%" height="100%" fill="url(#snapy-pattern-hero)" />
        </svg>

        {/* Soft coral bloom, top-left of the hero */}
        <div
          className="absolute rounded-full bg-coral/15 blur-3xl"
          style={{
            width: "clamp(180px, 34vw, 460px)",
            height: "clamp(180px, 34vw, 460px)",
            top: "clamp(-140px, -12vw, -40px)",
            left: "clamp(-120px, -8vw, -30px)",
          }}
        />
        {/* Cool gray counterweight, right side */}
        <div
          className="absolute rounded-full bg-cool-gray/25 blur-3xl"
          style={{
            width: "clamp(160px, 30vw, 420px)",
            height: "clamp(160px, 30vw, 420px)",
            top: "clamp(-40px, 2vw, 40px)",
            right: "clamp(-110px, -6vw, -20px)",
          }}
        />
        {/* Low-opacity geometric accents */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.5]"
          viewBox="0 0 1200 600"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <linearGradient id="snapy-hero-fade" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--color-coral)" stopOpacity="0.14" />
              <stop offset="100%" stopColor="var(--color-coral)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="180" cy="470" r="150" fill="url(#snapy-hero-fade)" />
          <circle
            cx="1020"
            cy="150"
            r="110"
            stroke="var(--color-cool-gray)"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <rect
            x="900"
            y="400"
            width="130"
            height="130"
            rx="28"
            transform="rotate(18 965 465)"
            stroke="var(--color-coral)"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Seamless outline pattern across the full page */}
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
        <PatternDefs id="snapy-pattern-page" opacity={0.045} />
        <rect width="100%" height="100%" fill="url(#snapy-pattern-page)" />
      </svg>

      <div
        className="absolute rounded-full bg-coral/10 blur-3xl"
        style={{
          width: "clamp(200px, 32vw, 520px)",
          height: "clamp(200px, 32vw, 520px)",
          top: "clamp(280px, 45vh, 700px)",
          left: "clamp(-160px, -10vw, -40px)",
        }}
      />
      <div
        className="absolute rounded-full bg-cool-gray/20 blur-3xl"
        style={{
          width: "clamp(180px, 28vw, 480px)",
          height: "clamp(180px, 28vw, 480px)",
          top: "clamp(760px, 110vh, 1500px)",
          right: "clamp(-150px, -9vw, -30px)",
        }}
      />
      <div
        className="absolute rounded-full bg-coral/[0.07] blur-3xl"
        style={{
          width: "clamp(160px, 24vw, 420px)",
          height: "clamp(160px, 24vw, 420px)",
          top: "clamp(1400px, 200vh, 2600px)",
          left: "clamp(-120px, 12vw, 30vw)",
        }}
      />
    </div>
  );
}
