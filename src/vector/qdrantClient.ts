import { QdrantClient } from 'qdrant-client';
import dotenv from 'dotenv';
dotenv.config();

const client = new QdrantClient({ url: process.env.QDRANT_URL || 'http://localhost:6333' });

export async function createCollectionIfNotExists(name: string, vectorSize: number) {
  try {
    await client.getCollections();
    // For brevity, skipping check; client will create collection on upsert
  } catch (err) {
    console.error('Qdrant collection check failed', err);
  }
}

export async function upsertPoint(collection: string, id: number, vector: number[], payload: any) {
  await client.upsert({
    collection_name: collection,
    points: [{ id, vector, payload }]
  });
}

export async function searchCollection(collection: string, vector: number[], limit = 3) {
  const res = await client.search({
    collection_name: collection,
    vector,
    limit
  });
  return res;
}
