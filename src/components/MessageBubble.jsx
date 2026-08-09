function MessageBubble({ role, content }) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} px-4`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-blue-600 text-white"
            : "bg-neutral-800 text-neutral-100 border border-neutral-700"
        }`}
      >
        {content}
      </div>
    </div>
  );
}

export default MessageBubble;
