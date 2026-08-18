import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import healthRouter from './routes/health';
import resolveRouter from './routes/resolve';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for browser extension and localhost testing
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Routes
app.use('/health', healthRouter);
app.use('/resolve', resolveRouter);

// Root greeting
app.get('/', (_req, res) => {
  res.json({
    name: 'ClipCatch API',
    status: 'online',
    phase: 'Phase 1: Proof of Concept',
    endpoints: {
      health: 'GET /health',
      resolve: 'POST /resolve',
    },
  });
});

app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`🚀 ClipCatch Backend running on port ${PORT}`);
  console.log(`📡 Health Check: http://localhost:${PORT}/health`);
  console.log(`🔍 Resolver:     http://localhost:${PORT}/resolve`);
  console.log(`========================================`);
});
