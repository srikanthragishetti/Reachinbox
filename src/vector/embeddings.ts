import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

export async function createEmbedding(text: string): Promise<number[]> {
  // call your embedding model (Gemini embeddings)
  const res = await fetch(`${process.env.LLM_API_URL}/embeddings`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${process.env.LLM_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: text })
  });
  const j = await res.json();
  return j.data[0].embedding; // adapt to your provider's response
}
