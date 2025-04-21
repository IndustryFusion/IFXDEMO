import { Module } from '@nestjs/common';
import { ModelDraftService } from './model-draft.service';
import { ModelDraftController } from './model-draft.controller';

@Module({
  controllers: [ModelDraftController],
  providers: [ModelDraftService],
})
export class ModelDraftModule {}
