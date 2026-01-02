// Import testing utilities from NestJS
// Test is used to create a testing module, similar to creating an app module
// TestingModule is the type for the created testing module
import { Test, TestingModule } from '@nestjs/testing';
import { VideoDownloaderController } from './video-downloader.controller';

// describe() groups related tests together - this is from Jest testing framework
describe('VideoDownloaderController', () => {
  // Declare a variable to hold our controller instance for testing
  let controller: VideoDownloaderController;

  // beforeEach() runs before each test case (it() blocks)
  // This ensures each test starts with a fresh controller instance
  beforeEach(async () => {
    // Create a testing module - similar to AppModule but for testing
    const module: TestingModule = await Test.createTestingModule({
      // Register the controller we want to test
      controllers: [VideoDownloaderController],
    }).compile(); // compile() finalizes the module

    // Get an instance of the controller from the testing module
    controller = module.get<VideoDownloaderController>(VideoDownloaderController);
  });

  // it() defines a single test case
  // This basic test checks if the controller is properly instantiated
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
