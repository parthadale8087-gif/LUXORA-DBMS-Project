import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { testConnection } from './config/database';
import routes from './routes';
import { errorHandler } from './middleware/errorMiddleware';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Security and middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean) as string[];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'LUXORA Luxury Watch Booking & Management API',
    timestamp: new Date().toISOString(),
  });
});

// Mount application API routes
app.use('/api', routes);

// Global Error Handler
app.use(errorHandler);

// Start server after verifying database connectivity
async function startServer() {
  try {
    await testConnection();
    app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`  LUXORA Luxury Watch Booking & Management Backend`);
      console.log(`  Experience Time. Experience Luxury.`);
      console.log(`  Server running on http://localhost:${PORT}`);
      console.log(`=======================================================`);
    });
  } catch (err) {
    console.error('Failed to start LUXORA backend server:', err);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  startServer();
}

module.exports = app;
export default app;
