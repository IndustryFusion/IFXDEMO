import { Test, TestingModule } from '@nestjs/testing';
import { HelpcenterController } from './helpcenter.controller';
import { HelpcenterService } from './helpcenter.service';

describe('HelpcenterController', () => {
  let controller: HelpcenterController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HelpcenterController],
      providers: [HelpcenterService],
    }).compile();

    controller = module.get<HelpcenterController>(HelpcenterController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
