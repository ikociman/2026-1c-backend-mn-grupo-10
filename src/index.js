const app = require('./app');

const dotenv = require('dotenv');
const connectDB = require('./config/db.js');

dotenv.config();
connectDB();

const PORT = 3000;
const HOST = 'localhost';

app.listen(PORT, HOST, () => console.log("Server running in port :3000."));
