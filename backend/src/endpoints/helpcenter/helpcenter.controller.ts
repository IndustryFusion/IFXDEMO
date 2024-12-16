import { Controller, Get, Post, Body, Patch, Param, Delete ,Query, UseGuards} from '@nestjs/common';
import { HelpcenterService } from './helpcenter.service';
import { CreateHelpcenterDto, GetUserIssuesDto } from './dto/create-helpcenter.dto';
import { UpdateHelpcenterDto } from './dto/update-helpcenter.dto';
import { AuthGuard } from '../auth/auth.guard';
import { ApiBody } from '@nestjs/swagger';
@Controller('helpcenter')
export class HelpcenterController {
  constructor(private readonly helpcenterService: HelpcenterService) {}

  @UseGuards(AuthGuard)
  @Post('file-upload')
  fileUpload(@Body() data: any) {
    return this.helpcenterService.fileUpload(data);
  }

  @UseGuards(AuthGuard)
  @Post()
  @ApiBody({
    description: 'Create a new helpcenter issue',
    schema: {
      type: 'object',
      properties: {
        company_id: { type: 'string' },
        user_email: { type: 'string' },
        user_name: { type: 'string' },
        email: { type: 'string' },
        summary: { type: 'string' },
        description: { type: 'string' },
        ticket_status: { type: 'string' },
      },
      required: ['company_id', 'user_email', 'user_name', 'email', 'summary', 'description', 'ticket_status'],
    },
  })    
  create(@Body() createHelpcenterDto: CreateHelpcenterDto) {
    return this.helpcenterService.create(createHelpcenterDto);
  }

  @UseGuards(AuthGuard)
  @Get()
    findAll(@Query() data: GetUserIssuesDto) {
         //you should have IFRIC registry company id (monog id of companies table - record is company ifric id)
    return this.helpcenterService.findAll(data);
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    console.log('inside get',id);
    return this.helpcenterService.findOne(id);
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  @ApiBody({
    description: 'Update a helpcenter issue',
    schema: {
      type: 'object',
      properties: {
        company_id: { type: 'string' },
        user_email: { type: 'string' },
        user_name: { type: 'string' },
        email: { type: 'string' },
        summary: { type: 'string' },
        description: { type: 'string' },
        ticket_status: { type: 'string' },
      },
      required: ['company_id', 'user_email', 'user_name', 'email', 'summary', 'description', 'ticket_status'],
    },
  })  
  update(@Param('id') id: string, @Body() updateHelpcenterDto: UpdateHelpcenterDto) {
    return this.helpcenterService.update(id, updateHelpcenterDto);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.helpcenterService.remove(+id);
  }
}
