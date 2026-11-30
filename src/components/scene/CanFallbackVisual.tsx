'use client';

import type { CanVariant } from '@/types/showcase';

export interface CanFallbackVisualProps {
  variant: CanVariant;
  frosted: boolean;
  statusMessage?: string;
  onRetry?: () => void;
}

const DROPLET_POINTS: ReadonlyArray<{ cx: number; cy: number; r: number }> = [
  { cx: 92, cy: 132, r: 3.1 },
  { cx: 124, cy: 118, r: 2.4 },
  { cx: 168, cy: 146, r: 3.6 },
  { cx: 84, cy: 196, r: 2.6 },
  { cx: 142, cy: 184, r: 2.2 },
  { cx: 184, cy: 204, r: 3.2 },
  { cx: 96, cy: 268, r: 3.8 },
  { cx: 132, cy: 252, r: 2.1 },
  { cx: 174, cy: 282, r: 2.9 },
  { cx: 86, cy: 326, r: 2.5 },
  { cx: 150, cy: 318, r: 3.4 },
  { cx: 182, cy: 344, r: 2.3 },
];

export function CanFallbackVisual({
  variant,
  frosted,
  statusMessage,
  onRetry,
}: CanFallbackVisualProps) {
  const isZero = variant === 'zero';
  const variantLabel = isZero ? 'Coca-Cola Zero Sugar' : 'Coca-Cola Original Taste';
  const frostLabel = frosted
    ? 'with chilled condensation droplets'
    : 'with dry metallic lacquer finish';
  const ariaLabel = `Static studio preview of a 355 mL ${variantLabel} aluminum can ${frostLabel}`;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center gap-4">
        <svg
          role="img"
          aria-label={ariaLabel}
          viewBox="0 0 260 440"
          className="h-[260px] w-auto sm:h-[320px] lg:h-[380px] drop-shadow-2xl"
        >
          <defs>
            <linearGradient id="can-metal-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A9B0BA" />
              <stop offset="22%" stopColor="#EEF1F5" />
              <stop offset="48%" stopColor="#C8CFD8" />
              <stop offset="78%" stopColor="#F5F7FA" />
              <stop offset="100%" stopColor="#8E95A0" />
            </linearGradient>

            <linearGradient id="can-red-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B80007" />
              <stop offset="20%" stopColor="#F40009" />
              <stop offset="42%" stopColor="#FF2A31" />
              <stop offset="64%" stopColor="#F40009" />
              <stop offset="100%" stopColor="#A60006" />
            </linearGradient>

            <linearGradient id="can-obsidian-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#050506" />
              <stop offset="26%" stopColor="#1B1B20" />
              <stop offset="56%" stopColor="#0B0B0D" />
              <stop offset="82%" stopColor="#222228" />
              <stop offset="100%" stopColor="#050506" />
            </linearGradient>

            <clipPath id="can-body-clip">
              <rect x="52" y="88" width="156" height="288" rx="4" />
            </clipPath>
          </defs>

          {/* Soft floor shadow */}
          <ellipse cx="130" cy="414" rx="76" ry="12" fill="rgba(17, 17, 17, 0.24)" />

          {/* Lower base taper and aluminum chime */}
          <path
            d="M54 374 L74 402 Q130 412 186 402 L206 374 Z"
            fill="url(#can-metal-grad)"
          />

          {/* 211 cylindrical label wall */}
          <rect
            x="52"
            y="88"
            width="156"
            height="288"
            rx="4"
            fill="url(#can-red-grad)"
          />

          {/* Clipped variant bands, Dynamic Ribbon, and typography */}
          <g clipPath="url(#can-body-clip)">
            {isZero ? (
              <>
                <rect x="52" y="88" width="156" height="52" fill="url(#can-obsidian-grad)" />
                <rect x="52" y="139" width="156" height="2" fill="#FFFFFF" opacity="0.85" />
                <rect x="52" y="346" width="156" height="30" fill="url(#can-obsidian-grad)" />
                <rect x="52" y="345" width="156" height="1.5" fill="#FFFFFF" opacity="0.55" />
              </>
            ) : (
              <>
                <rect x="52" y="96" width="156" height="1.5" fill="#FFFFFF" opacity="0.3" />
                <rect x="52" y="366" width="156" height="1.5" fill="#FFFFFF" opacity="0.3" />
              </>
            )}

            {/* Dynamic Ribbon sweeping curve */}
            <path
              d="M44 274 C88 242, 168 296, 218 256 L218 274 C166 318, 88 262, 44 290 Z"
              fill={isZero ? '#0B0B0D' : '#FFFFFF'}
            />
            {isZero ? (
              <path
                d="M44 274 C88 242, 168 296, 218 256"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                opacity="0.9"
              />
            ) : (
              <path
                d="M44 282 C88 252, 168 304, 218 264"
                fill="none"
                stroke="#D8DCE3"
                strokeWidth="1.5"
                opacity="0.7"
              />
            )}

            {/* Vertical specular sheen strip */}
            <rect
              x="76"
              y="88"
              width="20"
              height="288"
              fill="#FFFFFF"
              opacity="0.14"
            />

            {/* Calligraphic script wordmark */}
            <g transform="translate(130, 198) rotate(-5)">
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Georgia, serif"
                fontStyle="italic"
                fontWeight="700"
                fontSize="31"
              >
                Coca-Cola
              </text>
            </g>

            {/* Variant sub-label */}
            {isZero ? (
              <text
                x="130"
                y="236"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Georgia, serif"
                fontStyle="italic"
                fontWeight="500"
                fontSize="17"
              >
                Zero Sugar
              </text>
            ) : (
              <text
                x="130"
                y="234"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="system-ui, sans-serif"
                fontWeight="700"
                fontSize="10.5"
                letterSpacing="2.2"
              >
                ORIGINAL TASTE
              </text>
            )}

            {/* Bottom 355 mL specification */}
            <text
              x="130"
              y="364"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="system-ui, sans-serif"
              fontWeight="600"
              fontSize="9"
              letterSpacing="1.2"
            >
              355 mL | 12 FL OZ
            </text>

            {/* Optional chilled condensation droplets */}
            {frosted
              ? DROPLET_POINTS.map((drop, idx) => (
                  <g key={idx}>
                    <ellipse
                      cx={drop.cx}
                      cy={drop.cy}
                      rx={drop.r}
                      ry={drop.r * 1.2}
                      fill="rgba(255, 255, 255, 0.42)"
                      stroke="rgba(255, 255, 255, 0.72)"
                      strokeWidth="0.7"
                    />
                    <circle
                      cx={drop.cx - drop.r * 0.3}
                      cy={drop.cy - drop.r * 0.35}
                      r={drop.r * 0.32}
                      fill="#FFFFFF"
                    />
                  </g>
                ))
              : null}
          </g>

          {/* Upper 211-to-202 necked-in brushed aluminum shoulder */}
          <path
            d="M52 90 C54 70, 68 54, 78 44 L182 44 C192 54, 206 70, 208 90 Z"
            fill="url(#can-metal-grad)"
          />

          {/* Rolled 202 double-seam rim and recessed lid */}
          <ellipse
            cx="130"
            cy="43"
            rx="54"
            ry="11"
            fill="url(#can-metal-grad)"
            stroke="#9097A3"
            strokeWidth="1.5"
          />
          <ellipse
            cx="130"
            cy="43"
            rx="46"
            ry="7.5"
            fill="#C7CDD6"
            stroke="#8B929E"
            strokeWidth="1"
          />

          {/* Stay-on aluminum pull-tab silhouette */}
          <path
            d="M118 41 C118 37, 142 37, 142 41 L140 46 C135 48, 125 48, 120 46 Z"
            fill="#E7EBF0"
            stroke="#7B828E"
            strokeWidth="1"
          />
          <circle cx="130" cy="42.5" r="2.2" fill="#9AA1AD" />
        </svg>

        {statusMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-auto max-w-md rounded-lg border border-white/25 bg-[#111111] px-4 py-3 text-center text-sm text-white shadow-lg"
          >
            <p className="font-medium leading-relaxed">{statusMessage}</p>
            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-white bg-[#C40008] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#F40009]"
              >
                Retry 3D View
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
