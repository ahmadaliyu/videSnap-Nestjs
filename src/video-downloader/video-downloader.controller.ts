// Import decorators and utilities from NestJS
// Controller - marks a class as a controller that handles HTTP requests
// Post - decorator for POST requests
// Body - extracts the request body
// Res - gives direct access to the response object
// Get - decorator for GET requests
// Query - extracts query parameters from URL
// UsePipes - applies transformation/validation pipes to routes
// ValidationPipe - validates incoming data against DTO rules
import {
  Controller,
  Post,
  Body,
  Res,
  Get,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
// Import the Response type from Express for type safety
import type { Response } from 'express';
// Import the service that contains business logic
import { VideoDownloaderService } from './video-downloader.service';
// Import the DTO (Data Transfer Object) for validation
import { DownloadVideoDto } from './dto/download-video.dto';

// @Controller decorator defines the base route for this controller
// Empty string means routes will be at the root level (e.g., /download instead of /video-downloader/download)
@Controller()
export class VideoDownloaderController {
  // Constructor injection - NestJS automatically provides the service instance
  // 'private readonly' creates a class property that can't be modified
  // This is Dependency Injection (DI) - a core NestJS concept
  constructor(
    private readonly videoDownloaderService: VideoDownloaderService,
  ) {}

  // @Post decorator makes this a POST endpoint
  // Full route: POST /video-downloader/download
  @Post('download')
  // @UsePipes applies validation to the incoming request
  // ValidationPipe validates the body against DownloadVideoDto rules
  // transform: true converts plain objects to DTO class instances
  @UsePipes(new ValidationPipe({ transform: true }))
  async downloadVideo(
    // @Body decorator extracts and validates the request body
    // downloadVideoDto will be an instance of DownloadVideoDto
    @Body() downloadVideoDto: DownloadVideoDto,
    // @Res decorator gives us direct access to Express response object
    // Used here because we're streaming a file, not returning JSON
    @Res() res: Response,
  ) {
    // Call the service method to handle the actual download logic
    // Services contain business logic, controllers just route requests
    return this.videoDownloaderService.downloadVideo(
      downloadVideoDto.url,
      res,
    );
  }

  // @Get decorator makes this a GET endpoint
  // Full route: GET /info?url=VIDEO_URL
  @Get('info')
  async getVideoInfo(
    // @Query decorator extracts query parameters from the URL
    // Example: /info?url=https://youtube.com/watch?v=123
    @Query('url') url: string,
  ) {
    // Returns video information as JSON (automatic serialization)
    return this.videoDownloaderService.getVideoInfo(url);
  }

  // New endpoint: Stream video for direct playback on mobile devices
  // Full route: GET /stream?url=VIDEO_URL
  // This returns the video with proper headers for inline playback instead of download
  @Get('stream')
  async streamVideo(
    @Query('url') url: string,
    @Res() res: Response,
  ) {
    return this.videoDownloaderService.streamVideo(url, res);
  }

  // New endpoint: Download with progress tracking using Server-Sent Events (SSE)
  // Full route: GET /download-progress?url=VIDEO_URL
  // Returns real-time progress updates during download
  @Get('download-progress')
  async downloadWithProgress(
    @Query('url') url: string,
    @Res() res: Response,
  ) {
    return this.videoDownloaderService.downloadWithProgress(url, res);
  }
}
