import fetch from 'node-fetch';
import dotenv from 'dotenv';
import { EmailDocument } from '../types';
import { updateCategoryInEs } from '../es/esUpdater';
dotenv.config();

const LLM_URL = process.env.LLM_API_URL || '';
const API_KEY = process.env.LLM_API_KEY || '';

export async function classifyEmail(doc: EmailDocument) {
  // Replace this with your real Gemini SDK call. This is a simple fallback.
  try {
    if (!LLM_URL || !API_KEY) {
      // simple heuristic classifier for local testing
      const text = `${doc.subject} ${doc.body}`.toLowerCase();
      if (text.includes('meeting')) return await doUpdate(doc, 'Meeting Booked');
      if (text.includes('unsubscribe') || text.includes('spam')) return await doUpdate(doc, 'Spam');
      if (text.includes('out of office') || text.includes('away')) return await doUpdate(doc, 'Out of Office');
      if (text.includes('interested')) return await doUpdate(doc, 'Interested');
      return await doUpdate(doc, 'Not Interested');
    }

    const resp = await fetch(LLM_URL, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: `Classify into Interested|Meeting Booked|Not Interested|Spam|Out of Office\n\n${doc.subject}\n\n${doc.body}` })
    });
    const txt = await resp.text();
    // primitive parse
    let category = /Interested|Meeting Booked|Not Interested|Spam|Out of Office/i.exec(txt)?.[0] || 'Uncategorized';
    return await doUpdate(doc, category as EmailDocument['aiCategory']);
  } catch (err) {
    console.error('Classifier error', err);
    return await doUpdate(doc, 'Uncategorized');
  }
}

async function doUpdate(doc: EmailDocument, cat: string) {
  await updateCategoryInEs(doc.id, cat);
  return cat;
}
