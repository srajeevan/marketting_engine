# 06 - Distribution & Platform APIs (v2)

## Objective
Enable automated content publishing across professional, micro-blogging, and visual-first social platforms.

## Multi-Platform Strategy

### 1. Instagram Graph API (Meta)
- **Use Case**: Auto-publishing Memes and Product Screenshots as Posts or Reels.
- **Requirement**: IG Business Account + Connected FB Page.
- **Protocol**:
  1. `POST /{ig-user-id}/media` with `image_url` or `video_url`.
  2. Wait for `container_id`.
  3. `POST /{ig-user-id}/media_publish` with `creation_id`.
- **Constraint**: Images must be 1:1 or 4:5; Videos must be Reels format (9:16).

### 2. TikTok Content Posting API
- **Use Case**: Auto-publishing synthetic video updates or vertical product demos.
- **Protocol**:
  1. `POST /v2/post/publish/video/init/` to get upload URL.
  2. Stream binary video data to TikTok servers.
  3. Verify status via `GET /v2/post/publish/status/`.
- **Constraint**: Strict MP4/WebM requirements.

### 3. X (Twitter) API v2
- **Endpoint**: `POST /2/tweets`.
- **Media**: Requires `media/upload` (Init -> Append -> Finalize) to get `media_id`.

### 4. LinkedIn Marketing API
- **Endpoint**: `/v2/ugcPosts`.
- **Media**: `registerUpload` -> `uploadBinary` -> `createPost`.

## Vibe-Sync Routing
The Backend Dispatcher must dynamically route payloads based on platform requirements:
- **X**: Plaintext + Media.
- **IG**: Image/Video MUST exist. Content acts as 'Caption'.
- **TikTok**: Video MUST exist. Content acts as 'Description'.
