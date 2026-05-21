# Spotify Project Backend

This project is a simple Express.js backend for a music service with users, artists, music uploads, and albums. It uses MongoDB for data storage and ImageKit for file storage.

## Project Structure

- `backend/server.js` - entry point that connects to MongoDB and starts the Express server.
- `backend/src/app.js` - configures Express middleware and registers routes.
- `backend/src/db/db.js` - connects to the MongoDB database.
- `backend/src/controllers/` - contains route handlers for auth and music operations.
- `backend/src/routes/` - defines auth and music route endpoints.
- `backend/src/middlewares/auth.middleware.js` - protects music routes with JWT cookie authentication.
- `backend/src/models/` - Mongoose models for `user`, `music`, and `album`.
- `backend/src/services/storage.service.js` - uploads files to ImageKit.

## Requirements

- Node.js
- npm
- MongoDB connection
- ImageKit account and credentials

## Setup

1. Install dependencies in `backend/`:

   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file in `backend/` with at least:

   ```env
   JWT_SECRET=your_jwt_secret
   IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
   ```

3. Start the server:

   ```bash
   node backend/server.js
   ```

4. The server listens on `http://localhost:3000`.

> Note: The current MongoDB connection URI is hardcoded in `backend/src/db/db.js`.

## Authentication Flow

The app uses JWT tokens stored in a cookie named `token`.

- On registration (`/api/auth/register`) and login (`/api/auth/login`), the server issues a JWT and sets it as an HTTP cookie.
- Protected music endpoints require this cookie.
- Logout (`/api/auth/logout`) clears the cookie.

## API Endpoints

### 1. Register User

- Endpoint: `POST /api/auth/register`
- Purpose: Create a new user account.
- Request body (JSON):
  - `username` (string, required)
  - `email` (string, required)
  - `password` (string, required)
  - `role` (string, optional, default: `user`) - accepted values: `user`, `artist`

Example body:

```json
{
  "username": "alice",
  "email": "alice@example.com",
  "password": "password123",
  "role": "artist"
}
```

- Response:
  - `201 Created` with a success message and user object.
  - A cookie named `token` is set on the client.

### 2. Login User

- Endpoint: `POST /api/auth/login`
- Purpose: Authenticate an existing user.
- Request body (JSON):
  - `username` or `email`
  - `password`

Example body:

```json
{
  "email": "alice@example.com",
  "password": "password123"
}
```

- Response:
  - `200 OK` with a success message and user object.
  - A cookie named `token` is set on the client.

### 3. Logout User

- Endpoint: `POST /api/auth/logout`
- Purpose: Log out the user by clearing the auth cookie.
- Request body: none
- Response:
  - `200 OK` with a logout confirmation message.

### 4. Upload Music

- Endpoint: `POST /api/music/upload`
- Purpose: Create a new music item (artist-only).
- Authentication: Required cookie `token` with role `artist`.
- Request type: `multipart/form-data`
- Fields:
  - `music` (file, required) - the audio file to upload
  - `title` (string, required) - music title

Example using `curl`:

```bash
curl -X POST http://localhost:3000/api/music/upload \
  -F "music=@song.mp3" \
  -F "title=New Song" \
  --cookie "token=<your_jwt_cookie>"
```

- Behavior:
  - The file is loaded in memory by `multer`.
  - The binary data is converted to Base64 and uploaded to ImageKit.
  - A `music` document is created with `uri`, `title`, and `artist`.

- Response:
  - `201 Created` with the new music metadata.

### 5. Create Album

- Endpoint: `POST /api/music/album`
- Purpose: Create a new album (artist-only).
- Authentication: Required cookie `token` with role `artist`.
- Request body (JSON):
  - `title` (string, required)
  - `musics` (array of music IDs, optional)

Example body:

```json
{
  "title": "My First Album",
  "musics": ["645...", "646..."]
}
```

- Response:
  - `201 Created` with the album details.

### 6. Get All Musics

- Endpoint: `GET /api/music/`
- Purpose: Fetch music items.
- Authentication: Required cookie `token` with role `user` or `artist`.
- Response:
  - `200 OK` with up to 3 music records.
  - Each music includes populated artist details (`username`, `email`).

### 7. Get All Albums

- Endpoint: `GET /api/music/albums`
- Purpose: Fetch all albums.
- Authentication: Required cookie `token` with role `user` or `artist`.
- Response:
  - `200 OK` with album titles and artist information.

### 8. Get Album by ID

- Endpoint: `GET /api/music/albums/:albumId`
- Purpose: Fetch a single album and its songs.
- Authentication: Required cookie `token` with role `user` or `artist`.
- URL parameter:
  - `albumId` - the MongoDB ID of the album
- Response:
  - `200 OK` with album details, artist info, and populated `musics`.

## Authentication & Authorization Rules

- `user` role: can fetch music and albums.
- `artist` role: can fetch music and albums, and also upload music and create albums.
- All protected endpoints validate JWT from the cookie.

## How Data Flows

1. User registers or logs in via `/api/auth`.
2. Server signs a JWT and stores it in a cookie.
3. Protected routes read the cookie and verify the JWT.
4. Artists can upload music to ImageKit, then save the returned `uri` in MongoDB.
5. Artists can group music records into albums.
6. Authenticated clients can retrieve songs and albums.

## Notes

- Uploaded audio is stored in ImageKit under `spotifyproject/music`.
- `music` documents store the `uri` returned by ImageKit, not the raw file.
- The current DB URI is hardcoded in `backend/src/db/db.js`, which should be moved to `.env` for production.
- `backend/src/app.js` uses cookie parsing and JSON body parsing only.

## Example Workflow

1. Register a new artist.
2. Log in and receive auth cookie.
3. Upload music with `POST /api/music/upload`.
4. Create an album with `POST /api/music/album`.
5. Fetch available albums with `GET /api/music/albums`.
6. View album contents with `GET /api/music/albums/:albumId`.

---

This README documents the backend service and how each API endpoint is used.
