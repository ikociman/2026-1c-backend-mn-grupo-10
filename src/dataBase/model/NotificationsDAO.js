const mongoose = require('mongoose')

const notificationsSchema = new mongoose.Schema({
    id: {type: String, required: true},
    patientId: {type: String, required: true},
    doctorId: {type: String, required: true}
},{
    toJSON: {
        transform:(doc,ret) => {
            delete ret.id;
            delete ret.patientId;
            delete ret.doctorId;
        }
    }
});

module.exports = mongoose.model("Notifications", notificationsSchema);