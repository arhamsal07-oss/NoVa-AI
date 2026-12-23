const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

// Home route
app.get('/', (req, res) => {
  res.json({
    name: 'NoVa AI',
    status: 'Online',
    message: 'NoVa AI server is running!'
  });
});

// AI chat route
app.post('/chat', async (req, res) => {
  try {
    const message = typeof req.body?.message === 'string'
      ? req.body.message.trim()
      : '';

    if (!message) {
      return res.status(400).json({
        error: 'Please enter a message.'
      });
    }

    if (message.length > 10000) {
      return res.status(400).json({
        error: 'Message is too long.'
      });
    }

    if (!API_KEY) {
      return res.status(500).json({
        error: 'Gemini API key is missing.'
      });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);

    let response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': API_KEY
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{
                text: `You are NoVa AI, an intelligent personal AI assistant.
You understand Roman Urdu, Urdu and English.
Reply in the user's language.
Be friendly, helpful and accurate.
Your name is NoVa AI.`
              }]
            },
            contents: [{
              role: 'user',
              parts: [{ text: message }]
            }]
          }),
          signal: controller.signal
        }
      );
    } finally {
      clearTimeout(timer);
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error('Gemini error:', response.status, JSON.stringify(data));
      return res.status(502).json({
        error: data?.error?.message || 'Gemini AI request failed.'
      });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || '')
      .join('')
      .trim();

    if (!reply) {
      return res.status(502).json({
        error: 'No AI response received.'
      });
    }

    return res.json({ reply });

  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({
      error: error?.name === 'AbortError'
        ? 'Gemini AI request timed out.'
        : 'Server connection failed.'
    });
  }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`NoVa AI running on port ${PORT} using model ${MODEL}`);
});
