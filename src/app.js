const express = require('express');
const router = require("./router/Router.js");
const { exceptionHandler } = require("./midleware/ExceptionHandler");
const dotenv = require('dotenv');
const connectDB = require('./config/db.js');

dotenv.config();

connectDB();

const app = express();
app.use(express.json());
app.use(router);


app.use(exceptionHandler);

app.use((req, res) => {
  res.status(404).json({ message: "The requested route was not found" });
})

module.exports = app;

