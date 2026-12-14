
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface EmbedResponse {
  embeddings: number[][];
}

@Injectable()
export class EmbeddingService {
  constructor(private readonly config: ConfigService) { }

  async embed(text: string): Promise<number[]> {
    if (!text.trim()) {
      throw new Error('Text cannot be empty');
    }

    const url = this.config.get<string>('OLLAMA_EMBED_URL')
      ?? 'http://localhost:11434/api/embed';

    const model = this.config.get<string>('EMBEDDING_MODEL')
      ?? 'nomic-embed-text';

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        input: text,
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      throw new Error(`Embedding API failed: ${response.status}`);
    }

    const data = await response.json() as EmbedResponse;
    const embedding = data.embeddings?.[0];

    if (
      !Array.isArray(embedding) ||
      embedding.length === 0 ||
      !embedding.every((value) =>
        typeof value === 'number' && Number.isFinite(value)
      )
    ) {
      throw new Error('Invalid embedding response');
    }

    return embedding;
  }


  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length || a.length === 0) {
      throw new Error('Invalid vector dimensions');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    if (normA === 0 || normB === 0) {
      throw new Error('Zero vector is not allowed');
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

}
