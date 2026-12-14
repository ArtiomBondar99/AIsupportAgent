import { describe, expect, it } from 'vitest';
import { KnowledgeService } from './knowledge.service.js';

describe('KnowledgeService', () => {
  const service = new KnowledgeService();

  it('splits text with overlap', () => {
    const text = 'one two three four five six seven eight';

    const result = service.chunkText(text, 5, 2);

    expect(result).toEqual([
      'one two three four five',
      'four five six seven eight',
    ]);
  });

  it('returns an empty array for empty text', () => {
    expect(service.chunkText('')).toEqual([]);
  });

  it('rejects invalid overlap', () => {
    expect(() => service.chunkText('hello world', 5, 5)).toThrow(
      'Invalid chunk settings',
    );
  });
});
