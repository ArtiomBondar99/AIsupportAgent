
import { Injectable } from '@nestjs/common';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { KnowledgeService } from '../knowledge.service.js';
import { EmbeddingService } from '../embedding/embedding.service.js';

interface IndexedChunk {
  text: string;
  embedding: number[];
}

@Injectable()
export class SearchService {
  private chunks: IndexedChunk[] = [];
  private indexPromise?: Promise<void>;

  constructor(
    private readonly knowledge: KnowledgeService,
    private readonly embedding: EmbeddingService,
  ) { }

  private async buildIndex(): Promise<void> {
    // store-policy.txt sits in src/knowledge/, one folder up from this file
    // (and in dist/knowledge/ after a build, copied by the assets setting in nest-cli.json).
    const filePath = join(import.meta.dirname, '..', 'store-policy.txt');

    const text = await readFile(filePath, 'utf8');

    const chunks = this.knowledge.chunkText(text, 35, 5);

    const indexed: IndexedChunk[] = [];

    for (const chunk of chunks) {
      const vector = await this.embedding.embed(chunk);

      indexed.push({
        text: chunk,
        embedding: vector,
      });
    }

    this.chunks = indexed;
  }

  private async ensureIndex(): Promise<void> {
    if (!this.indexPromise) {
      this.indexPromise = this.buildIndex();
    }

    try {
      await this.indexPromise;
    } catch (error) {
      this.indexPromise = undefined;
      throw error;
    }
  }

  async search(question: string, limit = 3) {
    if (!question.trim()) {
      throw new Error('Question cannot be empty');
    }

    await this.ensureIndex();

    const questionVector = await this.embedding.embed(question);

    const results = this.chunks.map((chunk) => ({
      text: chunk.text,
      score: this.embedding.cosineSimilarity(
        questionVector,
        chunk.embedding,
      ),
    }));

    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}
