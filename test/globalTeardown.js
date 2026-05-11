const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
module.exports = async function globalTeardown() {
  const instance = global.__MONGOINSTANCE;
  await instance.stop();
};