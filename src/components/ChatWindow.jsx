import { useEffect, useState } from "react";
import { getMessages } from "../services/api.js";
import { useSocket } from "../hooks/useSocket.js";
import MessageFeed from "./MessageFeed.jsx";
import ChatInput from "./ChatInput.jsx";

function ChatWindow({ chatId }) {
  const socket = useSocket();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load previous messages whenever the selected chat changes.
  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      return;
    }

    getMessages(chatId)
      .then((res) => {
        const mapped = res.data.messages.map((msg) => ({
          ...msg,
          role: msg.role === "model" ? "assistant" : msg.role,
        }));
        setMessages(mapped);
      })
      .catch((err) => console.error("Failed to load messages:", err));
  }, [chatId]);

  // Listen for AI responses and errors from the server.
  useEffect(() => {
    if (!socket) return;

    const handleAiResponse = (payload) => {
      setLoading(false);
      setMessages((prev) => [
        ...prev,
        { _id: Date.now().toString(), role: "assistant", content: payload.content },
      ]);
    };

    const handleError = (payload) => {
      setLoading(false);
      setError(payload.message || "Something went wrong.");
    };

    socket.on("ai-response", handleAiResponse);
    socket.on("error", handleError);

    // Remove these listeners when the component unmounts
    // or the socket instance changes.
    return () => {
      socket.off("ai-response", handleAiResponse);
      socket.off("error", handleError);
    };
  }, [socket]);

  // Auto-dismiss the error toast after a few seconds.
  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(""), 4000);
    return () => clearTimeout(timer);
  }, [error]);

  const handleSend = (content) => {
    if (!chatId || !socket) return;

    // 1. Optimistically show the user's message right away.
    setMessages((prev) => [...prev, { _id: Date.now().toString() + Math.random(), role: "user", content }]);
    setLoading(true);

    // 2. Ask the server for an AI reply.
    socket.emit("ai-message", { chat: chatId, content });
  };

  return (
    <div className="flex flex-col h-full">
      <header className="border-b border-neutral-800 px-6 py-4">
        <h1 className="text-neutral-100 font-medium">
          {chatId ? "Chat" : "Select or start a chat"}
        </h1>
      </header>

      <MessageFeed messages={messages} loading={loading} />

      {error && (
        <div className="mx-4 mb-2 rounded-lg bg-red-900/60 border border-red-700 text-red-100 text-sm px-4 py-2">
          {error}
        </div>
      )}

      <ChatInput onSend={handleSend} disabled={!chatId} />
    </div>
  );
}

export default ChatWindow;
