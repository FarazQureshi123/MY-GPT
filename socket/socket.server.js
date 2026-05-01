// const { Server } = require("socket.io");
// const cookie = require("cookie");
// const jwt = require("jsonwebtoken");
// const userModel = require("../models/user.model");
// const aiService = require("../services/ai.service");
// const messageModel = require("../models/message.model");

// function initSocketServer(httpServer) {
//     const io = new Server(httpServer, {});

//     io.use(async (socket, next) => {
//         try {
//             const cookies = cookie.parse(socket.handshake.headers?.cookie || "");

//             if (!cookies.token) {
//                 return next(new Error("Authentication error: No token provided"));
//             }

//             const decoded = jwt.verify(cookies.token, process.env.JWT_SECRET);
//             const user = await userModel.findById(decoded.id);

//             if (!user) {
//                 return next(new Error("Authentication error: User not found"));
//             }

//             socket.user = user;
//             next();
//         } catch (err) {
//             next(new Error("Authentication error: Invalid token"));
//         }
//     });

//     io.on("connection", (socket) => {
//         socket.on("ai-message", async (messagepayload) => {
//             try {
//                 // 1. Save the new user message to DB
//                 await messageModel.create({
//                     chat: messagepayload.chat,
//                     user: socket.user._id,
//                     content: messagepayload.content,
//                     role: "user"
//                 });

//                 // 2. Fetch the last 15 messages (Short Memory)
//                 const rawHistory = await messageModel.find({ chat: messagepayload.chat })
//                     .sort({ createdAt: -1 })
//                     .limit(15)
//                     .lean();

//                 // 3. Reverse to get chronological order (oldest to newest)
//                 const chatHistory = rawHistory.reverse();

//                 // 4. Format for Gemini API
//                 const formattedHistory = chatHistory.map(item => ({
//                     role: item.role === "user" ? "user" : "model",
//                     parts: [{ text: item.content }]
//                 }));

//                 // 5. Separate the prompt from the history
//                 // pop() removes the last element (the user message we just saved)
//                 const lastMessage = formattedHistory.pop();
//                 const currentPrompt = lastMessage.parts[0].text;

//                 // 6. Get response from AI Service
//                 const aiResponseText = await aiService.generateResponse(currentPrompt, formattedHistory);

//                 // 7. Save AI response to DB
//                 await messageModel.create({
//                     chat: messagepayload.chat,
//                     user: socket.user._id,
//                     content: aiResponseText,
//                     role: "model"
//                 });

//                 // 8. Emit response to client
//                 socket.emit('ai-response', {
//                     content: aiResponseText,
//                     chat: messagepayload.chat
//                 });

//             } catch (error) {
//                 console.error("Socket Logic Error:", error);
//                 socket.emit('error', { message: "AI processing failed" });
//             }
//         });
//     });
// }

// module.exports = initSocketServer;


const { Server } = require("socket.io");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");
const aiService = require("../services/ai.service");
const messageModel = require("../models/message.model");

function initSocketServer(httpServer) {
    const io = new Server(httpServer, {
        cors: {
            origin: "*", 
            methods: ["GET", "POST"]
        }
    });

    io.use(async (socket, next) => {
        try {
            const cookies = cookie.parse(socket.handshake.headers?.cookie || "");
            if (!cookies.token) {
                return next(new Error("Authentication error: No token provided"));
            }
            const decoded = jwt.verify(cookies.token, process.env.JWT_SECRET);
            const user = await userModel.findById(decoded.id).select("-password");
            if (!user) {
                return next(new Error("Authentication error: User not found"));
            }
            socket.user = user;
            next();
        } catch (err) {
            next(new Error("Authentication error: Invalid token"));
        }
    });

    io.on("connection", (socket) => {
        console.log(`User connected: ${socket.user._id}`);

        socket.on("ai-message", async (messagepayload) => {
            try {
                // 1. Save the new user message to MongoDB
                await messageModel.create({
                    chat: messagepayload.chat,
                    user: socket.user._id,
                    content: messagepayload.content,
                    role: "user"
                });

                // 2. Fetch last 15 messages for context
                const rawHistory = await messageModel.find({ 
                    chat: messagepayload.chat 
                })
                .sort({ createdAt: -1 })
                .limit(15)
                .lean();

                // 3. Format history for Gemini { role, parts }
                const formattedHistory = rawHistory.reverse().map(item => ({
                    role: item.role === "user" ? "user" : "model",
                    parts: [{ text: item.content }]
                }));

                // 4. Separate current prompt from history
                const lastMessage = formattedHistory.pop();
                const currentPrompt = lastMessage.parts[0].text;

                // 5. Generate response (Passing prompt AND history)
                const aiResponseText = await aiService.generateResponse(currentPrompt, formattedHistory);

                // 6. Save the AI's response to MongoDB
                await messageModel.create({
                    chat: messagepayload.chat,
                    user: socket.user._id,
                    content: aiResponseText,
                    role: "model"
                });

                // 7. Emit back to the frontend
                socket.emit('ai-response', {
                    content: aiResponseText,
                    chat: messagepayload.chat
                });

            } catch (error) {
                console.error("Socket Logic Error:", error);
                socket.emit('error', { message: "Failed to process AI message." });
            }
        });

        socket.on("disconnect", () => {
            console.log("User disconnected");
        });
    });
}

module.exports = initSocketServer;