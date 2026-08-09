import { useEffect, useState } from "react";
import { getChats } from "../services/api.js";

function Sidebar({ selectedChatId, onSelectChat, onNewChat, refreshKey }) {
  const [chats, setChats] = useState([]);

  // Load the chat list on mount and when refreshKey changes (e.g. after new chat).
  useEffect(() => {
    getChats()
      .then((res) => setChats(res.data.chats))
      .catch((err) => console.error("Failed to load chats:", err));
  }, [refreshKey]);

  return (
    <aside className="w-64 shrink-0 bg-neutral-900 border-r border-neutral-800 flex flex-col h-full">
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full rounded-xl border border-neutral-700 px-3 py-2 text-sm text-neutral-100 hover:bg-neutral-800 transition-colors"
        >
          + New Chat
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 space-y-1">
        {chats.map((chat) => {
          const isSelected = chat._id === selectedChatId;

          return (
            <button
              key={chat._id}
              onClick={() => onSelectChat(chat._id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm truncate transition-colors ${
                isSelected
                  ? "bg-neutral-800 text-white"
                  : "text-neutral-300 hover:bg-neutral-800"
              }`}
            >
              {chat.title || "New conversation"}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
