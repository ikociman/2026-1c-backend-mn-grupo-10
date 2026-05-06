const mongoose = require('mongoose');

const procedureSchema = new mongoose.Schema({
    code: { type: String, unique: true },
    name: { type: String, required: true },
    minutesDuration: { type: Number, required: true },
    cost: { type: Number, required: true }
}, {
    // Configuración para limpiar la respuesta JSON
    toJSON: {
        transform: (doc, ret) => {
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model('Procedure', procedureSchema);