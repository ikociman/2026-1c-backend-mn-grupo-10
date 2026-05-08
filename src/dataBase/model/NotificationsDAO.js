const mongoose = require('mongoose')

const notificationsSchema = new mongoose.Schema({
    senderId: {type: String, required: true},
    receiverId: {type: String, required: true},
    state: {type: String, required: true},
    message: {type: String, required: true}
},{
    toJSON: {
        transform:(doc,ret) => {
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model("Notifications", notificationsSchema);