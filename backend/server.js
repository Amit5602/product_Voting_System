require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const mongoose = require('./config/database');
const { Server } = require('socket.io');
const { isRealtimeEnabled } = require('./config/flags');
const adminRoutes = require('./routes/adminRoutes');
const suggestionRoutes = require('./routes/suggestionRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subcategoryRoutes = require('./routes/subcategoryRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const voteRoutes = require('./routes/voteRoutes');
const app = express();
const server = http.createServer(app);
mongoose();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.options('*', cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize());
app.use(xss());
app.use(hpp());
app.use('/uploads', express.static('uploads'));
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
});
app.use('/api', apiLimiter);
if (isRealtimeEnabled()) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });
  app.set('io', io);
  io.on('connection', (socket) => {
    socket.on('disconnect', () => { });
  });
}
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/comments', require('./routes/commentRoutes'));
app.use('/api/subcategories', subcategoryRoutes);
app.use('/api/suggestions', suggestionRoutes);
app.use('/api/admin', adminRoutes);
app.get('/api/health', (req, res) => {
  res.json({ message: 'Product Voting API is running!' });
});
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
  console.log(` Product Voting API is ready!`);
});
