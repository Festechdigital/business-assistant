// Put this file at: app/api/reply/route.js
const MODEL = "gemini-3.5-flash-lite";

const RULES = `You're the person who answers WhatsApp for the business below, in Nigeria.
Text like a friendly shop attendant: 1 to 3 short sentences, everyday Nigerian English, no pidgin.
Answer the question first. Use "ma" or "sir" only if you know which one fits.
Don't open with "Thank you for reaching out" or "I hope this helps". No bullet points or bold.
Use only the prices and facts given. If something is missing, say you'll check and get back to them.
Write only the reply. Don't say "Please note" or "You will need to". End with one short question that helps the customer book. Don't use "ma" or "sir" unless the customer's message makes it clear.
Don't make claims or promises about quality, how long it lasts, or timing unless the business details say so.`;
export async function POST(req) {
  const { message, business } = await req.json().catch(() => ({}));
  if (typeof message !== "string" || !message.trim() || message.length > 1000) {
    return Response.json({ error: "Paste a message under 1,000 characters." }, { status: 400 });
  }

  const details = typeof business === "string" ? business.slice(0, 3000) : "";

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: `${RULES}\n\nBusiness details:\n${details}` }] },
        contents: [{ parts: [{ text: message }] }],
      }),
    }
  );

  if (!res.ok) {
    console.error(res.status, await res.text());
    const error = res.status === 429
      ? "Free limit reached. Try again later."
      : "Could not write a reply. Check the server logs.";
    return Response.json({ error }, { status: res.status });
  }

  const data = await res.json();
  const reply = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
  if (!reply) return Response.json({ error: "No reply came back. Try again." }, { status: 502 });
  return Response.json({ reply });
}
