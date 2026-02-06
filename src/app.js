// src/app.js
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const apiRoutes = require('./routes/api.routes');
const { errorHandler, notFoundHandler } = require('./middlewares/errorMiddleware');

const app = express();

app.use(cors({
  origin: '*',
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

// Simple logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.use('/api', apiRoutes);

// 404
app.use(notFoundHandler);
// Error handler (last)
app.use(errorHandler);

module.exports = app;