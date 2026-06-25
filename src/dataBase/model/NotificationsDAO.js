const mongoose = require('mongoose')
const {
    NOTIFICATIONS_GENERAL,
    NOTIFICATIONS_RECORDATORIOS,
    NOTIFICATIONS_RESULTADOS,
    NOTIFICATIONS_CONFIRMACION_CITA
} = require('../../domain/NotificationsType');

const notificationsSchema = new mongoose.Schema({
    id: {type:String, unique:true, required:true},
    type: {type:String,
        enum: [NOTIFICATIONS_GENERAL, NOTIFICATIONS_RESULTADOS, NOTIFICATIONS_RECORDATORIOS, NOTIFICATIONS_CONFIRMACION_CITA],
            required:true},
    title: {type: String, required: true},
    description: {type: String, required: true},
    receiverId: {type: String, required: true},
    time: {type: Date, required: true},
    procedureName: {type: String, required: false},
    isUnread: {type: Boolean, required: true, default: true}
},{
    toJSON: {
        transform:(doc,ret) => {
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model("Notifications", notificationsSchema);