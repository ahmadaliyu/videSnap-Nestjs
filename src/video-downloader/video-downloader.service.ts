// Import NestJS decorators and exceptions
// Injectable - marks a class as a provider that can be injected into other classes
// BadRequestException - HTTP 400 error for invalid requests
// StreamableFile - helper for streaming files (not used currently but imported)
import { Injectable, BadRequestException, StreamableFile } from '@nestjs/common';
// Import YouTube downloader library (not actively used but kept for reference)
import ytdl from '@distube/ytdl-core';
// Import the main video downloader - supports 1000+ platforms including YouTube, Facebook, Instagram, TikTok, etc.
import youtubedl from 'youtube-dl-exec';
// Import Express Response type for type safety
import type { Response } from 'express';
// Import Node.js file system utilities
// createReadStream - reads files in chunks (efficient for large files)
// unlinkSync - deletes files synchronously
// existsSync - checks if file exists
// readdirSync - reads directory contents
import { createReadStream, unlinkSync, existsSync, readdirSync } from 'fs';
// Import path utility to construct file paths safely
import { join } from 'path';

// @Injectable decorator marks this as a provider
// Providers are classes that can be injected as dependencies using NestJS's Dependency Injection
// Services contain business logic and can be reused across controllers
@Injectable()
export class VideoDownloaderService {
  /**
   * Main method to download videos from any supported platform
   * @param url - The video URL to download
   * @param res - Express response object to stream the video file
   */
  async downloadVideo(url: string, res: Response): Promise<void> {
    try {
      // youtube-dl-exec supports many platforms including:
      // YouTube, Facebook, Instagram, TikTok, Twitter, Vimeo, etc.
      console.log('Starting download for URL:', url);
      return this.downloadFromPlatform(url, res, true);
    } catch (error) {
      // Log the full error for debugging
      console.error('Download error:', error);
      // Throw a BadRequestException if something goes wrong
      // This returns HTTP 400 status with error message
      throw new BadRequestException(
        `Failed to download video: ${error.message}`,
      );
    }
  }

  /**
   * Stream video for inline playback (not download)
   * Better for mobile devices - allows playing video directly in browser/app
   * @param url - The video URL to stream
   * @param res - Express response object to stream the video file
   */
  async streamVideo(url: string, res: Response): Promise<void> {
    try {
      console.log('Starting stream for URL:', url);
      return this.downloadFromPlatform(url, res, false);
    } catch (error) {
      console.error('Stream error:', error);
      throw new BadRequestException(
        `Failed to stream video: ${error.message}`,
      );
    }
  }

  /**
   * Download video with real-time progress tracking using Server-Sent Events (SSE)
   * Sends progress updates to client during download
   * @param url - The video URL to download
   * @param res - Express response object for SSE
   */
  async downloadWithProgress(url: string, res: Response): Promise<void> {
    try {
      console.log('Starting download with progress for URL:', url);

      // Set headers for Server-Sent Events (SSE)
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Detect platform
      const platform = this.getPlatformName(url);
      const isFacebook = /facebook\.com|fb\.watch/.test(url);

      // Send initial progress
      res.write(`data: ${JSON.stringify({ status: 'starting', progress: 0, message: 'Fetching video info...' })}\n\n`);

      // Get video info
      const info: any = await youtubedl(url, {
        dumpSingleJson: true,
        noCheckCertificates: true,
        noWarnings: true,
        preferFreeFormats: true,
        addHeader: [
          'referer:youtube.com',
          'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        ],
        ...(isFacebook && { cookies: undefined }),
      });

      const videoTitle = (info.title || 'video').replace(/[^\w\s-]/gi, '').replace(/\s+/g, '_');
      const tempPath = join(process.cwd(), `${Date.now()}_${videoTitle}.mp4`);

      res.write(`data: ${JSON.stringify({ status: 'downloading', progress: 10, message: `Downloading: ${videoTitle}` })}\n\n`);

      // Download with progress monitoring
      const downloadProcess = youtubedl.exec(url, {
        output: tempPath,
        format: 'best',
        mergeOutputFormat: 'mp4',
        noCheckCertificates: true,
        noWarnings: true,
        addHeader: [
          'referer:youtube.com',
          'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        ],
        restrictFilenames: true,
        newline: true, // Output progress on new lines
        ...(isFacebook && { verbose: true }),
      });

      // Track progress from stdout
      let lastProgress = 10;
      if (downloadProcess.stdout) {
        downloadProcess.stdout.on('data', (chunk) => {
          const output = chunk.toString();
          // Parse yt-dlp progress output (e.g., "[download]  45.2% of 12.34MiB at 1.23MiB/s")
          const progressMatch = output.match(/\[download\]\s+(\d+\.?\d*)%/);
          if (progressMatch) {
            const progress = Math.min(Math.floor(parseFloat(progressMatch[1])), 90);
            if (progress > lastProgress) {
              lastProgress = progress;
              res.write(`data: ${JSON.stringify({ status: 'downloading', progress, message: `Downloading ${progress}%` })}\n\n`);
            }
          }
        });
      }

      await downloadProcess;

      res.write(`data: ${JSON.stringify({ status: 'processing', progress: 95, message: 'Processing file...' })}\n\n`);

      // Find actual file if youtube-dl added format code
      let actualPath = tempPath;
      if (!existsSync(tempPath)) {
        const dir = process.cwd();
        const fileName = tempPath.split('/').pop() || '';
        const baseName = fileName.replace('.mp4', '');
        const files = readdirSync(dir).filter(f => f.startsWith(baseName) && f.endsWith('.mp4'));
        if (files.length > 0) {
          actualPath = join(dir, files[0]);
        } else {
          throw new Error('Downloaded file not found');
        }
      }

      res.write(`data: ${JSON.stringify({ status: 'complete', progress: 100, message: 'Download complete!', filePath: actualPath })}\n\n`);
      res.end();

    } catch (error) {
      console.error('Download with progress error:', error);
      res.write(`data: ${JSON.stringify({ status: 'error', progress: 0, message: error.message })}\n\n`);
      res.end();
    }
  }

  /**
   * Helper method to detect the platform from URL
   * Uses regex patterns to match different platform domains
   * @param url - The video URL
   * @returns The platform name as a string
   */
  private getPlatformName(url: string): string {
    // Use regex to test URL against common platform patterns
    if (/youtube\.com|youtu\.be/.test(url)) return 'YouTube';
    if (/facebook\.com|fb\.watch/.test(url)) return 'Facebook';
    if (/instagram\.com/.test(url)) return 'Instagram';
    if (/tiktok\.com/.test(url)) return 'TikTok';
    if (/twitter\.com|x\.com/.test(url)) return 'Twitter';
    if (/vimeo\.com/.test(url)) return 'Vimeo';
    return 'Unknown';
  }

  /**
   * Private method that handles the actual download process
   * Downloads video to temp file, streams it to client, then deletes temp file
   * @param url - The video URL to download
   * @param res - Express response object for streaming
   * @param asDownload - If true, forces download; if false, plays inline
   */
  private async downloadFromPlatform(
    url: string,
    res: Response,
    asDownload: boolean = true,
  ): Promise<void> {
    try {
      // Detect which platform the video is from
      const platform = this.getPlatformName(url);
      console.log(`Downloading from ${platform}...`);

      // Check if it's Facebook and use specific settings
      const isFacebook = /facebook\.com|fb\.watch/.test(url);

      // First, fetch video metadata (title, duration, etc.)
      // dumpSingleJson: true means return info as JSON instead of downloading
      const info: any = await youtubedl(url, {
        dumpSingleJson: true, // Get video info as JSON
        noCheckCertificates: true, // Skip SSL certificate verification
        noWarnings: true, // Suppress warning messages
        preferFreeFormats: true, // Prefer free formats over paid ones
        addHeader: [ // Add custom headers to avoid being blocked
          'referer:youtube.com',
          'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        ],
        ...(isFacebook && {
          // Facebook-specific options
          cookies: undefined, // Don't use cookies for public videos
        }),
      });

      // Clean up the title - remove special characters that could cause file system issues
      // Replace allows only word characters, spaces, and hyphens
      const videoTitle = (info.title || 'video').replace(/[^\w\s-]/gi, '').replace(/\s+/g, '_');
      // Create a unique temp file path using timestamp to avoid conflicts
      // join() safely combines path segments, process.cwd() gets current working directory
      // Using underscores instead of spaces to avoid path issues
      const tempPath = join(process.cwd(), `${Date.now()}_${videoTitle}.mp4`);

      console.log(`Downloading: ${videoTitle}`);

      // Now actually download the video to the temp file
      await youtubedl(url, {
        output: tempPath, // Where to save the downloaded video
        // Format selection strategy - prioritize formats with both video and audio
        // For Facebook, use 'best' to get the best quality with audio
        format: isFacebook ? 'best' : 'best', // Get best quality format with both video and audio
        mergeOutputFormat: 'mp4', // Ensure final output is MP4
        noCheckCertificates: true,
        noWarnings: true,
        addHeader: [
          'referer:youtube.com',
          'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        ],
        restrictFilenames: true, // Restrict filenames to ASCII characters
        ...(isFacebook && {
          // Facebook-specific options
          verbose: true, // Show detailed output for debugging
        }),
      });

      console.log(`Download complete: ${tempPath}`);
      
      // Check if file actually exists and find it if youtube-dl added format code
      let actualPath = tempPath;
      if (!existsSync(tempPath)) {
        // youtube-dl might have added format code, find the actual file
        const dir = process.cwd();
        const fileName = tempPath.split('/').pop() || '';
        const baseName = fileName.replace('.mp4', '');
        const files = readdirSync(dir).filter(f => f.startsWith(baseName) && f.endsWith('.mp4'));
        if (files.length > 0) {
          actualPath = join(dir, files[0]);
          console.log(`Found actual file: ${actualPath}`);
        } else {
          throw new Error('Downloaded file not found');
        }
      }

      // Set HTTP response headers
      // asDownload=true: forces download, asDownload=false: plays inline in browser/app
      res.setHeader(
        'Content-Disposition',
        asDownload 
          ? `attachment; filename="${videoTitle}.mp4"` // Download mode
          : `inline; filename="${videoTitle}.mp4"`, // Streaming/playback mode
      );
      // Set the content type so browser knows it's an MP4 video
      res.setHeader('Content-Type', 'video/mp4');

      // Create a read stream to read the file in chunks (memory efficient)
      // This is better than reading entire file into memory at once
      const fileStream = createReadStream(actualPath);
      // Pipe the file stream to the response - sends file to client in chunks
      fileStream.pipe(res);

      // Event listener: when file streaming is complete
      fileStream.on('end', () => {
        try {
          // Delete the temporary file to save disk space
          unlinkSync(actualPath);
          console.log(`Cleaned up temp file: ${actualPath}`);
        } catch (err) {
          // Log error but don't crash if cleanup fails
          console.error('Failed to delete temp file:', err);
        }
      });

      // Event listener: if streaming encounters an error
      fileStream.on('error', (error) => {
        console.error('Stream error:', error);
        try {
          // Try to clean up the temp file even on error
          unlinkSync(actualPath);
        } catch (err) {
          console.error('Failed to delete temp file:', err);
        }
        // Only send error response if headers haven't been sent yet
        if (!res.headersSent) {
          res.status(500).json({ error: 'Failed to stream video' });
        }
      });
    } catch (error) {
      // Catch any errors in the download process and throw HTTP exception
      console.error('Download from platform error:', error);
      throw new BadRequestException(
        `Failed to download video: ${error.message}`,
      );
    }
  }

  /**
   * Get video information without downloading it
   * Useful for showing video details before download
   * @param url - The video URL
   * @returns Object containing video metadata (title, duration, author, etc.)
   */
  async getVideoInfo(url: string) {
    try {
      // Detect which platform the video is from
      const platform = this.getPlatformName(url);

      // Fetch video metadata only (no download)
      const info: any = await youtubedl(url, {
        dumpSingleJson: true, // Return metadata as JSON
        noCheckCertificates: true,
        noWarnings: true,
        preferFreeFormats: true,
        addHeader: [
          'referer:youtube.com',
          'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        ],
      });

      // Return a cleaned-up object with the most useful information
      // Use || operator to provide fallback values if data is missing
      return {
        title: info.title || 'Unknown', // Video title
        duration: info.duration || 0, // Video length in seconds
        author: info.uploader || info.channel || 'Unknown', // Channel/uploader name
        thumbnail: info.thumbnail || info.thumbnails?.[0]?.url || null, // Video thumbnail image URL
        platform: platform, // Which platform (YouTube, Facebook, etc.)
        description: info.description || null, // Video description
        viewCount: info.view_count || 0, // Number of views
      };
    } catch (error) {
      throw new BadRequestException(
        `Failed to get video info: ${error.message}`,
      );
    }
  }
}
