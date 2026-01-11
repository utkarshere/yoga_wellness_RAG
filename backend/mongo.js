import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI not found in environment variables");
}

const client = new MongoClient(uri);
let db;


export async function connectDB() {
  if (!db) {
    await client.connect();
    db = client.db("wellness_rag");
    console.log("MongoDB connected");
  }
  return db;
}


export async function logQuery(entry) {
  const database = await connectDB();
  const collection = database.collection("query_logs");

  await collection.insertOne({
    ...entry,
    createdAt: new Date()
  });
}
