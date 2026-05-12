const mongoose = require('mongoose')

const notificationsSchema = new mongoose.Schema({
    receiverId: {type: String, required: true},
    state: {type: String, required: true},
    message: {type: String, required: true},
    appointmentId: {type: String, required: false},
    procedureName: {type: String, required: false},
},{
    toJSON: {
        transform:(doc,ret) => {
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model("Notifications", notificationsSchema);