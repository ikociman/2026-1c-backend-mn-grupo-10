// src/config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);

        console.log(`MongoDB Conectado: ${conn.connection.host}`);
        console.log(`DB: ${conn.connection.name}`);
    } catch (error) {
        console.error(`Error de conexión: ${error.message}`);
        process.exit(1); // Frenar todo si la base de datos falla
    }
};

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB desconectado');
});

module.exports = connectDB;