const mongoose = require('mongoose');
const Procedure = require('../src/dataBase/model/ProcedureDAO.js');

beforeAll(async () => {
  await mongoose.connect(process.env['MONGO_URI']);
});

afterAll(async () => {
  await mongoose.disconnect();
});