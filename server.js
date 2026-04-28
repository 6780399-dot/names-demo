const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// API Key from environment (set in Railway environment variables)
const API_KEY = process.env.KIE_API_KEY || 'ad6d310eaf3637a2c4d41f7c836de85e';
const API_BASE = 'https://api.kie.ai/api/v1';

// In-memory history storage
let history = [];

app.use(express.json({ limit: '10mb' }));

// Serve static HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Create generation task
app.post('/api/createTask', async (req, res) => {
  try {
    const { prompt, aspect_ratio = '2:3', resolution = '1K', output_format = 'png' } = req.body;

    if (!prompt) {
      return res.status(400).json({ code: 400, msg: 'Prompt is required' });
    }

    const response = await fetch(`${API_BASE}/jobs/createTask`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: JSON.stringify({
        model: 'nano-banana-pro',
        input: {
          prompt,
          aspect_ratio,
          resolution,
          output_format
        }
      })
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ code: 500, msg: error.message });
  }
});

// Query task status
app.get('/api/recordInfo', async (req, res) => {
  try {
    const { taskId } = req.query;

    if (!taskId) {
      return res.status(400).json({ code: 400, msg: 'Task ID is required' });
    }

    const response = await fetch(`${API_BASE}/jobs/recordInfo?taskId=${taskId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Query status error:', error);
    res.status(500).json({ code: 500, msg: error.message });
  }
});

// Health check
app.get('/api/ping', (req, res) => {
  res.json({ code: 200, msg: 'ok' });
});

// Get history
app.get('/api/history', (req, res) => {
  res.json({ code: 200, data: history });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Using API Key: ${API_KEY.substring(0, 8)}...`);
});
