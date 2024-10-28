import { Test, TestingModule } from '@nestjs/testing';
import { AssetDraftController } from './asset-draft.controller';
import { AssetDraftService } from './asset-draft.service';

describe('AssetDraftController', () => {
  let controller: AssetDraftController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssetDraftController],
      providers: [AssetDraftService],
    }).compile();

    controller = module.get<AssetDraftController>(AssetDraftController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
