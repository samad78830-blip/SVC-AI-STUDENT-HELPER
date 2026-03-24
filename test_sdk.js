require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function testModels() {
    const models = ["gemini-2.0-flash-lite", "gemini-2.0-flash", "gemini-2.5-flash"];
    for (const modelName of models) {
        try {
            console.log(`Testing model: ${modelName}...`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Respond with 'Success'.");
            const response = await result.response;
            console.log(`Model ${modelName} Success:`, response.text());
            return; // Stop if success
        } catch (error) {
            console.error(`Model ${modelName} failed:`, error.message || error);
        }
    }
    process.exit(1);
}

testModels();

