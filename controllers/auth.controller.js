const bcrypt = require('bcrypt');
const { ObjectId } = require('mongodb');
const connectDB = require('../database/mongo');
const UserModel = require('../models/User');

function normalizeEmail(email) {
  return String(email || '').toLowerCase().trim();
}

exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    if (String(password).length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const db = await connectDB();
    const users = db.collection(UserModel.collection);

    const normalized = normalizeEmail(email);
    const existing = await users.findOne({ email: normalized });
    if (existing) return res.status(400).json({ message: 'Email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const doc = { email: normalized, password: hashed, role: 'user', createdAt: new Date(), updatedAt: new Date() };

    await users.insertOne(doc);

    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    // Duplicate key (if unique index exists)
    if (err && err.code === 11000) return res.status(400).json({ message: 'Email already exists' });
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const db = await connectDB();
    const users = db.collection(UserModel.collection);

    const normalized = normalizeEmail(email);
    const user = await users.findOne({ email: normalized });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    req.session.userId = user._id.toString();
    req.session.role = user.role;

    res.json({ message: 'Logged in', role: user.role });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
};

exports.me = async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ message: 'Not authenticated' });

    const db = await connectDB();
    const users = db.collection(UserModel.collection);

    const user = await users.findOne(
      { _id: new ObjectId(req.session.userId) },
      { projection: { email: 1, role: 1 } }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ userId: req.session.userId, email: user.email, role: user.role });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};
