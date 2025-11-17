// server.js
require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch'); // If using Node 18+, you can use global fetch
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// =========================
// AI PROXY ROUTE
// =========================
app.post('/ai', async (req, res) => {
  const userMessage = req.body.message;
  if (!userMessage) return res.status(400).json({ reply: "No message provided" });

  try {
    // Replace below with your preferred AI API
    // Example: OpenAI API call
    const apiKey = process.env.AI_API_KEY;
    const apiUrl = 'https://api.openai.com/v1/chat/completions'; // Or Gemini endpoint
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini', // or whichever model you have access to
        messages: [{ role: 'user', content: userMessage }]
      })
    });

    const data = await response.json();
    const aiReply = data.choices?.[0]?.message?.content || "No reply from AI";

    res.json({ reply: aiReply });
  } catch (err) {
    console.error('AI proxy error:', err);
    res.status(500).json({ reply: "Error contacting AI API" });
  }
});

// =========================
// START SERVER
// =========================
app.listen(PORT, () => {
  console.log(`AI proxy server running on port ${PORT}`);
});
