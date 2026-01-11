import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

import { retrieveRelevantChunks } from "./RAG/retrieve.js";
import { safetyCheck } from "./safetycheck.js";
import { buildSystemPrompt } from "./systemprompt.js";
import { logQuery } from "./mongo.js";
import config from "./config.js";

dotenv.config();

const app = express();
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/ask", async (req, res) => {
  try {
    const { query, history = [] } = req.body;

    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "Query is required" });
    }

   
    const safetyResult = safetyCheck(query);
    
    const retrievedChunks = await retrieveRelevantChunks(query);
    
    const systemPrompt = buildSystemPrompt(
      retrievedChunks,
      safetyResult.isUnsafe
    );

    
    const completion = await openai.chat.completions.create({
      model: config.CHAT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: query }
      ],
      temperature: 0.3
    });

    const answer = completion.choices[0].message.content;

    await logQuery({
      query,
      isUnsafe: safetyResult.isUnsafe,
      unsafeReasons: safetyResult.reasons,
      sources: retrievedChunks.map(c => c.metadata.source),
      answer,
      historyLength: history.length
    });

    res.json({
      answer,
      isUnsafe: safetyResult.isUnsafe,
      warning: safetyResult.isUnsafe
        ? "This question involves a potentially sensitive health condition. Please consult a qualified yoga therapist or medical professional before acting on this information."
        : null,
      sources: retrievedChunks.map(c => c.metadata.source)
    });

  } catch (err) {
    console.error("Error in /ask:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`RAG backend running at http://localhost:${PORT}`);
});
