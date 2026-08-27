"use client";

import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axiosinstance";
import { formatDistanceToNow } from "date-fns";
import { ThumbsUp, ThumbsDown, Flag, Languages } from "lucide-react";

interface CommentType {
  _id: string;
  username: string;
  text: string;
  city?: string;
  showLocation: boolean;
  likes: string[];
  dislikes: string[];
  createdAt: string;
}

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "ta", label: "Tamil" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
];

export default function CommentSection({
  videoId,
  userId,
  username,
}: {
  videoId: string;
  userId: string;
  username: string;
}) {
  const [comments, setComments] = useState<CommentType[]>([]);
  const [text, setText] = useState("");
  const [showLocation, setShowLocation] = useState(false);
  const [error, setError] = useState("");
  const [translations, setTranslations] = useState<Record<string, string>>({});

  const loadComments = () => {
    axiosInstance.get(`/comment/video/${videoId}`).then((res) => setComments(res.data));
  };

  useEffect(() => {
    loadComments();
  }, [videoId]);

  const handlePost = async () => {
    setError("");
    try {
      await axiosInstance.post("/comment/add", {
        videoId,
        userId,
        username,
        text,
        showLocation,
      });
      setText("");
      loadComments();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Could not post comment");
    }
  };

  const react = async (id: string, type: "like" | "dislike") => {
    await axiosInstance.post(`/comment/${id}/${type}`, { userId });
    loadComments();
  };

  const report = async (id: string) => {
    await axiosInstance.post(`/comment/${id}/report`, { userId });
    alert("Comment reported for review.");
  };

  const translate = async (id: string, text: string, target: string) => {
    const { data } = await axiosInstance.post("/comment/translate", { text, target });
    setTranslations((prev) => ({ ...prev, [id]: data.translated }));
  };

  return (
    <div className="mt-6">
      <h3 className="font-semibold mb-3">{comments.length} Comments</h3>

      <div className="mb-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="w-full border rounded-md p-2 text-sm"
          rows={2}
        />
        <div className="flex items-center justify-between mt-1">
          <label className="flex items-center gap-1 text-xs text-gray-500">
            <input
              type="checkbox"
              checked={showLocation}
              onChange={(e) => setShowLocation(e.target.checked)}
            />
            Show my city publicly
          </label>
          <button
            onClick={handlePost}
            className="bg-red-600 text-white text-sm px-4 py-1.5 rounded-md"
          >
            Comment
          </button>
        </div>
        {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
      </div>

      <div className="space-y-4">
        {comments.map((c) => (
          <div key={c._id} className="border-b pb-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">{c.username}</span>
              {c.showLocation && c.city && (
                <span className="text-xs text-gray-400">· {c.city}</span>
              )}
              <span className="text-xs text-gray-400">
                {formatDistanceToNow(new Date(c.createdAt))} ago
              </span>
            </div>
            <p className="text-sm mt-1">{c.text}</p>
            {translations[c._id] && (
              <p className="text-sm mt-1 text-gray-500 italic">
                {translations[c._id]}
              </p>
            )}

            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
              <button onClick={() => react(c._id, "like")} className="flex items-center gap-1">
                <ThumbsUp size={14} /> {c.likes.length}
              </button>
              <button onClick={() => react(c._id, "dislike")} className="flex items-center gap-1">
                <ThumbsDown size={14} /> {c.dislikes.length}
              </button>
              <button onClick={() => report(c._id)} className="flex items-center gap-1">
                <Flag size={14} /> Report
              </button>
              <select
                onChange={(e) => e.target.value && translate(c._id, c.text, e.target.value)}
                className="flex items-center gap-1 border rounded text-xs"
                defaultValue=""
              >
                <option value="" disabled>
                  <Languages size={14} /> Translate
                </option>
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
