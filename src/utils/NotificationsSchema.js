const { z } = require('zod');
const { notificationsStateEnum } = require("../domain/NotificationsState");

const getNotificationsQuerySchema = z.object({
    state: notificationsStateEnum.optional()
});

const getNotificationsParamsSchema = z.object({
    userId: z.string().min(1)
})

const validateNotificationBodySchemaUpdate = z.object({
    state: notificationsStateEnum
}).strict();

const validateNotificationParamsSchemaUpdate = z.object({
    notificationId: z.string().min(1)
})

module.exports = {
    validateNotificationParamsSchemaUpdate,
    validateNotificationBodySchemaUpdate,
    getNotificationsParamsSchema,
    getNotificationsQuerySchema
};
