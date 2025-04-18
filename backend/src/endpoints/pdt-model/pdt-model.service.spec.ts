import { Test, TestingModule } from '@nestjs/testing';
import { PdtModelService } from './pdt-model.service';

describe('PdtModelService', () => {
  let service: PdtModelService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PdtModelService],
    }).compile();

    service = module.get<PdtModelService>(PdtModelService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
