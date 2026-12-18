import React, { useId } from "react";

interface D20LogoProps {
  className?: string;
  size?: number;
  value?: number;
}

/**
 * Logotipo oficial do app d20:
 * Icosaedro geométrico construído a partir de #f40034 na face principal
 * com escurecimento progressivo nas faces adjacentes para formar volume 3D.
 */
export function D20Logo({ className = "", size = 64, value = 20 }: D20LogoProps) {
  const uid = useId();
  const frontGradientId = `d20-front-${uid}`;
  const glowFilterId = `d20-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Dado d20 mostrando ${value}`}
    >
      <defs>
        <linearGradient
          id={frontGradientId}
          x1="60"
          y1="30"
          x2="60"
          y2="86"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ff1f4f" />
          <stop offset="45%" stopColor="#f40034" />
          <stop offset="100%" stopColor="#cc002b" />
        </linearGradient>
        <filter id={glowFilterId} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#f40034"
            floodOpacity="0.38"
          />
        </filter>
      </defs>

      <g
        filter={`url(#${glowFilterId})`}
        stroke="#ff4d73"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeLinejoin="round"
      >
        {/* Topo esquerdo */}
        <polygon points="60,6 15,32 60,30" fill="#cc002b" />
        {/* Topo direito */}
        <polygon points="60,6 105,32 60,30" fill="#a30022" />

        {/* Lateral superior esquerda */}
        <polygon points="15,32 15,84 31,82" fill="#7a001a" />
        <polygon points="15,32 60,30 31,82" fill="#b80027" />

        {/* Lateral superior direita */}
        <polygon points="105,32 60,30 89,82" fill="#8f001e" />
        <polygon points="105,32 105,84 89,82" fill="#520011" />

        {/* Base esquerda */}
        <polygon points="15,84 60,114 31,82" fill="#42000e" />
        {/* Base direita */}
        <polygon points="105,84 60,114 89,82" fill="#33000b" />
        {/* Base central inferior */}
        <polygon points="31,82 89,82 60,114" fill="#630015" />

        {/* Face central principal */}
        <polygon
          points="60,30 31,82 89,82"
          fill={`url(#${frontGradientId})`}
          stroke="#ff5c7f"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
      </g>

      {/* Número centralizado na face frontal */}
      <text
        x="60"
        y="69"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="24"
        fontWeight="800"
        letterSpacing="-0.5"
        style={{
          fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
          userSelect: "none",
        }}
      >
        {value}
      </text>
    </svg>
  );
}
