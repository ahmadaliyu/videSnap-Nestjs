// Import the Module decorator
import { Module } from '@nestjs/common';
// Import the root controller
import { AppController } from './app.controller';
// Import the root service
import { AppService } from './app.service';
// Import our custom video downloader feature module
import { VideoDownloaderModule } from './video-downloader/video-downloader.module';

/**
 * AppModule - The root module of the application
 * 
 * This is the entry point module that NestJS loads first
 * It imports all feature modules and provides root-level services
 * 
 * Module structure:
 * - imports: Other modules that this module depends on
 * - controllers: Controllers defined at the root level
 * - providers: Services available at the root level
 */
@Module({
  imports: [VideoDownloaderModule], // Import the video downloader feature module
  controllers: [AppController], // Root controller (handles GET / route)
  providers: [AppService], // Root service (provides basic app functionality)
})
export class AppModule {}
// This module is passed to NestFactory.create() in main.ts
