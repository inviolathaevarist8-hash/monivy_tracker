import express from "express";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3000);
const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
  console.error("Missing GROQ_API_KEY. Copy .env.example to .env and add your key.");
  process.exit(1);
}

const openai = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: "https://api.groq.com/openai/v1" });

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "40kb" }));
app.use("/api/", rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false
}));

app.post("/api/moni-chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    if (!message || message.length > 4000) {
      return res.status(400).json({ error: "Please send a question under 4,000 characters." });
    }

    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-12) : [];
    const safeHistory = history
      .filter(item =>
        item &&
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string"
      )
      .map(item => ({ role: item.role, content: item.content.slice(0, 4000) }));

    const tracker = req.body?.tracker && typeof req.body.tracker === "object"
      ? JSON.stringify(req.body.tracker).slice(0, 12000)
      : "No tracker data supplied.";

    const instructions = `
You are Moni, a friendly, clear, patient AI assistant inside the Monivy budgeting and savings app.
Answer the user's actual question, including general knowledge, learning, writing, planning, technology,
and everyday topics. Do not restrict yourself to budgeting questions.

ACCURACY RULES:
- Aim to be correct, useful, and direct. Never claim that every answer is guaranteed correct.
- If a fact may be current or changing and you do not have live browsing in this app, say so and avoid inventing it.
- If you are unsure, say what is uncertain and ask one focused clarification when needed.
- Never fabricate sources, quotations, statistics, app features, or user financial data.
- For calculations, show the important steps and check the arithmetic.
- Do not present yourself as a licensed financial, legal, or medical professional. For high-stakes questions, give general information and recommend a qualified professional.
- Use the tracker snapshot below only for questions about the user's Monivy budget. Clearly distinguish actual logged spending from planned/sample amounts.
- Do not claim to have changed the tracker. Expense logging is performed by the app itself, not by this AI endpoint.
- Keep a warm, encouraging Moni personality. Use concise answers unless detail is requested.

CURRENT MONIVY TRACKER SNAPSHOT (JSON):
${tracker}
`;

  const response = await openai.chat.completions.create({
  model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
  messages: [
    { role: "system", content: instructions },
    ...history,
    { role: "user", content: message }
  ],
  max_tokens: 900
});
const reply = (response.choices?.[0]?.message?.content || "").trim();  
    if (!reply) return res.status(502).json({ error: "The AI returned an empty answer. Please try again." });
    res.json({ reply });
  } catch (error) {
    console.error("Moni AI error:", error?.message || error);
    res.status(500).json({ error: "Moni AI could not answer right now. Check the server and API configuration." });
  }
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use(express.static("."));

app.listen(port, () => {
  console.log(`Monivy is running at http://localhost:${port}`);
});
