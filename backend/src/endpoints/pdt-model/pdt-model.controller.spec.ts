import { Test, TestingModule } from '@nestjs/testing';
import { PdtModelController } from './pdt-model.controller';
import { PdtModelService } from './pdt-model.service';

describe('PdtModelController', () => {
  let controller: PdtModelController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PdtModelController],
      providers: [PdtModelService],
    }).compile();

    controller = module.get<PdtModelController>(PdtModelController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
