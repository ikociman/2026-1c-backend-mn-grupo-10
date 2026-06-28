const { MongoMemoryServer } = require('mongodb-memory-server');

module.exports = async function globalSetup() {
  const instance = await MongoMemoryServer.create();
  const uri = instance.getUri();
  global.__MONGOINSTANCE = instance;
  process.env.MONGO_URI_BASE = uri.slice(0, uri.lastIndexOf('/'));
  process.env.MONGO_URI = `${process.env.MONGO_URI_BASE}/testdb`;
  process.env.JWT_SECRET ||= 'test-jwt-secret';
  process.env.JWT_EXPIRES_IN ||= '24h';
};
