
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.get('/', (req, res) => {
  res.json({
    name: 'NoVa AI',
    status: 'Backend is running'
  });
});

app.post('/chat', async (req, res) => {
  try {
    const message = req.body.message;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({
        error: 'Please provide a valid message.'
      });
    }

    if (message.length > 10000) {
      return res.status(400).json({
        error: 'Message is too long.'
      });
    }

    if (!GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'Gemini API key is not configured.'
      });
    }

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/interactions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': GEMINI_API_KEY
        },
        body: JSON.stringify({
          model: 'gemini-3.8-flash',
          input:
            'You are NoVa AI, a helpful personal AI assistant. ' +
            'Understand Roman Urdu, Urdu and English. ' +
            'Reply naturally in the language used by the user. ' +
            'Be accurate, friendly and helpful.\n\n' +
            'User: ' + message
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API error:', data);

      return res.status(response.status).json({
        error: 'Gemini AI request failed.'
      });
    }

    const outputStep = (data.steps || []).find(
      step => step.type === 'model_output'
    );

    const reply = (outputStep?.content || [])
      .filter(item => item.type === 'text')
      .map(item => item.text)
      .join('\n');

    if (!reply) {
      return res.status(502).json({
        error: 'No AI response received.'
      });
    }

    res.json({ reply });

  } catch (error) {
    console.error('Server error:', error);

    res.status(500).json({
      error: 'Internal server error.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`NoVa AI server running on port ${PORT}`);
});
