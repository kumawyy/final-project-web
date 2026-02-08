const bcrypt = require('bcrypt');
const { ObjectId } = require('mongodb');
const connectDB = require('../database/mongo');
const UserModel = require('../models/User');

exports.me = async (req, res) => {
  try {
    const db = await connectDB();
    const users = db.collection(UserModel.collection);

    const user = await users.findOne(
      { _id: new ObjectId(req.session.userId) },
      { projection: { email: 1, role: 1 } }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateMe = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const db = await connectDB();
    const users = db.collection(UserModel.collection);

    const hashed = await bcrypt.hash(password, 10);
    await users.updateOne(
      { _id: new ObjectId(req.session.userId) },
      { $set: { password: hashed, updatedAt: new Date() } }
    );

    res.json({ message: 'Password updated' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};
