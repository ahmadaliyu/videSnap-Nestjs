"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VideoDownloaderService = void 0;
const common_1 = require("@nestjs/common");
const youtube_dl_exec_1 = __importDefault(require("youtube-dl-exec"));
const fs_1 = require("fs");
const path_1 = require("path");
let VideoDownloaderService = class VideoDownloaderService {
    async downloadVideo(url, res) {
        try {
            console.log('Starting download for URL:', url);
            return this.downloadFromPlatform(url, res, true);
        }
        catch (error) {
            console.error('Download error:', error);
            throw new common_1.BadRequestException(`Failed to download video: ${error.message}`);
        }
    }
    async streamVideo(url, res) {
        try {
            console.log('Starting stream for URL:', url);
            return this.downloadFromPlatform(url, res, false);
        }
        catch (error) {
            console.error('Stream error:', error);
            throw new common_1.BadRequestException(`Failed to stream video: ${error.message}`);
        }
    }
    async downloadWithProgress(url, res) {
        try {
            console.log('Starting download with progress for URL:', url);
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');
            const platform = this.getPlatformName(url);
            const isFacebook = /facebook\.com|fb\.watch/.test(url);
            res.write(`data: ${JSON.stringify({ status: 'starting', progress: 0, message: 'Fetching video info...' })}\n\n`);
            const info = await (0, youtube_dl_exec_1.default)(url, {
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
            const tempPath = (0, path_1.join)(process.cwd(), `${Date.now()}_${videoTitle}.mp4`);
            res.write(`data: ${JSON.stringify({ status: 'downloading', progress: 10, message: `Downloading: ${videoTitle}` })}\n\n`);
            const downloadProcess = youtube_dl_exec_1.default.exec(url, {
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
                newline: true,
                ...(isFacebook && { verbose: true }),
            });
            let lastProgress = 10;
            if (downloadProcess.stdout) {
                downloadProcess.stdout.on('data', (chunk) => {
                    const output = chunk.toString();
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
            let actualPath = tempPath;
            if (!(0, fs_1.existsSync)(tempPath)) {
                const dir = process.cwd();
                const fileName = tempPath.split('/').pop() || '';
                const baseName = fileName.replace('.mp4', '');
                const files = (0, fs_1.readdirSync)(dir).filter(f => f.startsWith(baseName) && f.endsWith('.mp4'));
                if (files.length > 0) {
                    actualPath = (0, path_1.join)(dir, files[0]);
                }
                else {
                    throw new Error('Downloaded file not found');
                }
            }
            res.write(`data: ${JSON.stringify({ status: 'complete', progress: 100, message: 'Download complete!', filePath: actualPath })}\n\n`);
            res.end();
        }
        catch (error) {
            console.error('Download with progress error:', error);
            res.write(`data: ${JSON.stringify({ status: 'error', progress: 0, message: error.message })}\n\n`);
            res.end();
        }
    }
    getPlatformName(url) {
        if (/youtube\.com|youtu\.be/.test(url))
            return 'YouTube';
        if (/facebook\.com|fb\.watch/.test(url))
            return 'Facebook';
        if (/instagram\.com/.test(url))
            return 'Instagram';
        if (/tiktok\.com/.test(url))
            return 'TikTok';
        if (/twitter\.com|x\.com/.test(url))
            return 'Twitter';
        if (/vimeo\.com/.test(url))
            return 'Vimeo';
        return 'Unknown';
    }
    async downloadFromPlatform(url, res, asDownload = true) {
        try {
            const platform = this.getPlatformName(url);
            console.log(`Downloading from ${platform}...`);
            const isFacebook = /facebook\.com|fb\.watch/.test(url);
            const info = await (0, youtube_dl_exec_1.default)(url, {
                dumpSingleJson: true,
                noCheckCertificates: true,
                noWarnings: true,
                preferFreeFormats: true,
                addHeader: [
                    'referer:youtube.com',
                    'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                ],
                ...(isFacebook && {
                    cookies: undefined,
                }),
            });
            const videoTitle = (info.title || 'video').replace(/[^\w\s-]/gi, '').replace(/\s+/g, '_');
            const tempPath = (0, path_1.join)(process.cwd(), `${Date.now()}_${videoTitle}.mp4`);
            console.log(`Downloading: ${videoTitle}`);
            await (0, youtube_dl_exec_1.default)(url, {
                output: tempPath,
                format: isFacebook ? 'best' : 'best',
                mergeOutputFormat: 'mp4',
                noCheckCertificates: true,
                noWarnings: true,
                addHeader: [
                    'referer:youtube.com',
                    'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                ],
                restrictFilenames: true,
                ...(isFacebook && {
                    verbose: true,
                }),
            });
            console.log(`Download complete: ${tempPath}`);
            let actualPath = tempPath;
            if (!(0, fs_1.existsSync)(tempPath)) {
                const dir = process.cwd();
                const fileName = tempPath.split('/').pop() || '';
                const baseName = fileName.replace('.mp4', '');
                const files = (0, fs_1.readdirSync)(dir).filter(f => f.startsWith(baseName) && f.endsWith('.mp4'));
                if (files.length > 0) {
                    actualPath = (0, path_1.join)(dir, files[0]);
                    console.log(`Found actual file: ${actualPath}`);
                }
                else {
                    throw new Error('Downloaded file not found');
                }
            }
            res.setHeader('Content-Disposition', asDownload
                ? `attachment; filename="${videoTitle}.mp4"`
                : `inline; filename="${videoTitle}.mp4"`);
            res.setHeader('Content-Type', 'video/mp4');
            const fileStream = (0, fs_1.createReadStream)(actualPath);
            fileStream.pipe(res);
            fileStream.on('end', () => {
                try {
                    (0, fs_1.unlinkSync)(actualPath);
                    console.log(`Cleaned up temp file: ${actualPath}`);
                }
                catch (err) {
                    console.error('Failed to delete temp file:', err);
                }
            });
            fileStream.on('error', (error) => {
                console.error('Stream error:', error);
                try {
                    (0, fs_1.unlinkSync)(actualPath);
                }
                catch (err) {
                    console.error('Failed to delete temp file:', err);
                }
                if (!res.headersSent) {
                    res.status(500).json({ error: 'Failed to stream video' });
                }
            });
        }
        catch (error) {
            console.error('Download from platform error:', error);
            throw new common_1.BadRequestException(`Failed to download video: ${error.message}`);
        }
    }
    async getVideoInfo(url) {
        try {
            const platform = this.getPlatformName(url);
            const info = await (0, youtube_dl_exec_1.default)(url, {
                dumpSingleJson: true,
                noCheckCertificates: true,
                noWarnings: true,
                preferFreeFormats: true,
                addHeader: [
                    'referer:youtube.com',
                    'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                ],
            });
            return {
                title: info.title || 'Unknown',
                duration: info.duration || 0,
                author: info.uploader || info.channel || 'Unknown',
                thumbnail: info.thumbnail || info.thumbnails?.[0]?.url || null,
                platform: platform,
                description: info.description || null,
                viewCount: info.view_count || 0,
            };
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to get video info: ${error.message}`);
        }
    }
};
exports.VideoDownloaderService = VideoDownloaderService;
exports.VideoDownloaderService = VideoDownloaderService = __decorate([
    (0, common_1.Injectable)()
], VideoDownloaderService);
//# sourceMappingURL=video-downloader.service.js.map