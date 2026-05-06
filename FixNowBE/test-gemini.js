const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function test() {
    const key = process.env.GEMINI_API_KEY;
    console.log("Key:", key ? "Exists" : "Missing");
    const genAI = new GoogleGenerativeAI(key);
    
    const models = ["gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-pro", "gemini-1.5-pro"];
    
    for (const m of models) {
        try {
            console.log("Testing:", m);
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("Hello");
            console.log(m, "WORKS! Response:", result.response.text().substring(0, 20));
        } catch (e) {
            console.log(m, "FAILED:", e.message);
        }
    }
}

test();
