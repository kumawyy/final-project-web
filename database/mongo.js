const { MongoClient } = require('mongodb');

let db;

async function connectDB() {
  if (db) return db;

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI not set');
  }

  const client = new MongoClient(process.env.MONGO_URI);
  await client.connect();

  const dbName = process.env.DB_NAME || 'sneaker_shop';
  db = client.db(dbName);

  console.log('MongoDB connected');
  return db;
}

module.exports = connectDB;
