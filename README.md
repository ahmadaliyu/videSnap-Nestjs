# Video Extractor

A NestJS application for downloading videos from various platforms including YouTube, Facebook, Instagram, and more.

## Features

- Download videos from YouTube, Facebook, Instagram, TikTok, Twitter, Vimeo, and more
- Get video information (title, duration, author, thumbnail, views)
- RESTful API endpoints
- Input validation
- CORS enabled for frontend integration
- Automatic temp file cleanup

## Installation

```bash
npm install
```

## Running the app

```bash
# development
npm run start

# watch mode
npm run start:dev

# production mode
npm run start:prod
```

## API Endpoints

### 1. Download Video
**POST** `/download`

Download a video from a given URL (forces file download).

**Request Body:**
```json
{
  "url": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

Or try other platforms:
```json
{
  "url": "https://www.facebook.com/watch/?v=VIDEO_ID"
}
```
```json
{
  "url": "https://www.instagram.com/reel/REEL_ID/"
}
```
```json
{
  "url": "https://www.tiktok.com/@user/video/VIDEO_ID"
}
```

**Response:**
- Returns the video file as a download

**Example using cURL:**
```bash
curl -X POST http://localhost:3000/download \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}' \
  --output video.mp4
```

### 2. Stream Video (NEW! 🎉)
**GET** `/stream?url=VIDEO_URL`

Stream video for inline playback (plays in browser/mobile app instead of downloading).
**Perfect for mobile devices** - video can be saved to Photos/Gallery after playing!

**Query Parameters:**
- `url`: The video URL

**Response:**
- Returns the video for inline playback

**Example:**
```
http://localhost:3000/stream?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ
```

**Mobile Usage (iOS/Android):**
1. Open the stream URL in mobile browser
2. Video plays inline automatically
3. Tap and hold video → **Save Video** to Photos/Gallery

### 3. Get Video Information
**GET** `/info?url=VIDEO_URL`

Get information about a video without downloading it.

**Query Parameters:**
- `url`: The video URL

**Response:**
```json
{
  "title": "Video Title",
  "duration": "180",
  "author": "Channel Name",
  "thumbnail": "https://...",
  "platform": "YouTube",
  "description": "Video description...",
  "viewCount": 1000000
}
```

**Example using cURL:**
```bash
curl "http://localhost:3000/video-downloader/info?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ"
```

## Supported Platforms

- ✅ YouTube
- ✅ Facebook
- ✅ Instagram
- ✅ TikTok
- ✅ Twitter/X
- ✅ Vimeo
- ✅ Many more platforms supported by yt-dlp

## Development Roadmap

- [x] Add support for Facebook videos
- [x] Add support for Instagram videos
- [x] Add support for TikTok videos
- [ ] Add video quality selection
- [ ] Add progress tracking for downloads
- [ ] Add rate limiting
- [ ] Add authentication
- [ ] Add batch downloads
- [ ] Add playlist support

## Tech Stack

- NestJS
- TypeScript
- youtube-dl-exec (supports 1000+ platforms via yt-dlp)
- class-validator & class-transformer

## Testing

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e

# test coverage
npm run test:cov
```

## License

MIT
