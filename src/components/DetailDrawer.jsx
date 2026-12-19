import { useEffect, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  MapPin,
  Scale,
  Sparkles,
  X,
} from 'lucide-react';
import { getHeritageArtworkDataUrl } from '../utils/heritageArt';

export default function DetailDrawer({
  item,
  allItems,
  onClose,
  onSelectItem,
  isSaved,
  onToggleSave,
  isCompared,
  onToggleCompare,
  onAskGuide,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [item?.id]);

  if (!item) return null;

  const related = (item.relatedIds || [])
    .map((id) => allItems.find((entry) => entry.id === id))
    .filter(Boolean);

  const heroSrc = imgFailed || !item.image ? getHeritageArtworkDataUrl(item) : item.image;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label={item.title}>
        <button type="button" className="drawer-close" onClick={onClose} aria-label="Close details">
          <X size={18} />
        </button>

        <div className="drawer-hero">
          <img
            src={heroSrc}
            alt={item.title}
            className="drawer-hero-img"
            onError={() => setImgFailed(true)}
          />
          <div className="drawer-hero-shade" />
          <div className="drawer-hero-content">
            <div className="drawer-badges">
              <span className="drawer-badge">{item.category}</span>
              {item.recognition && <span className="drawer-badge drawer-badge--soft">{item.recognition}</span>}
            </div>
            <h2>{item.title}</h2>
            <p>
              <MapPin size={14} /> {item.state} • {item.region} India • {item.era}
            </p>
          </div>
        </div>

        <div className="drawer-action-bar">
          <button
            type="button"
            className={`drawer-action-btn ${isSaved ? 'drawer-action-btn--active' : ''}`}
            onClick={() => onToggleSave(item.id)}
          >
            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Saved' : 'Save Story'}</span>
          </button>

          <button
            type="button"
            className={`drawer-action-btn ${isCompared ? 'drawer-action-btn--active' : ''}`}
            onClick={() => onToggleCompare(item.id)}
          >
            <Scale size={14} />
            <span>{isCompared ? 'In Compare' : 'Compare'}</span>
          </button>

          <button
            type="button"
            className="drawer-action-btn drawer-action-btn--teal"
            onClick={() => onAskGuide(`Tell me about ${item.title}`)}
          >
            <Sparkles size={14} />
            <span>Ask Guide</span>
          </button>
        </div>

        <div className="drawer-body">
          <p className="drawer-desc">{item.description}</p>

          <div className="meta-grid">
            <div className="meta-box">
              <span>Period</span>
              <strong>{item.period}</strong>
            </div>
            <div className="meta-box">
              <span>Historical Era</span>
              <strong>{item.era}</strong>
            </div>
            <div className="meta-box">
              <span>Custodians / Lineage</span>
              <strong>{item.community || `${item.state} Heritage`}</strong>
            </div>
            <div className="meta-box">
              <span>Coordinates</span>
              <strong>
                {item.coordinates[1].toFixed(2)}° N, {item.coordinates[0].toFixed(2)}° E
              </strong>
            </div>
          </div>

          <div className="drawer-section">
            <h4>Key Highlights</h4>
            <div className="highlight-list">
              {item.highlights.map((h) => (
                <span key={h} className="highlight-pill">
                  <Sparkles size={12} /> {h}
                </span>
              ))}
            </div>
          </div>

          {related.length > 0 && (
            <div className="drawer-section">
              <h4>Connected Cultural Lineage</h4>
              <div className="related-grid">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    className="related-card"
                    onClick={() => onSelectItem(rel.id)}
                  >
                    <div className="related-thumb">
                      <img
                        src={rel.image || getHeritageArtworkDataUrl(rel)}
                        alt={rel.title}
                        onError={(e) => {
                          e.currentTarget.src = getHeritageArtworkDataUrl(rel);
                        }}
                      />
                    </div>
                    <div>
                      <strong>{rel.title}</strong>
                      <span>
                        {rel.state} • {rel.category}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {item.sources?.length > 0 && (
            <div className="drawer-section">
              <h4>Verified Reference Sources</h4>
              <div className="source-list">
                {item.sources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="source-link"
                  >
                    <span>{src.label}</span>
                    <ExternalLink size={13} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}