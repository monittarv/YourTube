"use client";

import { Mic, MicOff, Video, VideoOff, ScreenShare, PhoneOff } from "lucide-react";

export default function CallControls({
  muted,
  cameraOff,
  screenSharing,
  onToggleMute,
  onToggleCamera,
  onToggleScreenShare,
  onLeave,
}: {
  muted: boolean;
  cameraOff: boolean;
  screenSharing: boolean;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onLeave: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onToggleMute}
        className={`p-2 rounded-full ${muted ? "bg-red-600 text-white" : "bg-gray-200"}`}
        title="Mute/Unmute"
      >
        {muted ? <MicOff size={16} /> : <Mic size={16} />}
      </button>
      <button
        onClick={onToggleCamera}
        className={`p-2 rounded-full ${cameraOff ? "bg-red-600 text-white" : "bg-gray-200"}`}
        title="Camera on/off"
      >
        {cameraOff ? <VideoOff size={16} /> : <Video size={16} />}
      </button>
      <button
        onClick={onToggleScreenShare}
        className={`p-2 rounded-full ${screenSharing ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        title="Share screen"
      >
        <ScreenShare size={16} />
      </button>
      <button
        onClick={onLeave}
        className="p-2 rounded-full bg-red-600 text-white ml-auto"
        title="Leave call"
      >
        <PhoneOff size={16} />
      </button>
    </div>
  );
}
