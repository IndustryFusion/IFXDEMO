import { Test, TestingModule } from '@nestjs/testing';
import { ProductPdtDraftService } from './product-pdt-draft.service';

describe('ProductPdtDraftService', () => {
  let service: ProductPdtDraftService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProductPdtDraftService],
    }).compile();

    service = module.get<ProductPdtDraftService>(ProductPdtDraftService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
