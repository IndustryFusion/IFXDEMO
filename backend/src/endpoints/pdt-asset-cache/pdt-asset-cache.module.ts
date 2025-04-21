import { Module } from '@nestjs/common';
import { PdtAssetCacheService } from './pdt-asset-cache.service';
import { PdtAssetCacheController } from './pdt-asset-cache.controller';

@Module({
  controllers: [PdtAssetCacheController],
  providers: [PdtAssetCacheService],
})
export class PdtAssetCacheModule {}
