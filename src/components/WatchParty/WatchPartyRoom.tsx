"use client";

import { useEffect, useRef, useState } from "react";
import Peer from "peerjs";
type MediaConnection = any;
import { getSocket } from "@/lib/socket";
import ChatPanel from "./ChatPanel";
import CallControls from "./CallControls";

// Feature 1: Watch party - real-time call while watching a video together.
//
// npm install peerjs socket.io-client
//
// How it works:
// - Everyone in the room joins a Socket.io room named after roomId (for
//   chat + presence + "who's in the call" signaling).
// - PeerJS (wraps WebRTC) handles the actual audio/video/screen-share
//   connections directly between browsers, using PeerJS's free public
//   broker server for peer discovery - no extra backend needed for the
//   media itself, only for coordinating who's who via socket.io.
// - Each participant calls every other participant they see join
//   (mesh topology - fine for small watch parties of a handful of people;
//   not meant to scale to dozens).

interface Participant {
  peerId: string;
  socketId: string;
  name: string;
}

export default function WatchPartyRoom({
  roomId,
  userName,
  videoElementRef, // pass the ref of your VideoPlayerCustom's <video> if you want synced playback later
}: {
  roomId: string;
  userName: string;
  videoElementRef?: React.RefObject<HTMLVideoElement>;
}) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [myPeerId, setMyPeerId] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);

  const peerRef = useRef<any>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideosRef = useRef<Record<string, HTMLVideoElement | null>>({});
  const activeCallsRef = useRef<Record<string, MediaConnection>>({});

  useEffect(() => {
    const socket = getSocket();
    const peer = new Peer(); // uses PeerJS's free public broker by default
    peerRef.current = peer;

    peer.on("open", async (id: string) => {
      setMyPeerId(id);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      socket.emit("join-room", { roomId, peerId: id, name: userName });

      // Answer incoming calls from other participants
    peer.on("call", (call: any) => {        call.answer(stream);
        call.on("stream", (remoteStream: MediaStream) => {
          attachRemoteStream(call.peer, remoteStream);
        });
        activeCallsRef.current[call.peer] = call;
      });
    });

    socket.on("room-participants", (list: Participant[]) => {
      setParticipants(list.filter((p) => p.peerId !== peer.id));
      // Call everyone already in the room
      list.forEach((p) => {
        if (p.peerId !== peer.id && localStreamRef.current) {
          callPeer(p.peerId);
        }
      });
    });

    socket.on("user-joined", (p: Participant) => {
      setParticipants((prev) => [...prev.filter((x) => x.peerId !== p.peerId), p]);
    });

    socket.on("user-left", ({ peerId }: { peerId: string }) => {
      setParticipants((prev) => prev.filter((p) => p.peerId !== peerId));
      activeCallsRef.current[peerId]?.close();
      delete activeCallsRef.current[peerId];
      delete remoteVideosRef.current[peerId];
    });

    return () => {
      socket.emit("leave-room", { roomId });
      socket.off("room-participants");
      socket.off("user-joined");
      socket.off("user-left");
      Object.values(activeCallsRef.current).forEach((c) => c.close());
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      peer.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  function callPeer(remotePeerId: string) {
    if (!peerRef.current || !localStreamRef.current) return;
    const call = peerRef.current.call(remotePeerId, localStreamRef.current);
    call.on("stream", (remoteStream:MediaStream) => attachRemoteStream(remotePeerId, remoteStream));
    activeCallsRef.current[remotePeerId] = call;
  }

  function attachRemoteStream(peerId: string, stream: MediaStream) {
    const el = remoteVideosRef.current[peerId];
    if (el) el.srcObject = stream;
  }

  // ----- Controls (Feature 1: mute, camera on/off, leave, participant list) -----

  const toggleMute = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = muted; // if currently muted, enabling turns it back on
      setMuted(!muted);
    }
  };

  const toggleCamera = () => {
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = cameraOff;
      setCameraOff(!cameraOff);
    }
  };

  // Screen share (optional per the brief, included here)
  const toggleScreenShare = async () => {
    if (!screenSharing) {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = screenStream.getVideoTracks()[0];

      Object.values(activeCallsRef.current).forEach((call) => {
        const sender = (call as any).peerConnection
          ?.getSenders()
          .find((s: RTCRtpSender) => s.track?.kind === "video");
        sender?.replaceTrack(screenTrack);
      });

      if (localVideoRef.current) localVideoRef.current.srcObject = screenStream;
      screenTrack.onended = () => toggleScreenShare(); // auto-revert when user stops sharing via browser UI
      setScreenSharing(true);
    } else {
      const camTrack = localStreamRef.current?.getVideoTracks()[0];
      Object.values(activeCallsRef.current).forEach((call) => {
        const sender = (call as any).peerConnection
          ?.getSenders()
          .find((s: RTCRtpSender) => s.track?.kind === "video");
        if (camTrack) sender?.replaceTrack(camTrack);
      });
      if (localVideoRef.current && localStreamRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }
      setScreenSharing(false);
    }
  };

  const leaveCall = () => {
    getSocket().emit("leave-room", { roomId });
    Object.values(activeCallsRef.current).forEach((c) => c.close());
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    peerRef.current?.destroy();
  };

  return (
    <div className="border rounded-lg p-3 bg-gray-50">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-sm">Watch Party ({participants.length + 1})</h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
        <video ref={localVideoRef} autoPlay muted playsInline className="w-full aspect-video bg-black rounded" />
        {participants.map((p) => (
          <video
            key={p.peerId}
            ref={(el) => {
              remoteVideosRef.current[p.peerId] = el;
            }}
            autoPlay
            playsInline
            className="w-full aspect-video bg-black rounded"
          />
        ))}
      </div>

      <CallControls
        muted={muted}
        cameraOff={cameraOff}
        screenSharing={screenSharing}
        onToggleMute={toggleMute}
        onToggleCamera={toggleCamera}
        onToggleScreenShare={toggleScreenShare}
        onLeave={leaveCall}
      />

      <div className="mt-3 text-xs text-gray-500">
        {participants.map((p) => p.name).join(", ") || "Waiting for others to join..."}
      </div>

      <ChatPanel roomId={roomId} userName={userName} />
    </div>
  );
}
