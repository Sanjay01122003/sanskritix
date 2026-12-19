import { useMemo, useState } from 'react';

function getRelation(a, b) {
  if (a.state && a.state === b.state) {
    return { type: 'state', label: `Same State (${a.state})`, color: '#0f766e' };
  }
  if (a.period && a.period === b.period) {
    return { type: 'period', label: `Same Period (${a.period})`, color: '#d97706' };
  }
  if (a.category && a.category === b.category) {
    return { type: 'category', label: `Same Category (${a.category})`, color: '#4f46e5' };
  }
  return { type: 'curated', label: 'Curated Heritage Link', color: '#94a3b8' };
}

export default function NetworkGraph({ items, selectedId, onSelectItem }) {
  const [hoveredId, setHoveredId] = useState(null);

  const isDense = items.length > 12;
  const width = isDense ? 920 : 820;
  const height = isDense ? 540 : 420;
  const cx = width / 2;
  const cy = height / 2;

  const activeId = hoveredId || selectedId;

  const { positioned, edges, byId } = useMemo(() => {
    const visibleIds = new Set(items.map((item) => item.id));
    const rx = isDense ? 230 : 250;
    const ry = isDense ? 175 : 130;

    const nodes = items.map((item, idx) => {
      const angle = (idx / Math.max(items.length, 1)) * Math.PI * 2 - Math.PI / 2;
      return {
        ...item,
        angle,
        x: cx + Math.cos(angle) * rx,
        y: cy + Math.sin(angle) * ry,
        lx: cx + Math.cos(angle) * (rx + 18),
        ly: cy + Math.sin(angle) * (ry + 18),
      };
    });

    const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const builtEdges = [];
    const seen = new Set();

    nodes.forEach((node) => {
      (node.relatedIds || []).forEach((targetId) => {
        if (!visibleIds.has(targetId) || !nodeMap[targetId]) return;
        const key = [node.id, targetId].sort().join('::');
        if (seen.has(key)) return;
        seen.add(key);
        const relation = getRelation(node, nodeMap[targetId]);
        builtEdges.push({ from: node, to: nodeMap[targetId], key, relation });
      });
    });

    return { positioned: nodes, edges: builtEdges, byId: nodeMap };
  }, [items, isDense, cx, cy]);

  const activeNode = activeId ? byId[activeId] : null;
  const activeEdges = activeId
    ? edges.filter((e) => e.from.id === activeId || e.to.id === activeId)
    : [];

  return (
    <div className="network-shell">
      {items.length === 0 ? (
        <div className="empty-state">No heritage nodes match your current filters.</div>
      ) : (
        <>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="network-svg"
            role="img"
            aria-label="Full Cultural Heritage Network Graph"
          >
            {/* Edges */}
            {edges.map(({ from, to, key, relation }) => {
              const isConnected = activeId && (from.id === activeId || to.id === activeId);
              const isDimmed = activeId && !isConnected;
              return (
                <line
                  key={key}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={relation.color}
                  strokeOpacity={isConnected ? 0.95 : isDimmed ? 0.08 : isDense ? 0.28 : 0.55}
                  strokeWidth={isConnected ? 2.6 : 1.3}
                  style={{ transition: 'stroke-opacity 0.18s ease, stroke-width 0.18s ease' }}
                />
              );
            })}

            {/* Nodes */}
            {positioned.map((node) => {
              const isActive = node.id === activeId;
              const isNeighbor =
                activeId &&
                edges.some(
                  (e) =>
                    (e.from.id === activeId && e.to.id === node.id) ||
                    (e.to.id === activeId && e.from.id === node.id)
                );
              const isDimmed = activeId && !isActive && !isNeighbor;

              if (isDense) {
                const isLeft = Math.cos(node.angle) < -0.15;
                const isRight = Math.cos(node.angle) > 0.15;
                const anchor = isLeft ? 'end' : isRight ? 'start' : 'middle';
                const shortTitle =
                  node.title.length > 22 ? `${node.title.slice(0, 20)}…` : node.title;

                return (
                  <g
                    key={node.id}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => onSelectItem(node.id)}
                    style={{
                      cursor: 'pointer',
                      opacity: isDimmed ? 0.25 : 1,
                      transition: 'opacity 0.18s ease',
                    }}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isActive ? 8 : isNeighbor ? 6 : 4.8}
                      fill={isActive ? '#0f766e' : isNeighbor ? '#d97706' : '#334155'}
                      stroke="#fff"
                      strokeWidth={2}
                    />
                    <text
                      x={node.lx}
                      y={node.ly + 4}
                      textAnchor={anchor}
                      fontSize="11.5"
                      fontWeight={isActive ? 700 : 500}
                      fill={isActive ? '#0f766e' : '#1e293b'}
                    >
                      {shortTitle}
                    </text>
                  </g>
                );
              }

              const shortTitle =
                node.title.length > 20 ? `${node.title.slice(0, 18)}…` : node.title;
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  className={`network-node ${isActive ? 'network-node--active' : ''}`}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectItem(node.id)}
                  style={{
                    cursor: 'pointer',
                    opacity: isDimmed ? 0.35 : 1,
                    transition: 'opacity 0.18s ease',
                  }}
                >
                  <rect x="-66" y="-22" width="132" height="44" rx="11" />
                  <text textAnchor="middle" y="-2" className="network-label">
                    {shortTitle}
                  </text>
                  <text textAnchor="middle" y="12" className="network-sub">
                    {node.state} • {node.period}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Live Connection Inspector */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              marginTop: '10px',
              padding: '10px 14px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              fontSize: '12.5px',
              color: '#334155',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <span>
                <strong style={{ color: '#0f766e' }}>●</strong> Same State
              </span>
              <span>
                <strong style={{ color: '#d97706' }}>●</strong> Same Period
              </span>
              <span>
                <strong style={{ color: '#4f46e5' }}>●</strong> Same Category
              </span>
              <span>
                <strong style={{ color: '#94a3b8' }}>●</strong> Curated Link
              </span>
            </div>

            <div style={{ color: '#0f172a', fontWeight: 500 }}>
              {activeNode ? (
                <>
                  <strong>{activeNode.title}</strong>: {activeEdges.length} connection
                  {activeEdges.length === 1 ? '' : 's'} (
                  {activeEdges
                    .slice(0, 2)
                    .map((e) => {
                      const other = e.from.id === activeNode.id ? e.to : e.from;
                      return `${other.title} · ${e.relation.label}`;
                    })
                    .join(' | ')}
                  {activeEdges.length > 2 ? ` +${activeEdges.length - 2} more` : ''})
                </>
              ) : (
                'Hover any node to highlight why it connects • Click to open full record'
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}