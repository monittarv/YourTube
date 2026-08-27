"use client";

import { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";

interface ChatMsg {
  name: string;
  text: string;
  time: string;
}

export default function ChatPanel({ roomId, userName }: { roomId: string; userName: string }) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const socket = getSocket();
    const onMessage = (msg: ChatMsg) => setMessages((prev) => [...prev, msg]);
    socket.on("party-message", onMessage);
    return () => {
      socket.off("party-message", onMessage);
    };
  }, [roomId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    if (!text.trim()) return;
    const msg: ChatMsg = { name: userName, text, time: new Date().toLocaleTimeString() };
    getSocket().emit("party-message", { roomId, ...msg });
    setText("");
  };

  return (
    <div className="mt-3 border-t pt-2">
      <div className="h-32 overflow-y-auto text-xs space-y-1 mb-2">
        {messages.map((m, i) => (
          <div key={i}>
            <span className="font-semibold">{m.name}: </span>
            <span>{m.text}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Say something..."
          className="flex-1 border rounded px-2 py-1 text-xs"
        />
        <button onClick={send} className="text-xs px-3 py-1 bg-red-600 text-white rounded">
          Send
        </button>
      </div>
    </div>
  );
}
