const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // serve frontend files

const PORT = 3001; // Use a different port to avoid conflicts

app.post('/api/generate', async (req, res) => {
    try {
        const { topic, purpose } = req.body;
        console.log(`\nGenerating questions for: Topic="${topic}", Purpose="${purpose}"`);

        let difficultyStr = "- Make it suitable for a Class 10 student";
        if (purpose === 'JEE/NEET') {
            difficultyStr = "- Make it extremely tough, suitable for Indian JEE Advanced or NEET competitive exams.";
        } else if (purpose === 'Target') {
            difficultyStr = "- Make it suitable for Class 12 board exams.";
        }

        const prompt = `Generate 20 questions on the topic: "${topic}". Rules:
- Start from very easy and go to very difficult
- Divide into 5 levels (4 questions each)
- Include: MCQs, Short answers, Conceptual questions
- Provide answers also
${difficultyStr}
- Return STRICTLY a valid JSON object with a single "levels" array containing objects with "level" (1 to 5), and "questions" (an array of objects containing "question", "type", "options" (if MCQ, else null), and "answer").`;

        const geminiKey = process.env.GEMINI_API_KEY;
        const grokKey = process.env.GROK_API_KEY;

        let data;
        if (grokKey) {
            console.log("Using Grok API...");
            const response = await fetch("https://api.x.ai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${grokKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "grok-beta", // or "grok-2" depending on availability in 2026
                    messages: [{ role: "user", content: prompt }],
                    response_format: { type: "json_object" }
                })
            });
            if (!response.ok) throw new Error(`Grok API error: ${await response.text()}`);
            const result = await response.json();
            data = { candidates: [{ content: { parts: [{ text: result.choices[0].message.content }] } }] };
        } else {
            console.log("Using Gemini API (gemini-2.5-flash)...");
            const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${geminiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: "application/json" }
                })
            });
            if (!response.ok) throw new Error(`Gemini API error: ${await response.text()}`);
            data = await response.json();
        }

        const output = data.candidates[0].content.parts[0].text;
        
        try {
            const questionsJson = JSON.parse(output);
            console.log('Successfully generated questions.');
            res.json({ success: true, data: questionsJson });
        } catch (parseError) {
            console.error('Error parsing JSON from API:', output);
            throw parseError;
        }

    } catch (error) {
        console.error('Error generating questions:', error.message);
        res.status(500).json({ success: false, error: 'Failed to generate questions. ' + error.message });
    }
});

app.listen(PORT, () => {
    console.log(`\n[FIXED SERVER] Version 2.5`);
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Make sure your frontend is calling this port!`);
});
