import { Test, TestingModule } from '@nestjs/testing';
import { PdtAssetCacheController } from './pdt-asset-cache.controller';
import { PdtAssetCacheService } from './pdt-asset-cache.service';

describe('PdtAssetCacheController', () => {
  let controller: PdtAssetCacheController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PdtAssetCacheController],
      providers: [PdtAssetCacheService],
    }).compile();

    controller = module.get<PdtAssetCacheController>(PdtAssetCacheController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
