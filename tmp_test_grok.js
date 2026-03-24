require('dotenv').config();

async function testGrok() {
    const apiKey = process.env.GROK_API_KEY;
    if (!apiKey) {
        console.error("GROK_API_KEY NOT FOUND!");
        return;
    }

    try {
        console.log("Testing Grok API...");
        const response = await fetch("https://api.x.ai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "grok-beta",
                messages: [{ role: "user", content: "Respond with 'Grok Success' if you can read this." }]
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`API error: ${errorText}`);
            process.exit(1);
        }

        const data = await response.json();
        console.log('Grok Response:', data.choices[0].message.content);
        console.log('Verification Successful!');
    } catch (error) {
        console.error('Test failed:', error);
        process.exit(1);
    }
}

testGrok();
