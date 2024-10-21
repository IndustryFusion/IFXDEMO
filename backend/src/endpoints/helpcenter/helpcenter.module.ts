import { Module } from '@nestjs/common';
import { HelpcenterService } from './helpcenter.service';
import { HelpcenterController } from './helpcenter.controller';

@Module({
  controllers: [HelpcenterController],
  providers: [HelpcenterService],
})
export class HelpcenterModule {}
