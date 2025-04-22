import { Test, TestingModule } from '@nestjs/testing';
import { ModelDraftController } from './model-draft.controller';
import { ModelDraftService } from './model-draft.service';

describe('ModelDraftController', () => {
  let controller: ModelDraftController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ModelDraftController],
      providers: [ModelDraftService],
    }).compile();

    controller = module.get<ModelDraftController>(ModelDraftController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
