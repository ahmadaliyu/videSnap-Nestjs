import type { Response } from 'express';
export declare class VideoDownloaderService {
    downloadVideo(url: string, res: Response): Promise<void>;
    streamVideo(url: string, res: Response): Promise<void>;
    downloadWithProgress(url: string, res: Response): Promise<void>;
    private getPlatformName;
    private downloadFromPlatform;
    getVideoInfo(url: string): Promise<{
        title: any;
        duration: any;
        author: any;
        thumbnail: any;
        platform: string;
        description: any;
        viewCount: any;
    }>;
}
