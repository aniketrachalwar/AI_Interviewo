import React from 'react';
import { PillarScores } from '../../types/database';

export interface PillarRingProps {
  scores: PillarScores;
  centerScore: number;
  centerLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  className?: string;
}

const AXES: Array<{
  key: keyof PillarScores;
  label: string;
  color: string;
}> = [
  { key: 'intelligence', label: 'Intelligence', color: '#3A3FD1' },
  { key: 'professionalism', label: 'Professionalism', color: '#0F766E' },
  { key: 'communication', label: 'Communication', color: '#D97706' },
  { key: 'confidence', label: 'Confidence', color: '#BE123C' },
  { key: 'behavior', label: 'Behavior', color: '#1F8A5B' },
];

function polarPoint(cx: number, cy: number, radius: number, index: number): [number, number] {
  const angle = (-Math.PI / 2) + (index * 2 * Math.PI) / 5;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

export const PillarRing: React.FC<PillarRingProps> = ({
  scores,
  centerScore,
  centerLabel = '/ 100',
  size = 'lg',
  showLabels = true,
  className = '',
}) => {
  const box = size === 'sm' ? 160 : size === 'md' ? 230 : 280;
  const cx = box / 2;
  const cy = box / 2;
  const maxRadius = size === 'sm' ? 54 : size === 'md' ? 74 : 92;

  const gridLevels = [0.33, 0.66, 1];

  const dataPoints = AXES.map((axis, idx) => {
    const raw = Math.max(0, Math.min(9, scores[axis.key] || 0));
    const ratio = Math.max(0.12, raw / 9);
    const [x, y] = polarPoint(cx, cy, maxRadius * ratio, idx);
    return { ...axis, value: raw, x, y };
  });

  const dataPolygon = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <svg
        width={box}
        height={box}
        viewBox={`0 0 ${box} ${box}`}
        role="img"
        aria-label={`Five-pillar readiness pentagon with score ${centerScore}`}
        className="overflow-visible select-none"
      >
        {/* Concentric pentagon reference rings */}
        {gridLevels.map((lvl) => {
          const pts = AXES.map((_, idx) => {
            const [x, y] = polarPoint(cx, cy, maxRadius * lvl, idx);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="#E7E2D8"
              strokeWidth={1}
            />
          );
        })}

        {/* Axis spokes */}
        {AXES.map((_, idx) => {
          const [x, y] = polarPoint(cx, cy, maxRadius, idx);
          return (
            <line
              key={idx}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="#EFECE5"
              strokeWidth={1}
            />
          );
        })}

        {/* Filled five-sided score polygon */}
        <polygon
          points={dataPolygon}
          fill="#3A3FD1"
          fillOpacity={0.14}
          stroke="#3A3FD1"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {/* Vertex dots in each pillar's soft accent */}
        {dataPoints.map((pt) => (
          <circle
            key={pt.key}
            cx={pt.x}
            cy={pt.y}
            r={size === 'sm' ? 3.5 : 4.5}
            fill={pt.color}
            stroke="#FFFFFF"
            strokeWidth={1.5}
          />
        ))}

        {/* Optional outer pillar labels */}
        {showLabels &&
          dataPoints.map((pt, idx) => {
            const labelRadius = maxRadius + (size === 'md' ? 20 : 24);
            const [lx, ly] = polarPoint(cx, cy, labelRadius, idx);
            const anchor =
              idx === 0 ? 'middle' : idx === 1 || idx === 2 ? 'start' : 'end';
            return (
              <g key={pt.key}>
                <text
                  x={lx}
                  y={ly - 2}
                  textAnchor={anchor}
                  className="fill-[#14172B] text-[10px] font-semibold"
                >
                  {pt.label}
                </text>
                <text
                  x={lx}
                  y={ly + 10}
                  textAnchor={anchor}
                  fill={pt.color}
                  className="text-[10px] font-bold"
                >
                  {pt.value}/9
                </text>
              </g>
            );
          })}

        {/* Center serif score badge */}
        <circle
          cx={cx}
          cy={cy}
          r={size === 'sm' ? 22 : size === 'md' ? 28 : 34}
          fill="#FFFFFF"
          stroke="#E7E2D8"
          strokeWidth={1}
        />
        <text
          x={cx}
          y={cy + (size === 'sm' ? 4 : 5)}
          textAnchor="middle"
          style={{ fontFamily: 'Fraunces, Georgia, serif' }}
          className={`fill-[#14172B] font-semibold ${
            size === 'sm' ? 'text-base' : size === 'md' ? 'text-xl' : 'text-2xl'
          }`}
        >
          {centerScore}
        </text>
        <text
          x={cx}
          y={cy + (size === 'sm' ? 14 : 18)}
          textAnchor="middle"
          className="fill-[#5B5F73] text-[9px] font-medium"
        >
          {centerLabel}
        </text>
      </svg>
    </div>
  );
};
