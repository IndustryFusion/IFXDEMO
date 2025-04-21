import { Test, TestingModule } from '@nestjs/testing';
import { ModelDraftService } from './model-draft.service';

describe('ModelDraftService', () => {
  let service: ModelDraftService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ModelDraftService],
    }).compile();

    service = module.get<ModelDraftService>(ModelDraftService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
