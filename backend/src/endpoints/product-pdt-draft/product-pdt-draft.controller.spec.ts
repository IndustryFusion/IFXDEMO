import { Test, TestingModule } from '@nestjs/testing';
import { ProductPdtDraftController } from './product-pdt-draft.controller';
import { ProductPdtDraftService } from './product-pdt-draft.service';

describe('ProductPdtDraftController', () => {
  let controller: ProductPdtDraftController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductPdtDraftController],
      providers: [ProductPdtDraftService],
    }).compile();

    controller = module.get<ProductPdtDraftController>(ProductPdtDraftController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
