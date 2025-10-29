import 'dotenv/config'; // Load environment variables
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';
import cors from 'cors'; // Import cors

import authRoutes from './api/auth.routes.js';
import userRoutes from './api/user.routes.js';
import chatRoutes from './api/chat.routes.js';
import messageRoutes from './api/message.routes.js';
import momentRoutes from './api/moment.routes.js';
import withdrawalRoutes from './api/withdrawal.routes.js';
import communityGroupRoutes from './api/communityGroup.routes.js';
import mpesaRoutes from './api/mpesa.routes.js';
import adminRoutes from './api/admin.routes.js'; // Import admin routes
import productRoutes from './api/product.routes.js'; // Import product routes
import fileRoutes from './api/file.routes.js'; // Import file routes
import { notFound, errorHandler } from './middleware/error.middleware.js';

connectDB();

const app = express();
const server = createServer(app);

const allowedOrigins = process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : ["http://localhost:3000", "http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "http://localhost:5176", "http://localhost:5177", "http://localhost:5178"];
const corsOptions = {
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true,
};

const io = new Server(server, { cors: corsOptions });

// --- Middleware --- //
app.use(cors(corsOptions)); // Use the cors middleware

// Allow the app to accept JSON in the request body
app.use(express.json());

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/moments', momentRoutes);
app.use('/api/withdrawals', withdrawalRoutes);
app.use('/api/community-groups', communityGroupRoutes);
app.use('/api/mpesa', mpesaRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', productRoutes);
app.use('/api/files', fileRoutes);

// Make io accessible in routes
app.set('io', io);

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Setup event to join a user-specific room for notifications
  socket.on('setup', (userId) => {
    socket.join(userId);
    console.log(`User ${socket.id} joined their personal room: ${userId}`);
  });

  socket.on('join chat', (chatId) => {
    socket.join(chatId);
    console.log('User joined chat:', chatId);
  });

  socket.on('leave chat', (chatId) => {
    socket.leave(chatId);
    console.log('User left chat:', chatId);
  });

  // --- Corrected 'new message' handler ---
  socket.on('new message', (newMessageReceived) => {
    console.log('Received "new message" event with data:', newMessageReceived);
    const chat = newMessageReceived.chat;

    if (!chat || !chat.users) {
      return console.log('Chat or chat.users not defined in received message');
    }

    // Emit the message to all other users in the chat room
    chat.users.forEach((user) => {
      if (user._id == newMessageReceived.sender._id) return;
      socket.in(user._id).emit('message received', newMessageReceived);
    });
  });

  // Handle live stream chat
  socket.on('live stream chat message', (data) => {
    // Broadcast the message to everyone in that live stream room
    io.to(data.streamId).emit('new live stream message', data.message);
  });

  // Handle joining a live stream
  socket.on('join stream', (streamId) => {
    socket.join(streamId);
    console.log(`User ${socket.id} joined stream: ${streamId}`);
    // Let others in the stream know a new user has joined
    const room = io.sockets.adapter.rooms.get(streamId);
    io.to(streamId).emit('viewer count update', room ? room.size : 0);
  });

  // Handle leaving a live stream
  socket.on('leave stream', (streamId) => {
    socket.leave(streamId);
    console.log(`User ${socket.id} left stream: ${streamId}`);
    const room = io.sockets.adapter.rooms.get(streamId);
    io.to(streamId).emit('viewer count update', room ? room.size : 0);
  });

  socket.on('disconnect', () => {
    // When a user disconnects, update viewer counts for any streams they were in
    socket.rooms.forEach(room => {
      // socket.id is also a room, so we filter it out
      if (room !== socket.id) {
        const currentRoom = io.sockets.adapter.rooms.get(room);
        io.to(room).emit('viewer count update', currentRoom ? currentRoom.size : 0);
      }
    });
    console.log('User disconnected:', socket.id);
  });
});

// --- Error Handling Middleware (should be last) ---
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000; // Changed from 5002 to 5000 to match frontend expectations

server.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);
