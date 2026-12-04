### 1. Instalar Dependencias

npm init -y
npm install express groq-sdk dotenv
npm install nodemon
npm install cors

### 2. Criar `app.js`

```javascript
import express from "express";
import Groq from "groq-sdk";
import "dotenv/config";

const app = express();
app.use(express.json());

// GROQ_API_KEY deve estar no .env (ou variável de ambiente)
const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Campo 'message' é obrigatório." });
    }

    // Chama a API da Groq com streaming
    const stream = await client.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: message }],
      temperature: 1,
      max_completion_tokens: 2048,
      top_p: 1,
      reasoning_effort: "medium",
      stream: true,
      stop: null,
    });

    // Concatena todos os chunks em uma única string
    let answer = "";
    for await (const chunk of stream) {
      answer += chunk.choices?.[0]?.delta?.content || "";
    }

    return res.json({ answer });
  } catch (err) {
    console.error("Erro em /chat:", err);
    return res.status(500).json({ error: err.message || "Erro interno" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
```
