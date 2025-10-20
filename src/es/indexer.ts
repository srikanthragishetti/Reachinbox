import { Client } from '@elastic/elasticsearch';
import dotenv from 'dotenv';
import { EmailDocument } from '../types';
dotenv.config();

const ES_NODE = process.env.ES_NODE || 'http://localhost:9200';
const ES_INDEX = process.env.ES_INDEX || 'emails';

const client = new Client({ node: ES_NODE });

export async function ensureIndex() {
  const exists = await client.indices.exists({ index: ES_INDEX });
  if (!exists.body) {
    await client.indices.create({
      index: ES_INDEX,
      body: {
        mappings: {
          properties: {
            subject: { type: 'text' },
            body: { type: 'text' },
            accountId: { type: 'keyword' },
            folder: { type: 'keyword' },
            date: { type: 'date' },
            aiCategory: { type: 'keyword' },
            indexedAt: { type: 'date' }
          }
        }
      }
    });
    console.log('Elasticsearch index created:', ES_INDEX);
  }
}

export async function indexEmail(doc: EmailDocument) {
  await ensureIndex();
  await client.index({
    index: ES_INDEX,
    id: doc.id,
    body: doc,
    refresh: 'wait_for'
  });
  console.log('Indexed email', doc.id, doc.subject);
}
