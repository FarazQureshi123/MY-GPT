


// const { GoogleGenerativeAI } = require("@google/generative-ai"); // Ensure correct package name

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); // Use stable model names

// async function generateResponse(content) {
//     try {
//         const result = await model.generateContent(content);
//         const response = await result.response;
//         return response.text();
//     } catch (error) {
//         if (error.status === 429) {
//             console.error("Rate limit exceeded. Try slowing down your requests.");
//             // Logic for a retry or a delay could go here
//         }
//         throw error;
//     }
// }

// module.exports = {
//     generateResponse
// }
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// Using 1.5-flash for maximum stability in production
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); 

/**
 * @param {string} content - The new user message
 * @param {Array} history - Array of previous messages in {role, parts} format
 */
async function generateResponse(content, history = []) {
    try {
        // 1. Start a chat session with the provided history
        const chat = model.startChat({
            history: history,
        });

        // 2. Use sendMessage to maintain the conversation thread
        const result = await chat.sendMessage(content);
        const response = await result.response;
        
        return response.text();
    } catch (error) {
        if (error.status === 429) {
            console.error("Rate limit exceeded. Check your API quota.");
        } else {
            console.error("Gemini AI Error:", error.message);
        }
        throw error;
    }
}

module.exports = {
    generateResponse
};