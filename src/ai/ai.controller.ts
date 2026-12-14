
import { Body, Controller, Post } from '@nestjs/common';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { AiService } from './ai.service.js';

class ChatDto {
  @IsString()
  @IsNotEmpty()
  message!: string;

  @IsOptional()
  @IsUUID()
  sessionId?: string;
}

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) { }

  @Post('chat')
  async chat(@Body() body: ChatDto) {
    const sessionId = body.sessionId ?? randomUUID();

    const answer = await this.aiService.chat(
      body.message,
      sessionId,
    );

    return {
      sessionId,
      answer,
    };
  }
}
