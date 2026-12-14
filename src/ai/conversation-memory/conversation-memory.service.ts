import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { PrismaService } from '../../prisma/prisma.service.js';

type Message = OpenAI.Chat.Completions.ChatCompletionMessageParam;

// How many past turns (question + tool calls + answer) the model sees.
const MAX_TURNS = 6;

@Injectable()
export class ConversationMemoryService {
  constructor(private readonly prisma: PrismaService) {}

  async getHistory(sessionId: string): Promise<Message[]> {
    // Newest first, so `take` keeps the last turns; then back to oldest first.
    const turns = await this.prisma.conversationTurn.findMany({
      where: { conversationId: sessionId },
      orderBy: { createdAt: 'desc' },
      take: MAX_TURNS,
    });

    return turns
      .reverse()
      .flatMap((turn) => JSON.parse(turn.messages) as Message[]);
  }

  async saveTurn(sessionId: string, messages: Message[]): Promise<void> {
    // One write: creates the conversation on its first turn, then adds the turn to it.
    await this.prisma.conversationTurn.create({
      data: {
        messages: JSON.stringify(messages),
        conversation: {
          connectOrCreate: {
            where: { id: sessionId },
            create: { id: sessionId },
          },
        },
      },
    });
  }
}
