// src/config/db.js
const mongoose = require('mongoose');

let mongoServer;

const connectDB = async () => {
    try {
        let mongoUri = process.env.MONGO_URI;

        if (process.env.NODE_ENV === 'test') {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            mongoServer = await MongoMemoryServer.create();
            mongoUri = mongoServer.getUri();
        }

        const conn = await mongoose.connect(mongoUri);

        console.log(`MongoDB Conectado: ${conn.connection.host}`);
        console.log(`DB: ${conn.connection.name}`);
    } catch (error) {
        console.error(`Error de conexión: ${error.message}`);
        process.exit(1); // Frenar todo si la base de datos falla
    }
};

const disconnectDB = async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
    if (mongoServer) {
        await mongoServer.stop();
    }
};

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB desconectado');
});

connectDB.disconnectDB = disconnectDB;
module.exports = connectDB;