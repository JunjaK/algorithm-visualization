import { motion } from 'framer-motion';
import { HIGHLIGHT_COLORS } from '@/constants/highlightColors';
import type { GraphNodeState, GraphEdgeState, Pointer } from '@/types/algorithm';

interface GraphVisualizerProps {
  nodes: GraphNodeState[];
  edges: GraphEdgeState[];
  pointers: Pointer[];
}

const fillTransition = { duration: 0.3, ease: 'easeInOut' as const };

export function GraphVisualizer({ nodes, edges, pointers }: GraphVisualizerProps) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Build a set of pointer-target node ids for labeling
  const pointerByNode = new Map<string, Pointer>();
  for (const p of pointers) {
    // pointers use index; for graphs, we map index -> node id
    const node = nodes[p.index];
    if (node) pointerByNode.set(node.id, p);
  }

  return (
    <div className="bg-slate-900 rounded-xl p-4 w-full overflow-auto">
      <svg
        viewBox="0 0 500 400"
        className="w-full"
        style={{ minWidth: 500, minHeight: 400 }}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Edges */}
        {edges.map((edge) => {
          const fromNode = nodeMap.get(edge.from);
          const toNode = nodeMap.get(edge.to);
          if (!fromNode || !toNode) return null;

          const midX = (fromNode.x + toNode.x) / 2;
          const midY = (fromNode.y + toNode.y) / 2;

          return (
            <g key={`${edge.from}-${edge.to}`}>
              <motion.line
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke={HIGHLIGHT_COLORS[edge.highlight]}
                strokeWidth={edge.highlight === 'default' ? 2 : 3}
                strokeOpacity={edge.highlight === 'default' ? 0.4 : 0.9}
                animate={{
                  stroke: HIGHLIGHT_COLORS[edge.highlight],
                  strokeWidth: edge.highlight === 'default' ? 2 : 3,
                }}
                transition={fillTransition}
              />
              {edge.weight != null && (
                <text
                  x={midX}
                  y={midY - 8}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize={12}
                  fontFamily="monospace"
                >
                  {edge.weight}
                </text>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const ptr = pointerByNode.get(node.id);
          return (
            <g key={node.id}>
              <motion.circle
                cx={node.x}
                cy={node.y}
                r={24}
                fill={HIGHLIGHT_COLORS[node.highlight]}
                stroke={ptr ? ptr.color : (node.highlight === 'default' ? '#64748b' : HIGHLIGHT_COLORS[node.highlight])}
                strokeWidth={ptr ? 3 : 2}
                animate={{
                  fill: HIGHLIGHT_COLORS[node.highlight],
                  stroke: ptr ? ptr.color : (node.highlight === 'default' ? '#64748b' : HIGHLIGHT_COLORS[node.highlight]),
                }}
                transition={fillTransition}
              />
              <text
                x={node.x}
                y={node.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#f1f5f9"
                fontSize={14}
                fontWeight="bold"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                {node.label}
              </text>
              {ptr && (
                <text
                  x={node.x}
                  y={node.y - 32}
                  textAnchor="middle"
                  fill={ptr.color}
                  fontSize={11}
                  fontWeight="bold"
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {ptr.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
