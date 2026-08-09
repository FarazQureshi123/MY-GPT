import { useState } from "react";

function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState("");

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return; // don't send empty messages

    onSend(trimmed);
    setText(""); // clear input immediately for a snappy feel
  };

  const handleKeyDown = (e) => {
    // Enter sends, Shift+Enter makes a new line
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-neutral-800 p-4">
      <div className="flex items-end gap-2 bg-neutral-800 border border-neutral-700 rounded-xl px-3 py-2 focus-within:border-neutral-500 transition-colors">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message ChatGPT Clone..."
          rows={1}
          className="flex-1 bg-transparent resize-none outline-none text-neutral-100 placeholder-neutral-500 max-h-40"
        />
        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-500 disabled:bg-neutral-700 disabled:text-neutral-500 transition-colors"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default ChatInput;
