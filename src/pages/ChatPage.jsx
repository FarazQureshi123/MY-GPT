import { useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import { createChat } from "../services/api.js";

function ChatPage() {
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleNewChat = async () => {
    try {
      const res = await createChat("New conversation");
      setSelectedChatId(res.data.chat._id);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("Failed to create chat:", err);
    }
  };

  return (
    <div className="flex h-screen bg-neutral-950">
      <Sidebar
        selectedChatId={selectedChatId}
        onSelectChat={setSelectedChatId}
        onNewChat={handleNewChat}
        refreshKey={refreshKey}
      />
      <main className="flex-1 flex flex-col">
        <ChatWindow chatId={selectedChatId} />
      </main>
    </div>
  );
}

export default ChatPage;
