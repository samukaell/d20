"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";

interface D20Icosaedro3DProps {
  className?: string;
  size?: number;
  value?: number;
  /** Incrementar este contador dispara uma rotação 3D completa no eixo vertical */
  spinTrigger?: number;
  /** Quantidade de voltas completas por giro (padrão: 1) */
  turns?: number;
  /** Duração da animação em ms (padrão: 850) */
  durationMs?: number;
}

type Vec3 = [number, number, number];

function normalize([x, y, z]: Vec3): Vec3 {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function rotateY([x, y, z]: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c + z * s, y, -x * s + z * c];
}

// 12 vértices do icosaedro regular
const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_VERTICES: Vec3[] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
].map(normalize);

// 20 faces triangulares (índices em ordem anti-horária vista de fora)
const RAW_FACES: [number, number, number][] = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];

// Alinha a face 0 diretamente de frente para a câmera (+Z) com o vértice de topo apontando para cima (-Y em SVG)
function buildAlignedGeometry() {
  const [i0, i1, i2] = RAW_FACES[0];
  const a = RAW_VERTICES[i0];
  const b = RAW_VERTICES[i1];
  const c = RAW_VERTICES[i2];

  const center: Vec3 = [
    (a[0] + b[0] + c[0]) / 3,
    (a[1] + b[1] + c[1]) / 3,
    (a[2] + b[2] + c[2]) / 3,
  ];

  // Garante normal apontando para fora
  let zAxis = normalize(cross(sub(b, a), sub(c, a)));
  if (dot(zAxis, center) < 0) {
    zAxis = [-zAxis[0], -zAxis[1], -zAxis[2]];
  }

  // Vetor do centro para o vértice A será o "para cima" (-Y em coordenadas SVG)
  const toA = sub(a, center);
  const proj = dot(toA, zAxis);
  const upVec = normalize([
    toA[0] - proj * zAxis[0],
    toA[1] - proj * zAxis[1],
    toA[2] - proj * zAxis[2],
  ]);
  const yAxis: Vec3 = [-upVec[0], -upVec[1], -upVec[2]]; // +Y em SVG é para baixo
  const xAxis = normalize(cross(yAxis, zAxis));

  const vertices: Vec3[] = RAW_VERTICES.map((v) => [
    dot(v, xAxis),
    dot(v, yAxis),
    dot(v, zAxis),
  ]);

  // Garante orientação consistente de todas as 20 faces (normal para fora)
  const faces: [number, number, number][] = RAW_FACES.map(([fa, fb, fc]) => {
    const va = vertices[fa];
    const vb = vertices[fb];
    const vc = vertices[fc];
    const n = cross(sub(vb, va), sub(vc, va));
    const fcCenter: Vec3 = [
      (va[0] + vb[0] + vc[0]) / 3,
      (va[1] + vb[1] + vc[1]) / 3,
      (va[2] + vb[2] + vc[2]) / 3,
    ];
    return dot(n, fcCenter) >= 0 ? [fa, fb, fc] : [fa, fc, fb];
  });

  return { vertices, faces };
}

const GEOMETRY = buildAlignedGeometry();

// Números base das 20 faces (face 0 recebe sempre o `value` atual)
const OTHER_NUMBERS = [
  2, 8, 14, 19, 12, 5, 17, 7, 15, 3, 18, 9, 11, 4, 16, 6, 13, 10, 1, 20,
];

function shadeColor(intensity: number): string {
  // Mapeia intensidade de luz (0..1) na paleta oficial #f40034
  const t = Math.max(0, Math.min(1, intensity));
  const r = Math.round(52 + t * (244 - 52));
  const g = Math.round(0 + Math.pow(t, 3) * 20);
  const b = Math.round(12 + t * (52 - 12));
  return `rgb(${r}, ${g}, ${b})`;
}

const LIGHT_DIR = normalize([0.18, -0.42, 0.89]);
const CAMERA_Z = 3.6;
const VIEW_CENTER = 60;
const SCALE = 152;

function project([x, y, z]: Vec3): [number, number] {
  const factor = SCALE / (CAMERA_Z - z);
  return [VIEW_CENTER + x * factor, VIEW_CENTER + y * factor];
}

export function D20Icosaedro3D({
  className = "",
  size = 64,
  value = 20,
  spinTrigger = 0,
  turns = 1,
  durationMs = 850,
}: D20Icosaedro3DProps) {
  const uid = useId();
  const glowFilterId = `d20-3d-glow-${uid}`;
  const [angleY, setAngleY] = useState(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (spinTrigger === 0) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const start = performance.now();
    const totalAngle = Math.PI * 2 * turns;

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      // Ease-in-out cúbico suave para sensação física de peso do dado
      const eased =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      setAngleY(eased * totalAngle);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setAngleY(0);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [spinTrigger, turns, durationMs]);

  const faceNumbers = useMemo(() => {
    const rest = OTHER_NUMBERS.filter((n) => n !== value);
    return [value, ...rest];
  }, [value]);

  const renderedFaces = useMemo(() => {
    const rotated = GEOMETRY.vertices.map((v) => rotateY(v, angleY));

    const list: {
      index: number;
      points: string;
      fill: string;
      stroke: string;
      strokeWidth: number;
      avgZ: number;
      textMatrix: string;
      textOpacity: number;
      label: number;
    }[] = [];

    GEOMETRY.faces.forEach(([ia, ib, ic], idx) => {
      const va = rotated[ia];
      const vb = rotated[ib];
      const vc = rotated[ic];

      const center: Vec3 = [
        (va[0] + vb[0] + vc[0]) / 3,
        (va[1] + vb[1] + vc[1]) / 3,
        (va[2] + vb[2] + vc[2]) / 3,
      ];

      const normal = normalize(cross(sub(vb, va), sub(vc, va)));
      // Vetor do centro da face até a câmera (0, 0, CAMERA_Z)
      const viewVec = normalize([-center[0], -center[1], CAMERA_Z - center[2]]);
      const facing = dot(normal, viewVec);

      // Backface culling
      if (facing <= 0.02) return;

      const pa = project(va);
      const pb = project(vb);
      const pc = project(vc);

      const light = Math.max(0, dot(normal, LIGHT_DIR));
      const isFrontFace = idx === 0 && facing > 0.85;
      const fill = shadeColor(isFrontFace ? Math.min(1, light + 0.12) : light * 0.92);

      // Base local 2D na face para projetar o número em perspectiva 3D real
      const toA = sub(va, center);
      const projOnN = dot(toA, normal);
      const up3d = normalize([
        toA[0] - projOnN * normal[0],
        toA[1] - projOnN * normal[1],
        toA[2] - projOnN * normal[2],
      ]);
      const down3d: Vec3 = [-up3d[0], -up3d[1], -up3d[2]];
      const right3d = normalize(cross(down3d, normal));

      const step = 0.01;
      const pC = project(center);
      const pR = project([
        center[0] + right3d[0] * step,
        center[1] + right3d[1] * step,
        center[2] + right3d[2] * step,
      ]);
      const pD = project([
        center[0] + down3d[0] * step,
        center[1] + down3d[1] * step,
        center[2] + down3d[2] * step,
      ]);

      // Escala em pixels por unidade 3D
      const unitScale = 0.024;
      const rx = ((pR[0] - pC[0]) / step) * unitScale;
      const ry = ((pR[1] - pC[1]) / step) * unitScale;
      const dx = ((pD[0] - pC[0]) / step) * unitScale;
      const dy = ((pD[1] - pC[1]) / step) * unitScale;

      list.push({
        index: idx,
        points: `${pa[0].toFixed(2)},${pa[1].toFixed(2)} ${pb[0].toFixed(2)},${pb[1].toFixed(2)} ${pc[0].toFixed(2)},${pc[1].toFixed(2)}`,
        fill,
        stroke: isFrontFace ? "rgba(255, 92, 127, 0.78)" : "rgba(255, 77, 115, 0.35)",
        strokeWidth: isFrontFace ? 1.4 : 1.1,
        avgZ: center[2],
        textMatrix: `matrix(${rx.toFixed(4)} ${ry.toFixed(4)} ${dx.toFixed(4)} ${dy.toFixed(4)} ${pC[0].toFixed(2)} ${pC[1].toFixed(2)})`,
        textOpacity: Math.max(0, Math.min(1, (facing - 0.15) * 1.4)),
        label: faceNumbers[idx],
      });
    });

    // Painter's algorithm: desenha de trás para frente
    list.sort((a, b) => a.avgZ - b.avgZ);
    return list;
  }, [angleY, faceNumbers]);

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

      <g filter={`url(#${glowFilterId})`} strokeLinejoin="round">
        {renderedFaces.map((face) => (
          <g key={face.index}>
            <polygon
              points={face.points}
              fill={face.fill}
              stroke={face.stroke}
              strokeWidth={face.strokeWidth}
            />
            {face.textOpacity > 0.05 && (
              <text
                x="0"
                y="0"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#FFFFFF"
                fillOpacity={face.textOpacity.toFixed(2)}
                fontSize="18"
                fontWeight="800"
                letterSpacing="-0.5"
                transform={face.textMatrix}
                style={{
                  fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
                  userSelect: "none",
                  pointerEvents: "none",
                }}
              >
                {face.label}
              </text>
            )}
          </g>
        ))}
      </g>
    </svg>
  );
}
