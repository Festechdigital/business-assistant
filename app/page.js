// Put this file at: app/page.js
"use client";
import { useEffect, useState } from "react";

const css = `
body{margin:0;background:#eef3f0;color:#10231c;font-family:system-ui,sans-serif}
header{background:#0b6b4f;color:#fff;padding:28px 16px 56px}
header div,main{max-width:520px;margin:0 auto}
h1{margin:0;font-size:28px}header p{margin:6px 0 0;opacity:.85}
main{padding:0 16px 32px;margin-top:-36px}
.card{background:#fff;border-radius:18px;padding:16px;margin-bottom:14px;border:1px solid #d8e4de}
summary,label{font-weight:700;display:block}summary{display:list-item;cursor:pointer}
textarea{width:100%;box-sizing:border-box;margin-top:10px;padding:12px;font:16px system-ui,sans-serif;border:1px solid #b9ccc3;border-radius:12px}
button{width:100%;margin-top:10px;padding:15px;border:0;border-radius:12px;background:#0b6b4f;color:#fff;font-size:16px;font-weight:700}
button:disabled{opacity:.5}
.reply{background:#dcf8c6;border-radius:4px 18px 18px 18px;padding:14px;white-space:pre-wrap;line-height:1.5}
`;

export default function Home() {
  const [business, setBusiness] = useState("");
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try { setBusiness(localStorage.getItem("business") || ""); } catch {}
  }, []);

  function saveBusiness(value) {
    setBusiness(value);
    try { localStorage.setItem("business", value); } catch {}
  }

  async function write() {
    setBusy(true); setReply(""); setStatus("");
    try {
      const res = await fetch("/api/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, business }),
      });
      const data = await res.json();
      if (res.ok) setReply(data.reply);
      else setStatus(data.error);
    } catch {
      setStatus("Could not get a reply. Check your network and try again.");
    }
    setBusy(false);
  }

  return (
    <>
      <style>{css}</style>
      <header><div>
        <h1>Reply to your customer</h1>
        <p>Paste their message, get an answer you can send.</p>
      </div></header>
      <main>
        <details className="card">
          <summary>Your business details</summary>
          <textarea
            aria-label="Your business details" rows={7} maxLength={3000} value={business}
            onChange={e => saveBusiness(e.target.value)}
            placeholder={"Business name:\nWhat you sell and prices:\nOpening hours:\nLocation:\nDelivery:"}
          />
          <small>Saved on this device as you type.</small>
        </details>
        <div className="card">
          <label htmlFor="msg">Customer's message</label>
          <textarea id="msg" rows={4} maxLength={1000} value={message} onChange={e => setMessage(e.target.value)} />
          <button onClick={write} disabled={busy || !message.trim()}>{busy ? "Writing..." : "Write reply"}</button>
        </div>
        {status && <p role="alert">{status}</p>}
        {reply && (
          <div className="card">
            <div className="reply">{reply}</div>
            <button onClick={() => navigator.clipboard.writeText(reply).then(() => setStatus("Copied"), () => setStatus("Press and hold the reply to copy it."))}>
              Copy reply
            </button>
          </div>
        )}
      </main>
    </>
  );
}
