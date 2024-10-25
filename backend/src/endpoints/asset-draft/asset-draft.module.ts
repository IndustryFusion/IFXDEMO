import { Module } from '@nestjs/common';
import { AssetDraftService } from './asset-draft.service';
import { AssetDraftController } from './asset-draft.controller';

@Module({
  controllers: [AssetDraftController],
  providers: [AssetDraftService],
})
export class AssetDraftModule {}
