// returns a fixed-length dummy vector for local testing
export async function createEmbedding(text: string) {
  // dummy 1536 length vector small numbers
  return new Array(1536).fill(0).map((_, i) => Math.sin(i + text.length) * 0.001);
}
