const { z } = require('zod');
const { notificationsStateEnum } = require("../domain/NotificationsState");

const getNotificationsQuerySchema = z.object({
    state: notificationsStateEnum.optional()
});

const patchNotificationSchema = z.object({
    state: notificationsStateEnum
}).strict();

module.exports = {
    getNotificationsQuerySchema,
    patchNotificationSchema
};
