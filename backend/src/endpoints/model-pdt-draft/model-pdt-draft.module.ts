import { Module } from '@nestjs/common';
import { ModelPdtDraftService } from './model-pdt-draft.service';
import { ModelPdtDraftController } from './model-pdt-draft.controller';

@Module({
  controllers: [ModelPdtDraftController],
  providers: [ModelPdtDraftService],
})
export class ModelPdtDraftModule {}
