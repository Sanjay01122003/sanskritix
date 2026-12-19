import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { GoogleGenAI } from '@google/genai';

function geminiGuidePlugin() {
  return {
    name: 'sanskritix-gemini-guide',
    configureServer(server) {
      server.middlewares.use('/api/guide', async (req, res, next) => {
        if (req.method !== 'POST') return next();

        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });

        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json');
          try {
            const env = loadEnv(server.config.mode, process.cwd(), '');
            const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY;

            if (!apiKey) {
              res.statusCode = 503;
              res.end(JSON.stringify({ error: 'GEMINI_API_KEY not configured' }));
              return;
            }

            const { question, catalog } = JSON.parse(body || '{}');
            if (!question) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Missing question' }));
              return;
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
              description: i.description,
            }));

            const ai = new GoogleGenAI({ apiKey });
            const response = await ai.models.generateContent({
              model: 'gemini-3.5-flash-lite',
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `You are the SanskritiX Cultural Guide for a curated Indian heritage atlas.

Follow these strict accuracy rules:
1. CATALOG FIRST: Whenever a question relates to any of the ${compactCatalog.length} entries below, answer primarily from the catalog JSON and include their exact "id" values in "citationIds".
2. BROADER INDIAN HERITAGE (SAFE HYBRID MODE): If the user asks a general Indian heritage, history, or geography question not covered by the catalog (for example, Diwali, national UNESCO counts, or a monument outside the list), you may answer briefly using well-established facts. Explicitly label that part as "Outside the 30-entry SanskritiX catalog:" and do NOT invent any "citationIds".
3. NO HALLUCINATION: If you are unsure of an exact number, date, or statistic, say so honestly instead of guessing. Do not answer completely unrelated topics (coding, weather, math, etc.)—politely redirect back to Indian heritage.
4. Keep answers concise (2–4 sentences), warm, and clear.

Return valid JSON in this exact shape:
{
  "text": "Your clear helpful answer here.",
  "citationIds": ["id-1", "id-2"]
}

Catalog (${compactCatalog.length} entries):
${JSON.stringify(compactCatalog)}

User Question: ${question}`,
                    },
                  ],
                },
              ],
              config: {
                responseMimeType: 'application/json',
                temperature: 0.2,
              },
            });

            const parsed = JSON.parse(response.text || '{}');
            const validIds = new Set(compactCatalog.map((i) => i.id));
            const safeCitations = Array.isArray(parsed.citationIds)
              ? parsed.citationIds.filter((id) => validIds.has(id))
              : [];

            res.statusCode = 200;
            res.end(
              JSON.stringify({
                text: parsed.text || response.text,
                citationIds: safeCitations,
              })
            );
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err?.message || 'Gemini request failed' }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), geminiGuidePlugin()],
});