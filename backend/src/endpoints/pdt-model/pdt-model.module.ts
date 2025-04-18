import { Module } from '@nestjs/common';
import { PdtModelService } from './pdt-model.service';
import { PdtModelController } from './pdt-model.controller';

@Module({
  controllers: [PdtModelController],
  providers: [PdtModelService],
})
export class PdtModelModule {}
