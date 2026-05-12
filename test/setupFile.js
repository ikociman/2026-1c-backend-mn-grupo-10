const mongoose = require('mongoose');
const crypto = require('crypto');

const testPath = expect.getState().testPath || 'unknown-test';
const baseUri = process.env.MONGO_URI_BASE || process.env.MONGO_URI;
const dbHash = crypto.createHash('sha1').update(testPath).digest('hex').slice(0, 10);

if (!baseUri) {
  throw new Error('Missing MONGO_URI_BASE or MONGO_URI for tests');
}

process.env.MONGO_URI = `${baseUri}/${dbHash}`;

beforeAll(async () => {
  await mongoose.connect(process.env['MONGO_URI']);
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  await mongoose.disconnect();
});