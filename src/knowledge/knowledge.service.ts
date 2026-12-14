import { Injectable } from '@nestjs/common';

@Injectable()
export class KnowledgeService {
  chunkText(text: string, chunkSize = 50, overlap = 10): string[] {
    if (
      !Number.isInteger(chunkSize) ||
      !Number.isInteger(overlap) ||
      chunkSize <= 0 ||
      overlap < 0 ||
      overlap >= chunkSize
    ) {
      throw new Error('Invalid chunk settings');
    }

    const words = text.trim().split(/\s+/).filter(Boolean);
    const chunks: string[] = [];

    const step = chunkSize - overlap;

    for (let start = 0; start < words.length; start += step) {
      const end = Math.min(start + chunkSize, words.length);

      const chunk = words.slice(start, end).join(' ');
      chunks.push(chunk);

      if (end === words.length) {
        break;
      }
    }

    return chunks;
  }
}
