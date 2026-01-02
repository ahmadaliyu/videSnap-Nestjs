import type { Response } from 'express';
import { VideoDownloaderService } from './video-downloader.service';
import { DownloadVideoDto } from './dto/download-video.dto';
export declare class VideoDownloaderController {
    private readonly videoDownloaderService;
    constructor(videoDownloaderService: VideoDownloaderService);
    downloadVideo(downloadVideoDto: DownloadVideoDto, res: Response): Promise<void>;
    getVideoInfo(url: string): Promise<{
        title: any;
        duration: any;
        author: any;
        thumbnail: any;
        platform: string;
        description: any;
        viewCount: any;
    }>;
    streamVideo(url: string, res: Response): Promise<void>;
    downloadWithProgress(url: string, res: Response): Promise<void>;
}
