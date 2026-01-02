"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VideoDownloaderController = void 0;
const common_1 = require("@nestjs/common");
const video_downloader_service_1 = require("./video-downloader.service");
const download_video_dto_1 = require("./dto/download-video.dto");
let VideoDownloaderController = class VideoDownloaderController {
    videoDownloaderService;
    constructor(videoDownloaderService) {
        this.videoDownloaderService = videoDownloaderService;
    }
    async downloadVideo(downloadVideoDto, res) {
        return this.videoDownloaderService.downloadVideo(downloadVideoDto.url, res);
    }
    async getVideoInfo(url) {
        return this.videoDownloaderService.getVideoInfo(url);
    }
    async streamVideo(url, res) {
        return this.videoDownloaderService.streamVideo(url, res);
    }
    async downloadWithProgress(url, res) {
        return this.videoDownloaderService.downloadWithProgress(url, res);
    }
};
exports.VideoDownloaderController = VideoDownloaderController;
__decorate([
    (0, common_1.Post)('download'),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [download_video_dto_1.DownloadVideoDto, Object]),
    __metadata("design:returntype", Promise)
], VideoDownloaderController.prototype, "downloadVideo", null);
__decorate([
    (0, common_1.Get)('info'),
    __param(0, (0, common_1.Query)('url')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], VideoDownloaderController.prototype, "getVideoInfo", null);
__decorate([
    (0, common_1.Get)('stream'),
    __param(0, (0, common_1.Query)('url')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], VideoDownloaderController.prototype, "streamVideo", null);
__decorate([
    (0, common_1.Get)('download-progress'),
    __param(0, (0, common_1.Query)('url')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], VideoDownloaderController.prototype, "downloadWithProgress", null);
exports.VideoDownloaderController = VideoDownloaderController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [video_downloader_service_1.VideoDownloaderService])
], VideoDownloaderController);
//# sourceMappingURL=video-downloader.controller.js.map