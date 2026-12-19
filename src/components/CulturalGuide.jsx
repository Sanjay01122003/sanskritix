import { useEffect, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';

const STARTER_PROMPTS = [
  'Tell me about Bastar Dhokra',
  'Compare Kathakali and Bihu',
  'Which heritage is in Chhattisgarh?',
  'Plan a 2-day Central India trail',
];

function buildGroundedReply(rawQuery, items) {
  const q = rawQuery.trim().toLowerCase();

  if (q.includes('compare')) {
    const matched = items.filter(
      (i) =>
        q.includes(i.title.toLowerCase().split(' ')[0]) ||
        q.includes(i.id.split('-')[0]) ||
        q.includes(i.state.toLowerCase())
    );
    if (matched.length >= 2) {
      const [a, b] = matched;
      return {
        text: `Comparing ${a.title} (${a.state}) and ${b.title} (${b.state}): ${a.title} is a ${a.period.toLowerCase()} ${a.category.toLowerCase()} entry from ${a.region} India (${a.era}), whereas ${b.title} represents ${b.category.toLowerCase()} from ${b.region} India (${b.era}). Click either entry below to inspect full details.`,
        citations: [a, b],
        source: 'offline',
      };
    }
  }

  if (q.includes('ancient') || q.includes('medieval') || q.includes('living')) {
    const periodKey = q.includes('ancient')
      ? 'Ancient'
      : q.includes('medieval')
      ? 'Medieval'
      : 'Living Tradition';
    const eraMatches = items.filter((i) => i.period === periodKey);
    return {
      text: `Found ${eraMatches.length} curated ${periodKey} entries in the SanskritiX catalog, including ${eraMatches
        .slice(0, 4)
        .map((i) => `${i.title} (${i.state})`)
        .join(', ')}.`,
      citations: eraMatches.slice(0, 4),
      source: 'offline',
    };
  }

  const direct = items.filter((item) => {
    const hay = `${item.title} ${item.state} ${item.region} ${item.category} ${item.shortDesc} ${item.highlights.join(' ')}`.toLowerCase();
    return q
      .split(/\s+/)
      .filter((w) => w.length > 2 && !['tell', 'about', 'what', 'which', 'where', 'heritage', 'india', 'show'].includes(w))
      .some((word) => hay.includes(word));
  });

  if (direct.length === 1) {
    const item = direct[0];
    return {
      text: `${item.title} (${item.state}, ${item.era}): ${item.description} Key highlights include ${item.highlights.join(', ')}.`,
      citations: [item],
      source: 'offline',
    };
  }

  if (direct.length > 1) {
    return {
      text: `I found ${direct.length} matching cultural entries grounded in our curated catalog: ${direct
        .slice(0, 4)
        .map((i) => `${i.title} (${i.state})`)
        .join(', ')}. Select any entry below to open its full archival dossier.`,
      citations: direct.slice(0, 4),
      source: 'offline',
    };
  }

  return {
    text: `I can answer questions grounded in the ${items.length} curated SanskritiX entries—try asking about Chhattisgarh, Odisha, Konark, Bastar Dhokra, Pandavani, Ancient monuments, or comparing two traditions.`,
    citations: [],
    source: 'offline',
  };
}

export default function CulturalGuide({ items, onSelectItem, initialPrompt }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('auto'); // 'live' | 'offline' | 'auto'
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Namaste! I am the SanskritiX Cultural Guide grounded on all ${items.length} curated heritage entries. Ask about any monument, craft, state, era, comparison, or mini trail.`,
      citations: [],
    },
  ]);

  const askQuestion = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, catalog: items }),
      });

      if (!res.ok) throw new Error('Fallback to local catalog');
      const data = await res.json();

      const citations = (data.citationIds || [])
        .map((id) => items.find((i) => i.id === id))
        .filter(Boolean);

      setMode('live');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.answer || data.text || '',
          citations,
        },
      ]);
    } catch {
      const reply = buildGroundedReply(trimmed, items);
      setMode('offline');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: reply.text,
          citations: reply.citations,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPrompt) {
      askQuestion(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const handleSubmit = (e) => {
    e.preventDefault();
    askQuestion(input);
  };

  const pillLabel =
    mode === 'live'
      ? 'Live Gemini + Grounded'
      : mode === 'offline'
      ? 'Offline Catalog Fallback'
      : 'Hybrid AI + Offline Fallback';

  return (
    <div className="guide-panel">
      <div className="guide-head">
        <div className="guide-title">
          <Sparkles size={17} />
          <h3>Ask SanskritiX Guide</h3>
        </div>
        <span className="guide-pill">{pillLabel}</span>
      </div>

      <div className="guide-starters">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="starter-chip"
            onClick={() => askQuestion(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="guide-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`guide-msg guide-msg--${msg.role}`}>
            <p>{msg.text}</p>
            {msg.citations?.length > 0 && (
              <div className="guide-citations">
                {msg.citations.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="citation-btn"
                    onClick={() => onSelectItem(item.id)}
                  >
                    Open {item.title} →
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="guide-msg guide-msg--assistant">
            <p>Thinking with SanskritiX catalog...</p>
          </div>
        )}
      </div>

      <form className="guide-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Bastar, Konark, Compare Kathakali and Bihu..."
          disabled={loading}
        />
        <button type="submit" aria-label="Send question" disabled={loading}>
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}
