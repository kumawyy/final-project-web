const { ObjectId } = require('mongodb');
const connectDB = require('../database/mongo');
const SneakerModel = require('../models/Sneaker');

function buildQuery({ q, category, minPrice, maxPrice }) {
  const query = {};

  if (q && q.trim()) {
    const safe = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { name: { $regex: safe, $options: 'i' } },
      { brand: { $regex: safe, $options: 'i' } },
      { desc: { $regex: safe, $options: 'i' } }
    ];
  }

  if (category && category !== 'all') query.category = category;

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined && minPrice !== '') query.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') query.price.$lte = Number(maxPrice);
    if (Object.keys(query.price).length === 0) delete query.price;
  }

  return query;
}

function buildSort(sort) {
  if (sort === 'price-asc') return { price: 1 };
  if (sort === 'price-desc') return { price: -1 };
  if (sort === 'alpha') return { name: 1 };
  return { createdAt: -1 }; 
}

// Public catalog
exports.getAll = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 12, 50);

    const q = req.query.q || '';
    const category = req.query.category || 'all';
    const sort = req.query.sort || 'default';
    const minPrice = req.query.minPrice;
    const maxPrice = req.query.maxPrice;

    const filter = buildQuery({ q, category, minPrice, maxPrice });
    const sortObj = buildSort(sort);

    const db = await connectDB();
    const sneakers = db.collection(SneakerModel.collection);

    const items = await sneakers
      .find(filter)
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    const total = await sneakers.countDocuments(filter);

    res.json({ items, page, limit, total });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin only
exports.create = async (req, res) => {
  try {
    const { name, brand, desc, category, price, size, color } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const db = await connectDB();
    const sneakers = db.collection(SneakerModel.collection);

    const doc = {
      name: String(name).trim(),
      brand: brand ? String(brand).trim() : '',
      desc: desc ? String(desc).trim() : '',
      category: category && category !== 'all' ? category : 'casual',
      price: price !== undefined ? Number(price) : 0,
      size: size !== undefined && size !== '' ? Number(size) : undefined,
      color: color ? String(color).trim() : '',
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: req.session.userId 
    };

    const result = await sneakers.insertOne(doc);
    res.status(201).json({ ...doc, _id: result.insertedId });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin only
exports.update = async (req, res) => {
  try {
    const id = req.params.id;
    const patch = {};
    ['name','brand','desc','category','price','size','color'].forEach((k) => {
      if (req.body[k] !== undefined) patch[k] = req.body[k];
    });
    if (patch.price !== undefined) patch.price = Number(patch.price);
    if (patch.size !== undefined && patch.size !== '') patch.size = Number(patch.size);
    patch.updatedAt = new Date();

    const db = await connectDB();
    const sneakers = db.collection(SneakerModel.collection);

    const result = await sneakers.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: patch },
      { returnDocument: 'after' }
    );

    if (!result.value) return res.status(404).json({ message: 'Not found' });
    res.json(result.value);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin only
exports.remove = async (req, res) => {
  try {
    const id = req.params.id;

    const db = await connectDB();
    const sneakers = db.collection(SneakerModel.collection);

    const result = await sneakers.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) return res.status(404).json({ message: 'Not found' });

    res.json({ message: 'Deleted' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Server error' });
  }
};
