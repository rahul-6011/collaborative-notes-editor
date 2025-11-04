# Collaborative Notes System

A real-time collaborative notes system with REST APIs and WebSocket support for instant updates.

## Features

- **REST API**: CRUD operations for notes management
- **WebSocket**: Real-time collaborative editing
- **Concurrency Control**: Operational Transform for handling simultaneous edits
- **Multi-user Support**: Multiple users can edit the same note simultaneously

## Architecture

### Backend (Node.js + Express + Socket.IO)
- REST endpoints for note management
- WebSocket connections for real-time updates
- Simple operational transform for conflict resolution
- In-memory storage (easily replaceable with database)

### Frontend (HTML + JavaScript)
- Simple web interface for testing
- Real-time text synchronization
- Connection status indicators

## API Endpoints

- `GET /api/notes` - List all notes
- `GET /api/notes/:id` - Get specific note
- `POST /api/notes` - Create new note
- `DELETE /api/notes/:id` - Delete note

## WebSocket Events

### Client → Server
- `join-note` - Join a note for editing
- `note-operation` - Send text operation
- `leave-note` - Leave note editing session

### Server → Client
- `note-joined` - Confirmation of joining note
- `operation-applied` - New operation from other users
- `operation-confirmed` - Confirmation of own operation
- `user-joined/user-left` - User presence updates

## Setup & Run

1. Install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Start server:
   ```bash
   npm start
   ```

3. Open browser: `http://localhost:3000`

## Concurrency Handling

The system uses a simplified Operational Transform approach:
- Each operation has a version number
- Operations are transformed against concurrent changes
- Text operations: insert/delete with position and content
- Automatic conflict resolution for simultaneous edits

## Testing Concurrent Editing

1. Open multiple browser tabs/windows
2. Create or open the same note in all tabs
3. Start typing simultaneously in different positions
4. Observe real-time synchronization and conflict resolution