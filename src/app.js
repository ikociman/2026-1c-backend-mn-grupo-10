const express = require('express');
const cors = require('cors');
const router = require("./router/Router.js");
const { exceptionHandler } = require("./middleware/ExceptionHandler.js");
const swaggerUi = require('swagger-ui-express');
const SwaggerController = require("./controller/SwaggerController.js");
const cors = require("cors");

const swaggerController = SwaggerController.instance();

const app = express();

app.use(cors());
app.use(express.json());
app.use(cors({
    origin: "http://localhost:5173"
}))
app.use(router);
app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerController.getSpec()));
app.get('/swagger.json', (req, res) => swaggerController.getDocs(req, res));
app.use(exceptionHandler)
app.use(cors({
    origin: "http://localhost:5173"
}))

app.use((req, res) => {
  res.status(404).json({ message: "The requested route was not found" });
})

module.exports = app;