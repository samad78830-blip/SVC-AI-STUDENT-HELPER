require('dotenv').config();

async function findModel() {
    const models = ["grok-2", "grok-3", "grok-fast", "grok-latest", "grok-1.5-it"];
    const apiKey = process.env.GROK_API_KEY;

    for (const model of models) {
        try {
            console.log(`Testing model: ${model}...`);
            const response = await fetch("https://api.x.ai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: model,
                    messages: [{ role: "user", content: "Hi" }]
                })
            });
            if (response.ok) {
                console.log(`SUCCESS! Model ${model} works.`);
                process.exit(0);
            } else {
                const err = await response.json();
                console.log(`Failed ${model}: ${err.error.message || JSON.stringify(err)}`);
            }
        } catch (e) {
            console.log(`Error ${model}: ${e.message}`);
        }
    }
}

findModel();
