import React from "react";

interface D20LogoProps {
  className?: string;
  size?: number;
}

/**
 * Logotipo oficial do app d20:
 * Icosaedro geométrico construído a partir de #f71568 na face principal (20)
 * com escurecimento progressivo nas faces adjacentes para formar volume 3D.
 */
export function D20Logo({ className = "", size = 64 }: D20LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Logo d20"
    >
      <defs>
        <linearGradient id="d20-front" x1="60" y1="30" x2="60" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff2e7a" />
          <stop offset="45%" stopColor="#f71568" />
          <stop offset="100%" stopColor="#d40e57" />
        </linearGradient>
        <filter id="d20-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#f71568" floodOpacity="0.35" />
        </filter>
      </defs>

      <g filter="url(#d20-glow)" stroke="#ff4d8d" strokeOpacity="0.35" strokeWidth="1.2" strokeLinejoin="round">
        {/* Topo esquerdo */}
        <polygon points="60,6 15,32 60,30" fill="#cf1056" />
        {/* Topo direito */}
        <polygon points="60,6 105,32 60,30" fill="#a60c45" />

        {/* Lateral superior esquerda */}
        <polygon points="15,32 15,84 31,82" fill="#7d0833" />
        <polygon points="15,32 60,30 31,82" fill="#b80d4c" />

        {/* Lateral superior direita */}
        <polygon points="105,32 60,30 89,82" fill="#8f0a3b" />
        <polygon points="105,32 105,84 89,82" fill="#540522" />

        {/* Base esquerda */}
        <polygon points="15,84 60,114 31,82" fill="#47041c" />
        {/* Base direita */}
        <polygon points="105,84 60,114 89,82" fill="#330315" />
        {/* Base central inferior */}
        <polygon points="31,82 89,82 60,114" fill="#630628" />

        {/* Face central principal (20) */}
        <polygon
          points="60,30 31,82 89,82"
          fill="url(#d20-front)"
          stroke="#ff6b9f"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
      </g>

      {/* Número 20 centralizado na face frontal */}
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
        20
      </text>
    </svg>
  );
}
