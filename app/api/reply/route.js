// Put this file at: app/api/reply/route.js
const MODEL = "gemini-3.8-flash";

// Change this to the real business details
const BUSINESS = `You write WhatsApp replies for a hair salon in Benin City.
Prices: knotless braids from ₦15,000.
Be warm, short and natural. Use plain Nigerian English, no pidgin.
Never invent prices, discounts or times. Write only the reply.`;

export async function POST(req) {
  const { message } = await req.json().catch(() => ({}));
  if (typeof message !== "string" || !message.trim() || message.length > 1000) {
    return Response.json({ error: "Paste a message under 1,000 characters." }, { status: 400 });
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: BUSINESS }] },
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
