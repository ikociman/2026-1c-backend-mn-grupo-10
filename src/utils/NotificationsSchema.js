const { z } = require('zod');
const { notificationsStateEnum } = require("../domain/NotificationsState");

const getNotificationsQuerySchema = z.object({
    state: notificationsStateEnum.optional()
});

const validateNotificationBodySchemaUpdate = z.object({
    state: notificationsStateEnum
}).strict();

const validateNotificationParamsSchemaUpdate = z.object({
    notificationId: z.string().min(1)
})

module.exports = {
    validateNotificationParamsSchemaUpdate,
    validateNotificationBodySchemaUpdate,
    getNotificationsQuerySchema
};
