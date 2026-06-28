const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String, // la contraseña esta hasheada
        required: true
    },
    role: {
        type: String,
        enum: ['Doctor', 'Patient'],
        required: true
    },
    profileId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'role' // En base al valor de rol sabe en que coleccion buscar
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);