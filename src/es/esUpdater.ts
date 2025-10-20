import { Client } from '@elastic/elasticsearch';
import dotenv from 'dotenv';
dotenv.config();

const ES_NODE = process.env.ES_NODE || 'http://localhost:9200';
const ES_INDEX = process.env.ES_INDEX || 'emails';
const client = new Client({ node: ES_NODE });

export async function updateCategoryInEs(id: string, category: string) {
  await client.update({
    index: ES_INDEX,
    id,
    body: { doc: { aiCategory: category } }
  });
  console.log(`Updated doc ${id} aiCategory=${category}`);
}
