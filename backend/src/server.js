import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/database.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

// --- Route Imports (We will uncomment these later) ---
import authRoutes from './routes/auth.js';
import documentRoutes from './routes/documents.js';
import chatRoutes from './routes/chat.js';

// Load env vars
dotenv.config({ path: './.env' });

// Connect to Database
connectDB();

const app = express();

// --- Middleware ---
// Enable CORS
app.use(cors({
  origin: process.env.CLIENT_URL,
}));

// Body parser
app.use(express.json());

// --- API Routes ---
app.get('/', (req, res) => {
  res.send('API is running...');
});

// --- (Uncomment these as we build them) ---
app.use('/api/auth', authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/chat', chatRoutes);

// --- Error Handling Middleware ---
// This must be last
app.use(notFound);
app.use(errorHandler);

// --- Start Server ---
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});