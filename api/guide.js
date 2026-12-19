export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured' });
    }

    const { question, catalog } = req.body || {};
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    const compactCatalog = (catalog || []).map((i) => ({
      id: i.id,
      title: i.title,
      state: i.state,
      region: i.region,
      category: i.category,
      period: i.period,
      era: i.era,
      highlights: i.highlights,
      shortDesc: i.shortDesc,
      description: i.description,
    }));

    const systemInstruction = `You are the SanskritiX Cultural Guide, an AI assistant grounded strictly on a 30-entry curated Indian heritage catalog.
Rules:
1. Answer using the provided catalog data first. Cite exact catalog titles when referencing them.
2. For broader Indian heritage questions outside the 30-entry catalog, label that part clearly with: "Outside the 30-entry SanskritiX catalog:" and do NOT invent catalog citations.
3. Politely refuse off-topic requests (coding, math, unrelated news) and redirect back to Indian heritage.
4. Keep answers concise, clear, and engaging.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Catalog:\n${JSON.stringify(compactCatalog)}\n\nUser Question: ${question}`,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: JSON.stringify(data) });
    }

    const answer =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'I could not generate a response right now.';

    return res.status(200).json({ answer });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}