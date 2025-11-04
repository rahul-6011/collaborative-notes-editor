const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Serve static files
require('./static')(app);

// In-memory storage
const notes = new Map();
const noteConnections = new Map(); // noteId -> Set of socketIds

// Simple operational transform for text operations
class Operation {
  constructor(type, position, content, version) {
    this.type = type; // 'insert' or 'delete'
    this.position = position;
    this.content = content;
    this.version = version;
  }
}

function transformOperation(op1, op2) {
  if (op1.position <= op2.position) {
    if (op1.type === 'insert') {
      return new Operation(op2.type, op2.position + op1.content.length, op2.content, op2.version);
    } else if (op1.type === 'delete') {
      return new Operation(op2.type, Math.max(op1.position, op2.position - op1.content.length), op2.content, op2.version);
    }
  }
  return op2;
}

// REST API Routes
app.get('/api/notes', (req, res) => {
  const notesList = Array.from(notes.values()).map(note => ({
    id: note.id,
    title: note.title,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt
  }));
  res.json(notesList);
});

app.get('/api/notes/:id', (req, res) => {
  const note = notes.get(req.params.id);
  if (!note) {
    return res.status(404).json({ error: 'Note not found' });
  }
  res.json(note);
});

app.post('/api/notes', (req, res) => {
  const { title, content = '' } = req.body;
  const note = {
    id: uuidv4(),
    title,
    content,
    version: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  notes.set(note.id, note);
  res.status(201).json(note);
});

app.delete('/api/notes/:id', (req, res) => {
  const noteId = req.params.id;
  if (!notes.has(noteId)) {
    return res.status(404).json({ error: 'Note not found' });
  }
  notes.delete(noteId);
  noteConnections.delete(noteId);
  res.status(204).send();
});

// WebSocket handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-note', (noteId) => {
    const note = notes.get(noteId);
    if (!note) {
      socket.emit('error', { message: 'Note not found' });
      return;
    }

    console.log(`User ${socket.id} joining note ${noteId}`);
    
    socket.join(noteId);
    
    if (!noteConnections.has(noteId)) {
      noteConnections.set(noteId, new Set());
    }
    noteConnections.get(noteId).add(socket.id);

    socket.emit('note-joined', { 
      noteId, 
      content: note.content, 
      version: note.version 
    });
    
    socket.to(noteId).emit('user-joined', { userId: socket.id });
    
    console.log(`User ${socket.id} joined note ${noteId}, content: "${note.content}"`);
  });

  socket.on('note-operation', (data) => {
    const { noteId, operation } = data;
    const note = notes.get(noteId);
    
    if (!note) {
      socket.emit('error', { message: 'Note not found' });
      return;
    }

    console.log(`Operation received for note ${noteId}:`, operation);

    // Simple versioning - increment version
    const newVersion = note.version + 1;
    operation.version = newVersion;

    // Apply operation to note content
    let newContent = note.content;
    if (operation.type === 'insert') {
      newContent = newContent.slice(0, operation.position) + 
                   operation.content + 
                   newContent.slice(operation.position);
    } else if (operation.type === 'delete') {
      newContent = newContent.slice(0, operation.position) + 
                   newContent.slice(operation.position + operation.content.length);
    } else if (operation.type === 'replace') {
      newContent = newContent.slice(0, operation.position) + 
                   operation.content + 
                   newContent.slice(operation.position + operation.deleteLength);
    }

    // Update note
    note.content = newContent;
    note.version = newVersion;
    note.updatedAt = new Date().toISOString();

    console.log(`Updated note content:`, newContent);

    // Broadcast to ALL users in the room
    io.to(noteId).emit('operation-applied', {
      operation: operation,
      content: newContent,
      version: newVersion,
      senderId: socket.id
    });
  });

  socket.on('leave-note', (noteId) => {
    socket.leave(noteId);
    if (noteConnections.has(noteId)) {
      noteConnections.get(noteId).delete(socket.id);
    }
    socket.to(noteId).emit('user-left', { userId: socket.id });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    // Clean up connections
    for (const [noteId, connections] of noteConnections.entries()) {
      if (connections.has(socket.id)) {
        connections.delete(socket.id);
        socket.to(noteId).emit('user-left', { userId: socket.id });
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});