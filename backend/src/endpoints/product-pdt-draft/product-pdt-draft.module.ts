import { Module } from '@nestjs/common';
import { ProductPdtDraftService } from './product-pdt-draft.service';
import { ProductPdtDraftController } from './product-pdt-draft.controller';

@Module({
  controllers: [ProductPdtDraftController],
  providers: [ProductPdtDraftService],
})
export class ProductPdtDraftModule {}
