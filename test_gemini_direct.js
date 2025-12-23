const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI("AIzaSyB7c8QGasqKP0WL5QNdhEF0fjpHpo-U2B8");

async function run() {
    const models = ["gemini-1.5-flash", "gemini-1.5-flash-001", "gemini-1.0-pro", "gemini-pro"];

    for (const modelName of models) {
        console.log(`Trying model: ${modelName}`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello");
            console.log(`✅ Success with ${modelName}:`, result.response.text());
            return;
        } catch (e) {
            console.log(`❌ Error with ${modelName}:`, e.message);
        }
    }
    console.log("All attempts failed.");
}

run();
