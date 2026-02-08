const { ObjectId } = require('mongodb');
const connectDB = require('../database/mongo');

async function requireOwnerOrAdmin(req, res, next) {
  try {
    const db = await connectDB();
    const sneaker = await db.collection('sneakers').findOne({ _id: new ObjectId(req.params.id) });
    if (!sneaker) return res.status(404).json({ message: 'Not found' });

    const isAdmin = req.session && req.session.role === 'admin';
    const ownerId = sneaker.ownerId ? sneaker.ownerId.toString() : null;
    const userId = req.session ? req.session.userId?.toString() : null;

    if (!isAdmin && ownerId !== userId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    req.sneaker = sneaker;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = requireOwnerOrAdmin;
