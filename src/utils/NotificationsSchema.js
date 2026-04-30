const { z } = require('zod');
const {notificationsStateEnum} = require("../domain/NotificationsState");

const notificationsSchema = z.object({
    state: notificationsStateEnum.optional(),
    content: z.string()
})

module.exports = notificationsSchema