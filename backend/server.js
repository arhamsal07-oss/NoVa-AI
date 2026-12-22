
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = 'gemini-3.8-flash';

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
    const message = req.body.message;

    if (!message || typeof message !== 'string') {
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

    const response = await fetch(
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
        signal: AbortSignal.timeout(60000)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini error:', data);

      return res.status(502).json({
        error: 'Gemini AI request failed.'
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
    console.error('Server error:', error.message);

    return res.status(500).json({
      error: 'Server connection failed.'
    });
  }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`NoVa AI running on port ${PORT}`);
});
