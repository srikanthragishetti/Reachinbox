import { createEmbedding } from './embeddings-placeholder'; // placeholder; implement using Gemini embeddings or other
import { searchCollection } from '../vector/qdrantClient';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

export async function suggestReply(emailText: string) {
  // 1) embed
  const vec = await createEmbedding(emailText);

  // 2) search qdrant
  const hits = await searchCollection(process.env.QDRANT_COLLECTION || 'product_knowledge', vec, 3);

  // 3) assemble context
  const contexts = hits.map(h => (h.payload && h.payload.text) ? h.payload.text : '').join('\n---\n');

  // 4) send to LLM (adapt to real Gemini SDK)
  const LLM_URL = process.env.LLM_API_URL!;
  const API_KEY = process.env.LLM_API_KEY!;
  const prompt = `System: You are a concise professional email assistant. Use ONLY the context below.\n\nContext:\n${contexts}\n\nEmail:\n${emailText}\n\nReply:`;
  const res = await fetch(LLM_URL, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, max_tokens: 300 })
  });
  const j = await res.json();
  return j.text || j.choices?.[0]?.text || JSON.stringify(j);
}
