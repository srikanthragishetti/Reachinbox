import cors from "cors";
 // allow all origins (fine for local dev)


import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { startImap } from '../imap/imapSync';
import { searchEmails } from '../es/searchPlaceholder';
dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// placeholders: implement searchEmails in src/es/searchPlaceholder.ts
app.get('/api/emails/search', async (req, res) => {
  const q = String(req.query.q || '');
  // searchEmails should use ES multi_match with filters
  const results = await searchEmails(q, String(req.query.account || ''), String(req.query.folder || ''), Number(req.query.from || 0), Number(req.query.size || 20));
  res.json(results);
});

app.post('/api/emails/:id/suggest-reply', async (req, res) => {
  // call RAG suggestReply (placeholder)
  res.json({ suggestion: 'This is a placeholder suggestion. Implement embeddings & LLM.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`API listening on ${PORT}`);
  // start IMAP only if env contains IMAP creds
  if (process.env.IMAP_HOST && process.env.IMAP_USER) {
    startImap().catch(e => console.error('IMAP start error', e));
  }
});
