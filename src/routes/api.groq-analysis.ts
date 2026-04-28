import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/groq-analysis")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const payload = await request.json().catch(() => ({}));
        const GROQ_API_KEY = process.env.GROQ_API_KEY;

        if (!GROQ_API_KEY) {
          return Response.json({
            mode: "secure-key-required",
            summary: "Groq realtime analysis is ready, but the private GROQ_API_KEY must be stored securely before live inference can run.",
          });
        }

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: "You are an India EV logistics optimization engine. Return one concise operational insight." },
              { role: "user", content: JSON.stringify(payload).slice(0, 6000) },
            ],
            temperature: 0.2,
          }),
        });

        if (!response.ok) {
          const text = await response.text();
          return Response.json({ mode: "error", summary: `Groq API error ${response.status}: ${text}` }, { status: 502 });
        }

        const data = await response.json();
        return Response.json({ mode: "groq-live", summary: data.choices?.[0]?.message?.content ?? "Analysis completed." });
      },
    },
  },
});