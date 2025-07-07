import { Test, TestingModule } from '@nestjs/testing';
import { ModelPdtDraftService } from './model-pdt-draft.service';

describe('ModelPdtDraftService', () => {
  let service: ModelPdtDraftService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ModelPdtDraftService],
    }).compile();

    service = module.get<ModelPdtDraftService>(ModelPdtDraftService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
