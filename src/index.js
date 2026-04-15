const express = require('express');
const router = require("./router/Router.js");

const app = express();
const exceptionHandler = require("./midleware/ExceptionHandler");
app.use(express.json());
app.use(router);
app.use(exceptionHandler)

app.listen(3000, () => console.log("Server running in port :3000."));



