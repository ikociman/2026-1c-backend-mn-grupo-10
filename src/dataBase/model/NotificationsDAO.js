const mongoose = require('mongoose')

const notificationsSchema = new mongoose.Schema({
    receiverId: {type: String, required: true},
    state: {type: String, required: true},
    message: {type: String, required: true},
    procedureName: {type: String, required: false},
    type: {type: String, required: false, default: 'general'},
    createdAt: {type: Date, default: Date.now}
},{
    toJSON: {
        transform:(doc,ret) => {
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model("Notifications", notificationsSchema);