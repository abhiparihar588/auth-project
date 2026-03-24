import { ENV } from './config/env.js';
import { connectDB } from './config/db.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import passport from 'passport';

import { errorHandler, notFound } from './middleware/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import './config/passport.js';

const app = express();

// Middlewares
app.use(passport.initialize());
app.use(helmet());

app.use(cors({
  origin: ENV.CLIENT_URL,
  credentials: true,
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api', apiLimiter);

// Routes
app.get('/', (req, res) => {
  res.send('MERN Auth API is running...');
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);


// 🔥 START SERVER HERE
const startServer = async () => {
  try {
    await connectDB(); // 1. DB connect

    app.listen(ENV.PORT, () => { // 2. THEN server start
      console.log(`🚀 Server running on port ${ENV.PORT}`);
    });

  } catch (error) {
    console.error("❌ Server start failed:", error);
    process.exit(1);
  }
};

startServer();