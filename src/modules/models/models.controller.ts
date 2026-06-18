import { Controller, Get, Post, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ModelsService } from './models.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateModelDto } from './dto/create-model.dto';

@ApiTags('Model Registry')
@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Get()
  async findAll() {
    return this.modelsService.findAll();
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.modelsService.findById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async create(@Body() dto: CreateModelDto) {
    return this.modelsService.create(dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async remove(@Param('id') id: string) {
    return this.modelsService.remove(id);
  }
}
