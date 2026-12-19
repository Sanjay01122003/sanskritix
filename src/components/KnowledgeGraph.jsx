export default function KnowledgeGraph({ item, allItems, onSelectItem }) {
  if (!item) return null;

  const relatedItems = (item.relatedIds || [])
    .map((id) => allItems.find((entry) => entry.id === id))
    .filter(Boolean);

  const centerX = 200;
  const centerY = 120;

  const nodes = [
    { id: `cat-${item.category}`, label: item.category, sub: 'Category', kind: 'meta' },
    { id: `state-${item.state}`, label: item.state, sub: 'State', kind: 'meta' },
    ...relatedItems.map((rel) => ({
      id: rel.id,
      label: rel.title.length > 18 ? `${rel.title.slice(0, 16)}…` : rel.title,
      sub: 'Related',
      kind: 'item',
    })),
  ];

  const positioned = nodes.map((node, i) => {
    const angle = (i / Math.max(nodes.length, 1)) * Math.PI * 2 - Math.PI / 2;
    const rx = 125;
    const ry = 80;
    return {
      ...node,
      x: centerX + Math.cos(angle) * rx,
      y: centerY + Math.sin(angle) * ry,
    };
  });

  return (
    <div className="graph-wrap">
      <svg viewBox="0 0 400 240" className="graph-svg" role="img" aria-label="Cultural Knowledge Graph">
        {positioned.map((node) => (
          <line
            key={`edge-${node.id}`}
            x1={centerX}
            y1={centerY}
            x2={node.x}
            y2={node.y}
            stroke="#cbd5e1"
            strokeWidth="2"
            strokeDasharray={node.kind === 'meta' ? '4 4' : 'none'}
          />
        ))}

        {positioned.map((node) => (
          <g
            key={node.id}
            transform={`translate(${node.x}, ${node.y})`}
            className={node.kind === 'item' ? 'graph-node graph-node--link' : 'graph-node'}
            onClick={() => node.kind === 'item' && onSelectItem(node.id)}
          >
            <rect x="-58" y="-20" width="116" height="40" rx="10" />
            <text textAnchor="middle" y="-2" className="graph-label">
              {node.label}
            </text>
            <text textAnchor="middle" y="12" className="graph-sub">
              {node.sub}
            </text>
          </g>
        ))}

        <g transform={`translate(${centerX}, ${centerY})`} className="graph-node graph-node--center">
          <rect x="-66" y="-24" width="132" height="48" rx="12" />
          <text textAnchor="middle" y="-2" className="graph-label">
            {item.title.length > 18 ? `${item.title.slice(0, 16)}…` : item.title}
          </text>
          <text textAnchor="middle" y="13" className="graph-sub">
            Selected Node
          </text>
        </g>
      </svg>
    </div>
  );
}