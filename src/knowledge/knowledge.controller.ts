import { Body, Controller, Post } from '@nestjs/common';
import { IsNotEmpty, IsString } from 'class-validator';
import { SearchService } from './search/search.service.js';

class SearchDto {
  @IsString()
  @IsNotEmpty()
  question!: string;
}

@Controller('knowledge')
export class KnowledgeController {
  constructor(private readonly searchService: SearchService) { }

  @Post('search')
  async search(@Body() body: SearchDto) {
    const results = await this.searchService.search(body.question);

    return { results };
  }


  @Post('index')
  async index() {
    return this.searchService.indexDocument();
  }

}
