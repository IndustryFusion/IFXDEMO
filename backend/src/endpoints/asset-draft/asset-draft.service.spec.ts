import { Test, TestingModule } from '@nestjs/testing';
import { AssetDraftService } from './asset-draft.service';

describe('AssetDraftService', () => {
  let service: AssetDraftService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AssetDraftService],
    }).compile();

    service = module.get<AssetDraftService>(AssetDraftService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
