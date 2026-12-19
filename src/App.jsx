import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Globe,
  Layers,
  Map as MapIcon,
  MapPin,
  Moon,
  Network,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_COVERS,
  HERITAGE_ITEMS,
  HERO_IMAGE,
  PERIODS,
  QUIZ_QUESTIONS,
  REGIONS,
} from './data/heritageData';
import { getHeritageArtworkDataUrl } from './utils/heritageArt';
import IndiaMap from './components/IndiaMap';
import NetworkGraph from './components/NetworkGraph';
import CulturalGuide from './components/CulturalGuide';
import DetailDrawer from './components/DetailDrawer';

const NAV_TABS = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'atlas', label: 'Atlas', icon: MapIcon },
  { id: 'network', label: 'Network', icon: Network },
  { id: 'compare', label: 'Compare', icon: Scale },
  { id: 'saved', label: 'Saved', icon: Bookmark },
];

function SafeImage({ src, alt, item, className = '' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const resolved = failed || !src ? getHeritageArtworkDataUrl(item) : src;

  return (
    <img
      src={resolved}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [guideOpen, setGuideOpen] = useState(false);
  const [guidePrompt, setGuidePrompt] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedRegionId, setSelectedRegionId] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPeriod, setSelectedPeriod] = useState('All Eras');
  const [timelineEra, setTimelineEra] = useState('Ancient');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [mapPreviewId, setMapPreviewId] = useState('konark-sun-temple');

  const [compareIds, setCompareIds] = useState(['kathakali', 'bihu-festival']);

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const catalogRef = useRef(null);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('sanskritix_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sanskritix_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem('sanskritix_saved');
      return raw ? JSON.parse(raw) : ['bastar-dhokra', 'konark-sun-temple'];
    } catch {
      return ['bastar-dhokra', 'konark-sun-temple'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sanskritix_saved', JSON.stringify(savedIds));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  const toggleSave = (id, e) => {
    if (e) e.stopPropagation();
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const toggleCompare = (id, e) => {
    if (e) e.stopPropagation();
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const openGuideWithPrompt = (promptText) => {
    setGuidePrompt(promptText);
    setGuideOpen(true);
  };

  const selectedRegion = useMemo(
    () => REGIONS.find((r) => r.id === selectedRegionId) || REGIONS[0],
    [selectedRegionId]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HERITAGE_ITEMS.filter((item) => {
      const matchesTab = activeTab !== 'saved' || savedIds.includes(item.id);
      const matchesRegion = selectedRegionId === 'all' || item.region === selectedRegionId;
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesPeriod = selectedPeriod === 'All Eras' || item.period === selectedPeriod;
      const matchesSearch =
        !q ||
        `${item.title} ${item.state} ${item.region} ${item.category} ${item.period} ${item.shortDesc}`
          .toLowerCase()
          .includes(q);
      return matchesTab && matchesRegion && matchesCategory && matchesPeriod && matchesSearch;
    });
  }, [activeTab, savedIds, searchQuery, selectedRegionId, selectedCategory, selectedPeriod]);

  const quickSearchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return HERITAGE_ITEMS.filter((item) =>
      `${item.title} ${item.state} ${item.category}`.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [searchQuery]);

  const selectedItem = useMemo(
    () => HERITAGE_ITEMS.find((item) => item.id === selectedItemId) || null,
    [selectedItemId]
  );

  const mapPreviewItem = useMemo(
    () =>
      HERITAGE_ITEMS.find((i) => i.id === mapPreviewId) ||
      filteredItems[0] ||
      HERITAGE_ITEMS[0],
    [mapPreviewId, filteredItems]
  );

  const chhattisgarhItems = useMemo(
    () => HERITAGE_ITEMS.filter((i) => i.state === 'Chhattisgarh'),
    []
  );

  const timelineItems = useMemo(
    () => HERITAGE_ITEMS.filter((i) => i.period === timelineEra),
    [timelineEra]
  );

  const comparePair = useMemo(
    () => [
      HERITAGE_ITEMS.find((i) => i.id === compareIds[0]) || HERITAGE_ITEMS[0],
      HERITAGE_ITEMS.find((i) => i.id === compareIds[1]) || HERITAGE_ITEMS[4],
    ],
    [compareIds]
  );

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedRegionId('all');
    setSelectedCategory('All');
    setSelectedPeriod('All Eras');
  };

  const jumpToCategory = (cat) => {
    setSelectedCategory(cat);
    setSelectedRegionId('all');
    setSelectedPeriod('All Eras');
    setActiveTab('explore');
    setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleQuizPick = (optIdx) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(optIdx);
    if (optIdx === QUIZ_QUESTIONS[quizIndex].answerIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const nextQuizQuestion = () => {
    if (quizIndex + 1 >= QUIZ_QUESTIONS.length) {
      setQuizFinished(true);
    } else {
      setQuizIndex((i) => i + 1);
      setSelectedAnswer(null);
    }
  };

  const restartQuiz = () => {
    setQuizIndex(0);
    setSelectedAnswer(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  const heroFeatured =
    HERITAGE_ITEMS.find((i) => i.id === 'konark-sun-temple') || HERITAGE_ITEMS[0];
  const currentQuestion = QUIZ_QUESTIONS[quizIndex];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div
          className="brand brand--with-logo"
          onClick={() => {
            setActiveTab('explore');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          role="button"
          tabIndex={0}
        >
          <img src="/logo.png" alt="SanskritiX" className="brand-logo" />
        </div>

        <nav className="main-nav" aria-label="Primary navigation">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab ${activeTab === tab.id ? 'nav-tab--active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                {tab.id === 'saved' && savedIds.length > 0 && (
                  <span className="nav-badge">{savedIds.length}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="topbar-actions">
          <div className="search-wrap">
            <div className="search-box">
              <Search size={14} />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && quickSearchMatches.length > 0) {
                    setSelectedItemId(quickSearchMatches[0].id);
                    setSearchFocused(false);
                  }
                }}
                placeholder="Search sites, arts, states..."
                aria-label="Search heritage catalog"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {searchFocused && quickSearchMatches.length > 0 && (
              <div className="search-dropdown">
                {quickSearchMatches.map((match) => (
                  <button
                    key={match.id}
                    type="button"
                    className="search-result-row"
                    onMouseDown={() => {
                      setSelectedItemId(match.id);
                      setSearchFocused(false);
                    }}
                  >
                    <SafeImage
                      src={match.image}
                      alt={match.title}
                      item={match}
                      className="search-thumb"
                    />
                    <div>
                      <strong>{match.title}</strong>
                      <span>
                        {match.state} • {match.category}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button
            type="button"
            className="guide-trigger"
            onClick={() => setGuideOpen(true)}
          >
            <Sparkles size={14} />
            <span>Ask Guide</span>
          </button>
        </div>
      </header>

      {activeTab === 'explore' && (
        <>
          <section className="full-hero">
            <img src={HERO_IMAGE} alt="" className="full-hero-bg" />
            <div className="full-hero-shade" />
            <div className="full-hero-grid">
              <div className="hero-copy">
                <span className="hero-kicker">DISCOVER • CONNECT • UNDERSTAND</span>
                <h1>One India, Many Living Stories</h1>
                <p>
                  An interactive cultural atlas uniting India's monuments, GI-tagged crafts,
                  classical performing arts, and oral traditions through geospatial mapping, a
                  connected knowledge graph, and a source-grounded AI guide.
                </p>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setActiveTab('atlas')}
                  >
                    Launch Interactive Atlas <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setActiveTab('network')}
                  >
                    Explore Knowledge Graph
                  </button>
                </div>

                <div className="hero-metrics">
                  <div>
                    <strong>{HERITAGE_ITEMS.length}</strong>
                    <span>Curated Archives</span>
                  </div>
                  <div>
                    <strong>{CATEGORIES.length}</strong>
                    <span>Disciplines</span>
                  </div>
                  <div>
                    <strong>6</strong>
                    <span>Indian Regions</span>
                  </div>
                  <div>
                    <strong>100%</strong>
                    <span>Source Grounded</span>
                  </div>
                </div>
              </div>

              <article
                className="hero-spotlight-card"
                onClick={() => setSelectedItemId(heroFeatured.id)}
              >
                <div className="hero-spotlight-img">
                  <SafeImage
                    src={heroFeatured.image}
                    alt={heroFeatured.title}
                    item={heroFeatured}
                  />
                  <span className="spotlight-tag">Featured Dossier</span>
                </div>
                <div className="hero-spotlight-body">
                  <span>
                    {heroFeatured.state} • {heroFeatured.era}
                  </span>
                  <h3>{heroFeatured.title}</h3>
                  <p>{heroFeatured.shortDesc}</p>
                  <div className="spotlight-link">
                    Inspect full archive <ChevronRight size={15} />
                  </div>
                </div>
              </article>
            </div>
          </section>

          <section className="editorial-band">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="section-kicker">CURATED THEMES</span>
                  <h2>Explore by Cultural Discipline</h2>
                </div>
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => jumpToCategory('All')}
                >
                  View all {HERITAGE_ITEMS.length} entries →
                </button>
              </div>

              <div className="discipline-grid">
                {CATEGORIES.map((cat) => {
                  const count = HERITAGE_ITEMS.filter((i) => i.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`discipline-tile ${
                        selectedCategory === cat ? 'discipline-tile--active' : ''
                      }`}
                      onClick={() => jumpToCategory(cat)}
                    >
                      <SafeImage
                        src={CATEGORY_COVERS[cat]}
                        alt={cat}
                        item={{ category: cat }}
                      />
                      <div className="discipline-shade" />
                      <div className="discipline-label">
                        <strong>{cat}</strong>
                        <span>{count} entries</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="editorial-band editorial-band--warm">
            <div className="container">
              <div className="trail-header">
                <div>
                  <span className="section-kicker">REGIONAL FEATURE STORY</span>
                  <h2>The Chhattisgarh Heritage Trail</h2>
                  <p>
                    From 4,000-year-old lost-wax bronze metallurgy in Bastar to the red-brick
                    monasteries of Sirpur, explore Central India's living cultural corridor.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-dark"
                  onClick={() => {
                    setSelectedRegionId('Central');
                    setActiveTab('atlas');
                  }}
                >
                  View Trail on Atlas <ArrowRight size={15} />
                </button>
              </div>

              <div className="trail-grid">
                {chhattisgarhItems.map((item, idx) => (
                  <article
                    key={item.id}
                    className="trail-card"
                    onClick={() => setSelectedItemId(item.id)}
                  >
                    <div className="trail-img-wrap">
                      <SafeImage src={item.image} alt={item.title} item={item} />
                      <span className="trail-stop">Stop 0{idx + 1}</span>
                    </div>
                    <div className="trail-body">
                      <span className="trail-meta">
                        {item.category} • {item.era}
                      </span>
                      <h4>{item.title}</h4>
                      <p>{item.shortDesc}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="editorial-band">
            <div className="container">
              <div className="timeline-top">
                <div>
                  <span className="section-kicker">CHRONOLOGICAL JOURNEY</span>
                  <h2>Across the Millennia</h2>
                </div>
                <div className="timeline-tabs">
                  {['Ancient', 'Medieval', 'Living Tradition'].map((era) => (
                    <button
                      key={era}
                      type="button"
                      className={`timeline-tab ${timelineEra === era ? 'timeline-tab--active' : ''}`}
                      onClick={() => setTimelineEra(era)}
                    >
                      {era}
                    </button>
                  ))}
                </div>
              </div>

              <div className="timeline-strip">
                {timelineItems.map((item) => (
                  <article
                    key={item.id}
                    className="timeline-card"
                    onClick={() => setSelectedItemId(item.id)}
                  >
                    <div className="timeline-thumb">
                      <SafeImage src={item.image} alt={item.title} item={item} />
                    </div>
                    <div className="timeline-content">
                      <span className="timeline-date">{item.era}</span>
                      <h4>{item.title}</h4>
                      <p>
                        <MapPin size={12} /> {item.state}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="editorial-band editorial-band--tint">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="section-kicker">GEOSPATIAL DISCOVERY</span>
                  <h2>Interactive Heritage Atlas</h2>
                </div>
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => setActiveTab('atlas')}
                >
                  Open full-screen Atlas →
                </button>
              </div>

              <div className="split-atlas">
                <div className="split-atlas-map">
                  <IndiaMap
                    items={filteredItems}
                    selectedRegion={selectedRegion}
                    selectedId={mapPreviewItem?.id}
                    onSelectItem={(id) => setMapPreviewId(id)}
                  />
                </div>

                <aside className="atlas-inspector">
                  <div className="inspector-img-wrap">
                    <SafeImage
                      src={mapPreviewItem.image}
                      alt={mapPreviewItem.title}
                      item={mapPreviewItem}
                    />
                    <span className="inspector-badge">{mapPreviewItem.category}</span>
                  </div>
                  <div className="inspector-body">
                    <span className="inspector-meta">
                      {mapPreviewItem.state} • {mapPreviewItem.era}
                    </span>
                    <h3>{mapPreviewItem.title}</h3>
                    <p>{mapPreviewItem.description}</p>
                    <div className="inspector-pills">
                      {mapPreviewItem.highlights.map((h) => (
                        <span key={h}>{h}</span>
                      ))}
                    </div>
                    <div className="inspector-actions">
                      <button
                        type="button"
                        className="btn-dark"
                        onClick={() => setSelectedItemId(mapPreviewItem.id)}
                      >
                        Open Full Story <ArrowRight size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => openGuideWithPrompt(`Tell me about ${mapPreviewItem.title}`)}
                      >
                        <Sparkles size={14} /> Ask Guide
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </section>
        </>
      )}

      <main className="main-content" ref={catalogRef}>
        {activeTab !== 'compare' && (
          <section className="filter-bar">
            <div className="filter-group">
              <label htmlFor="region-select">Region</label>
              <select
                id="region-select"
                value={selectedRegionId}
                onChange={(e) => setSelectedRegionId(e.target.value)}
              >
                {REGIONS.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="period-select">Era</label>
              <select
                id="period-select"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
              >
                {PERIODS.map((period) => (
                  <option key={period} value={period}>
                    {period}
                  </option>
                ))}
              </select>
            </div>

            <div className="chip-scroll">
              <button
                type="button"
                className={`chip-btn ${selectedCategory === 'All' ? 'chip-btn--active' : ''}`}
                onClick={() => setSelectedCategory('All')}
              >
                All
              </button>
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`chip-btn ${selectedCategory === category ? 'chip-btn--active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'atlas' && (
          <section className="section-block">
            <div className="section-head">
              <div>
                <span className="section-kicker">LIVE GEOSPATIAL EXPLORER</span>
                <h2>India Heritage Atlas</h2>
              </div>
              <span>{filteredItems.length} mapped locations</span>
            </div>
            <div className="split-atlas split-atlas--tall">
              <div className="split-atlas-map">
                <IndiaMap
                  items={filteredItems}
                  selectedRegion={selectedRegion}
                  selectedId={mapPreviewItem?.id}
                  onSelectItem={(id) => {
                    setMapPreviewId(id);
                    setSelectedItemId(id);
                  }}
                />
              </div>
              <aside className="atlas-inspector">
                <div className="inspector-img-wrap">
                  <SafeImage
                    src={mapPreviewItem.image}
                    alt={mapPreviewItem.title}
                    item={mapPreviewItem}
                  />
                  <span className="inspector-badge">{mapPreviewItem.category}</span>
                </div>
                <div className="inspector-body">
                  <span className="inspector-meta">
                    {mapPreviewItem.state} • {mapPreviewItem.era}
                  </span>
                  <h3>{mapPreviewItem.title}</h3>
                  <p>{mapPreviewItem.description}</p>
                  <div className="inspector-actions">
                    <button
                      type="button"
                      className="btn-dark"
                      onClick={() => setSelectedItemId(mapPreviewItem.id)}
                    >
                      Open Dossier <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        )}

        {activeTab === 'network' && (
          <section className="section-block">
            <div className="section-head">
              <div>
                <span className="section-kicker">CULTURAL KNOWLEDGE GRAPH</span>
                <h2>Interconnected Heritage Network</h2>
              </div>
              <span>{filteredItems.length} connected nodes</span>
            </div>
            <p className="network-intro">
              Click any node to reveal its architectural, artistic, or geographic lineage across
              regions.
            </p>
            <NetworkGraph
              items={filteredItems}
              selectedId={selectedItemId}
              onSelectItem={setSelectedItemId}
            />
          </section>
        )}

        {activeTab === 'compare' && (
          <section className="section-block">
            <div className="section-head">
              <div>
                <span className="section-kicker">CULTURAL ANALYSIS STUDIO</span>
                <h2>Side-by-Side Heritage Comparison</h2>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={() =>
                  openGuideWithPrompt(
                    `Compare ${comparePair[0].title} and ${comparePair[1].title}`
                  )
                }
              >
                <Sparkles size={14} /> Ask Guide to Compare
              </button>
            </div>

            <div className="compare-selectors">
              <div className="compare-picker">
                <label htmlFor="compare-a">First Cultural Entry</label>
                <select
                  id="compare-a"
                  value={comparePair[0].id}
                  onChange={(e) => setCompareIds([e.target.value, comparePair[1].id])}
                >
                  {HERITAGE_ITEMS.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.title} ({i.state})
                    </option>
                  ))}
                </select>
              </div>
              <div className="compare-vs">VS</div>
              <div className="compare-picker">
                <label htmlFor="compare-b">Second Cultural Entry</label>
                <select
                  id="compare-b"
                  value={comparePair[1].id}
                  onChange={(e) => setCompareIds([comparePair[0].id, e.target.value])}
                >
                  {HERITAGE_ITEMS.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.title} ({i.state})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="compare-grid">
              {comparePair.map((entry) => (
                <article key={entry.id} className="compare-card">
                  <div className="compare-hero">
                    <SafeImage src={entry.image} alt={entry.title} item={entry} />
                    <span className="media-cat-badge">{entry.category}</span>
                  </div>
                  <div className="compare-body">
                    <h3>{entry.title}</h3>
                    <p className="compare-sub">
                      <MapPin size={13} /> {entry.state}, {entry.region} India
                    </p>
                    <p className="compare-desc">{entry.description}</p>
                    <dl className="compare-specs">
                      <div>
                        <dt>Period</dt>
                        <dd>{entry.period}</dd>
                      </div>
                      <div>
                        <dt>Historical Era</dt>
                        <dd>{entry.era}</dd>
                      </div>
                      <div>
                        <dt>Recognition</dt>
                        <dd>{entry.recognition || 'Curated Archive'}</dd>
                      </div>
                      <div>
                        <dt>Custodians</dt>
                        <dd>{entry.community || entry.state}</dd>
                      </div>
                      <div>
                        <dt>Key Highlights</dt>
                        <dd>{entry.highlights.join(' • ')}</dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      className="btn-dark"
                      onClick={() => setSelectedItemId(entry.id)}
                    >
                      Open Full Archive <ArrowRight size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeTab !== 'compare' && (
          <section className="section-block">
            <div className="section-head">
              <div>
                <span className="section-kicker">
                  {activeTab === 'saved' ? 'PERSONAL ARCHIVE' : 'CURATED CATALOG'}
                </span>
                <h2>
                  {activeTab === 'saved'
                    ? 'Your Saved Heritage Collection'
                    : 'Curated Heritage Collection'}
                </h2>
              </div>
              <div className="section-head-right">
                <span>{filteredItems.length} entries</span>
                {activeTab === 'saved' && savedIds.length > 0 && (
                  <button
                    type="button"
                    className="btn-clear-saved"
                    onClick={() => setSavedIds([])}
                  >
                    <Trash2 size={13} /> Clear all
                  </button>
                )}
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="empty-state">
                <BookOpen size={28} />
                <p>
                  {activeTab === 'saved'
                    ? 'No saved heritage entries yet. Bookmark any card to build your personal cultural collection.'
                    : 'No heritage records match your current search or filter combination.'}
                </p>
                <button
                  type="button"
                  className="btn-dark"
                  onClick={() =>
                    activeTab === 'saved' ? setActiveTab('explore') : resetFilters()
                  }
                >
                  {activeTab === 'saved' ? 'Explore Heritage' : 'Reset Filters'}
                </button>
              </div>
            ) : (
              <div className="editorial-grid">
                {filteredItems.map((item) => {
                  const isSaved = savedIds.includes(item.id);
                  const isCompared = compareIds.includes(item.id);
                  return (
                    <article
                      key={item.id}
                      className={`media-card ${
                        item.id === selectedItemId ? 'media-card--active' : ''
                      }`}
                      onClick={() => setSelectedItemId(item.id)}
                    >
                      <div className="media-card-img-wrap">
                        <SafeImage src={item.image} alt={item.title} item={item} />
                        <span className="media-cat-badge">{item.category}</span>
                        <div className="media-card-top-actions">
                          <button
                            type="button"
                            className={`media-icon-btn ${
                              isCompared ? 'media-icon-btn--gold' : ''
                            }`}
                            onClick={(e) => toggleCompare(item.id, e)}
                            title={isCompared ? 'Selected for compare' : 'Add to compare'}
                            aria-label="Toggle compare"
                          >
                            <Scale size={13} />
                          </button>
                          <button
                            type="button"
                            className={`media-icon-btn ${
                              isSaved ? 'media-icon-btn--saved' : ''
                            }`}
                            onClick={(e) => toggleSave(item.id, e)}
                            title={isSaved ? 'Saved' : 'Save story'}
                            aria-label="Toggle bookmark"
                          >
                            <Bookmark size={13} fill={isSaved ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </div>
                      <div className="media-card-body">
                        <span className="media-era">
                          {item.period} • {item.state}
                        </span>
                        <h4>{item.title}</h4>
                        <p>{item.shortDesc}</p>
                        <div className="media-card-foot">
                          <span className="media-loc">
                            <MapPin size={12} /> {item.region} India
                          </span>
                          <span className="media-cta">Read story →</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'explore' && (
          <section className="quiz-section">
            <div className="quiz-left">
              <span className="section-kicker">INTERACTIVE LEARNING</span>
              <h2>Test Your Indian Heritage IQ</h2>
              <p>
                Every question is grounded directly in the SanskritiX catalog—from Bastar's
                lost-wax bronze guilds to Konark's solar chariot wheels.
              </p>
              <div className="quiz-badges">
                <span>
                  <Award size={15} /> Score: {quizScore} / {QUIZ_QUESTIONS.length}
                </span>
                <span>
                  <Layers size={15} /> {QUIZ_QUESTIONS.length} Curated Questions
                </span>
              </div>
            </div>

            <div className="quiz-card">
              {quizFinished ? (
                <div className="quiz-done">
                  <span className="quiz-progress">Quiz Complete</span>
                  <h3>
                    You scored {quizScore} out of {QUIZ_QUESTIONS.length}
                  </h3>
                  <p>
                    {quizScore >= 4
                      ? 'Outstanding cultural literacy—you know India’s heritage inside out.'
                      : 'Great start! Explore the interactive Atlas and dossiers to discover more stories.'}
                  </p>
                  <button type="button" className="btn-dark" onClick={restartQuiz}>
                    <RotateCcw size={14} /> Try Again
                  </button>
                </div>
              ) : (
                <>
                  <span className="quiz-progress">
                    Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}
                  </span>
                  <h3>{currentQuestion.question}</h3>
                  <div className="quiz-options">
                    {currentQuestion.options.map((opt, idx) => {
                      const isCorrect = idx === currentQuestion.answerIndex;
                      const isChosen = idx === selectedAnswer;
                      let stateClass = '';
                      if (selectedAnswer !== null) {
                        if (isCorrect) stateClass = 'quiz-opt--correct';
                        else if (isChosen) stateClass = 'quiz-opt--wrong';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          className={`quiz-opt ${stateClass}`}
                          onClick={() => handleQuizPick(idx)}
                        >
                          <span>{opt}</span>
                          {selectedAnswer !== null && isCorrect && <Check size={15} />}
                        </button>
                      );
                    })}
                  </div>

                  {selectedAnswer !== null && (
                    <div className="quiz-feedback">
                      <p>{currentQuestion.explanation}</p>
                      <div className="quiz-feedback-actions">
                        <button
                          type="button"
                          className="text-link-btn"
                          onClick={() => setSelectedItemId(currentQuestion.itemId)}
                        >
                          Read full dossier →
                        </button>
                        <button type="button" className="btn-dark" onClick={nextQuizQuestion}>
                          {quizIndex + 1 >= QUIZ_QUESTIONS.length ? 'See Score' : 'Next Question'}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <img src="/logo.png" alt="SanskritiX" className="footer-logo" />
            <p>
              An interactive digital atlas connecting India's monuments, GI-tagged crafts,
              rituals, and living oral traditions. Built by Team DevLab (MATS University) for Smart
              India Hackathon 2026 — PS 26197.
            </p>
            <div className="footer-pill-row">
              <span>
                <Globe size={13} /> React + MapLibre + Knowledge Graph
              </span>
            </div>
          </div>

          <div className="footer-col">
            <h5>Navigate</h5>
            <button type="button" onClick={() => setActiveTab('explore')}>
              Home & Stories
            </button>
            <button type="button" onClick={() => setActiveTab('atlas')}>
              Interactive Atlas
            </button>
            <button type="button" onClick={() => setActiveTab('network')}>
              Knowledge Graph
            </button>
            <button type="button" onClick={() => setActiveTab('compare')}>
              Compare Studio
            </button>
            <button type="button" onClick={() => setActiveTab('saved')}>
              Saved Collection
            </button>
          </div>

          <div className="footer-col">
            <h5>Trusted References</h5>
            <a href="https://culture.gov.in/" target="_blank" rel="noreferrer">
              Ministry of Culture, India
            </a>
            <a href="https://www.sahapedia.org/" target="_blank" rel="noreferrer">
              Sahapedia Archive
            </a>
            <a href="https://ich.unesco.org/en" target="_blank" rel="noreferrer">
              UNESCO Intangible Heritage
            </a>
            <a href="https://asi.nic.in/" target="_blank" rel="noreferrer">
              Archaeological Survey of India
            </a>
            <a href="https://ipindia.gov.in/" target="_blank" rel="noreferrer">
              GI Registry India
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            Map tiles © OpenStreetMap contributors • Photography via Pexels • Client-side grounded
            prototype prepared for SIH 2026.
          </span>
        </div>
      </footer>

      {guideOpen && (
        <div className="guide-drawer-overlay" onClick={() => setGuideOpen(false)}>
          <div className="guide-drawer" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="guide-close-btn"
              onClick={() => setGuideOpen(false)}
              aria-label="Close Cultural Guide"
            >
              <X size={18} />
            </button>
            <CulturalGuide
              items={HERITAGE_ITEMS}
              initialPrompt={guidePrompt}
              onSelectItem={(id) => {
                setSelectedItemId(id);
                setGuideOpen(false);
              }}
            />
          </div>
        </div>
      )}

      <DetailDrawer
        item={selectedItem}
        allItems={HERITAGE_ITEMS}
        onClose={() => setSelectedItemId(null)}
        onSelectItem={setSelectedItemId}
        isSaved={selectedItem ? savedIds.includes(selectedItem.id) : false}
        onToggleSave={toggleSave}
        isCompared={selectedItem ? compareIds.includes(selectedItem.id) : false}
        onToggleCompare={toggleCompare}
        onAskGuide={(prompt) => {
          setSelectedItemId(null);
          openGuideWithPrompt(prompt);
        }}
      />
    </div>
  );
}