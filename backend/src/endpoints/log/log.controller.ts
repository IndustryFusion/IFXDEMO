import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { LogService } from './log.service';
import { CreateLogDto } from './dto/create-log.dto';
import { ApiBody } from '@nestjs/swagger';

@Controller('log')
export class LogController {
  constructor(private readonly logService: LogService) {}

  @Post()
  @ApiBody({
    description: 'Create Log details',
    required: true,
    schema: {
      type: 'object',
      properties: {
        company_ifric_id: {
          type: 'string',
          example: 'C123456789',
        },
        user_email: {
          type: 'string',
          example: 'user@example.com',
        },
        import_mode: {
          type: 'string',
          example: 'Full Import',
        },
        started_at: {
          type: 'string',
          format: 'date-time',
          example: '2024-12-13T08:00:00Z',
        },
        ended_at: {
          type: 'string',
          format: 'date-time',
          example: '2024-12-13T10:00:00Z',
        },
        total_assets_passed: {
          type: 'number',
          example: 100,
        },
        total_assets_failed: {
          type: 'number',
          example: 5,
        },
        log_details: {
          type: 'array',
          items: {
            type: 'string',
          },
          example: ['Asset creation started', 'Asset creation failed'],
        },
      },
      required: [
        'company_ifric_id',
        'user_email',
        'import_mode',
        'started_at',
        'ended_at',
        'total_assets_passed',
        'total_assets_failed',
        'log_details',
      ],
    },
  })
  create(@Body() createLogDto: CreateLogDto) {
    return this.logService.create(createLogDto);
  }

  // @Get('model-logs/:company_ifric_id/:product_name/:count')
  // getModelLogs(@Param('company_ifric_id') company_ifric_id: string, @Param('product_name') product_name: string, @Param('count') count: string) {
  //   return this.logService.getModelLogs(company_ifric_id, product_name, +count);
  // }

  // @Get('batch-logs/:company_ifric_id/:batch_number/:count')
  // getBatchLogs(@Param('company_ifric_id') company_ifric_id: string, @Param('batch_number') batch_number: string, @Param('count') count: string) {
  //   return this.logService.getModelLogs(company_ifric_id, batch_number, +count);
  // }

  @Get('search/:company_ifric_id')
  getLogsBySearch(@Param('company_ifric_id') company_ifric_id: string, @Query('value') value: string, @Query('count') count: number) {
    return this.logService.getLogsBySearch(company_ifric_id, value, count);
  }

  @Get('filter/:company_ifric_id')
  getLogsByFilter(@Param('company_ifric_id') company_ifric_id: string, @Query('value') value: Record<string,[]>, @Query('count') count: number) {
    return this.logService.getLogsByFilter(company_ifric_id, value, count);
  }

  @Get()
  findAll(@Query('company_ifric_id') company_ifric_id: string, @Query('count') count: number) {
    return this.logService.findAll(company_ifric_id, count);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.logService.findOne(+id);
  }

  @Delete()
  deleteOldLogs() {
    return this.logService.deleteOldLogs();
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.logService.remove(+id);
  }
}
