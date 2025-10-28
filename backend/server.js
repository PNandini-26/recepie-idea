// Simple Express backend: proxies TheMealDB and Gemini requests.

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const dotenv = require('dotenv');
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const GEMINI_KEY = 'AIzaSyDzHMeTyJzlJNQqBua4nmAxoPrhrMWy2n0';

if (!GEMINI_KEY) {
  console.warn('WARNING: GEMINI_API_KEY not set — LLM endpoints will fail.');
}

// ----------- MEAL SEARCH (FILTER BY INGREDIENT) ------------
app.get('/api/meals/search', async (req, res) => {
  try {
    const { ingredients } = req.query;
    if (!ingredients) return res.status(400).json({ error: 'Missing ingredients query param' });

    const list = ingredients.split(',').map(s => s.trim());
    const fetches = list.map(i =>
      axios.get(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${i}`)
        .then(r => r.data.meals || [])
        .catch(() => [])
    );

    const results = await Promise.all(fetches);
    if (results.length === 1) return res.json({ meals: results[0] });

    const idSets = results.map(arr => new Set(arr.map(m => m.idMeal)));
    const common = results[0].filter(m => idSets.every(s => s.has(m.idMeal)));

    res.json({ meals: common });
  } catch (err) {
    console.error('Meal search error', err.message);
    res.status(500).json({ error: 'Meal search failed' });
  }
});

// ----------- FULL MEAL DETAILS BY ID ------------
app.get('/api/meals/lookup', async (req, res) => {
  try {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'Missing id' });

    const r = await axios.get(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    res.json({ meal: r.data?.meals?.[0] || null });
  } catch (err) {
    console.error('Meal lookup error', err.message);
    res.status(500).json({ error: 'Meal lookup failed' });
  }
});

// ----------- GEMINI LLM ENDPOINT ------------
app.post('/api/llm', async (req, res) => {
  try {
    const { prompt, max_tokens = 400 } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Missing prompt' });
    if (!GEMINI_KEY) return res.status(500).json({ error: 'Gemini API key not configured on server' });

    const payload = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: max_tokens, temperature: 0.7 }
    };

    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      payload,
      { headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_KEY } }
    );

    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    res.json({ text });

  } catch (err) {
    console.error('Gemini LLM error', err.response?.data || err.message);
    res.status(500).json({ error: 'LLM error', details: err.response?.data || err.message });
  }
});

// ----------- HEALTH CHECK ------------
app.get('/api/ping', (req, res) => res.json({ ok: true }));

// ----------- START SERVER ------------
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
