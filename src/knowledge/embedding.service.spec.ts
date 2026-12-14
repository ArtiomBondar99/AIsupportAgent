import { describe, it, expect } from 'vitest';
import { ConfigService } from '@nestjs/config';
import { EmbeddingService } from './embedding/embedding.service.js';

describe('EmbeddingService', () => {
  const service = new EmbeddingService(new ConfigService());

  it('compares two identical vectors', () => {
    const score = service.cosineSimilarity([1, 2, 3], [1, 2, 3]);

    expect(score).toBeCloseTo(1);
  });

  it('compares unrelated directions', () => {
    const score = service.cosineSimilarity([1, 0], [0, 1]);

    expect(score).toBeCloseTo(0);
  });

  it('rejects mismatched dimensions', () => {
    expect(() => service.cosineSimilarity([1, 2], [1])).toThrow(
      'Invalid vector dimensions',
    );
  });
});
