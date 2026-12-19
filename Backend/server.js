
import express from 'express';
import cors from 'cors';
import 'dotenv/config';

const app = express();

const PORT = process.env.PORT || 5000;
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.2';

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get('/', (req, res) => {
    res.send('SigmaGPT Backend is running!');
});

// Chat route
app.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;

        // Validate input
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Please enter a valid message'
            });
        }

        // Send request to Ollama
        const response = await fetch(`${OLLAMA_URL}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: OLLAMA_MODEL,
                prompt: message,
                stream: false
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ollama Error: ${errorText}`);
        }

        const data = await response.json();

        // Send AI response
        res.json({
            success: true,
            reply: data.response
        });

    } catch (error) {
        console.error('Chat Error:', error.message);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`SigmaGPT Backend running on port ${PORT}`);
    console.log(`Using Ollama model: ${OLLAMA_MODEL}`);
});