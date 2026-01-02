// Import the Module decorator from NestJS
// Modules organize related code into cohesive blocks
import { Module } from '@nestjs/common';
// Import the controller for this module
import { VideoDownloaderController } from './video-downloader.controller';
// Import the service (provider) for this module
import { VideoDownloaderService } from './video-downloader.service';

/**
 * VideoDownloaderModule - A feature module for video downloading functionality
 * 
 * NestJS uses modules to organize the application:
 * - Controllers handle HTTP requests and routes
 * - Providers (services) contain business logic
 * - Modules group related controllers and providers together
 * 
 * @Module decorator defines module metadata:
 * - controllers: List of controllers that belong to this module
 * - providers: List of services that can be injected (via Dependency Injection)
 */
@Module({
  controllers: [VideoDownloaderController], // Register the controller
  providers: [VideoDownloaderService] // Register the service so it can be injected
})
export class VideoDownloaderModule {}
// This module is then imported into AppModule to become part of the application
