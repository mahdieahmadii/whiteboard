import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // tighten this to your frontend URL in production
    methods: ['GET', 'POST'],
  },
});

// Shape type — keep this in sync with ShapeData in the frontend (src/components/Whiteboard.tsx)
type Tool = 'pen' | 'rectangle' | 'circle' | 'line';

interface Shape {
  id: string;
  tool: Tool;
  points: number[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  color: string;
  strokeWidth: number;
}

// In-memory store: boardId -> array of shapes
const boards: Record<string, Shape[]> = {};

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-room', (boardId: string) => {
    socket.join(boardId);
    // send existing shapes to the newly joined client
    socket.emit('load-shapes', boards[boardId] ?? []);
  });

  socket.on('draw-start', ({ boardId, shape }: { boardId: string; shape: Shape }) => {
    if (!boards[boardId]) boards[boardId] = [];
    boards[boardId].push(shape);
    socket.to(boardId).emit('draw-start', shape);
  });

  socket.on('draw-update', ({ boardId, shape }: { boardId: string; shape: Shape }) => {
    const board = boards[boardId];
    if (!board) return;
    const idx = board.findIndex((s) => s.id === shape.id);
    if (idx !== -1) board[idx] = shape;
    socket.to(boardId).emit('draw-update', shape);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});