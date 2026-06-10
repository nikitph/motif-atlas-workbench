import type { MotifAst, MotifNode } from "@/types/analysis"

export interface Position {
  x: number
  y: number
}

const NODE_W = 264
const NODE_H = 150
const H_GAP = 56
const V_GAP = 110

/**
 * Deterministic layered tree layout over containment structure.
 * Children are placed beneath parents; subtree widths are computed
 * bottom-up so siblings never overlap. Non-containment edges are drawn
 * over this scaffold.
 */
export function layoutAst(ast: MotifAst): Record<string, Position> {
  const childrenOf = new Map<string, MotifNode[]>()
  const byId = new Map(ast.nodes.map((n) => [n.id, n]))
  for (const n of ast.nodes) {
    if (n.parentId && byId.has(n.parentId) && n.id !== ast.rootNodeId) {
      const arr = childrenOf.get(n.parentId) ?? []
      arr.push(n)
      childrenOf.set(n.parentId, arr)
    }
  }

  const widths = new Map<string, number>()
  function subtreeWidth(id: string): number {
    const cached = widths.get(id)
    if (cached !== undefined) return cached
    const kids = childrenOf.get(id) ?? []
    const w =
      kids.length === 0
        ? NODE_W
        : Math.max(
            NODE_W,
            kids.reduce((s, k) => s + subtreeWidth(k.id), 0) +
              H_GAP * (kids.length - 1)
          )
    widths.set(id, w)
    return w
  }

  const pos: Record<string, Position> = {}
  function place(id: string, left: number, depth: number) {
    const w = subtreeWidth(id)
    pos[id] = { x: left + w / 2 - NODE_W / 2, y: depth * (NODE_H + V_GAP) }
    let cursor = left
    for (const kid of childrenOf.get(id) ?? []) {
      place(kid.id, cursor, depth + 1)
      cursor += subtreeWidth(kid.id) + H_GAP
    }
  }

  const root = byId.get(ast.rootNodeId) ?? ast.nodes[0]
  if (root) place(root.id, 0, 0)

  // Orphans (bad parent ids) go in a row beneath everything.
  let orphanX = 0
  const maxY = Math.max(0, ...Object.values(pos).map((p) => p.y))
  for (const n of ast.nodes) {
    if (!pos[n.id]) {
      pos[n.id] = { x: orphanX, y: maxY + NODE_H + V_GAP }
      orphanX += NODE_W + H_GAP
    }
  }
  return pos
}

/** Simple left-to-right layout for pattern graphs (small DAGs). */
export function layoutPattern(
  nodeIds: string[],
  edges: { source: string; target: string }[]
): Record<string, Position> {
  const depth = new Map<string, number>()
  const incoming = new Map<string, number>()
  for (const id of nodeIds) incoming.set(id, 0)
  for (const e of edges)
    incoming.set(e.target, (incoming.get(e.target) ?? 0) + 1)

  // BFS from sources for layer assignment. Depth is capped at the node count
  // and we compare/store the *capped* value, so feedback cycles (which are
  // common in motif patterns, e.g. immune memory) converge instead of
  // re-queueing forever. A hard iteration budget is a final backstop.
  const cap = nodeIds.length
  const queue = nodeIds.filter((id) => (incoming.get(id) ?? 0) === 0)
  // If every node is in a cycle there are no sources; seed with the first node.
  if (queue.length === 0 && nodeIds.length) queue.push(nodeIds[0])
  for (const id of queue) depth.set(id, 0)
  let budget = nodeIds.length * edges.length + nodeIds.length + 1
  while (queue.length && budget-- > 0) {
    const id = queue.shift()!
    const nd = Math.min((depth.get(id) ?? 0) + 1, cap)
    for (const e of edges) {
      if (e.source !== id) continue
      if (nd > (depth.get(e.target) ?? -1)) {
        depth.set(e.target, nd)
        queue.push(e.target)
      }
    }
  }
  // Any node never reached (isolated within a cycle component) defaults to 0.
  for (const id of nodeIds) if (!depth.has(id)) depth.set(id, 0)

  const byLayer = new Map<number, string[]>()
  for (const id of nodeIds) {
    const d = depth.get(id) ?? 0
    const arr = byLayer.get(d) ?? []
    arr.push(id)
    byLayer.set(d, arr)
  }

  const pos: Record<string, Position> = {}
  for (const [layer, ids] of byLayer) {
    ids.forEach((id, i) => {
      pos[id] = { x: layer * 320, y: i * 140 - ((ids.length - 1) * 140) / 2 }
    })
  }
  return pos
}
