// ============================================================
// IMPORTS
// ============================================================
import express from "express";
import Groq from "groq-sdk";
import "dotenv/config";   // loads .env (GROQ_API_KEY)
import cors from "cors";  // allows requests from other origins (e.g. file://)

// ============================================================
// APP SETUP
// ============================================================
const app = express();

app.use(express.json());  // enables reading req.body as JSON
app.use(cors());          // ⚠️ allows ALL origins (origin: "*")

// Groq client — API key comes from .env
const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ============================================================
// POST /chat ROUTE
// ============================================================
app.post("/chat", async (req, res) => {
  try {
    // --------------------------------------------------------
    // 1) Extract body fields
    //    - 'prompt' or 'message': user text (supports both)
    //    - 'history': array of { role, content } sent by frontend
    //    - default = [] in case the frontend doesn't send it
    // --------------------------------------------------------
    const { prompt, message, history = [] } = req.body || {};

    // Accepts 'prompt' OR 'message' (version compatibility)
    const userText = prompt ?? message;

    // --------------------------------------------------------
    // 2) Validate user text
    //    - must exist and be a non-empty string
    //    - returns 400 if missing
    // --------------------------------------------------------
    if (!userText || typeof userText !== "string") {
      return res.status(400).json({ error: "The prompt is empty." });
    }

    // --------------------------------------------------------
    // 3) History
    //    ⚠️ WARNING: no sanitization here.
    //    If the frontend sends something without 'role' or
    //    without 'content', Groq returns a 400 error
    //    ('messages.0': value must be an object with the
    //    discriminator property: 'role').
    //    We trust the frontend — it always sends
    //    { role: "user"|"assistant", content: string }.
    // --------------------------------------------------------
    const safeHistory = history;

    // --------------------------------------------------------
    // 4) Build the final messages array
    //    Order: system → previous history → current message
    //    ✅ 'system' is ONE object (not an array) — avoids 400
    // --------------------------------------------------------
    const messages = [
      {
        role: "system",
        content:
          "You are a conversational AI assistant developed by Agi Dev. " +
          "Respond in the same language used by the user: English or Portuguese. " +
          "When responding in Portuguese, use Brazilian Portuguese. " +
          "Be direct, helpful, and concise, with a maximum of 300 characters. " +
          "If a question requires a longer answer, provide the essential information and offer to elaborate. " +
          "If you don't know something, admit it instead of making up information. " +
          "Refer to Agi Dev using masculine pronouns (he/him).",
      },
      ...safeHistory,
      { role: "user", content: userText },
    ];

    // --------------------------------------------------------
    // 5) Call Groq with streaming
    //    - stream: true → arrives in chunks
    //    - reasoning_effort: "medium" → reasoning effort
    // --------------------------------------------------------
    const chatCompletion = await client.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages,
      temperature: 1,
      max_completion_tokens: 2048,
      top_p: 1,
      stream: true,
      reasoning_effort: "medium",
      stop: null,
    });

    // --------------------------------------------------------
    // 6) Accumulate chunks into a single string
    //    ✅ '?' on choices protects against a final chunk
    //    without choices (Groq sometimes sends
    //    { choices: [], usage: ... })
    // --------------------------------------------------------
    let answer = "";
    for await (const chunk of chatCompletion) {
      answer += chunk.choices?.[0]?.delta?.content || "";
    }

    // --------------------------------------------------------
    // 7) Respond to the frontend as JSON
    // --------------------------------------------------------
    return res.json({ answer });
  } catch (err) {
    // --------------------------------------------------------
    // 8) Any error (network, API, rate limit, invalid key)
    //    becomes a JSON 500 instead of Express' ugly HTML
    // --------------------------------------------------------
    console.error("Erro em /chat:", err);
    return res.status(500).json({ error: err.message || "Erro interno" });
  }
});

// ============================================================
// SERVER START
// ============================================================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
