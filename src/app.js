const express = require('express');
const router = require("./router/Router.js");
const { exceptionHandler } = require("./midleware/ExceptionHandler");
const dotenv = require('dotenv');
const connectDB = require('./config/db.js');

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

// CORS middleware - agregar acá
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, x-user-id');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(router);
app.use(exceptionHandler);
app.use((req, res) => {
  res.status(404).json({ message: "The requested route was not found" });
})

module.exports = app;