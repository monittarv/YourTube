"use client";

import { useEffect, useState } from "react";
import axiosInstance from "@/lib/axiosinstance";
import { Download } from "lucide-react";

interface DownloadRecord {
  videoTitle: string;
  date: string;
  plan: string;
}

// Feature 2 frontend: Downloads section in user profile, and the
// download button to use on the watch page.
export function DownloadsSection({ userId }: { userId: string }) {
  const [downloads, setDownloads] = useState<DownloadRecord[]>([]);

  useEffect(() => {
    axiosInstance.get(`/download/history/${userId}`).then((res) => {
      setDownloads(res.data);
    });
  }, [userId]);

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-3">Downloads</h2>
      {downloads.length === 0 ? (
        <p className="text-sm text-gray-500">No downloads yet.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b">
              <th className="py-2">Video</th>
              <th className="py-2">Date</th>
              <th className="py-2">Plan</th>
            </tr>
          </thead>
          <tbody>
            {downloads.map((d, i) => (
              <tr key={i} className="border-b">
                <td className="py-2">{d.videoTitle}</td>
                <td className="py-2">{new Date(d.date).toLocaleDateString()}</td>
                <td className="py-2 capitalize">{d.plan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// Drop this button on your watch/[id] page.
export function DownloadButton({ userId, videoId }: { userId: string; videoId: string }) {
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  const handleDownload = async () => {
    setStatus("loading");
    try {
      const res = await axiosInstance.post("/download/request", { userId, videoId });
      const link = document.createElement("a");
      link.href = res.data.downloadUrl;
      link.download = "";
      link.click();
      setStatus("idle");
    } catch (err: any) {
      setStatus("error");
      alert(err?.response?.data?.error || "Download failed");
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={status === "loading"}
      className="flex items-center gap-2 text-sm px-3 py-1.5 border rounded-md hover:bg-gray-100 disabled:opacity-50"
    >
      <Download size={16} />
      {status === "loading" ? "Preparing..." : "Download"}
    </button>
  );
}
