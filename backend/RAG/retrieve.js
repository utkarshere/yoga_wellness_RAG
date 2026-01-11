import fs from "fs";
import path from "path";
import OpenAI from "openai";
import cosineSimilarity from "cosine-similarity";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import config from "../config.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});


const vectorStorePath = path.join(__dirname, "../../vector_store/index.json");
const vectorStore = JSON.parse(fs.readFileSync(vectorStorePath, "utf-8"));


export async function retrieveRelevantChunks(query, topK = config.TOP_K) {
 
  const queryEmbeddingResponse = await openai.embeddings.create({
    model: config.EMBEDDING_MODEL,
    input: query
  });

  const queryEmbedding = queryEmbeddingResponse.data[0].embedding;

 
  const scoredChunks = vectorStore.map((item) => {
    const score = cosineSimilarity(queryEmbedding, item.embedding);
    return {
      score,
      text: item.text,
      metadata: item.metadata
    };
  });

 
  scoredChunks.sort((a, b) => b.score - a.score);

  
  return scoredChunks.slice(0, topK);
}
