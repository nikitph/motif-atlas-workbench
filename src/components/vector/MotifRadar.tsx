import { useMemo } from "react"
import { MOTIFS, GROUP_COLORS } from "@/data/motifs"
import type { MotifVector } from "@/types/analysis"

/**
 * 32-spoke radar of the motif signature. Pure SVG, no chart dependency.
 */
export function MotifRadar({
  vector,
  size = 360,
}: {
  vector: MotifVector
  size?: number
}) {
  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 46
  const n = MOTIFS.length

  const points = useMemo(() => {
    return MOTIFS.map((m, i) => {
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2
      const v = vector.values[m.id] ?? 0
      return {
        m,
        angle,
        x: cx + Math.cos(angle) * r * v,
        y: cy + Math.sin(angle) * r * v,
        ax: cx + Math.cos(angle) * r,
        ay: cy + Math.sin(angle) * r,
        lx: cx + Math.cos(angle) * (r + 16),
        ly: cy + Math.sin(angle) * (r + 16),
      }
    })
  }, [vector, cx, cy, r, n])

  const polygon = points.map((p) => `${p.x},${p.y}`).join(" ")
  const rings = [0.25, 0.5, 0.75, 1]

  return (
    <svg width={size} height={size} className="mx-auto">
      {rings.map((ring) => (
        <circle
          key={ring}
          cx={cx}
          cy={cy}
          r={r * ring}
          fill="none"
          stroke="#1e293b"
          strokeWidth={1}
        />
      ))}
      {points.map((p) => (
        <line
          key={p.m.id}
          x1={cx}
          y1={cy}
          x2={p.ax}
          y2={p.ay}
          stroke="#172033"
          strokeWidth={1}
        />
      ))}
      <polygon
        points={polygon}
        fill="hsl(199 89% 60% / 0.18)"
        stroke="hsl(199 89% 60%)"
        strokeWidth={1.6}
      />
      {points.map((p) => (
        <circle
          key={p.m.id}
          cx={p.x}
          cy={p.y}
          r={p.m.isHub ? 3 : 2}
          fill={GROUP_COLORS[p.m.group]}
        />
      ))}
      {points.map((p) => {
        const anchor =
          Math.abs(p.lx - cx) < 8 ? "middle" : p.lx > cx ? "start" : "end"
        return (
          <text
            key={p.m.id}
            x={p.lx}
            y={p.ly}
            fontSize={7.5}
            textAnchor={anchor}
            dominantBaseline="middle"
            fill={p.m.isHub ? GROUP_COLORS[p.m.group] : "#64748b"}
            fontWeight={p.m.isHub ? 700 : 400}
          >
            {p.m.name}
          </text>
        )
      })}
    </svg>
  )
}
