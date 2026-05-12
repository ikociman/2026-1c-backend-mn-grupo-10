const { z } = require('zod');
const { notificationsStateEnum } = require("../domain/NotificationsState");

const validateNotificationBodySchemaUpdate = z.object({
    state: notificationsStateEnum
}).strict();

const validateNotificationParamsSchemaUpdate = z.object({
    notificationId: z.string().min(1)
})

module.exports = {
    validateNotificationParamsSchemaUpdate,
    validateNotificationBodySchemaUpdate
};
