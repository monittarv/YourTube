// frontend/lib/socket.ts
// Feature 1: shared Socket.io client for watch-party signaling + chat.
//
// npm install socket.io-client

import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000", {
      transports: ["websocket"],
    });
  }
  return socket;
}
