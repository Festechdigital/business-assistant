// Put this file at: app/page.js
"use client";
import { useState } from "react";

const box = { width: "100%", boxSizing: "border-box", padding: 14, fontSize: 16, borderRadius: 12 };
const button = { ...box, border: 0, background: "#0B6B4F", color: "#fff", fontWeight: 700 };

export default function Home() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function write() {
    setBusy(true); setReply(""); setStatus("");
    try {
      const res = await fetch("/api/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (res.ok) setReply(data.reply);
      else setStatus(data.error);
    } catch {
      setStatus("No connection. Check your network and try again.");
    }
    setBusy(false);
  }

  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: 16, fontFamily: "system-ui" }}>
      <h1>Reply to your customer</h1>
      <textarea
        aria-label="Customer's message"
        placeholder="Paste the customer's message"
        rows={5} maxLength={1000} value={message}
        onChange={e => setMessage(e.target.value)}
        style={{ ...box, border: "2px solid #0B6B4F", marginBottom: 12 }}
      />
      <button onClick={write} disabled={busy || !message.trim()} style={{ ...button, opacity: busy || !message.trim() ? 0.6 : 1 }}>
        {busy ? "Writing..." : "Write reply"}
      </button>
      {status && <p role="alert">{status}</p>}
      {reply && (
        <section>
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{reply}</p>
          <button
            style={button}
            onClick={() => navigator.clipboard.writeText(reply).then(() => setStatus("Copied"), () => setStatus("Press and hold the reply to copy it."))}
          >
            Copy reply
          </button>
        </section>
      )}
    </main>
  );
}
