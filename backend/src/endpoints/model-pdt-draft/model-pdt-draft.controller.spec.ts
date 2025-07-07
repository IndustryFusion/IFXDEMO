import { Test, TestingModule } from '@nestjs/testing';
import { ModelPdtDraftController } from './model-pdt-draft.controller';
import { ModelPdtDraftService } from './model-pdt-draft.service';

describe('ModelPdtDraftController', () => {
  let controller: ModelPdtDraftController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ModelPdtDraftController],
      providers: [ModelPdtDraftService],
    }).compile();

    controller = module.get<ModelPdtDraftController>(ModelPdtDraftController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
