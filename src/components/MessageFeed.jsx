import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble.jsx";
import LoadingDots from "./LoadingDots.jsx";

function MessageFeed({ messages, loading }) {
  const bottomRef = useRef(null);

  // Every time messages change (or the AI starts/stops typing),
  // scroll down so the newest content is visible.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="flex-1 overflow-y-auto py-6 space-y-4">
      {messages.length === 0 && !loading && (
        <p className="text-center text-neutral-500 mt-10">
          Start the conversation by sending a message below.
        </p>
      )}

      {messages.map((message) => (
        <MessageBubble
          key={message._id || message.id}
          role={message.role}
          content={message.content}
        />
      ))}

      {loading && <LoadingDots />}

      {/* Invisible marker element we scroll into view */}
      <div ref={bottomRef} />
    </div>
  );
}

export default MessageFeed;
