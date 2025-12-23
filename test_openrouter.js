// Native fetch check

async function testOpenRouter() {
    const apiKey = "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";

    console.log("Testing OpenRouter Key...");

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": "google/gemini-2.0-flash-exp:free", // Common free model
                "messages": [
                    { "role": "user", "content": "Hello, say this is working!" }
                ]
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error(`Error ${response.status}: ${errText}`);
            return;
        }

        const data = await response.json();
        console.log("Success! Response from OpenRouter:", JSON.stringify(data, null, 2));

    } catch (error) {
        console.error("Network Error:", error);
    }
}

testOpenRouter();
