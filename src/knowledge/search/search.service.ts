
import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { PrismaService } from '../../prisma/prisma.service.js';
import { KnowledgeService } from '../knowledge.service.js';
import { EmbeddingService } from '../embedding/embedding.service.js';

export interface SearchResult {
  content: string;
  source: string;
  score: number;
}

@Injectable()
export class SearchService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly knowledge: KnowledgeService,
    private readonly embedding: EmbeddingService,
  ) { }

  async indexDocument(): Promise<{ indexed: number }> {
    // store-policy.txt sits in src/knowledge/, one folder up from this file
    // (and in dist/knowledge/ after a build, copied by the assets setting in nest-cli.json).
    const filePath = join(import.meta.dirname, '..', 'store-policy.txt');

    const text = await readFile(filePath, 'utf8');
    const chunks = this.knowledge.chunkText(text, 35, 5);

    for (let i = 0; i < chunks.length; i++) {
      const content = chunks[i];
      const embedding = await this.embedding.embed(content);

      if (embedding.length !== 768) {
        throw new Error('Expected 768 embedding dimensions');
      }

      const vector = `[${embedding.join(',')}]`;

      await this.prisma.$executeRaw`
        INSERT INTO "KnowledgeChunk"
          ("source", "chunkIndex", "content", "embedding")
        VALUES (
          'store-policy.txt',
          ${i},
          ${content},
          ${vector}::vector
        )
        ON CONFLICT ("source", "chunkIndex")
        DO UPDATE SET
          "content" = EXCLUDED."content",
          "embedding" = EXCLUDED."embedding"
      `;
    }

    return { indexed: chunks.length };
  }

  async search(question: string, limit = 3): Promise<SearchResult[]> {
    if (!question.trim()) {
      throw new BadRequestException('Question cannot be empty');
    }

    const embedding = await this.embedding.embed(question);

    if (embedding.length !== 768) {
      throw new Error('Expected 768 embedding dimensions');
    }

    const vector = `[${embedding.join(',')}]`;
    const safeLimit = Math.max(1, Math.min(10, Math.trunc(limit)));

    return this.prisma.$queryRaw<SearchResult[]>`
      SELECT
        "content",
        "source",
        1 - ("embedding" <=> ${vector}::vector)
          AS "score"
      FROM "KnowledgeChunk"
      ORDER BY "embedding" <=> ${vector}::vector
      LIMIT ${safeLimit}
    `;
  }
}
