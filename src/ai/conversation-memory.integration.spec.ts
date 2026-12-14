import 'dotenv/config';
import {
  describe,
  it,
  expect,
  beforeAll,
  afterEach,
  afterAll,
} from 'vitest';
import { randomUUID } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../prisma/generated/client.js';
import { ConversationMemoryService } from './conversation-memory/conversation-memory.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const memory = new ConversationMemoryService(prisma as PrismaService);

const sessionIds: string[] = [];

beforeAll(async () => {
  await prisma.$connect();
});

afterEach(async () => {
  await prisma.conversation.deleteMany({
    where: {
      id: { in: sessionIds },
    },
  });

  sessionIds.length = 0;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('ConversationMemoryService integration', () => {
  it('saves and retrieves a conversation', async () => {
    const sessionId = randomUUID();
    sessionIds.push(sessionId);

    const messages = [
      {
        role: 'user' as const,
        content: 'Hello',
      },
      {
        role: 'assistant' as const,
        content: 'Hi! How can I help?',
      },
    ];

    await memory.saveTurn(sessionId, messages);

    const history = await memory.getHistory(sessionId);

    expect(history).toEqual(messages);
  });

  it('keeps different conversations separate', async () => {
    const sessionA = randomUUID();
    const sessionB = randomUUID();

    sessionIds.push(sessionA, sessionB);

    await memory.saveTurn(sessionA, [{ role: 'user', content: 'Order 123' }]);

    await memory.saveTurn(sessionB, [{ role: 'user', content: 'Order 456' }]);

    const historyA = await memory.getHistory(sessionA);
    const historyB = await memory.getHistory(sessionB);

    expect(historyA[0]).toMatchObject({
      content: 'Order 123',
    });

    expect(historyB[0]).toMatchObject({
      content: 'Order 456',
    });
  });
});
