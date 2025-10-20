//import { searchEmails as esSearch } from './esClientPlaceholder';

export async function searchEmails(q: string, account?: string, folder?: string, from = 0, size = 20) {
  // For now return an empty result or call actual ES client later
  return { hits: [] };
}

// create a small stub to avoid compile errors
export async function esClientSearch(_body: any) {
  return { hits: [] };
}
