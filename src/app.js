const express = require('express');
const router = require("./router/Router.js");
const { exceptionHandler } = require("./midleware/ExceptionHandler");
const swaggerUi = require('swagger-ui-express');
const SwaggerController = require("./controller/SwaggerController.js");

const swaggerController = SwaggerController.instance();
const dotenv = require('dotenv');
const connectDB = require('./config/db.js');

dotenv.config();

connectDB();

const app = express();
app.use(express.json());
app.use(router);
app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerController.getSpec()));
app.get('/swagger.json', (req, res) => swaggerController.getDocs(req, res));
app.use(exceptionHandler)

app.use((req, res) => {
  res.status(404).json({ message: "The requested route was not found" });
})

module.exports = app;

