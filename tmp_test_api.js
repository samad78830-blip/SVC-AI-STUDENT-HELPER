require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
const model = 'gemini-2.0-flash-lite';

async function testApi() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "Respond with 'Success' if you can read this." }] }]
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`API error: ${errorText}`);
            process.exit(1);
        }

        const data = await response.json();
        console.log('API Response:', JSON.stringify(data, null, 2));
        console.log('Verification Successful!');
    } catch (error) {
        console.error('Test failed:', error);
        process.exit(1);
    }
}

testApi();
