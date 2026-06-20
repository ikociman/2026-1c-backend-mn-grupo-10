const mongoose = require('mongoose');

const procedureSchema = new mongoose.Schema({
    code: { type: String, unique: true },
    name: { type: String, required: true },
    minutesDuration: { type: Number, required: true },
    cost: { type: Number, required: true },
    imageUrl: { type: String, required: true },
    description: { type: String, required: false, default: '' }
}, {
    // Configuración para limpiar la respuesta JSON
    toJSON: {
        transform: (doc, ret) => {
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model('Procedure', procedureSchema);