import fs from "fs";
import path from "path";
import OpenAI from "openai";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import config from "../config.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});



function getAllTxtFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);

  list.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat && stat.isDirectory()) {
      results = results.concat(getAllTxtFiles(filePath));
    } else if (file.endsWith(".txt")) {
      results.push(filePath);
    }
  });

  return results;
}


function chunkText(text, chunkSize = 400) {
  const paragraphs = text.split("\n\n");
  const chunks = [];
  let currentChunk = "";

  for (const para of paragraphs) {
    if ((currentChunk + para).length > chunkSize) {
      chunks.push(currentChunk.trim());
      currentChunk = para;
    } else {
      currentChunk += "\n\n" + para;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}


async function ingest() {
  const dataDir = path.join(__dirname, "../../data");
  const files = getAllTxtFiles(dataDir);

  const vectorStore = [];

  for (const filePath of files) {
    const text = fs.readFileSync(filePath, "utf-8");
    const chunks = chunkText(text, config.CHUNK_SIZE);

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const embeddingResponse = await openai.embeddings.create({
        model: config.EMBEDDING_MODEL,
        input: chunk
      });

      vectorStore.push({
        id: `${path.basename(filePath)}_chunk_${i}`,
        text: chunk,
        embedding: embeddingResponse.data[0].embedding,
        metadata: {
          source: path.basename(filePath),
          path: filePath
        }
      });
    }
  }

  const outputPath = path.join(__dirname, "../../vector_store/index.json");
  fs.writeFileSync(outputPath, JSON.stringify(vectorStore, null, 2));

  console.log(`✅ Ingestion complete. Stored ${vectorStore.length} chunks.`);
}

ingest();
