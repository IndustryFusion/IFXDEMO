import { Test, TestingModule } from '@nestjs/testing';
import { PdtAssetCacheService } from './pdt-asset-cache.service';

describe('PdtAssetCacheService', () => {
  let service: PdtAssetCacheService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PdtAssetCacheService],
    }).compile();

    service = module.get<PdtAssetCacheService>(PdtAssetCacheService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
