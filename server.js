const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // serve frontend files

const PORT = 3000;

app.post('/api/generate', async (req, res) => {
    try {
        const { topic, purpose, standard, difficulty } = req.body;
        const studentClass = standard || 'Class 10';
        
        // Handle User Purpose Level
        let difficultyStr = `- Make it suitable for a student in Class/Standard: ${studentClass}`;
        if (purpose === 'JEE/NEET') {
            difficultyStr = `- Make it extremely tough, suitable for Indian JEE Advanced or NEET competitive exams for a student in ${studentClass}.`;
        } else if (purpose === 'Target') {
            difficultyStr = `- Make it suitable for target/board exams for a student in ${studentClass}.`;
        }
        
        // Handle Specific Difficulty User Setting
        let difficultyLevelsRules = "- Start from very easy and go to very difficult";
        if (difficulty === 'Medium') {
            difficultyLevelsRules = "- Start the difficulty level from Medium and go up to Hard.";
        } else if (difficulty === 'Hard') {
            difficultyLevelsRules = "- Make EVERY single question Hard. Do not include easy or medium questions.";
        } else if (difficulty === 'JEE/NEET') {
            difficultyLevelsRules = "- Generate JEE/NEET previous year question level toughness. These must be the toughest questions ever.";
        }

        const prompt = `Generate 20 of the most repeated and highly important questions on the topic/chapter: "${topic}". Rules:
- They must be the most frequently asked questions for exams in this chapter.
${difficultyLevelsRules}
- Divide into 5 levels (4 questions each)
- Include: MCQs, Short answers, Conceptual questions
- If the topic (e.g., Geometry, Triangles, Science) typically involves diagrams, include a mix of questions that require the student to draw/interpret a diagram, as well as questions without diagrams.
- Provide answers also
${difficultyStr}
- Return STRICTLY a valid JSON object with a single "levels" array containing objects with "level" (1 to 5), and "questions" (an array of objects containing "question", "type", "options" (if MCQ, else null), and "answer").`;

        const apiKey = process.env.OPENROUTER_API_KEY;
        const apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
        
        console.log(`Calling OpenRouter API: ${apiUrl}`);
        
        // Use native fetch
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'Student Helper Website'
            },
            body: JSON.stringify({
                model: 'google/gemini-2.5-flash',
                messages: [
                    { role: 'user', content: prompt }
                ],
                response_format: { type: 'json_object' },
                max_tokens: 4000
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API error: ${errorText}`);
        }

        const data = await response.json();
        const output = data.choices[0].message.content;
        
        const questionsJson = JSON.parse(output);

        res.json({ success: true, data: questionsJson });

    } catch (error) {
        console.error('Error generating questions:', error);
        res.status(500).json({ success: false, error: 'Failed to generate questions.' });
    }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
