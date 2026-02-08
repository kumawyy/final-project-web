require('dotenv').config();

console.log('THIS SERVER FILE IS RUNNING');

const express = require('express');
const session = require('express-session');

const connectDB = require('./database/mongo');

const sneakersRoutes = require('./routes/sneakers');
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const errorHandler = require('./utils/errorHandler');

const app = express();

app.set('trust proxy', 1);

app.use(express.json());
app.use(express.static('public'));

app.use(session({
  name: 'connect.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  }
}));

app.use('/api/sneakers', sneakersRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);

// central error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

async function start() {
  if (!process.env.SESSION_SECRET) {
    console.error('❌ SESSION_SECRET is missing in .env');
    process.exit(1);
  }
  if (!process.env.MONGO_URI) {
    console.error('❌ MONGO_URI is missing in .env');
    process.exit(1);
  }

  try {
    await connectDB();
  } catch (err) {
    console.error('❌ MongoDB connect error:', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => console.log('✅ Server running on port', PORT));
}

start();
